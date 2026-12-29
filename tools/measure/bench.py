"""The bench's copy of tests/unit/decisionDrive.centre.test.ts: the pattern from SEEDS, and a line for each drive in $ROWS with why it fails, its stands and when each
question came. python3 bench.py <the test> <the copy>"""
import sys
s=open(sys.argv[1]).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r("for(const seed of [4,14])it(","for(const seed of (env('SEEDS')??'52').split(',').map(Number))it(")
r("""      const r=await drive({},null,30,seed,route);
""","""      const stands:number[][]=[],gone:Array<[string,number,number,number]>=[];let from=NaN,about=new Map<string,[number,number]>();
      (globalThis as any).__driveTrace=(x:any)=>{if(Math.abs(x.car.speed)<.1){if(Number.isNaN(from)){from=x.t;stands.push([x.t,x.t,x.car.position.x,x.car.position.z])}stands.at(-1)![1]=x.t}else from=NaN;
        // (Everyday traffic there a moment ago within 70 m, and not now: how far off, and how many degrees from straight ahead. Behind a house it counts too.)
        const now=new Map<string,[number,number]>();for(const q of x.traffic){const dx=q.x-x.car.position.x,dz=q.z-x.car.position.z,off=Math.hypot(dx,dz),by=Math.atan2(dx,-dz)-x.car.heading;now.set(q.id,[off,Math.abs(Math.atan2(Math.sin(by),Math.cos(by)))*180/Math.PI])}
        for(const [id,[off,by]] of about)if(off<70&&!now.has(id))gone.push([id,+x.t.toFixed(1),Math.round(off),Math.round(by)]);
        about=now};
      const began=Date.now(),r=await drive({},null,30,seed,route);
      let why='';
      try{drivenRight(r,route,await endOf(route));trafficRight(r)}catch(e){why=String((e as Error).message).split('\\n')[0]!.slice(0,260)}
      {const {appendFileSync}=await import('node:fs' as string);appendFileSync(env('ROWS')!,JSON.stringify({set:route.id,pattern:seed,why,stand:+r.longestStand.toFixed(1),standAt:r.standAt,gap:+r.closestTraffic.toFixed(2),gapWho:r.closestTrafficWho,seconds:Math.round(r.driven),took:Math.round((Date.now()-began)/1000),
        stands:stands.filter(q=>q[1]!-q[0]!>=3).map(q=>q.map(t=>+t.toFixed(1))),gone,questions:r.pauses.map(p=>[`${p.at.challenge.id}/${p.at.stage.id}`,+p.t.toFixed(1),p.at.place.pause.kind])})+'\\n')}
""")
open(sys.argv[2],'w').write(s)
