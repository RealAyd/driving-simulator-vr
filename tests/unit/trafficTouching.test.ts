import {expect,it} from 'vitest';
import {Traffic} from '../../src/actors/traffic';
import {overlapDepth} from '../../src/world/obstacles';
import type {Road} from '../../src/contracts';
import {openFreeDrive} from './freeDrivePlace';

/**
 * Rothesay, Gallowgate, one lane wide for both ways: the learner drove into an everyday car nose to nose, and the car, "creeping past",
 * drove on right through the learner's standing car. One already touching it may only move away from it.
 */
async function touching(o:{by:number;side:number;turned:number;leaves?:number;behind?:boolean}){
  const {place,kerb}=await openFreeDrive('Rothesay'),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0};
  const traffic=new Traffic(place,{count:o.behind?2:1,buses:0,cycles:0,parked:kerb,learner:()=>learner,seed:4,oncoming:true,motorbikes:false});
  type D=Record<string,unknown>&{car:Traffic['cars'][number];s:number;lat:number};
  const inside=traffic as unknown as {drivers:D[];location:{roads:Road[]};place(d:unknown):void;legOf(road:Road,dir:1|-1,at:undefined,kind:string):{lengths:number[]}};
  // (Out of the way while the first step puts everyone on the road; then set down on Gallowgate, coming the other way.)
  const road=inside.location.roads.find(r=>r.id==='gallowgate-26774850')!,mid=road.centreline[0]!;
  learner.pose={position:{x:mid.x,y:0,z:mid.z},heading:0};traffic.fixedUpdate(1/60);
  const leg=inside.legOf(road,1,undefined,'car'),put=(d:D,s:number)=>{Object.assign(d,{leg,next:null,upcoming:undefined,s,lat:0,backing:undefined,yieldTo:undefined,waited:0,faceOff:0});inside.place(d);d.car.visible=true;d.car.speed=1};
  const d=inside.drivers[0]!;put(d,28);if(o.behind)put(inside.drivers[1]!,28-6.2);
  const {position:p,heading:h}=d.car.pose,f={x:Math.sin(h),z:-Math.cos(h)},on=d.car.halfLength+2.15-o.by;
  learner.pose={position:{x:p.x+f.x*on-f.z*o.side,y:0,z:p.z+f.z*on+f.x*o.side},heading:h+Math.PI+o.turned};
  const depth=()=>overlapDepth({id:'car',cx:d.car.pose.position.x,cz:d.car.pose.position.z,heading:d.car.pose.heading,halfW:d.car.halfWidth,halfD:d.car.halfLength},
    {id:'learner',cx:learner.pose.position.x,cz:learner.pose.position.z,heading:learner.pose.heading,halfW:.9,halfD:2.15});
  const first=depth();let deepest=first,out:number|null=null;
  for(let k=0;k<60*60;k++){
    if(o.leaves&&k>o.leaves*60){learner.speed=-1.5;learner.pose={...learner.pose,position:{x:learner.pose.position.x+f.x/40,y:0,z:learner.pose.position.z+f.z/40}}}
    traffic.fixedUpdate(1/60);
    if(!d.car.visible){out??=k/60;break}
    deepest=Math.max(deepest,depth());
    if(depth()<=0)out??=k/60;
  }
  return {first,deepest,out};
}
for(const [name,o] of Object.entries({
  'nose to nose':{by:.1,side:.37,turned:0},
  'nose to nose, driven well into it':{by:1,side:.37,turned:0},
  'nose to nose, driven in so far that it is nearer out to the side':{by:1.7,side:.3,turned:0},
  'nose to nose, the learner standing askew':{by:.1,side:.3,turned:.4},
  'by the learner\'s side, its mirror in it':{by:1,side:1.7,turned:0},
  'side on, turned across the front of it':{by:1.2,side:.9,turned:-.9},
  'nose to nose, another close behind it':{by:.1,side:.37,turned:0,behind:true}
}))it(`${name}: no deeper into the learner's standing car, and out of it before long`,async()=>{
  const r=await touching(o);
  expect(r.first).toBeGreaterThan(0);
  expect(r.deepest).toBeLessThan(r.first+.02);
  expect(r.out).not.toBeNull();expect(r.out!).toBeLessThan(20);
},60_000);
it('and out of it at once where the learner backs off',async()=>{
  const r=await touching({by:.1,side:.37,turned:0,leaves:1});
  expect(r.deepest).toBeLessThan(r.first+.02);expect(r.out!).toBeLessThan(3);
},60_000);
