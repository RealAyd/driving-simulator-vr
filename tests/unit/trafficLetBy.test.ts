import {expect,it} from 'vitest';
import {gapBetween,loadScene} from './decisionDrive';
import {routesWanted} from './routesWanted';
import {Traffic} from '../../src/actors/traffic';
import {decisionPath} from '../../src/decision/plan';
import {pieceAt,routeSums} from '../../src/actors/routeSums';
import type {Road} from '../../src/contracts';

/**
 * Kings Hedges Drive, Cambridge, 6 m wide, cars parked on one side: two everyday cars met just past them, the learner behind one. The other backed to
 * let it by, and stood beside the parked cars, where there is no room for two; and the first waited for it to come out of there: 69 s, each letting
 * the other go first. One that backs goes on back to where there is room by it, and is not waited for there.
 */
type Leg={lane:number;lengths:number[];road:Road|null;dir:1|-1};
type Inside={drivers:Array<{car:Traffic['cars'][number];leg:Leg;s:number;lat:number}>;location:{roads:Road[]};legOf(r:Road,dir:1|-1,from:number,kind:string):Leg;place(d:unknown):void};
it('one that is let by goes, once the other has backed to where there is room by it',async()=>{
  const route=routesWanted('cambridge-brookmount-court-1')[0]!,{place,kerb,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,sums=routeSums(path);
  const at={x:-498.3,z:-317.5},heading=210/57.3;let s=0,least=Infinity;
  for(let k=1;k<sums.at(-1)!;k+=.5){
    const i=pieceAt(sums,k),a=path[i-1]!,b=path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1,t=(k-sums[i-1]!)/l;
    const far=Math.hypot(a.x+(b.x-a.x)*t-at.x,a.z+(b.z-a.z)*t-at.z)+(((b.x-a.x)*Math.sin(heading)-(b.z-a.z)*Math.cos(heading))/l>.7?0:9);
    if(far<least){least=far;s=k}
  }
  expect(least).toBeLessThan(1);
  const learner={pose:{position:{x:at.x,y:0,z:at.z},heading},speed:0};
  const traffic=new Traffic(place,{count:2,buses:0,cycles:0,busStops:[],parked:kerb,learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>({path,s}),oncoming:true,careful:true,motorbikes:false,range:400});
  const inside=traffic as unknown as Inside;
  traffic.fixedUpdate(1/60);
  const road=inside.location.roads.find(r=>r.id==='kings-hedges-drive-71491946')!;
  const put=(i:number,leg:Leg,at:number,lat:number)=>{const d=inside.drivers[i]!;Object.assign(d,{leg,next:null,upcoming:undefined,s:at,lat,waited:0,yieldTo:undefined,backing:undefined});d.car.visible=true;d.car.speed=0;inside.place(d);return d};
  const first=put(0,inside.legOf(road,-1,143,'car'),1,1.69),other=put(1,inside.legOf(road,1,60,'car'),76,1.95);
  // (Asked to make way, as one of a circle.)
  Object.assign(other,{backing:{for:first.car.id,moved:0,least:6}});
  const box=(d:typeof first)=>({x:d.car.pose.position.x,z:d.car.pose.position.z,heading:d.car.pose.heading,halfWidth:d.car.halfWidth,halfLength:d.car.halfLength});
  let near=Infinity,by=-1;
  for(let k=0;k<60*60&&by<0;k++){
    traffic.fixedUpdate(1/60);
    // (Set down nose to nose: from when they are apart.)
    if(k>300)near=Math.min(near,gapBetween(box(first),box(other)));
    // (Past each other along the road, and apart.)
    const p=first.car.pose,q=other.car.pose.position;
    if((q.x-p.position.x)*Math.sin(p.heading)-(q.z-p.position.z)*Math.cos(p.heading)<-5)by=k/60;
  }
  expect(first.car.visible&&other.car.visible).toBe(true);
  expect(by).toBeGreaterThan(0);expect(by).toBeLessThan(35);
  // (It went first, the learner behind it: the other still stands back before the parked cars.)
  expect(other.s).toBeLessThan(47);expect(near).toBeGreaterThan(.1);
},60_000);
