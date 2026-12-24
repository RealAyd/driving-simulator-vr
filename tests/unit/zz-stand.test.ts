import {it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import goodmayesJson from '../../content/locations/goodmayes.json';
// zz-stand: who stands a long time, and why. AT=goodmayes SEED=7 COUNT=14 BUSES=1 LONG=30
const env=(globalThis as any).process.env,node=(m:string)=>import(/* @vite-ignore */ m);
it('stand',async()=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs'),id=env.AT??'goodmayes';
  const l=id==='goodmayes'?parseLocation(goodmayesJson):parseLocation(JSON.parse(gunzipSync(readFileSync(`public/centres/${id}.json.gz`)).toString()).location);
  const sp=l.spawn.position,learner={pose:{position:{x:sp.x,y:0,z:sp.z},heading:l.spawn.headingDeg*Math.PI/180},speed:0};
  const t=new Traffic(l,{count:+(env.COUNT??14),buses:+(env.BUSES??1),busStops:l.furniture.map(f=>f.position),parked:kerbFootprints(layoutTownscape(l)!),learner:()=>learner,seed:+(env.SEED??7)}) as any;
  const still=new Map<string,number>(),told=new Set<string>();
  const line=(d:any)=>`${d.car.id} ${d.car.kind} at ${d.car.pose.position.x.toFixed(1)},${d.car.pose.position.z.toFixed(1)} h ${(d.car.pose.heading*57.3).toFixed(0)} v ${d.car.speed.toFixed(1)} ${d.leg.road?.id??(d.leg.ring?'ring':d.leg.inLane?'mini':'middle')}${d.leg.road?.oneway?' 1way':''} s ${d.s.toFixed(1)}/${d.leg.lengths.at(-1).toFixed(1)} lat ${d.lat.toFixed(2)}/${d.leg.lane.toFixed(2)} waited ${d.waited.toFixed(0)} ${d.why??''}${d.bend?.turn?` bend>${d.bend.to.road.id}`:''}${d.upcoming===undefined?'':d.upcoming?` next>${d.upcoming.road?.id}`:' next none'}${d.yieldTo?` yields to ${d.yieldTo.for}`:''}${d.backing?' backing':''}${d.leg.exit?` side>${d.leg.exit.road.id}`:''} at ${d.atLine??''}`;
  for(let s=0;s<+(env.SECONDS??180);s+=1/30){
    t.fixedUpdate(1/30);
    for(const d of t.drivers){
      if(!d.car.visible||d.car.parked||d.car.speed>=.2){still.set(d.car.id,0);told.delete(d.car.id);continue}
      const v=(still.get(d.car.id)??0)+1/30;still.set(d.car.id,v);
      if(v>+(env.LONG??30)&&!told.has(d.car.id)){told.add(d.car.id);console.log(`== t ${s.toFixed(0)} ${line(d)}`);for(const o of t.drivers)if(o!==d&&o.car.visible&&Math.hypot(o.car.pose.position.x-d.car.pose.position.x,o.car.pose.position.z-d.car.pose.position.z)<30)console.log('     ',line(o))}
    }
  }
},900000);
