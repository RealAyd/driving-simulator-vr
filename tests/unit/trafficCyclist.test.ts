import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import goodmayesJson from '../../content/locations/goodmayes.json';

/** Brentwood 1, Warley Hill: a car went out round a cyclist who was waiting behind a bus at its stop, and stood beside them, .9 m over
 * the middle of the road, as the learner was told that the road was clear to turn into. */
describe('Everyday cars and a cyclist ahead of them',()=>{
  const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const main={...structuredClone(like),id:'main',name:'main',oneway:false,speedLimitMph:30,ends:undefined,centreline:[[-200,0],[0,0],[200,0]].map(([x,z])=>({x,z}))};
  const place={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],roads:[main],spawn:{position:{x:0,y:0,z:-60},headingDeg:180}} as unknown as Location;
  type Driver=Record<string,unknown>&{car:Traffic['cars'][number];leg:{lane:number;points:Array<{x:number;z:number}>};s:number;lat:number;dwell:number};
  type Inside={drivers:Driver[];legOf(r:unknown,dir:1|-1,at:undefined,kind:string):Driver['leg'];place(d:Driver):void;location:Location};
  /** A bus standing with its middle at `bus`, a cyclist at `cyclist` riding up behind it at 4 m/s, a car 45 m behind them at 11 m/s, all going
   * east: how far out over the middle of the road the car's side came, how far it was past the cyclist in the end, and whether it stood out there. */
  const drive=(bus:number,cyclist:number,seconds:number,lights?:{at:number;state:'red'|'green'},zebra?:number)=>{
    const learner={pose:{position:{x:0,y:0,z:-60},heading:Math.PI},speed:0};
    const traffic=new Traffic(zebra===undefined?place:{...place,crossings:[{id:'zebra',roadId:'main',kind:'zebra',along:zebra+200,width:3,giveWayOffset:1.5,zigzagMarks:8}]} as unknown as Location,{count:3,buses:1,cycles:1,parked:[],learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:400,...(lights?{signals:()=>[{id:'lights',state:lights.state,lane:{x:lights.at,z:0},heading:Math.PI/2} as never]}:{})}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const put=(kind:string,x:number,speed:number,dwell:number)=>{
      const d=inside.drivers.find(d=>d.car.kind===kind)!,leg=([1,-1] as const).map(dir=>inside.legOf(inside.location.roads[0],dir,undefined,kind)).find(l=>l.points.at(-1)!.x>l.points[0]!.x)!;
      Object.assign(d,{leg,next:null,s:x+200,lat:leg.lane,waited:0,dwell});d.car.visible=true;d.car.speed=speed;inside.place(d);
      return d;
    };
    put('bus',bus,0,999);
    const bike=put('cycle',cyclist,4,0),car=put('car',cyclist-45,11,0);
    let out=-Infinity,stoodOut=0;
    for(let k=0;k<seconds*60;k++){
      traffic.fixedUpdate(1/60);
      // (Going east its own side is the north, z below 0.)
      const over=car.car.pose.position.z+car.car.halfWidth;
      out=Math.max(out,over);if(over>.3&&car.car.speed<.3)stoodOut++;
    }
    return {out,stoodOut,past:car.car.pose.position.x-bike.car.pose.position.x};
  };
  it('one waiting behind a bus at its stop is not passed: no room to pull in',()=>{
    const r=drive(40,20,25);
    expect(r.stoodOut).toBe(0);expect(r.out).toBeLessThan(.1);expect(r.past).toBeLessThan(0);
  });
  // (Stafford 2, Doxey Road: cars pulled out round one at a red light in the middle of the road, stood beside them on the wrong side, and swung back in.)
  it('one waiting at a red light in the middle of a road is not passed, nor one coming up to it',()=>{
    for(const cyclist of [18,-10]){
      const r=drive(150,cyclist,25,{at:22,state:'red'});
      expect(r.stoodOut).toBe(0);expect(r.out).toBeLessThan(.1);expect(r.past).toBeLessThan(0);
    }
  });
  it('nor one coming up to a zebra, but one past it is',()=>{
    const near=drive(150,-10,8,undefined,22);
    expect(near.out).toBeLessThan(.1);expect(near.past).toBeLessThan(0);
    const over=drive(150,-30,18,undefined,-40);
    expect(over.out).toBeGreaterThan(.3);expect(over.past).toBeGreaterThan(5);
  });
  // (Southend 1, London Road: off round one 53 m short of red lights, it stood beside them there, out in the learner's way.)
  it('nor one riding up to a queue, or to red lights, too near to stop after',()=>{
    const queue=drive(45,-12,20);
    expect(queue.out).toBeLessThan(.1);expect(queue.stoodOut).toBe(0);
    const red=drive(150,-12,20,{at:36,state:'red'});
    expect(red.out).toBeLessThan(.1);expect(red.stoodOut).toBe(0);
  });
  it('one with the road clear ahead is',()=>{
    const r=drive(150,-60,16);
    expect(r.out).toBeGreaterThan(.3);expect(r.stoodOut).toBe(0);expect(r.past).toBeGreaterThan(5);
  });
});
