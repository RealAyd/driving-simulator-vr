import {describe,expect,it} from 'vitest';
import {Traffic} from '../../src/actors/traffic';
import {zebraLines} from '../../src/actors/zebras';
import {boxesOverlap} from '../../src/world/obstacles';
import {pointAtAlong,roadHalfWidth} from '../../src/world/roadGeometry';
import {routesWanted} from './routesWanted';
import {loadScene} from './decisionDrive';

/** Everyday cars at a zebra: they wait at its line until whoever is on it is off it, on the far half too (Clacton 2, Old Road: one drove on over it). */
describe('a zebra with someone on it',()=>{
  it('no car drives over it, whichever half they are on; once they are off it, cars do',async()=>{
    const {place,kerb}=await loadScene(routesWanted('clacton-on-sea-2')[0]!);
    const crossing=place.crossings.find(c=>c.kind==='zebra'&&/^old-road/.test(c.roadId))!,road=place.roads.find(r=>r.id===crossing.roadId)!;
    const mid=pointAtAlong(road,crossing.along),half=roadHalfWidth(road),across=(k:number)=>({x:mid.x-mid.direction.z*k,z:mid.z+mid.direction.x*k});
    const stripes={id:'zebra',cx:mid.x,cz:mid.z,heading:Math.atan2(mid.direction.x,-mid.direction.z),halfW:half,halfD:crossing.width/2};
    // (The learner's car well off the road, close by: the traffic is brought in round it.)
    const learner={pose:{position:{...across(half+25),y:0},heading:0},speed:0};
    let person:{x:number;z:number}|null=null;
    const traffic=new Traffic(place,{count:26,parked:kerb,learner:()=>learner,seed:3,
      others:()=>person?[{id:'walker',pose:{position:{x:person.x,y:0,z:person.z},heading:0},speed:0,halfLength:.3,halfWidth:.3}]:[]});
    let waited=false;
    const over=(seconds:number,most=seconds,enough:(crossed:number)=>boolean=()=>waited)=>{
      waited=false;
      const before=new Set<string>(),seen=new Set<string>();
      for(let t=0;t<seconds||t<most&&!enough(seen.size);t+=1/30){
        traffic.fixedUpdate(1/30);
        waited||=traffic.reasons().some(r=>r.why==='zebra');
        for(const c of traffic.cars.filter(c=>c.visible)){
          const on=boxesOverlap(stripes,{id:c.id,cx:c.pose.position.x,cz:c.pose.position.z,heading:c.pose.heading,halfW:c.halfWidth,halfD:c.halfLength});
          // (Those on it, or too close to stop, as they step on to it are let off.)
          if(t<4){if(on)before.add(c.id)}
          else if(on&&!before.has(c.id))seen.add(c.id);
          else if(!on)before.delete(c.id);
        }
      }
      return seen.size;
    };
    // (Until more than two have: with some patterns only one or two come by in a minute.)
    expect(over(60,120,n=>n>2)).toBeGreaterThan(2);
    for(const k of [-half+.5,half-.5]){
      person=across(k);
      // (Until one has come and waited: with some patterns of traffic none comes near for a minute.)
      expect(over(30,120),`${k.toFixed(1)} m across`).toBe(0);
      // (While they are on it, not at the last moment only: by then there may be nobody near.)
      expect(waited,`${k.toFixed(1)} m across: someone waits`).toBe(true);
      person=null;
      expect(over(40),'gone').toBeGreaterThan(0);
    }
  },60000);

  it('each way has its line, short of the stripes, on its own side; an island in the middle parts them',async()=>{
    const {place}=await loadScene(routesWanted('clacton-on-sea-2')[0]!);
    for(const z of zebraLines(place)){
      const ahead=(d:number)=>({x:z.lane.x+Math.sin(z.heading)*d,z:z.lane.z-Math.cos(z.heading)*d});
      expect(z.taken(ahead(-2))).toBe(false);
      expect(z.taken(ahead(3))).toBe(true);
    }
  });
});
