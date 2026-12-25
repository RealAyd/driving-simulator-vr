import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';

/**
 * Everyday traffic goes on through a junction kept clear for a question only when its way there never comes near the learner's. One
 * with no way on found at the junction was taken for one that stops there and meets nobody: let in, it chose its way in the middle
 * and stood there as the question was asked (Pembroke Dock 2, the western crossing; Warrington 2, Northway roundabout).
 */
it('one with no way on found is not let into a junction kept clear, and is once it has one that meets nobody',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='pembroke-dock-2')!),far={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const zones:Array<{x:number;z:number;radius:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>far,seed:4,ways:()=>[],keepClear:()=>zones,learnerWay:()=>null,careful:true,oncoming:true,range:20_000}) as unknown as
    {drivers:Array<Record<string,unknown>&{leg:{road:unknown;points:Array<{x:number;z:number}>;lengths:number[]}}>;choose:(...a:unknown[])=>unknown;goesOn(d:unknown,l:unknown):boolean};
  const d=traffic.drivers.find(q=>q.leg.road)!,end=d.leg.points.at(-1)!,choose=traffic.choose.bind(traffic);
  Object.assign(d,{s:Math.max(0,d.leg.lengths.at(-1)!-40),upcoming:undefined,goes:undefined});
  zones.push({...end,radius:15});
  traffic.choose=()=>null;
  expect(traffic.goesOn(d,far)).toBe(false);
  // (Asked again as it comes on, and found one.)
  traffic.choose=(...a)=>{zones.length=0;const to=choose(...a);zones.push({...end,radius:15});return to};
  d.goes=undefined;
  expect(traffic.goesOn(d,far)).toBe(true);
  expect(d.upcoming).toBeTruthy();
},60_000);

it('its way is known past the short pieces a mini-roundabout is drawn in (Pembroke Dock 2, Tremeyrick Street)',async()=>{
  type P={x:number;z:number};type Leg={road:unknown;points:P[];lengths:number[];then?:Leg};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='pembroke-dock-2')!),far={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const zones:Array<P&{radius:number}>=[],ways:Array<P&{t:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>far,seed:4,ways:()=>ways,keepClear:()=>zones,learnerWay:()=>null,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:Array<{oneway?:boolean}>};drivers:Array<Record<string,unknown>&{leg:Leg}>;probe(r:unknown,dir:1|-1):Leg;waysOn(l:Leg,kind:string):Array<{make():Leg}>;choose:()=>unknown;goesOn(d:unknown,l:unknown):boolean};
  // A road, a short piece of one after it (inside the circle, end and all), and one after that.
  const three=traffic.location.roads.flatMap(r=>(r.oneway?[1] as const:[1,-1] as const).map(dir=>traffic.probe(r,dir))).filter(l=>l.lengths.at(-1)!>50).flatMap(first=>traffic.waysOn(first,'car').map(o=>o.make())
    .filter(piece=>piece.lengths.at(-1)!<20).flatMap(piece=>traffic.waysOn(piece,'car').map(o=>({first,piece,last:o.make()})))).find(w=>w.last.lengths.at(-1)!>40)!;
  const d=traffic.drivers[0]!,end=three.piece.points.at(-1)!,on=three.last.points[Math.floor(three.last.points.length/2)]!;
  zones.push({...end,radius:26});
  Object.assign(d,{leg:three.first,s:three.first.lengths.at(-1)!-10,upcoming:three.piece,next:null,via:undefined,goes:undefined,red:false});
  traffic.choose=()=>three.last;
  expect(traffic.goesOn(d,far)).toBe(true);
  // (The learner's way crosses the last of them.)
  ways.push(...[-2,0,2].map(k=>({x:on.x+k,z:on.z,t:0})));
  Object.assign(d,{goes:undefined});
  expect(traffic.goesOn(d,far)).toBe(false);
},60_000);

it('one whose ways on are closed for now does not turn up a dead end instead (Swindon 2: parked on the learner\'s way back into the centre)',async()=>{
  type P={x:number;z:number};type Way={road:{id:string;centreline:P[]};dir:1|-1};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='swindon-2')!),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0};
  const zones:Array<P&{radius:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,keepClear:()=>zones,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:Array<{oneway?:boolean}>};afresh():void;probe(r:unknown,dir:1|-1):{points:P[]};waysOn(l:unknown,kind:string):Way[];keepsGoing(r:unknown,dir:1|-1):boolean;closedTo(r:unknown,dir:1|-1):boolean;choose(l:unknown,kind:string,q:unknown):{road:{id:string}}|null};
  let met=0;
  for(const r of traffic.location.roads)for(const dir of r.oneway?[1] as const:[1,-1] as const){
    const leg=traffic.probe(r,dir),ways=traffic.waysOn(leg,'car'),on=ways.filter(w=>traffic.keepsGoing(w.road,w.dir)),dead=ways.filter(w=>!on.includes(w));
    if(!on.length||!dead.length)continue;
    zones.splice(0,zones.length,...on.map(w=>({...(w.dir>0?w.road.centreline.at(-1)!:w.road.centreline[0]!),radius:1})));traffic.afresh();
    if(dead.some(w=>traffic.closedTo(w.road,w.dir)))continue;
    const end=leg.points.at(-1)!;learner.pose.position={x:end.x+10,y:0,z:end.z};
    met++;
    expect(on.map(w=>w.road.id),r.oneway?'one way':'').toContain(traffic.choose(leg,'car',learner)!.road.id);
  }
  expect(met).toBeGreaterThan(0);
},60_000);

it('a circle past the end of the road one is on is seen in time to stop (Stafford 2, Broad Eye: in it at 9 m/s, and there at the question)',async()=>{
  type P={x:number;z:number};type Leg={points:P[];lengths:number[]};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='stafford-2')!),far={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const zones:Array<P&{radius:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>far,seed:4,keepClear:()=>zones,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:Array<{oneway?:boolean}>};drivers:Array<Record<string,unknown>>;probe(r:unknown,dir:1|-1):Leg;waysOn(l:Leg,kind:string):Array<{make():Leg}>;toQuiet(d:unknown,reach:number):number};
  const {first,next}=traffic.location.roads.flatMap(r=>(r.oneway?[1] as const:[1,-1] as const).map(dir=>traffic.probe(r,dir))).filter(l=>l.lengths.at(-1)!>50)
    .flatMap(first=>traffic.waysOn(first,'car').map(o=>({first,next:o.make()}))).find(w=>w.next.lengths.at(-1)!>50)!;
  const i=next.lengths.findIndex(l=>l>25),d=traffic.drivers[0]!;
  zones.push({...next.points[i]!,radius:5});
  Object.assign(d,{leg:first,s:first.lengths.at(-1)!-10,lat:0,upcoming:next,next:null,via:undefined});
  const off=traffic.toQuiet(d,50);
  expect(off).toBeGreaterThan(20);
  expect(off).toBeLessThan(10+next.lengths[i]!+5);
},60_000);

it('one only asked for room is never gone from where the learner sees it, however often; as a last resort it is (Pembroke Dock 2: three gone in view)',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='pembroke-dock-2')!),learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,careful:true,oncoming:true,range:20_000}),car=traffic.cars[0]!;
  car.visible=true;learner.pose.position={x:car.pose.position.x+10,y:0,z:car.pose.position.z};
  for(let k=0;k<3;k++)traffic.retire(car.id,false);
  expect(car.visible).toBe(true);
  traffic.retire(car.id);
  expect(car.visible).toBe(false);
  car.visible=true;learner.pose.position={x:9000,y:0,z:9000};
  traffic.retire(car.id,false);
  expect(car.visible,'out of sight').toBe(false);
},60_000);

it("face to face with a scenario's own car it holds up, one backs for it, in sight as it is (Guildford 1, Moorfield Road: each stood for the other)",async()=>{
  type P={x:number;z:number};type Leg={points:P[];lengths:number[];lane:number};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='guildford-1')!),learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const own={id:'white-car',pose:{position:{x:0,y:0,z:0},heading:0},speed:0,halfLength:2.15,halfWidth:.9,ahead:()=>[]};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,careful:true,oncoming:true,range:20_000,others:()=>[own]}) as unknown as
    {location:{roads:unknown[]};drivers:Array<Record<string,unknown>&{s:number;car:{id:string;visible:boolean;speed:number;pose:{position:P;heading:number}}}>;probe(r:unknown,dir:1|-1):Leg;place(d:unknown):void;fixedUpdate(dt:number):void;retire(id:string,inView?:boolean,by?:string):void};
  const d=traffic.drivers[0]!,leg=traffic.location.roads.map(r=>traffic.probe(r,1)).find(l=>l.lengths.at(-1)!>90)!;
  Object.assign(d,{leg,s:45,lat:leg.lane,next:null,upcoming:undefined,via:undefined,bend:undefined,waited:0,goes:undefined});d.car.speed=0;d.car.visible=true;traffic.place(d);
  const {position:p,heading:h}=d.car.pose;
  own.pose={position:{x:p.x+Math.sin(h)*7,y:0,z:p.z-Math.cos(h)*7},heading:h+Math.PI};
  learner.pose={position:{x:p.x+Math.sin(h)*14,y:0,z:p.z-Math.cos(h)*14},heading:h+Math.PI};
  traffic.retire(d.car.id,true,'white-car');
  for(let i=0;i<180;i++)traffic.fixedUpdate(1/60);
  // (Asked again while it does, it is not gone.)
  traffic.retire(d.car.id,true,'white-car');
  expect(d.car.visible).toBe(true);
  expect(d.s).toBeLessThan(42);
},60_000);

it('one just on to a road backs on over the way it came, and drives on the same way after (Brentwood 1, King\'s Road: a bus with half a metre behind it)',async()=>{
  type P={x:number;z:number};type Leg={road:unknown;points:P[];lengths:number[];lane:number};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='guildford-1')!),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0};
  const own={id:'white-car',pose:{position:{x:0,y:0,z:0},heading:0},speed:0,halfLength:2.15,halfWidth:.9,ahead:()=>[]};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,careful:true,oncoming:true,range:20_000,others:()=>[own]}) as unknown as
    {location:{roads:Array<{oneway?:boolean}>};drivers:Array<Record<string,unknown>&{s:number;leg:Leg;car:{id:string;visible:boolean;speed:number;pose:{position:P;heading:number}}}>;probe(r:unknown,dir:1|-1):Leg;
      waysOn(l:Leg,kind:string):Array<{make():Leg}>;connector(a:Leg,b:Leg):Leg;bend(a:Leg,b:Leg,car:unknown):{after:number}|null;place(d:unknown):void;fixedUpdate(dt:number):void;retire(id:string,inView?:boolean,by?:string):void};
  const d=traffic.drivers[0]!,at=()=>({...d.car.pose.position}),apart=(a:P,b:P)=>Math.hypot(a.x-b.x,a.z-b.z);
  // (Off a short road: longer ones it backed on to round a corner already.)
  const ways=traffic.location.roads.flatMap(r=>(r.oneway?[1] as const:[1,-1] as const).map(dir=>traffic.probe(r,dir))).filter(l=>l.lengths.at(-1)!>12&&l.lengths.at(-1)!<45)
    .flatMap(first=>traffic.waysOn(first,'car').map(o=>({first,next:o.make()}))).filter(w=>w.next.lengths.at(-1)!>25).slice(0,16);
  expect(ways.length).toBeGreaterThan(3);
  let over=0;
  for(const {first,next} of ways){
    // (Round a corner, from where its curve ends.)
    const turn=traffic.bend(first,next,d.car);
    Object.assign(d,{leg:next,s:turn?turn.after+.05:.4,lat:next.lane,next:null,upcoming:undefined,via:undefined,bend:undefined,came:[traffic.connector(first,next),first],backing:undefined,yieldTo:undefined,asked:undefined,leaving:undefined,waited:0,goes:undefined});
    d.car.speed=0;d.car.visible=true;traffic.place(d);
    const {position:p,heading:h}=d.car.pose,was=at(),ahead=(m:number)=>({position:{x:p.x+Math.sin(h)*m,y:0,z:p.z-Math.cos(h)*m},heading:h+Math.PI});
    own.pose=ahead(6.5);learner.pose=ahead(14);
    traffic.retire(d.car.id,true,'white-car');
    let before=at(),jump=0;
    const run=(steps:number,until=()=>false)=>{for(let i=0;i<steps&&!until();i++){traffic.fixedUpdate(1/60);const q=at();jump=Math.max(jump,apart(before,q));before=q}};
    run(240);
    // (On a corner the other is soon out of its way: a little back does.)
    if(d.leg!==next)over=Math.max(over,apart(was,at()));
    // (And on again, the other gone.)
    own.pose={position:{x:9000,y:0,z:9000},heading:0};
    run(1200,()=>d.leg===next&&d.s>(turn?.after??0)+2);
    expect(jump,'in a step').toBeLessThan(.12);
  }
  expect(over,'metres back, off its road').toBeGreaterThan(3);
},120_000);
