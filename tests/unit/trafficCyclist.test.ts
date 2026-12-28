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
  const drive=(bus:number,cyclist:number,seconds:number)=>{
    const learner={pose:{position:{x:0,y:0,z:-60},heading:Math.PI},speed:0};
    const traffic=new Traffic(place,{count:3,buses:1,cycles:1,parked:[],learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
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
  it('one with the road clear ahead is',()=>{
    const r=drive(150,-60,16);
    expect(r.out).toBeGreaterThan(.3);expect(r.stoodOut).toBe(0);expect(r.past).toBeGreaterThan(5);
  });
  it('one is not passed with the learner coming round the bend ahead',()=>{
    // West to east as far as x 0, then round to the south on a circle of 45 m; the learner comes the other way round it at 8 m/s.
    const R=45,arc=Array.from({length:19},(_,i)=>{const a=i/18*Math.PI/2;return {x:R*Math.sin(a),z:R-R*Math.cos(a)}});
    const bent={...main,centreline:[{x:-200,z:0},...arc,{x:R,z:R+200}]};
    const at=(back:number)=>{
      // (So far back along the road from x 0, 1.7 m to its own side.)
      const a=Math.min(Math.PI/2,Math.max(0,back/R)),x=back<0?back:R*Math.sin(a),z=(back<0?0:R-R*Math.cos(a))+Math.max(0,back-R*Math.PI/2),dir={x:-Math.cos(a),z:-Math.sin(a)};
      return {position:{x:x+dir.z*1.7,y:0,z:z-dir.x*1.7},heading:Math.atan2(dir.x,-dir.z)};
    };
    /** How far over the middle its side is, near and at the meeting (nobody coming: at all), and how near their middles come. */
    const met=(from:number|null)=>{
      const learner={pose:from===null?{position:{x:0,y:0,z:-90},heading:0}:at(from),speed:from===null?0:8};
      const traffic=new Traffic({...place,roads:[bent]} as unknown as Location,{count:2,buses:0,cycles:1,parked:[],learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
      traffic.fixedUpdate(1/60);
      const put=(kind:string,x:number,speed:number)=>{
        const d=inside.drivers.find(d=>d.car.kind===kind)!,leg=([1,-1] as const).map(dir=>inside.legOf(inside.location.roads[0],dir,undefined,kind)).find(l=>l.points.at(-1)!.x>l.points[0]!.x)!;
        Object.assign(d,{leg,next:null,s:x+200,lat:leg.lane,waited:0,dwell:0});d.car.visible=true;d.car.speed=speed;inside.place(d);
        return d;
      };
      put('cycle',-45,4);const car=put('car',-75,11);
      let out=-Infinity,near=Infinity;
      for(let k=0;k<60*9;k++){
        if(from!==null)learner.pose=at(from-8*k/60);
        traffic.fixedUpdate(1/60);
        const p=car.car.pose.position,l=learner.pose.position,d=Math.hypot(p.x-l.x,p.z-l.z);
        if(p.x<0&&(from===null||d<20&&d<=near))out=Math.max(out,p.z+car.car.halfWidth);
        near=Math.min(near,d);
      }
      return {out,near};
    };
    expect(met(null).out).toBeGreaterThan(.3);
    const r=met(50);
    expect(r.out).toBeLessThan(.1);expect(r.near).toBeGreaterThan(3.2);
  });
});
