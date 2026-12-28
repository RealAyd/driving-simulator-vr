import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {overlapDepth,type Box} from '../../src/world/obstacles';

// Gloucester 4, Aylesbury 6: tucked in half a metre ahead of a parked car, one that backed to make room went back into that, 1.55 m.
it.each([['steers out round it first, then backs',false],['stays where it is with somebody beside it',true]] as const)('a car asked to back, one parked close behind it, %s',async(_,held)=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='chippenham-1')!),road=place.roads.find(r=>r.id==='woodlands-road-1491848944')!;
  const parked:Array<{x:number;z:number;heading:number;halfWidth:number;halfLength:number}>=[],learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const traffic=new Traffic(place,{count:2,buses:0,cycles:0,busStops:[],parked,learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:20_000});
  traffic.fixedUpdate(1/60);
  type Leg={lane:number;lengths:number[]};type Driver=Record<string,unknown>&{s:number;lat:number;car:{speed:number;visible:boolean;halfWidth:number;halfLength:number;pose:{position:{x:number;z:number};heading:number}}};
  const inner=traffic as unknown as {drivers:Driver[];legOf(road:object,dir:1|-1):Leg;place(d:object):void;wayAt(d:object,s:number):{x:number;z:number;dir:{x:number;z:number}}};
  const [d,other]=inner.drivers as [Driver,Driver],leg=inner.legOf(road,1),from=40;
  const stand=(o:Driver,s:number,lat:number)=>{Object.assign(o,{leg,s,lat,next:null,upcoming:undefined,via:undefined,bend:undefined,backing:undefined,yieldTo:undefined,waited:0,goes:undefined});o.car.speed=0;o.car.visible=true;inner.place(o)};
  stand(d,from,leg.lane+.45);
  const spot=(s:number,left:number)=>{const w=inner.wayAt(d,s);return {x:w.x+w.dir.z*left,z:w.z-w.dir.x*left,heading:Math.atan2(w.dir.x,-w.dir.z)}};
  const behind={...spot(from-d.car.halfLength-2.2-.5,leg.lane+.45),halfWidth:.9,halfLength:2.2};parked.push(behind);d.parked=undefined;
  // (The learner, come nose to nose with it.)
  const ahead=spot(from+7,leg.lane);learner.pose={position:{x:ahead.x,y:0,z:ahead.z},heading:ahead.heading+Math.PI};
  other.car.visible=false;
  d.backing={for:'learner',moved:0};
  const box=(c:Driver['car']):Box=>({id:'car',cx:c.pose.position.x,cz:c.pose.position.z,heading:c.pose.heading,halfW:c.halfWidth,halfD:c.halfLength});
  let deepest=-9,back=0;
  for(let k=0;k<3.5*60;k++){
    if(held){stand(other,from,leg.lane+.45-d.car.halfWidth-other.car.halfWidth-.06)}else other.car.visible=false;
    traffic.fixedUpdate(1/60);
    deepest=Math.max(deepest,overlapDepth(box(d.car),{id:'parked',cx:behind.x,cz:behind.z,heading:behind.heading,halfW:.9,halfD:2.2}));back=Math.max(back,from-d.s);
  }
  expect(deepest,'into the parked car (metres; less than none: clear of it)').toBeLessThan(held?-.25:0);
  if(!held)expect(back,'back, out past it').toBeGreaterThan(2);
},60_000);
