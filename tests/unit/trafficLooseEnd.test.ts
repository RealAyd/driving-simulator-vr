import {describe,expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {routeParking} from '../../src/decision/plan';
import type {Road} from '../../src/contracts';

type Leg={lane:number;lengths:number[];points:{x:number;z:number}[];road:Road|null;dir:1|-1;exit?:{road:Road;dir:1|-1}};
type Driver=Record<string,unknown>&{car:Traffic['cars'][number];leg:Leg;s:number;upcoming?:Leg|null};
type Inside={drivers:Driver[];location:{roads:Road[]};legOf(road:Road,dir:1|-1,from:number|undefined,kind:string):Leg;place(d:Driver):void};

/**
 * Stafford 2, Pans Road: a link of 20 m between its two carriageways, which our map cuts off just past the far one. Cars that turn into it stand at its
 * end; another that had chosen it too waited for that place out on Pans Road, 130 s, the learner and ten more behind it.
 */
describe('a turning a few metres long that leads nowhere',()=>{
  const PANS='pans-road-292002044',LINK='tertiary-886332977';
  const stage=async(count:number)=>{
    const route=ALL_ROUTES.find(r=>r.id==='stafford-2')!,{place,kerb}=await loadScene(route);
    // (The learner in sight of it, so that nobody parked there goes.)
    const learner={pose:{position:{x:120,y:0,z:-100},heading:2},speed:0};
    const traffic=new Traffic(place,{count,buses:0,cycles:0,parked:[...kerb,...routeParking(route)],learner:()=>learner,seed:3,ways:()=>[],oncoming:true,careful:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const road=(id:string)=>inside.location.roads.find(r=>r.id===id)!,off=()=>{for(let k=0;k<400;k++){const l=inside.legOf(road(PANS),1,undefined,'car');if(l.exit?.road.id===LINK)return l}throw new Error('nobody turns off there')};
    const put=(d:Driver,leg:Leg,s:number,speed:number)=>{Object.assign(d,{leg,next:null,upcoming:undefined,signal:undefined,deadEnd:undefined,s,lat:leg.lane,backing:undefined,yieldTo:undefined,waited:0,dwell:0});d.car.visible=true;d.car.speed=speed;inside.place(d)};
    return {traffic,inside,road,off,put};
  };
  it('is passed by one on its way there, once another stands in it',async()=>{
    const {traffic,inside,road,off,put}=await stage(2),[first,second]=inside.drivers as [Driver,Driver],way=off();
    put(first,inside.legOf(road(LINK),1,undefined,'car'),6,0);
    put(second,way,way.lengths.at(-1)!-50,9);
    let stood=0,far=-Infinity;
    for(let k=0;k<20*60&&second.car.visible;k++){traffic.fixedUpdate(1/60);if(second.car.speed<.2)stood+=1/60;far=Math.max(far,second.car.pose.position.x)}
    expect(first.car.visible&&first.leg.road?.id,'the first still there').toBe(LINK);
    expect(stood).toBeLessThan(1);
    expect(far,'on along Pans Road').toBeGreaterThan(215);
  },60_000);
  it('and not chosen while another is on its way into it',async()=>{
    const {inside,road,off,put}=await stage(1),way=off();
    put(inside.drivers[0]!,way,10,9);
    for(let k=0;k<200;k++)expect(inside.legOf(road(PANS),1,undefined,'car').exit?.road.id).not.toBe(LINK);
  },60_000);
});
