import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {sampleRoad} from '../../src/world/roadGeometry';

/** The learner's car stands at (x, z) in Durham 2's town: how many of the two cyclists come in round it within a minute, and the roads' limits there. */
async function cyclistsAt(x:number,z:number){
  const route=ALL_ROUTES.find(r=>r.id==='durham-2')!,{place}=await loadScene(route),learner={pose:{position:{x,y:0,z},heading:0},speed:0};
  const traffic=new Traffic(place,{count:2,buses:0,cycles:2,parked:[],learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:180});
  const seen=new Set<string>();
  for(let t=0;t<60;t+=1/20){traffic.fixedUpdate(1/20);for(const c of traffic.cars)if(c.visible)seen.add(c.id)}
  return {seen:seen.size,slow:place.roads.filter(r=>sampleRoad(r,x,z).distance<160&&(r.speedLimitMph??30)<=30).length};
}
// Every road round the car on the A167 is over 30: with nowhere of theirs near, cyclists were put on that, and one rode along it at 12 mph in
// front of the learner's car for minutes.
it('a cyclist is brought in only where there is a road of 30 or less near the car',async()=>{
  expect(await cyclistsAt(905,1262)).toEqual({seen:0,slow:0});
  const town=await cyclistsAt(96,-1684);
  expect(town.slow).toBeGreaterThan(0);expect(town.seen).toBe(2);
},60_000);
