import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Pose} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import goodmayesJson from '../../content/locations/goodmayes.json';

// Chadderton 2, by Broadway: a queue at red lights stood across the point where a narrow one-way piece comes out, with no line there; the one coming
// out of it could not get by, and the learner stood behind that one for two minutes.
describe('everyday traffic queueing past a point where another road comes out',()=>{
  const base=parseLocation(goodmayesJson),found=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const road=(id:string,oneway:boolean,at:ReadonlyArray<readonly [number,number]>)=>({...structuredClone(found),id,name:undefined,oneway,lanes:{...found.lanes,count:oneway?1:2,width:3},speedLimitMph:30,ends:undefined,centreline:at.map(([x,z])=>({x,z}))});
  const place={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],
    roads:[road('both',false,[[-200,0],[0,0]]),road('on',true,[[0,0],[200,0]]),road('out',true,[[60,-90],[8,-13],[0,0]])],spawn:{position:{x:0,y:0,z:0},headingDeg:270}} as unknown as Location;
  type Leg={road:{id:string};lane:number;lengths:number[];points:Array<{x:number;z:number}>};
  type D=Record<string,unknown>&{car:Traffic['cars'][number];leg:Leg;s:number};
  type Inside={location:{roads:Array<{id:string}>};drivers:D[];mouths:Map<string,unknown>;legOf(r:unknown,dir:1|-1):Leg;waysOn(l:Leg,kind:string):Array<{make():Leg}>;place(d:unknown):void};
  /** One stands on `on`, its middle `stood` metres past the point; another comes up to the point behind it, and (`comes`) a third out of `out`. After 25 s: how far short of the point the nose of
   * the second is, and the least it was while the third was still to come out; and where that has got to. */
  const queue=(stood:number,comes:boolean)=>{
    const learner={pose:{position:{x:0,y:0,z:-900},heading:0} as Pose,speed:0};
    const traffic=new Traffic(place,{count:3,buses:0,cycles:0,parked:[],learner:()=>learner,seed:1,careful:true,motorbikes:false,range:2000}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);inside.mouths.clear();
    const leg=(id:string,to:number)=>{const r=inside.location.roads.find(q=>q.id===id)!;return (id==='both'?([1,-1] as const):([1] as const)).map(k=>inside.legOf(r,k)).find(l=>Math.abs(l.points.at(-1)!.x-to)<1)!};
    const set=(d:D,l:Leg,s:number,way:string|null,speed:number)=>{
      Object.assign(d,{leg:l,next:null,upcoming:way?inside.waysOn(l,'car').map(o=>o.make()).find(q=>q.road.id===way):undefined,via:undefined,bend:undefined,s,lat:l.lane,waited:0});d.car.visible=true;d.car.speed=speed;inside.place(d);
    };
    const [ahead,behind,out]=inside.drivers as [D,D,D],both=leg('both',0),down=leg('out',0);
    set(ahead,leg('on',200),stood,null,0);set(behind,both,both.lengths.at(-1)!-20,'on',6);
    if(comes)set(out,down,down.lengths.at(-1)!-35,'both',6);else out.car.visible=false;
    let short=Infinity,least=Infinity;
    for(let t=0;t<25;t+=1/60){ahead.car.speed=0;ahead.s=stood;ahead.waited=0;traffic.fixedUpdate(1/60);if(!comes)out.car.visible=false;
      short=-(behind.car.pose.position.x+behind.car.halfLength);if(out.car.pose.position.z<-1)least=Math.min(least,short);
    }
    return {short,least,out:out.car.pose.position};
  };
  it('leaves it open for one coming out, with no room beyond: that one gets by',()=>{
    for(const stood of [6,8,10]){
      const r=queue(stood,true);
      expect(r.least,`one standing ${stood} m past`).toBeGreaterThan(2.5);
      expect(r.out.x,`one standing ${stood} m past: out`).toBeLessThan(-12);
    }
  });
  it('goes on with room beyond, and leaves it open before anyone comes: by then it could not move any more',()=>{
    expect(queue(14,true).short).toBeLessThan(-6);
    expect(queue(6,false).short).toBeGreaterThan(2.5);expect(queue(6,false).short).toBeLessThan(6);
  });
});
