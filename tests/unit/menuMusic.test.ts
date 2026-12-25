import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {MENU_MUSIC,MenuMusic,musicPlays,type Moment} from '../../src/audio/menuMusic';
import {Soundscape} from '../../src/audio/soundscape';

const playing:Moment={menus:true,tapped:true,speaking:false,hidden:false,on:true,muted:false};

describe('when the menu music plays',()=>{
  it('only in the menus, after a tap, switched on, with nobody speaking, the page in sight and the sound on',()=>{
    expect(musicPlays(playing)).toBe(true);
    for(const key of Object.keys(playing) as Array<keyof Moment>)expect(musicPlays({...playing,[key]:!playing[key]}),`${key} the other way`).toBe(false);
  });
});

/** An audio context that keeps its own clock: `run` lets seconds pass, and ends what was to stop by then. */
function fakeAudio(){
  const sources:any[]=[];
  const ctx:any={currentTime:0,state:'running',destination:{},
    createGain(){const g:any={ramp:null,gain:{cancelScheduledValues(){},setValueAtTime(v:number){g.from=v},linearRampToValueAtTime(to:number,at:number){g.ramp={from:g.from,to,since:ctx.currentTime,at}}},connect:(n:any)=>n,disconnect(){}};return g},
    createBufferSource(){const s:any={stopAt:Infinity,ended:false,connect(n:any){s.gain=n;return n},start(at:number,offset:number){s.startAt=at;s.offset=offset},stop(at:number){s.stopAt=at}};sources.push(s);return s},
    decodeAudioData:vi.fn(async()=>({}))};
  const run=(seconds:number)=>{ctx.currentTime+=seconds;for(const s of sources)if(!s.ended&&s.stopAt<=ctx.currentTime){s.ended=true;s.onended?.()}};
  return {ctx,sources,run};
}
/** Lets everything under way settle (the download, the decoding, the sound woken). */
const settle=async()=>{for(let i=0;i<20;i++)await Promise.resolve()};

describe('the menu music',()=>{
  let store:Record<string,string>,download:ReturnType<typeof vi.fn>,audio:ReturnType<typeof fakeAudio>;
  const make=()=>{const music=new MenuMusic();music.audio=()=>audio.ctx;return music};
  const heard=async()=>{const music=make();music.set({menus:true});music.set({tapped:true});await settle();return music};
  beforeEach(()=>{
    store={};audio=fakeAudio();download=vi.fn(async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}));
    vi.stubGlobal('localStorage',{getItem:(k:string)=>store[k]??null,setItem:(k:string,v:string)=>{store[k]=v}});
    vi.stubGlobal('fetch',download);
  });
  afterEach(()=>vi.unstubAllGlobals());

  it('is not even downloaded before the first tap; then it fades in, repeating the part that joins up',async()=>{
    const music=make();
    music.set({menus:true});await settle();
    expect(download).not.toHaveBeenCalled();
    music.set({tapped:true});await settle();
    expect(download).toHaveBeenCalledTimes(1);
    const [s]=audio.sources;
    expect(s).toMatchObject({loop:true,loopStart:MENU_MUSIC.from,loopEnd:MENU_MUSIC.to,offset:MENU_MUSIC.from});
    expect(s.gain.ramp.from).toBe(0);
    expect(s.gain.ramp.to).toBeGreaterThan(.1);expect(s.gain.ramp.to).toBeLessThan(.5);
    expect(s.gain.ramp.at-s.gain.ramp.since).toBeGreaterThanOrEqual(1.5);
    // More taps change nothing.
    music.set({tapped:true});music.set({tapped:true});await settle();
    expect(audio.sources).toHaveLength(1);
  });

  it('fades out in about a second as a drive starts, stays silent in it, and comes back in the menus from where it was',async()=>{
    const music=await heard();
    audio.run(10);
    music.set({menus:false});
    const [s]=audio.sources;
    expect(s.gain.ramp.to).toBe(0);expect(s.stopAt-audio.ctx.currentTime).toBeCloseTo(1);
    expect(music.sounding).toBe(true);
    audio.run(1.1);
    expect(s.ended).toBe(true);expect(music.sounding).toBe(false);
    // Taps, voices and a look at another app during the drive.
    for(const change of [{tapped:true},{speaking:true},{speaking:false},{hidden:true},{hidden:false}])music.set(change);
    await settle();audio.run(300);
    expect(audio.sources).toHaveLength(1);
    music.set({menus:true});await settle();
    expect(audio.sources).toHaveLength(2);
    expect(audio.sources[1].gain.ramp.from).toBe(0);
    expect(audio.sources[1].offset).toBeCloseTo(MENU_MUSIC.from+11);
    // (Decoded again, but not downloaded again.)
    expect(audio.ctx.decodeAudioData).toHaveBeenCalledTimes(2);expect(download).toHaveBeenCalledTimes(1);
  });

  it('makes way for a voice at once, even while already fading out, and comes back after it',async()=>{
    const music=await heard();
    audio.run(5);
    music.set({speaking:true});
    expect(audio.sources[0].stopAt-audio.ctx.currentTime).toBeLessThanOrEqual(.2);
    audio.run(2);music.set({speaking:false});await settle();
    expect(audio.sources).toHaveLength(2);
    audio.run(5);
    music.set({menus:false});audio.run(.3);music.set({speaking:true});
    expect(audio.sources[1].stopAt-audio.ctx.currentTime).toBeLessThanOrEqual(.2);
  });

  it('stops while the page is out of sight or the sound is off, and comes back',async()=>{
    const music=await heard();
    for(const [i,off] of (['hidden','muted'] as const).entries()){
      audio.run(5);music.set({[off]:true});audio.run(.2);
      expect(audio.sources[i].ended,off).toBe(true);
      await settle();expect(audio.sources).toHaveLength(i+1);
      music.set({[off]:false});await settle();
      expect(audio.sources).toHaveLength(i+2);
    }
  });

  it('stays off once turned off: on the next visit too, with nothing downloaded',async()=>{
    const music=await heard();
    music.setOn(false);audio.run(.2);
    expect(audio.sources[0].ended).toBe(true);
    download.mockClear();
    const next=await heard();
    expect(next.on).toBe(false);
    expect(download).not.toHaveBeenCalled();expect(audio.sources).toHaveLength(1);
    next.setOn(true);await settle();
    expect(audio.sources).toHaveLength(2);
    expect((await heard()).on).toBe(true);
  });

  it('starts nothing when the drive began while it was still coming down the line',async()=>{
    let arrive=(_:unknown)=>{};
    download.mockImplementation(()=>new Promise(r=>{arrive=r}));
    const music=await heard();
    music.set({menus:false});arrive({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)});await settle();
    expect(audio.sources).toHaveLength(0);expect(audio.ctx.decodeAudioData).not.toHaveBeenCalled();
  });

  it('gives up quietly without a connection, after a few tries',async()=>{
    download.mockImplementation(async()=>{throw new Error('offline')});
    const music=await heard();
    for(let i=0;i<9;i++){music.set({tapped:true});await settle()}
    expect(download).toHaveBeenCalledTimes(3);expect(audio.sources).toHaveLength(0);
  });
});

describe('what an iPhone takes the sound for',()=>{
  beforeEach(()=>vi.useFakeTimers());
  afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals()});

  it('background sound in the menus, media in a drive; the change is not taken for the phone interrupting',async()=>{
    const param=()=>new Proxy({},{get:()=>()=>{}});
    const node=():any=>{const n:any={connect:(to:any)=>to,start(){},stop(){},setPeriodicWave(){}};return new Proxy(n,{get:(o,k)=>k in o?o[k]:(o[k]=param())})};
    let changed=()=>{};
    const ctx:any={currentTime:0,sampleRate:8,state:'running',destination:{},addEventListener:(_:string,f:()=>void)=>{changed=f},resume:async()=>{},suspend:async()=>{},
      createBuffer:(_:number,n:number)=>({getChannelData:()=>new Float32Array(n)}),createPeriodicWave:()=>({}),
      createGain:node,createDynamicsCompressor:node,createOscillator:node,createBiquadFilter:node,createBufferSource:node,createStereoPanner:node};
    const audioSession={type:'auto'};
    vi.stubGlobal('navigator',{audioSession});vi.stubGlobal('document',{hidden:false});
    vi.stubGlobal('AudioContext',function(){return ctx});vi.stubGlobal('Audio',class{setAttribute(){} play(){return Promise.resolve()}});
    const sound=new Soundscape();let interrupted=0;sound.onInterrupted=()=>{interrupted++};
    const flicker=()=>{ctx.state='interrupted';changed();ctx.state='running';changed()};
    await sound.unlock();
    expect(audioSession.type).toBe('ambient');
    sound.playAs('playback');
    expect(audioSession.type).toBe('playback');
    flicker();await sound.unlock();await sound.keepAlive();
    expect(audioSession.type).toBe('playback');expect(interrupted).toBe(0);
    // A call later on still pauses the drive.
    vi.advanceTimersByTime(600);flicker();
    expect(interrupted).toBe(1);
    sound.playAs('ambient');await sound.unlock();
    expect(audioSession.type).toBe('ambient');
  });
});
