import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Pose} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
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
  it('one in the way of it with seconds to spare goes on out of it, to where the two would meet (Stafford 2: it stopped where it was, and was driven into)',()=>{
    const far={pose:{position:{x:0,y:0,z:-900},heading:0},speed:0};
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>far,seed:1,ways:()=>[],learnerWay:()=>null,careful:true,range:400}) as unknown as Inside&{meetsWay(d:unknown,o:unknown):number};
    const d=traffic.drivers[0]!,leg=([1,-1] as const).map(dir=>traffic.legOf(traffic.location.roads[0],dir,undefined,'car')).find(l=>l.points.at(-1)!.x>l.points[0]!.x)!;
    Object.assign(d,{leg,next:null,s:200,lat:leg.lane});d.car.speed=3;traffic.place(d);
    // (The other way along the road, close by this car's lane, then off across the place this car is at: at 8 m/s, from this far on.)
    const from=(x:number)=>{
      const way:Pose[]=[];
      for(let q=x;q>5;q-=1.5)way.push({position:{x:q,y:0,z:.2},heading:-Math.PI/2});
      for(let k=0;k<7;k++)way.push({position:{x:4-k*1.2,y:0,z:.2-k*.9},heading:-Math.PI/2-.64});
      return traffic.meetsWay(d,{pose:way[0],speed:8,halfLength:2.2,halfWidth:.9,ahead:()=>way});
    };
    expect(from(40),'5 s off').toBeGreaterThan(5);
    expect(from(40)).toBeLessThan(20);
    expect(from(9),'at its nose').toBe(0);
  });
  it('one with only its tail left in the way of one coming on goes on out of it',()=>{
    // (As on the way out of a mini-roundabout, the other coming the other way to go round behind it, 22 m off: Tottenham 1.)
    const all=[1.4,1.8,2.2].map(z=>stage(0,0,[[22,z],[1.5,z],[-.7,z-1.4],[-1.5,z-3.5],[-1.5,-40]]));
    expect(all.map(r=>r.touched)).toEqual([0,0,0]);
  });
  it('one that will pull out round a parked car as it meets one coming the other way sees that before it does (Cumnock 4, Holmhead Road: in its lane till 24 m short of the parked car, and out into that one)',()=>{
    const far={pose:{position:{x:0,y:0,z:-900},heading:0},speed:0},parked:Array<{x:number;z:number;heading:number;halfWidth:number;halfLength:number}>=[];
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked,learner:()=>far,seed:1,ways:()=>[],learnerWay:()=>null,careful:true,range:400}) as unknown as Inside&{meetsWay(d:unknown,o:unknown):number};
    const d=traffic.drivers[0]!,leg=([1,-1] as const).map(dir=>traffic.legOf(traffic.location.roads[0],dir,undefined,'car')).find(l=>l.points.at(-1)!.x>l.points[0]!.x)!;
    Object.assign(d,{leg,next:null,s:200,lat:leg.lane});d.car.speed=8;traffic.place(d);
    // (The other one in its own lane, 45 m off, at 8 m/s.)
    const way:Pose[]=Array.from({length:40},(_,i)=>({position:{x:45-1.5*i,y:0,z:leg.lane},heading:-Math.PI/2}));
    const meets=()=>traffic.meetsWay(d,{pose:way[0],speed:8,halfLength:2.2,halfWidth:.9,ahead:()=>way});
    expect(meets(),'nothing parked').toBe(Infinity);
    const park=(x:number,z:number)=>parked.splice(0,1,{x,z,heading:Math.PI/2,halfWidth:.95,halfLength:2.2});
    park(28,-leg.lane-.3);
    expect(meets(),'parked in its lane').toBeLessThan(28);
    park(28,-leg.lane-4);
    expect(meets(),'parked off the road').toBe(Infinity);
    park(28,leg.lane+.6);
    expect(meets(),'parked on the other side').toBe(Infinity);
  });
  it('one that has backed out of its way, tucked in to the kerb, stands there for it (Bedford 3, Moorhen Way: it backed on, and out again round the next parked car, into the one going by)',()=>{
    const far={pose:{position:{x:0,y:0,z:-900},heading:0},speed:0};let way:Pose[]=[];
    const own={id:'own',pose:{position:{x:9,y:0,z:0},heading:-Math.PI/2} as Pose,speed:0,halfLength:2.2,halfWidth:.9,ahead:()=>way};
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>far,seed:1,ways:()=>[],learnerWay:()=>null,careful:true,range:400,others:()=>[own]}) as unknown as Inside&{afresh():void;backUp(d:unknown,l:unknown,dt:number):void};
    const d=traffic.drivers[0]!,leg=([1,-1] as const).map(dir=>traffic.legOf(traffic.location.roads[0],dir,undefined,'car')).find(l=>l.points.at(-1)!.x>l.points[0]!.x)!;
    // (The other comes along this far to the right of the kerb side it is at: nose to nose, 4 m between them.)
    const backs=(aside:number)=>{
      way=Array.from({length:20},(_,i)=>({position:{x:9-1.5*i,y:0,z:-leg.lane+aside},heading:-Math.PI/2}));own.pose=way[0]!;
      Object.assign(d,{leg,next:null,s:200,lat:leg.lane,yieldTo:undefined,backing:{for:'own',moved:1,extra:6}});traffic.place(d);traffic.afresh();
      traffic.backUp(d,far,1/60);
      return !!d.backing;
    };
    expect(backs(1.5),'still in its way').toBe(true);
    expect(backs(2.4),'clear of it').toBe(false);
    expect(d.yieldTo).toMatchObject({for:'own'});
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
