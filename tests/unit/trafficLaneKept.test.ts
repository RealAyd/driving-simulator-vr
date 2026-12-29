import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Pose} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import goodmayesJson from '../../content/locations/goodmayes.json';

// Glasgow Shieldhall, by Linthouse Road: a car came on to a one-way road of three lanes in the middle one, went over towards the left one where the learner
// drove, as far as it could, and stood so at the end; the learner, turning left there, swung its tail into it.
describe('everyday traffic come on to a road of several lanes with the learner in the lane it is given',()=>{
  const base=parseLocation(goodmayesJson),found=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const road=(id:string,count:number,at:ReadonlyArray<readonly [number,number]>)=>({...structuredClone(found),id,name:id,oneway:true,lanes:{...found.lanes,count,width:3.2},speedLimitMph:30,ends:undefined,centreline:at.map(([x,z])=>({x,z}))});
  const place={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],
    roads:[road('three',3,[[-200,0],[0,0]]),road('on',1,[[0,0],[200,0]])],spawn:{position:{x:-150,y:0,z:0},headingDeg:90}} as unknown as Location;
  type Leg={road:{id:string};lane:number;lengths:number[]};
  type Inside={location:{roads:Array<{id:string}>};drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];leg:Leg;s:number;lat:number}>;legOf(r:unknown,dir:1|-1):Leg;place(d:unknown):void};
  /** A car in the middle lane, given the left one; the learner in that, `ahead` metres on from it, both at 6 m/s, or nowhere near. How far left of the road's middle the car goes in 8 s, the most and at the end. */
  const drive=(ahead:number|null)=>{
    const learner={pose:{position:{x:ahead===null?-900:-170+ahead,y:0,z:-3.2},heading:Math.PI/2} as Pose,speed:ahead===null?0:6};
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:1,motorbikes:false,range:2000}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const d=inside.drivers[0]!,leg=inside.legOf(inside.location.roads.find(r=>r.id==='three'),1);
    Object.assign(d,{leg,next:null,upcoming:undefined,via:undefined,bend:undefined,s:30,lat:0,waited:0});d.car.visible=true;d.car.speed=6;inside.place(d);
    let most=0;
    for(let t=0;t<8;t+=1/60){if(ahead!==null)learner.pose.position.x=d.car.pose.position.x+ahead;traffic.fixedUpdate(1/60);most=Math.max(most,-d.car.pose.position.z)}
    return {given:leg.lane,most,end:-d.car.pose.position.z};
  };
  it('stays in the middle of the lane it is in while the learner is beside it, or just ahead or behind',()=>{
    for(const ahead of [-5,-2,0,2,5])expect(drive(ahead).most,`the learner ${ahead} m on`).toBeLessThan(.15);
  });
  it('goes over with nobody there',()=>{
    expect(drive(null).end).toBeGreaterThan(3);
  });
});
