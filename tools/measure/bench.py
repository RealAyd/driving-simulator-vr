"""The bench's copy of tests/unit/decisionDrive.centre.test.ts: the pattern from SEEDS, and a line for each drive in $ROWS with why it fails, its stands and when each
question came. python3 bench.py <the test> <the copy>"""
import sys
s=open(sys.argv[1]).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r("for(const seed of [4,14])it(","for(const seed of (env('SEEDS')??'52').split(',').map(Number))it(")
# (The number of everyday road users: 30 as written, or the app's own.)
d=next(x for x in ("30","EVERYDAY") if f"const r=await drive({{}},null,{x},seed,route);" in s)
r(f"      const r=await drive({{}},null,{d},seed,route);\n","""      const stands:number[][]=[],gone:Array<[string,number,number,number]>=[],hard:Array<[string,number,number,number,number,string]>=[];let speeds=new Map<string,number>(),from=NaN,about=new Map<string,[number,number]>();
      (globalThis as any).__driveTrace=(x:any)=>{if(Math.abs(x.car.speed)<.1){if(Number.isNaN(from)){from=x.t;stands.push([x.t,x.t,x.car.position.x,x.car.position.z])}stands.at(-1)![1]=x.t}else from=NaN;
        // (Everyday traffic there a moment ago within 80 m, and not now: how far off, and how many degrees from straight ahead. Behind a house it counts too.)
        const now=new Map<string,[number,number]>();for(const q of x.traffic){const dx=q.x-x.car.position.x,dz=q.z-x.car.position.z,off=Math.hypot(dx,dz),by=Math.atan2(dx,-dz)-x.car.heading;now.set(q.id,[off,Math.abs(Math.atan2(Math.sin(by),Math.cos(by)))*180/Math.PI])}
        for(const [id,[off,by]] of about)if(off<80&&!now.has(id))gone.push([id,+x.t.toFixed(1),Math.round(off),Math.round(by)]);
        about=now;
        // (And everyday traffic within 40 m that loses over 3 m/s in one step: when, how far off, from what speed to what, and its own reason.)
        const v=new Map<string,number>();for(const q of x.traffic){v.set(q.id,q.speed);const was=speeds.get(q.id);if(was!==undefined&&was-q.speed>3&&now.get(q.id)![0]<40)hard.push([q.id,+x.t.toFixed(1),Math.round(now.get(q.id)![0]),+was.toFixed(1),+q.speed.toFixed(1),String(q.why??'').slice(0,60)])}
        speeds=v};
      const began=Date.now(),r=await drive({},null,Number(env('TRAFFIC')??30),seed,route);
      let why='';
      try{drivenRight(r,route,await endOf(route));trafficRight(r)}catch(e){why=String((e as Error).message).split('\\n')[0]!.slice(0,260)}
      {const {appendFileSync}=await import('node:fs' as string);appendFileSync(env('ROWS')!,JSON.stringify({set:route.id,pattern:seed,why,stand:+r.longestStand.toFixed(1),standAt:r.standAt,gap:+r.closestTraffic.toFixed(2),gapWho:r.closestTrafficWho,seconds:Math.round(r.driven),took:Math.round((Date.now()-began)/1000),
        stands:stands.filter(q=>q[1]!-q[0]!>=3).map(q=>q.map(t=>+t.toFixed(1))),gone,hard,questions:r.pauses.map(p=>[`${p.at.challenge.id}/${p.at.stage.id}`,+p.t.toFixed(1),p.at.place.pause.kind])})+'\\n')}
""")
open(sys.argv[2],'w').write(s)
