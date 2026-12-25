import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Pose} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {loadScene} from './decisionDrive';
import {ALL_ROUTES} from '../../src/decision/routes';
import {decisionPath} from '../../src/decision/plan';
import {boxesOverlap} from '../../src/world/obstacles';
import goodmayesJson from '../../content/locations/goodmayes.json';

/**
 * A question's own road users keep to their written ways and give way to nobody but the learner: everyday cars were run into by
 * them, or drove into them (Peterhead 1, Rotherham 1, Bletchley 1, Brentwood 2).
 */
describe('Everyday cars and a question\'s own road user',()=>{
  const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const road=(id:string,at:ReadonlyArray<readonly [number,number]>)=>({...structuredClone(like),id,name:id,oneway:false,speedLimitMph:30,ends:undefined,centreline:at.map(([x,z])=>({x,z}))});
  const place={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],
    roads:[road('main',[[-200,0],[0,0],[200,0]])],spawn:{position:{x:0,y:0,z:-60},headingDeg:180}} as unknown as Location;
  type Inside={drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];leg:{road:unknown;lane:number;lengths:number[];points:Array<{x:number;z:number}>};s:number;lat:number}>;legOf(r:unknown,dir:1|-1,at:undefined,kind:string):Inside['drivers'][number]['leg'];place(d:unknown):void;location:{roads:unknown[]}};
  /** One everyday car on the road, going east, `x` along it at `speed`; and a road user on the way given (x, z), at 9 m/s. */
  const stage=(x:number,speed:number,way:ReadonlyArray<readonly [number,number]>)=>{
    const cum=[0];for(let i=1;i<way.length;i++)cum.push(cum[i-1]!+Math.hypot(way[i]![0]-way[i-1]![0],way[i]![1]-way[i-1]![1]));
    const at=(s:number):Pose=>{let i=1;while(i<way.length-1&&cum[i]!<s)i++;const [ax,az]=way[i-1]!,[bx,bz]=way[i]!,k=(s-cum[i-1]!)/(cum[i]!-cum[i-1]!);return {position:{x:ax+(bx-ax)*k,y:0,z:az+(bz-az)*k},heading:Math.atan2(bx-ax,-(bz-az))}};
    let gone=0;const end=cum.at(-1)!,V=9;
    const other=()=>({id:'own',pose:at(Math.min(gone,end)),speed:gone<end?V:0,halfLength:2.2,halfWidth:.9,ahead:()=>Array.from({length:30},(_,i)=>gone+1.5*(i+1)).filter(s=>s<=end).map(at)});
    const learner={pose:{position:{x:0,y:0,z:-60},heading:Math.PI},speed:0};
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:400,others:()=>[other()]}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const d=inside.drivers[0]!;
    const leg=([1,-1] as const).map(dir=>inside.legOf(inside.location.roads[0],dir,undefined,'car')).find(l=>l.points.at(-1)!.x>l.points[0]!.x)!;
    Object.assign(d,{leg,next:null,s:x+200,lat:leg.lane,waited:0});d.car.visible=true;d.car.speed=speed;inside.place(d);
    let touched=0,least=Infinity;
    for(let k=0;k<12*60;k++){
      gone+=V/60;traffic.fixedUpdate(1/60);
      const c=d.car,q=other(),b=(p:Pose,id:string,halfW:number,halfD:number)=>({id,cx:p.position.x,cz:p.position.z,heading:p.heading,halfW,halfD});
      if(c.visible&&boxesOverlap(b(c.pose,'car',c.halfWidth,c.halfLength),b(q.pose,'own',.9,2.2)))touched++;
      least=Math.min(least,c.pose.position.x);
    }
    return {touched,x:d.car.pose.position.x,least,lane:-d.leg.lane};
  };

  it('one crossing its road at a slant, nearly head on, is waited for',()=>{
    // (From its own side over to this car's, to pull up there: as the van on London Road.)
    // (From further on, at -60, it is too near when the other's way across first shows.)
    const touched=[-105,-100,-95,-90,-85,-80,-75,-70,-65].filter(x=>stage(x,12,[[60,1.8],[10,1.8],[-4,-2.2],[-14,-2.4]]).touched>0);
    expect(touched).toEqual([]);
  });
  it('one standing with its nose a little in the way of one going by eases back out of it',()=>{
    // (As at the mouth of a roundabout, the way round passing over its nose.)
    const r=stage(0,0,[[2.8,15],[2.8,-40]]);
    expect(r.touched).toBe(0);
    expect(r.least).toBeLessThan(-.05);
    // And then it goes on.
    expect(r.x).toBeGreaterThan(10);
  });
});

/** Larne 1, Donaghy's Lane: a car came up to the line of the lane as the learner turned into it, sharp left, and was clipped at the corner. */
it('a car comes up to a line only as far as the learner turning in beside it leaves room',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='larne-1')!,{place,kerb,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!;
  const cum=[0];for(let i=1;i<path.length;i++)cum.push(cum[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  const poseAt=(s:number):Pose=>{let i=1;while(i<path.length-1&&cum[i]!<s)i++;const a=path[i-1]!,b=path[i]!,k=(s-cum[i-1]!)/((cum[i]!-cum[i-1]!)||1);return {position:{x:a.x+(b.x-a.x)*k,y:0,z:a.z+(b.z-a.z)*k},heading:Math.atan2(b.x-a.x,-(b.z-a.z))}};
  // Where it turns in off Ballyboley Road, the first time.
  const from=cum[path.findIndex(p=>Math.hypot(p.x+507.3,p.z-262.3)<1.5)]!;
  type Leg={lane:number;lengths:number[];points:Array<{x:number;z:number}>};
  const touched:number[]=[];
  for(const back of [6,8,10,12,14]){
    let s=from;const learner={pose:poseAt(s),speed:2.5};
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:kerb,learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>({path,s}),oncoming:true,careful:true,motorbikes:false,range:400});
    const inside=traffic as unknown as {drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number]}>;legOf(r:unknown,dir:1|-1,at:undefined,kind:string):Leg;place(d:unknown):void;location:{roads:Array<{id:string}>}};
    traffic.fixedUpdate(1/60);
    const d=inside.drivers[0]!,lane=inside.location.roads.find(r=>r.id==='donaghy-s-lane-39661663');
    // Out along the lane, towards the learner.
    const leg=([1,-1] as const).map(dir=>inside.legOf(lane,dir,undefined,'car')).find(l=>Math.hypot(l.points.at(-1)!.x+516,l.points.at(-1)!.z-265)<8)!;
    Object.assign(d,{leg,next:null,s:leg.lengths.at(-1)!-back,lat:leg.lane,waited:0});d.car.visible=true;d.car.speed=3;inside.place(d);
    let hit=false;
    for(let k=0;k<7*60&&!hit;k++){
      s+=2.5/60;learner.pose=poseAt(s);traffic.fixedUpdate(1/60);
      const c=d.car,p=c.pose.position,l=learner.pose;
      hit=c.visible&&boxesOverlap({id:'car',cx:p.x,cz:p.z,heading:c.pose.heading,halfW:c.halfWidth,halfD:c.halfLength},{id:'learner',cx:l.position.x,cz:l.position.z,heading:l.heading,halfW:.9,halfD:2.15});
    }
    if(hit)touched.push(back);
  }
  expect(touched).toEqual([]);
},60_000);
