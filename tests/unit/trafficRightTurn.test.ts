import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Pose} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import goodmayesJson from '../../content/locations/goodmayes.json';

// Tolworth 3, pattern 14: a cycle had made up its mind to turn right with the learner 50 m off, was held up behind another car, and
// turned four seconds later across the learner's bows, 9 m off at 11 m/s: touched.
describe('everyday traffic turning right off its road',()=>{
  const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const road=(id:string,at:ReadonlyArray<readonly [number,number]>)=>({...structuredClone(like),id,name:id==='side'?'side':'main',oneway:false,speedLimitMph:30,ends:undefined,centreline:at.map(([x,z])=>({x,z}))});
  const place={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],
    roads:[road('west',[[-200,0],[0,0]]),road('east',[[0,0],[200,0]]),road('side',[[0,0],[0,120]])],spawn:{position:{x:0,y:0,z:0},headingDeg:270}} as unknown as Location;
  type Leg={road:{id:string};lane:number;lengths:number[];points:Array<{x:number;z:number}>};
  type Inside={location:{roads:Array<{id:string}>};drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];leg:Leg;s:number}>;legOf(r:unknown,dir:1|-1):Leg;waysOn(l:Leg,kind:string):Array<{make():Leg}>;place(d:unknown):void};
  /** One going east, `short` of the junction, that has decided to turn right; held to walking pace for 2 s. The learner comes the other
   * way from `from` metres beyond, at `speed`. When it turned, how near the two came, and where the learner was. */
  const turn=(from:number,speed:number,short=7,count=1)=>{
    const learner={pose:{position:{x:from,y:0,z:1.6},heading:-Math.PI/2} as Pose,speed};
    const traffic=new Traffic(place,{count,buses:0,cycles:0,parked:[],learner:()=>learner,seed:1,careful:true,oncoming:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const set=(d:Inside['drivers'][number],leg:Leg,s:number)=>{
      const side=inside.waysOn(leg,'car').map(o=>o.make()).find(l=>l.road.id==='side');
      Object.assign(d,{leg,next:null,upcoming:side??undefined,via:undefined,bend:undefined,s,lat:leg.lane,waited:0,atLine:'going',signal:'right'});d.car.visible=true;d.car.speed=1.5;inside.place(d);
    };
    const west=inside.location.roads.find(r=>r.id==='west')!,d=inside.drivers[0]!,leg=([1,-1] as const).map(k=>inside.legOf(west,k)).find(l=>l.points.at(-1)!.x>l.points[0]!.x)!;
    set(d,leg,leg.lengths.at(-1)!-short);
    for(const o of inside.drivers.slice(1))o.car.visible=false;
    let near=Infinity,turned=NaN,learnerAt=NaN;
    for(let t=0;t<30;t+=1/60){
      learner.pose.position.x-=learner.speed/60;
      if(t<2)d.car.speed=Math.min(d.car.speed,1.5);
      traffic.fixedUpdate(1/60);
      const p=d.car.pose.position;
      near=Math.min(near,Math.hypot(Math.max(0,Math.abs(p.x-learner.pose.position.x)-2.15),Math.max(0,Math.abs(p.z-learner.pose.position.z)-.9)));
      if(Number.isNaN(turned)&&p.z>.5){turned=t;learnerAt=learner.pose.position.x}
      if(p.z>12)break;
    }
    return {near,turned,learnerAt};
  };
  it('looks again before it turns: the learner comes on from 60 m at 11 m/s, and is let by',()=>{
    for(const from of [70,60,50,45]){
      const r=turn(from,11);
      expect(r.turned,`${from} m: it turns`).toBeGreaterThan(0);
      expect(r.learnerAt,`${from} m: the learner past the junction by then`).toBeLessThan(-1);
    }
  });
  it('goes on with the learner a long way off, or standing there for it',()=>{
    expect(turn(190,5).learnerAt).toBeGreaterThan(60);
    const r=turn(20,0);
    expect(r.turned).toBeGreaterThan(0);
    expect(r.turned).toBeLessThan(15);
  });
});
