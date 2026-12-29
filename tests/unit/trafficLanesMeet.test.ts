import {expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {boxesOverlap} from '../../src/world/obstacles';
import goodmayesJson from '../../content/locations/goodmayes.json';

/**
 * Two roads that run into one at a narrow angle, the learner's car on one and another a little behind it on the other, faster. It looked for where the learner
 * would be straight on from where that pointed, and no further than the end of its own piece of road: .17 m off at 30 km/h (Tottenham 1, the A10).
 */
/** The two roads, the learner's car on its own way so far along it, and the other on the slip road so far from its end. */
const meeting=()=>{
  const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const road=(id:string,at:ReadonlyArray<readonly [number,number]>)=>({...structuredClone(like),id,name:id,oneway:true,speedLimitMph:30,ends:undefined,lanes:{...like.lanes,count:1,width:3.4},centreline:at.map(([x,z])=>({x,z}))});
  const place={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],
    roads:[road('own',[[0,150],[0,40],[4,0]]),road('slip',[[30,150],[12,40],[4,0]]),road('on',[[4,0],[4,-300]])],spawn:{position:{x:0,y:0,z:60},headingDeg:0}} as unknown as Location;
  type Driver=Record<string,unknown>&{car:Traffic['cars'][number];leg:{lane:number;lengths:number[]}};
  type Inside={drivers:Driver[];legOf(r:unknown,dir:1|-1,at:undefined,kind:string):Driver['leg'];place(d:Driver):void;location:Location};
  const line=[{x:0,z:150},{x:0,z:40},{x:4,z:0},{x:4,z:-300}],path:Array<{x:number;z:number}>=[];
  for(let i=1;i<line.length;i++){const a=line[i-1]!,b=line[i]!,n=Math.round(Math.hypot(b.x-a.x,b.z-a.z)/2);for(let k=0;k<n;k++)path.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n})}
  const sums=[0];for(let i=1;i<path.length;i++)sums.push(sums[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  const staged=(at:number,from:number,speed:number)=>{
    let s=at;const learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0},stand=()=>{let i=1;while(i<path.length-1&&sums[i]!<s)i++;const a=path[i-1]!,b=path[i]!,k=(s-sums[i-1]!)/(sums[i]!-sums[i-1]!);learner.pose={position:{x:a.x+(b.x-a.x)*k,y:0,z:a.z+(b.z-a.z)*k},heading:Math.atan2(b.x-a.x,a.z-b.z)}};stand();
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:1,ways:()=>[],keepClear:()=>[],learnerWay:()=>({path,s}),oncoming:true,careful:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const d=inside.drivers[0]!,leg=inside.legOf(inside.location.roads.find(r=>r.id==='slip')!,1,undefined,'car');
    Object.assign(d,{leg,next:null,upcoming:undefined,s:leg.lengths.at(-1)!-from,lat:leg.lane,waited:0});d.car.visible=true;d.car.speed=speed;inside.place(d);
    return {learner,car:d.car,step:()=>{s+=learner.speed/60;stand();traffic.fixedUpdate(1/60)}};
  };
  return staged;
};

it('one coming into the learner\'s lane from beside it keeps clear of the learner\'s car',()=>{
  const staged=meeting();
  /** The least room between the two (metres, up to 1), the car this far from the end of its road and this fast, the learner 30 m from it at 7 m/s. */
  const least=(from:number,speed:number)=>{
    const {learner,car:c,step}=staged(80,from,speed);learner.speed=7;
    let room=1;
    for(let t=0;t<14;t+=1/60){
      step();
      const p=c.pose.position,box=(pad:number)=>({id:'c',cx:p.x,cz:p.z,heading:c.pose.heading,halfW:c.halfWidth+pad,halfD:c.halfLength+pad});
      while(room>0&&boxesOverlap(box(room),{id:'l',cx:learner.pose.position.x,cz:learner.pose.position.z,heading:learner.pose.heading,halfW:.9,halfD:2.15}))room-=.02;
    }
    return Math.round(room*100)/100;
  };
  const close:string[]=[];
  for(let from=102;from<=116;from++)for(const speed of [7,7.5,8,8.5,9,9.5,10,10.5,11,12]){const room=least(from,speed);if(room<.4)close.push(`${from} m off at ${speed} m/s: ${room}`)}
  expect(close).toEqual([]);
},60_000);

/** By the look further on it stood 2 m further back, for good, and a question's own car behind it, short of its place: Isleworth 2, Fleming Way, 1,900 s; Callander 1. */
it('one coming up beside a learner who stands goes on as far as there is room',()=>{
  const staged=meeting(),back:string[]=[];
  for(const at of [140,141,142,143])for(const from of [60,45]){
    const {learner,car,step}=staged(at,from,8);
    for(let t=0;t<30;t+=1/60)step();
    // Where it stands, along the learner's way: the two roads leave room for it up to 137 m.
    const stands=at-(car.pose.position.z-learner.pose.position.z);if(stands<136.5)back.push(`the learner at ${at} m, it from ${from} m: ${stands.toFixed(1)}`);
  }
  expect(back).toEqual([]);
},60_000);
