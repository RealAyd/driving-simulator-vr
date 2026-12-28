"""For late.sh: `write <checkout>` puts the drive with a late learner in it; `show <late.jsonl>` prints what came of it."""
import json,sys
TEST=r"""
const along=(path,p)=>{let run=0,best=0,d=1e9;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1e-6,k=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l/l)),q=Math.hypot(a.x+dx*k-p.x,a.z+dz*k-p.z);if(q<d){d=q;best=run+k*l}run+=l}return best};
it('x',async()=>{
  const {appendFileSync}=await import('node:fs');
  const route=await asDriven(ROUTES[0]!),c=route.challenges[0],ids=[...new Set(c.starts.map(s=>s.actor))],g=globalThis;
  for(const late of [0,5,10,15,20]){
    g.__late=late;g.__stop=false;g.__asked=[];
    const near={};let done=null;
    g.__driveTrace=x=>{
      // (Going only: one that has got to the end of its path stands there, gone.)
      for(const a of x.actors)if(ids.includes(a.id)&&a.speed>.5){const d=Math.hypot(a.x-x.car.position.x,a.z-x.car.position.z);if(d<(near[a.id]?.d??1e9))near[a.id]={d:+d.toFixed(1),t:+x.t.toFixed(1),learner:+x.car.speed.toFixed(1)}}
      if(done===null&&g.__asked.length>=c.stages.length)done=x.t;
      if(done!==null&&x.t>done+15||x.t>220)g.__stop=true;
    };
    const r=await drive({},null,30,undefined,route,false);
    const asks=r.pauses.filter(p=>p.at.challenge.id===c.id).map(p=>({stage:p.at.stage.id,t:+p.t.toFixed(1),toGo:Object.fromEntries(ids.map(id=>{const o=p.own.find(q=>q.id===id),path=route.actors.find(a=>a.id===id).path;
      return [id,o?Object.fromEntries(Object.entries(c.place).filter(([,q])=>q.when?.actor===id).map(([k,q])=>[k,Math.round(along(path,q.when.at)-o.travelled)])):null]}))}));
    appendFileSync(process.env.LATE_OUT,JSON.stringify({set:process.env.ROUND_SET,late,near,asks})+'\n');
  }
},3_000_000);
"""
if sys.argv[1]=='write':
    top=sys.argv[2];f=f'{top}/tests/unit/decisionDrive.ts';t=open(f).read()
    def put(a,b):
        global t
        assert t.count(a)==1,f'decisionDrive.ts has changed: {a[:60]}';t=t.replace(a,b)
    put("for(let t=0;t<2400&&!result;t+=DT){","let lateFor=(globalThis as any).__late??0;for(let t=0;t<2400&&!result&&!(globalThis as any).__stop;t+=DT){")
    put("    car=stepVehicle(car,ctl,LEARNER_CAR,DT);","    if(lateFor>0&&[...actors.values()].some(a=>a.started)){lateFor-=DT;car={...car,speed:0}}else car=stepVehicle(car,ctl,LEARNER_CAR,DT);")
    put("      pauses.push({signal:","      (globalThis as any).__asked?.push(1);pauses.push({signal:")
    open(f,'w').write(t)
    head=open(f'{top}/tests/unit/decisionDrive.centre.test.ts').read();head=head[:head.index("(ROUTES.length?describe")].replace("env('ROUTES')","env('ROUND_SET')")
    open(f'{top}/tests/unit/zz-late.test.ts','w').write('// @ts-nocheck\n'+head+TEST)
else:
    for x in sorted(map(json.loads,open(sys.argv[2])),key=lambda x:(x['set'],x['late'])):
        bad=any(n['d']<3.5 for n in x['near'].values())
        print(f"{'WRONG' if bad else 'ok   '} {x['set']} {x['late']} s late | nearest, middle to middle: "+', '.join(f"{k} {n['d']} m at {n['t']} s" for k,n in x['near'].items()))
        for a in x['asks']: print(f"        {a['stage']} asked at {a['t']} s; metres to go: "+'; '.join(f"{k} {'not off yet' if v is None else v}" for k,v in a['toGo'].items()))
