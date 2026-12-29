import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {routeParking} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';

/** Thirty everyday vehicles about one place for `minutes`, the learner's car standing at the kerb where the route starts: how often one of them lost more than 3 m/s in one step. */
async function dead(id:string,seed:number,minutes:number){
  const route=ALL_ROUTES.find(r=>r.id===id)!,{place,kerb}=await loadScene(route),st=route.start;
  const learner={pose:{position:{x:st.x,y:0,z:st.z},heading:st.headingDeg*Math.PI/180},speed:0};
  const traffic=new Traffic(place,{count:30,buses:2,cycles:2,parked:[...kerb,...routeParking(route)],learner:()=>learner,seed,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:180});
  const was=new Map<string,{v:number;x:number;z:number}>(),stops:string[]=[];
  for(let k=0;k<minutes*3600;k++){
    traffic.fixedUpdate(1/60);
    const why=new Map(traffic.reasons().map(r=>[r.id,r.why]));
    for(const c of traffic.cars){
      if(!c.visible){was.delete(c.id);continue}
      const w=was.get(c.id),{x,z}=c.pose.position;was.set(c.id,{v:c.speed,x,z});
      // (Not one put on the road somewhere else.)
      if(w&&w.v-c.speed>3&&Math.hypot(w.x-x,w.z-z)<2)stops.push(`${c.kind} ${c.id} at ${(k/60).toFixed(1)} s: ${w.v.toFixed(1)} to ${c.speed.toFixed(1)} m/s, ${why.get(c.id)}`);
    }
  }
  return stops;
}

// A car at 20 mph was still the next instant, for one waiting at a line beside its way as much as for one in it: 17 times in these four minutes, once now (two that meet nose to nose
// are held apart by the last check, as they were).
it('everyday vehicles brake for what is in their way, and are not still from one instant to the next',async()=>{
  const stops=await dead('loughborough-1',14,4);
  expect(stops.length,stops.join('\n')).toBeLessThan(4);
},600_000);
