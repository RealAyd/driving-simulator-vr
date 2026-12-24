"""Makes a piece of music into a loop with no gap and no click, for the menus (src/audio/menuMusic.ts).

  python3 -I tools/music/make_loop.py <source audio> <out.mp3> <start> <length> [blend]

<start> and <length> (seconds) are the part repeated: two places that sound alike, <length> apart, on a beat. The last
<blend> seconds (0.25) blend into the music just before <start>, so its end runs on into its beginning. The length is
fitted to a whole number of samples at 44.1 and at 48 kHz (a change of a thousandth of a semitone at most), the
loudness evened to -20 LUFS, and the file given 0.5 s of the loop again at each end: whatever silence MP3 adds there
is never played. Prints the loop's points and what was measured. Needs ffmpeg and numpy.
"""
import json,re,subprocess,sys
import numpy as np

RATE=48000
PAD=.5
LUFS=-20.
PEAK=-2.
MOST=1_000_000

def decode(path):
    raw=subprocess.run(['ffmpeg','-v','error','-nostdin','-i',path,'-map','0:a:0','-ac','2','-ar',str(RATE),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(raw,np.float32).reshape(-1,2).astype(np.float64)

def ffmpeg(samples,*args):
    return subprocess.run(['ffmpeg','-hide_banner','-nostdin','-y','-f','f32le','-ar',str(RATE),'-ac','2','-i','pipe:0',*args],input=samples.astype(np.float32).tobytes(),capture_output=True,check=True)

def loudness(samples):
    """(LUFS, the range of loudness in LU, the true peak in dBTP)"""
    log=ffmpeg(samples,'-af','ebur128=peak=true','-f','null','-').stderr.decode()
    log=log[log.rindex('Summary:'):]
    return tuple(float(re.search(p,log)[1]) for p in (r'I:\s+(-?[\d.]+) LUFS',r'LRA:\s+(-?[\d.]+) LU',r'Peak:\s+(-?[\d.]+) dBFS'))

def resample(x,count):
    """x[0:n] fitted to `count` samples (n and count nearly the same); x carries 32 samples more at each end."""
    n=len(x)-64; at=np.arange(count)*(n/count)+32; first=np.floor(at).astype(int); part=at-first
    out=np.zeros((count,x.shape[1]))
    for k in range(-15,17):
        d=part-k; w=np.sinc(d)*np.kaiser(2049,8)[np.clip(np.round((d/16+1)*1024).astype(int),0,2048)]
        out+=x[first+k]*w[:,None]
    return out

def make(source,out,start,length,blend=.25):
    x=decode(source); a=round(start*RATE); n=round(length*RATE); f=round(blend*RATE); m=32
    if a-f-m<0 or a+n+m>len(x): sys.exit('The part repeated, and the blend before it, must lie inside the piece.')
    loop=x[a-m:a+n+m].copy()
    # The end blends into what comes before the start, its power even throughout however alike the two are.
    old=x[a+n-f:a+n]; new=x[a-f:a]
    alike=float((old*new).sum()/np.sqrt((old**2).sum()*(new**2).sum()+1e-12)); r=max(0.,alike)
    t=((np.arange(f)+.5)/f)[:,None]; i,o=np.sin(t*np.pi/2)**2,np.cos(t*np.pi/2)**2; even=np.sqrt(i*i+o*o+2*r*i*o)
    loop[m+n-f:m+n]=(old*o+new*i)/even
    loop[:m]=loop[n:n+m]; loop[-m:]=loop[m:2*m]
    count=round(length*300)*(RATE//300)
    loop=resample(loop,count) if count!=n else loop[m:-m]
    # (Measured over two turns: the join is part of what is heard.)
    lufs,span,peak=loudness(np.concatenate([loop,loop])); gain=min(LUFS-lufs,PEAK-peak); loop*=10**(gain/20)
    pad=round(PAD*RATE); whole=np.concatenate([loop[-pad:],loop,loop[:pad]])
    for quality in ('5','6','7'):
        ffmpeg(whole,'-c:a','libmp3lame','-q:a',quality,'-compression_level','0','-map_metadata','-1','-write_id3v2','0',out)
        size=len(open(out,'rb').read())
        if size<=MOST: break
    # What a listener gets: the file decoded again, and the step from the loop's end to its start.
    y=decode(out)[pad:pad+count]
    if len(y)<count: sys.exit('The file is shorter than the loop.')
    step=np.abs(np.diff(y,axis=0)).max(1); join=float(np.abs(y[0]-y[-1]).max())
    lufs,span,peak=loudness(np.concatenate([y,y]))
    return {'from':PAD,'to':round(PAD+count/RATE,6),'length':round(count/RATE,4),'bytes':size,'lufs':lufs,'loudnessRange':span,'truePeak':peak,
            'alikeAtJoin':round(alike,3),'stepAtJoin':round(join,5),'largerStepsElsewhere':f'{100*float((step>join).mean()):.0f}%'}

if __name__=='__main__':
    if len(sys.argv) not in (5,6): sys.exit(__doc__)
    print(json.dumps(make(sys.argv[1],sys.argv[2],*map(float,sys.argv[3:])),indent=1))
