import {expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import goodmayesJson from '../../content/locations/goodmayes.json';

/**
 * A car at the end of a side road, the learner's car behind it; on the main road one stands, waiting for the learner to come by. The first gave way to that one,
 * that one waited for the learner, and the learner stood behind the first: over a minute (Warrington 2).
 */
it('a car does not give way to one that waits for the learner, the learner standing behind it',()=>{
  const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const road=(id:string,at:ReadonlyArray<readonly [number,number]>)=>({...structuredClone(like),id,name:id,oneway:false,speedLimitMph:30,ends:undefined,lanes:{...like.lanes,count:2,width:3.4},centreline:at.map(([x,z])=>({x,z}))});
  const place={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],
    roads:[road('main',[[-200,0],[0,0],[200,0]]),road('side',[[0,150],[0,0]])],spawn:{position:{x:0,y:0,z:60},headingDeg:0}} as unknown as Location;
  type Driver=Record<string,unknown>&{car:Traffic['cars'][number];leg:{lane:number;lengths:number[];points:Array<{x:number;z:number}>};why?:string};
  type Inside={drivers:Driver[];legOf(r:unknown,dir:1|-1,at:undefined,kind:string):Driver['leg'];place(d:Driver):void;location:Location};
  /** How long until the car at the line is out on the main road (40: it is not), the learner so far behind it (metres), at this speed. */
  const out=(behind:number,speed=0)=>{
    const learner={pose:{position:{x:-1.7,y:0,z:0},heading:0},speed};
    const path=Array.from({length:75},(_,i)=>({x:-1.7,z:150-i*2}));
    const traffic=new Traffic(place,{count:2,buses:0,cycles:0,parked:[],learner:()=>learner,seed:1,ways:()=>[],keepClear:()=>[],learnerWay:()=>({path,s:150-learner.pose.position.z}),oncoming:true,careful:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
    const roads=inside.location.roads,[first,other]=inside.drivers as [Driver,Driver];
    const put=(d:Driver,id:string,to:(l:Driver['leg'])=>boolean,s:number)=>{
      const r=roads.find(q=>q.id===id)!,leg=([1,-1] as const).map(k=>inside.legOf(r,k,undefined,'car')).find(to)!;
      Object.assign(d,{leg,next:null,s:s<0?leg.lengths.at(-1)!+s:s,lat:leg.lane});d.car.visible=true;d.car.speed=0;inside.place(d);
    };
    traffic.fixedUpdate(1/60);
    const north=(l:Driver['leg'])=>l.points.at(-1)!.z<l.points[0]!.z,west=(l:Driver['leg'])=>l.points.at(-1)!.x<l.points[0]!.x;
    put(first,'side',north,-9);Object.assign(first,{upcoming:([1,-1] as const).map(k=>inside.legOf(roads.find(q=>q.id==='main'),k,undefined,'car')).find(west),waited:0});
    learner.pose.position.z=first.car.pose.position.z+behind;
    for(let t=0;t<40;t+=1/60){
      put(other,'main',west,200-5);Object.assign(other,{why:'waiting for learner',waited:20});
      traffic.fixedUpdate(1/60);
      if(first.car.pose.position.z<3)return t;
    }
    return 40;
  };
  expect(out(7)).toBeLessThan(12);
  // (The learner not there yet, or on the move: it gives way as before.)
  expect(out(40)).toBeGreaterThan(20);
  expect(out(7,2)).toBeGreaterThan(20);
},60_000);
