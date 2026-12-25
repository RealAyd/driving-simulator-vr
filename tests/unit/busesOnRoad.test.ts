import {describe,expect,it} from 'vitest';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {routeParking,startRoads} from '../../src/decision/plan';
import {surfaceAt} from '../../src/world/roadGeometry';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {loadScene} from './decisionDrive';

/** Four buses in the traffic round a spot (the learner standing by it, off the road): seconds near it any is over the kerb.
 * (All the places: tools/centres/buses.mjs.) */
async function buses(id:string,spot:{x:number;z:number},beside:{x:number;z:number},seconds:number,near=45){
  const route=ALL_ROUTES.find(r=>r.id===id)!,{place,kerb}=await loadScene(route),parked=[...kerb,...routeParking(route)],lights=new TrafficSignals(place);
  const pose={position:{x:beside.x,y:0,z:beside.z},heading:0};
  const traffic=new Traffic(place,{count:16,buses:4,cycles:2,parked,learner:()=>({pose,speed:0}),signals:()=>lights.stops,ways:()=>[],oncoming:true,careful:true,motorbikes:false,range:180,offLimits:startRoads(place,route),seed:7});
  const on=(x:number,z:number)=>surfaceAt(place,x,z)?.kind==='carriageway';
  let seen=0,over=0;
  for(let k=0;k<seconds*30;k++){
    traffic.fixedUpdate(1/30);lights.fixedUpdate(1/30);
    if(k%6)continue;
    for(const b of traffic.cars){
      const p=b.pose.position,x=Math.sin(b.pose.heading),z=-Math.cos(b.pose.heading);
      if(b.kind!=='bus'||!b.visible||Math.hypot(p.x-spot.x,p.z-spot.z)>near)continue;
      seen+=.2;
      // (Its wheels, and its corners but for the .6 m that may swing out over a kerb.)
      if(([[2.8,1.1],[-2.8,1.1],[5.5,.67],[-5.5,.67]] as const).some(([a,c])=>[c,-c].some(s=>!on(p.x+x*a-z*s,p.z+z*a+x*s))))over+=.2;
    }
  }
  console.log(`BUSES ${id}: ${seen.toFixed(0)} s near, ${over.toFixed(1)} over a kerb`);
  return {seen,over};
}

describe('a bus is driven as a bus',()=>{
  it('its front is on the road where the road splits for a roundabout (Grangemouth 1, Beancross)',async()=>{
    const {seen,over}=await buses('grangemouth-1',{x:477.2,z:646.8},{x:447.5,z:665},240);
    expect(seen).toBeGreaterThan(20);
    expect(over/seen).toBeLessThan(.02);
  },120_000);
  it('goes wide round a corner, its back wheels on the road (Grangemouth 1, Union Road)',async()=>{
    const {seen,over}=await buses('grangemouth-1',{x:985,z:-731},{x:950,z:-700},240,20);
    expect(seen).toBeGreaterThan(10);
    expect(over/seen).toBeLessThan(.03);
  },120_000);
});
