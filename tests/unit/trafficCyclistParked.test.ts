import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {overlapDepth} from '../../src/world/obstacles';

// Belfast, a free drive: a cyclist by the kerb is in line with the cars parked there, and rode through one after another at 6.5 m/s.
// Gillingham: a bus did, through eight in a row.
it.each(['cycle','bus'] as const)('a %s in a free drive goes round a car parked at the kerb, not through it',async kind=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='chippenham-1')!),road=place.roads.find(r=>r.id==='woodlands-road-1491848944')!;
  const parked:Array<{x:number;z:number;heading:number;halfWidth:number;halfLength:number}>=[],learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const traffic=new Traffic(place,{count:1,buses:kind==='bus'?1:0,cycles:kind==='cycle'?1:0,busStops:[],parked,learner:()=>learner,seed:1,oncoming:false,careful:false,motorbikes:false,range:20_000});
  traffic.fixedUpdate(1/60);
  const inner=traffic as unknown as {drivers:Array<Record<string,unknown>&{s:number;car:Traffic['cars'][number]}>;legOf(road:object,dir:1|-1,at:undefined,kind:string):{lane:number};place(d:object):void;wayAt(d:object,s:number):{x:number;z:number;dir:{x:number;z:number}}};
  const d=inner.drivers[0]!,leg=inner.legOf(road,1,undefined,kind);
  expect(d.car.kind).toBe(kind);
  Object.assign(d,{leg,s:15,lat:leg.lane,next:null,upcoming:undefined,via:undefined,bend:undefined,backing:undefined,yieldTo:undefined,waited:0});
  d.car.speed=5;d.car.visible=true;inner.place(d);
  const w=inner.wayAt(d,40),car={x:w.x+w.dir.z*leg.lane,z:w.z-w.dir.x*leg.lane,heading:Math.atan2(w.dir.x,-w.dir.z),halfWidth:.9,halfLength:2.2};
  parked.push(car);d.parked=undefined;
  let deepest=-9;
  for(let k=0;k<25*60&&d.s<50;k++){
    traffic.fixedUpdate(1/60);
    const {position:p,heading}=d.car.pose;
    deepest=Math.max(deepest,overlapDepth({id:kind,cx:p.x,cz:p.z,heading,halfW:d.car.halfWidth,halfD:d.car.halfLength},{id:'parked',cx:car.x,cz:car.z,heading:car.heading,halfW:.9,halfD:2.2}));
  }
  expect(d.s,'on past it').toBeGreaterThan(48);
  expect(deepest,'into the parked car (metres; less than none: clear of it)').toBeLessThan(0);
},60_000);

// Leicester, Cannock Street, a free drive: one backing for the learner moved over to the kerb as it did, 1.8 m into a car parked there.
it('a car backing for the learner in a free drive does not move over into one parked beside it',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='chippenham-1')!),road=place.roads.find(r=>r.id==='woodlands-road-1491848944')!;
  const parked:Array<{x:number;z:number;heading:number;halfWidth:number;halfLength:number}>=[],learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,busStops:[],parked,learner:()=>learner,seed:1,oncoming:false,careful:false,motorbikes:false,range:20_000});
  traffic.fixedUpdate(1/60);
  const inner=traffic as unknown as {drivers:Array<Record<string,unknown>&{s:number;car:Traffic['cars'][number]}>;legOf(road:object,dir:1|-1,at:undefined,kind:string):{lane:number};place(d:object):void;wayAt(d:object,s:number):{x:number;z:number;dir:{x:number;z:number}}};
  const d=inner.drivers[0]!,leg=inner.legOf(road,1,undefined,'car');
  const spot=(s:number,left:number)=>{const w=inner.wayAt(d,s);return {x:w.x+w.dir.z*left,z:w.z-w.dir.x*left,heading:Math.atan2(w.dir.x,-w.dir.z)}};
  // (Out round the parked car, beside it, and the learner nose to nose with it.)
  Object.assign(d,{leg,s:40,lat:leg.lane-1.5,next:null,upcoming:undefined,via:undefined,bend:undefined,yieldTo:undefined,waited:0,backing:{for:'learner',moved:0}});
  d.car.speed=0;d.car.visible=true;inner.place(d);
  const car={...spot(39,leg.lane+.6),halfWidth:.9,halfLength:2.2},ahead=spot(45,leg.lane-1.2);
  parked.push(car);d.parked=undefined;learner.pose={position:{x:ahead.x,y:0,z:ahead.z},heading:ahead.heading+Math.PI};
  let deepest=-9,back=0;
  for(let k=0;k<3*60&&d.backing;k++){
    traffic.fixedUpdate(1/60);back=Math.max(back,40-d.s);
    const {position:p,heading}=d.car.pose;
    deepest=Math.max(deepest,overlapDepth({id:'car',cx:p.x,cz:p.z,heading,halfW:d.car.halfWidth,halfD:d.car.halfLength},{id:'parked',cx:car.x,cz:car.z,heading:car.heading,halfW:.9,halfD:2.2}));
  }
  expect(back,'back').toBeGreaterThan(1);
  expect(deepest,'into the parked car (metres; less than none: clear of it)').toBeLessThan(0);
},60_000);

// Leicester again: tucked in behind the parked car, it went on as the learner came by, moved out too late, and went over its corner, 1 m deep.
it('a car that backed behind a parked one in a free drive goes out round it once the learner is by',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='chippenham-1')!),road=place.roads.find(r=>r.id==='woodlands-road-1491848944')!;
  const parked:Array<{x:number;z:number;heading:number;halfWidth:number;halfLength:number}>=[],learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:3.5};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,busStops:[],parked,learner:()=>learner,seed:1,oncoming:false,careful:false,motorbikes:false,range:20_000});
  traffic.fixedUpdate(1/60);
  const inner=traffic as unknown as {drivers:Array<Record<string,unknown>&{s:number;car:Traffic['cars'][number]}>;legOf(road:object,dir:1|-1,at:undefined,kind:string):{lane:number};place(d:object):void;wayAt(d:object,s:number):{x:number;z:number;dir:{x:number;z:number}}};
  const d=inner.drivers[0]!,leg=inner.legOf(road,1,undefined,'car');
  const spot=(s:number,left:number)=>{const w=inner.wayAt(d,s);return {x:w.x+w.dir.z*left,z:w.z-w.dir.x*left,heading:Math.atan2(w.dir.x,-w.dir.z)}};
  // (Backed far enough, tucked in 3 m short of the parked car, the learner, which had stood there, coming by.)
  const back=()=>Object.assign(d,{leg,s:30,lat:leg.lane+.45,next:null,upcoming:undefined,via:undefined,bend:undefined,yieldTo:undefined,waited:0,backing:{for:'learner',moved:3.4}});
  back();d.car.speed=0;d.car.visible=true;
  const car={...spot(37.5,leg.lane+.45),halfWidth:.9,halfLength:2.2};parked.push(car);d.parked=undefined;
  let deepest=-9,at=36;
  for(let k=0;k<7*60;k++){back();inner.place(d);const l=spot(at,leg.lane-3.05);learner.pose={position:{x:l.x,y:0,z:l.z},heading:l.heading+Math.PI};learner.speed=0;traffic.fixedUpdate(1/60)}
  back();inner.place(d);learner.speed=3.5;
  for(let k=0;k<25*60&&d.s<45;k++){
    learner.speed=Math.min(9,learner.speed+2.3/60);at-=learner.speed/60;
    const l=spot(Math.max(0,at),leg.lane-3.05);learner.pose={position:{x:l.x,y:0,z:l.z},heading:l.heading+Math.PI};
    traffic.fixedUpdate(1/60);
    const {position:p,heading}=d.car.pose;
    deepest=Math.max(deepest,overlapDepth({id:'car',cx:p.x,cz:p.z,heading,halfW:d.car.halfWidth,halfD:d.car.halfLength},{id:'parked',cx:car.x,cz:car.z,heading:car.heading,halfW:.9,halfD:2.2}));
  }
  expect(d.s,'on past it').toBeGreaterThan(43);
  expect(deepest,'into the parked car (metres; less than none: clear of it)').toBeLessThan(0);
},60_000);
