"""python3 waits.py make <the drive test> <the copy>: the learners' own traffic (no pattern), a row for each drive in $ROWS.
python3 waits.py show <waits.txt> <rows of one version> [<rows of another>]: how long the learner stands at each place, and the longest anywhere."""
import sys,json,math,os
def make(a,b):
    s=open(a).read()
    def r(x,y):
        nonlocal s
        assert s.count(x)==1,(s.count(x),x); s=s.replace(x,y)
    r("for(const seed of [4,14])it(","for(const seed of [undefined])it(")
    r("      const r=await drive({},null,30,seed,route);\n","""      const stands:number[][]=[];let from=NaN;
      (globalThis as any).__driveTrace=(x:any)=>{if(Math.abs(x.car.speed)<.1){if(Number.isNaN(from)){from=x.t;stands.push([x.t,x.t,x.car.position.x,x.car.position.z])}stands.at(-1)![1]=x.t}else from=NaN};
      const r=await drive({},null,30,seed,route);
      let why='';
      try{drivenRight(r,route,await endOf(route));trafficRight(r)}catch(e){why=String((e as Error).message).split('\\n')[0]!.slice(0,260)}
      {const {appendFileSync}=await import('node:fs' as string);appendFileSync(env('ROWS')!,JSON.stringify({set:route.id,why,seconds:Math.round(r.driven),gap:+r.closestTraffic.toFixed(2),
        stands:stands.filter(q=>q[1]!-q[0]!>=3).map(q=>q.map(t=>+t.toFixed(1)))})+'\\n')}
""")
    open(b,'w').write(s)
def joined(stands):
    # (Within 15 s and 10 m of the one before: the same stand.)
    out=[]
    for a,b,x,z in stands:
        if out and a-out[-1]['end']<=15 and math.hypot(x-out[-1]['x'],z-out[-1]['z'])<=10: o=out[-1];o['s']+=b-a;o['end']=b;o['x'],o['z']=x,z
        else: out.append(dict(s=b-a,at=a,end=b,x=x,z=z,x0=x,z0=z))
    return out
def rows(f): return {r['set']:r for r in map(json.loads,open(f))}
def show(places,*files):
    V=[rows(f) for f in files];names=[os.path.basename(f)[:-6][:9] for f in files];w=lambda n:' | '.join('%-26s'%x for x in n)
    print('%-38s %-14s %4s | '%('set','cause','list')+w(names)+'\n'+' '*59+' | '+w(['here, longest, drive (s)']*len(V)))
    tot=[[0,0,0] for _ in V];red=[]
    for l in open(places):
        if l[0]=='#':continue
        r,cause,s,t,x,z=l.split();c=[]
        for i,v in enumerate(V):
            q=v.get(r)
            if not q: c.append('not driven');continue
            j=joined(q['stands']);here=max([o['s'] for o in j if min(math.hypot(o['x']-float(x),o['z']-float(z)),math.hypot(o['x0']-float(x),o['z0']-float(z)))<=25]+[0]);most=max([o['s'] for o in j]+[0])
            tot[i][0]+=here;tot[i][1]+=here>60;tot[i][2]+=most>60;c.append('%4.0f %4.0f %5d%s'%(here,most,q['seconds'],' RED' if q['why'] else ''))
            if q['why'] and (i,r) not in [e[:2] for e in red]: red.append((i,r,q['why']))
        print('%-38s %-14s %4s | '%(r,cause,s)+w(c))
    for n,(a,b,m) in zip(names,tot): print('%s: %.0f s at these places; over 60 s here %d; rows whose drive has one over 60 s anywhere %d'%(n,a,b,m))
    for i,r,y in red: print('RED %s %s: %s'%(names[i],r,y))
if __name__=='__main__': (make if sys.argv[1]=='make' else show)(*sys.argv[2:])
