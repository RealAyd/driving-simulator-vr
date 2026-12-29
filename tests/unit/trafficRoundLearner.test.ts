import {expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {Traffic,type TrafficOptions} from '../../src/actors/traffic';
import goodmayesJson from '../../content/locations/goodmayes.json';

/** A road west to east, one that comes up to it from the south and one that goes off it to the north, 28 m further west: the learner turns left out of the first, on to
 * the main road, and right into the second. */
const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
const road=(id:string,at:ReadonlyArray<readonly [number,number]>)=>({...structuredClone(like),id,name:id,oneway:false,speedLimitMph:30,ends:undefined,lanes:{...like.lanes,count:2,width:3.4},centreline:at.map(([x,z])=>({x,z}))});
const place={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],
  roads:[road('main',[[-200,0],[-30,0],[0,0],[200,0]]),road('from',[[0,150],[0,0]]),road('to',[[-30,0],[-30,-150]])],spawn:{position:{x:0,y:0,z:60},headingDeg:0}} as unknown as Location;
const path=(()=>{
  const line=[[-1.7,150],[-1.7,7],[-2.4,4.2],[-4.2,2.4],[-7,1.7],[-24,1.7],[-28.5,-.5],[-31.7,-6],[-31.7,-150]] as const,out:Array<{x:number;z:number}>=[];
  for(let i=1;i<line.length;i++){const [ax,az]=line[i-1]!,[bx,bz]=line[i]!,n=Math.max(1,Math.round(Math.hypot(bx-ax,bz-az)));for(let k=0;k<n;k++)out.push({x:ax+(bx-ax)*k/n,z:az+(bz-az)*k/n})}
  return out;
})();
const sums=[0];for(let i=1;i<path.length;i++)sums.push(sums[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
type Driver=Record<string,unknown>&{car:Traffic['cars'][number];s:number;leg:{lane:number;lengths:number[];points:Array<{x:number;z:number}>};why?:string};
type Inside={drivers:Driver[];legOf(r:unknown,dir:1|-1,at:undefined,kind:string):Driver['leg'];place(d:Driver):void;location:Location};
const west=(l:Driver['leg'])=>l.points.at(-1)!.x<l.points[0]!.x;
/** The learner standing at this point of the way, and somebody put on the main road: its middle at x, so far over from its lane. */
const staged=(count:number,at:(p:{x:number;z:number})=>boolean,turned=0,others?:TrafficOptions['others'])=>{
  const i=path.findIndex(at),p=path[i]!,q=path[i+1]!,learner={pose:{position:{x:p.x,y:0,z:p.z},heading:Math.atan2(q.x-p.x,p.z-q.z)+turned},speed:0};
  const traffic=new Traffic(place,{count,buses:0,cycles:0,parked:[],learner:()=>learner,seed:1,ways:()=>[],keepClear:()=>[{x:p.x,z:p.z,radius:9}],learnerWay:()=>({path,s:sums[i]!}),oncoming:true,careful:true,motorbikes:false,range:400,...(others?{others}:{})}),inside=traffic as unknown as Inside;
  traffic.fixedUpdate(1/60);
  const put=(d:Driver,to:(l:Driver['leg'])=>boolean,x:number,over=0,narrow=false)=>{
    const leg=([1,-1] as const).map(k=>inside.legOf(inside.location.roads.find(q=>q.id==='main')!,k,undefined,'car')).find(to)!,from=leg.points[0]!.x;
    if(narrow)leg.lane=0;
    Object.assign(d,{leg,next:null,s:Math.abs(x-from),lat:leg.lane+over});d.car.visible=true;d.car.speed=0;inside.place(d);
  };
  return {traffic,put,drivers:inside.drivers,learner};
};

/** Cumnock 3: the learner turning left behind two, the first of them behind another, that one letting the learner by. 78 s. */
it('one that lets the learner by goes when the learner, on a bend, stands for one that waits for it',()=>{
  const {traffic,put,drivers:[other,first]}=staged(2,p=>p.z<5) as unknown as {traffic:Traffic;put:(d:Driver,to:(l:Driver['leg'])=>boolean,x:number)=>void;drivers:[Driver,Driver]};
  put(other,l=>!west(l),-45);Object.assign(other,{yieldTo:{for:'learner',waited:0,tries:0},waited:0});
  let gone=40;
  for(let t=0;t<40&&gone===40;t+=1/60){
    put(first,west,-10);Object.assign(first,{why:`behind ${other.car.id}`,waited:9});
    traffic.fixedUpdate(1/60);
    if(other.car.pose.position.x>-15)gone=t;
  }
  expect(gone).toBeLessThan(20);
},60_000);

/** Durham 2: side by side at a junction, the two going opposite ways, the learner's car askew. On from there its corner came a hand's width nearer: it stood 69 s. */
it('one beside the learner\'s standing car, held off it, moves over and goes by',()=>{
  const out:string[]=[];
  for(const turned of [-.18,-.14,-.1])for(const over of [.8,.9,1,1.1]){
    const {traffic,put,drivers:[one],learner}=staged(1,p=>p.x<-14,turned) as unknown as {traffic:Traffic;put:(d:Driver,to:(l:Driver['leg'])=>boolean,x:number,over?:number,narrow?:boolean)=>void;drivers:[Driver];learner:{pose:{position:{x:number}}}};
    put(one,l=>!west(l),learner.pose.position.x-1,over,true);let gone=60;
    for(let t=0;t<60&&gone===60;t+=1/60){traffic.fixedUpdate(1/60);if(one.car.pose.position.x>learner.pose.position.x+6)gone=t}
    if(gone>20)out.push(`${turned} ${over}: ${gone.toFixed(0)} ${one.why}`);
  }
  expect(out).toEqual([]);
},60_000);

/** High Wycombe 1: a car backed for the question's own cyclist, who stood behind another, and that one, two on, waited for the one that had backed. 50 s. */
it('and one that lets a question\'s own road user by, so held up',()=>{
  /** When the one that waits is past the second road (40: it is not), the cyclist standing or coming on. */
  const goes=(speed:number)=>{
    const i=path.findIndex(p=>p.z<5),pose=(k:number)=>{const a=path[k]!,b=path[k+1]!;return {position:{x:a.x,y:0,z:a.z},heading:Math.atan2(b.x-a.x,a.z-b.z)}};
    const cyclist={id:'cyclist',pose:pose(i),speed,halfLength:.9,halfWidth:.3,ahead:()=>Array.from({length:40},(_,k)=>pose(i+1+k))};
    const {traffic,put,drivers:[other,first]}=staged(2,p=>p.z<60,0,()=>[cyclist]) as unknown as {traffic:Traffic;put:(d:Driver,to:(l:Driver['leg'])=>boolean,x:number)=>void;drivers:[Driver,Driver]};
    put(other,l=>!west(l),-45);Object.assign(other,{yieldTo:{for:'cyclist',waited:0},waited:0});
    for(let t=0;t<40;t+=1/60){
      put(first,west,-10);Object.assign(first,{why:`behind ${other.car.id}`,waited:9});
      traffic.fixedUpdate(1/60);
      if(other.car.pose.position.x>-15)return t;
    }
    return 40;
  };
  expect(goes(0)).toBeLessThan(20);
  expect(goes(2)).toBeGreaterThan(20);
},60_000);
