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
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,oncoming:true,range:20_000}),car=traffic.cars[0]!;
  car.visible=true;learner.pose.position={x:car.pose.position.x+10,y:0,z:car.pose.position.z};
  for(let k=0;k<3;k++)traffic.retire(car.id,false);
  expect(car.visible).toBe(true);
  // (Not at once, as it was: the learner saw it go. It is to back 14 m first, and goes only with nowhere to back to, or where that has not helped.)
  const clock=traffic as unknown as {time:number};
  for(let k=0;k<2;k++){clock.time+=8;traffic.retire(car.id);expect(car.visible,`${(k+1)*8} s on`).toBe(true)}
  for(let k=0;k<3;k++){clock.time+=8;Object.assign((traffic as unknown as {drivers:object[]}).drivers[0]!,{backing:undefined});traffic.retire(car.id)}
  expect(car.visible).toBe(false);
  car.visible=true;learner.pose.position={x:9000,y:0,z:9000};
  traffic.retire(car.id,false);
  expect(car.visible,'out of sight').toBe(false);
  // (On a route sooner: the test's car may not stand over 47 s. A few seconds from the last asking, for one on its way back.)
  const onRoute=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,careful:true,oncoming:true,range:20_000}),other=onRoute.cars[0]!;
  other.visible=true;learner.pose.position={x:other.pose.position.x+10,y:0,z:other.pose.position.z};
  for(let k=0;k<3;k++)onRoute.retire(other.id,false);
  expect(other.visible).toBe(true);
  for(let k=0;k<2;k++){onRoute.retire(other.id);(onRoute as unknown as {time:number}).time+=3}
  expect(other.visible).toBe(false);
},60_000);

it('asked again and still in the way, one backs well off instead of going in view, and whoever stands behind it with it',async()=>{
  type P={x:number;z:number};type Leg={points:P[];lengths:number[];lane:number};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='guildford-1')!),learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const traffic=new Traffic(place,{count:2,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:unknown[]};drivers:Array<Record<string,unknown>&{s:number;car:{id:string;visible:boolean;speed:number;pose:{position:P;heading:number}}}>;probe(r:unknown,dir:1|-1):Leg;place(d:unknown):void;fixedUpdate(dt:number):void;retire(id:string,inView?:boolean):void};
  const [d,behind]=traffic.drivers as [typeof traffic.drivers[0],typeof traffic.drivers[0]],leg=traffic.location.roads.map(r=>traffic.probe(r,1)).find(l=>l.lengths.at(-1)!>90)!;
  for(const [q,s] of [[d,60],[behind,53]] as const){Object.assign(q,{leg,s,lat:leg.lane,next:null,upcoming:undefined,via:undefined,bend:undefined,waited:0,goes:undefined,came:[]});q.car.speed=0;q.car.visible=true;traffic.place(q)}
  const {position:p,heading:h}=d.car.pose;
  learner.pose={position:{x:p.x+Math.sin(h)*7,y:0,z:p.z-Math.cos(h)*7},heading:h+Math.PI};
  traffic.retire(d.car.id,false);
  for(let i=0;i<120;i++)traffic.fixedUpdate(1/60);
  traffic.retire(d.car.id);
  for(let i=0;i<900;i++)traffic.fixedUpdate(1/60);
  expect(d.car.visible&&behind.car.visible).toBe(true);
  expect(d.s).toBeLessThan(50);
  expect(behind.s).toBeLessThan(d.s-4);
},60_000);

it('no more than four back together in the learner\'s sight, and no bus round a corner; the rest goes half as far or not at all',async()=>{
  type P={x:number;z:number};type Leg={points:P[];lengths:number[];lane:number};type D=Record<string,unknown>&{backing?:unknown;car:{visible:boolean;speed:number;halfLength:number;pose:{position:P;heading:number}}};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='guildford-1')!),learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const traffic=new Traffic(place,{count:6,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4}) as unknown as {location:{roads:unknown[]};drivers:D[];probe(r:unknown,dir:1|-1):Leg;place(d:unknown):void;backsAway(d:unknown,far:number,who:string):boolean};
  const leg=traffic.location.roads.map(r=>traffic.probe(r,1)).find(l=>l.lengths.at(-1)!>90)!;
  const queue=(many:number)=>{
    traffic.drivers.forEach((d,i)=>{Object.assign(d,{leg,s:70-i*5.2,lat:leg.lane,next:null,upcoming:undefined,via:undefined,bend:undefined,came:[],backing:undefined});d.car.speed=0;d.car.visible=i<many;if(i<many)traffic.place(d)});
    const {position:p,heading:h}=traffic.drivers[0]!.car.pose;learner.pose={position:{x:p.x+Math.sin(h)*7,y:0,z:p.z-Math.cos(h)*7},heading:h+Math.PI};
    return traffic.backsAway(traffic.drivers[0],14,'learner')?traffic.drivers.filter(d=>d.backing).length:0;
  };
  expect(queue(3)).toBe(3);
  expect(queue(6)).toBeLessThanOrEqual(4);
},60_000);

it('in a free drive a car is not gone from the mirrors: near by to any side, or some way straight behind',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='guildford-1')!),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4}) as unknown as {noticed(p:{x:number;z:number},l:unknown):boolean};
  // (Heading 0 looks towards -z.)
  expect([[0,-100],[40,0],[-40,5],[0,70]].map(([x,z])=>traffic.noticed({x:x!,z:z!},learner))).toEqual([true,true,true,true]);
  expect([[60,20],[0,90],[0,-200]].map(([x,z])=>traffic.noticed({x:x!,z:z!},learner))).toEqual([false,false,false]);
},60_000);

it('a road ending on the corner of another leads on to it (Worthing, Chesterfield Road: cars stood at its end, in front of the learner)',async()=>{
  const road=(id:string,line:Array<[number,number]>)=>({id,name:id,oneway:false,level:0,centreline:line.map(([x,z])=>({x,z})),lanes:{count:2,width:3},surfaceHeight:0,pavementWidth:2,kerbHeight:.1,markings:[]});
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='guildford-1')!),far={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const roads=[road('street',[[-193,0],[0,0]]),road('round',[[9,0],[0,0],[0,23],[17,23],[17,3],[9,0],[7,-131]])];
  const traffic=new Traffic({...place,roads,blocks:[]} as unknown as typeof place,{count:0,buses:0,cycles:0,parked:[],learner:()=>far,seed:4}) as unknown as
    {location:{roads:unknown[]};probe(r:unknown,dir:1|-1):unknown;waysOn(l:unknown,kind:string):Array<{road:{id:string};dir:number}>};
  expect(traffic.waysOn(traffic.probe(traffic.location.roads[0],1),'car').map(w=>[w.road.id,w.dir])).toEqual([['round',1]]);
},60_000);

it('asked again and still in the way, one backs well off instead of going in view, and whoever stands behind it with it',async()=>{
  type P={x:number;z:number};type Leg={points:P[];lengths:number[];lane:number};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='guildford-1')!),learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const traffic=new Traffic(place,{count:2,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:unknown[]};drivers:Array<Record<string,unknown>&{s:number;car:{id:string;visible:boolean;speed:number;pose:{position:P;heading:number}}}>;probe(r:unknown,dir:1|-1):Leg;place(d:unknown):void;fixedUpdate(dt:number):void;retire(id:string,inView?:boolean):void};
  const [d,behind]=traffic.drivers as [typeof traffic.drivers[0],typeof traffic.drivers[0]],leg=traffic.location.roads.map(r=>traffic.probe(r,1)).find(l=>l.lengths.at(-1)!>90)!;
  for(const [q,s] of [[d,60],[behind,53]] as const){Object.assign(q,{leg,s,lat:leg.lane,next:null,upcoming:undefined,via:undefined,bend:undefined,waited:0,goes:undefined,came:[]});q.car.speed=0;q.car.visible=true;traffic.place(q)}
  const {position:p,heading:h}=d.car.pose;
  learner.pose={position:{x:p.x+Math.sin(h)*7,y:0,z:p.z-Math.cos(h)*7},heading:h+Math.PI};
  traffic.retire(d.car.id,false);
  for(let i=0;i<120;i++)traffic.fixedUpdate(1/60);
  traffic.retire(d.car.id);
  for(let i=0;i<900;i++)traffic.fixedUpdate(1/60);
  expect(d.car.visible&&behind.car.visible).toBe(true);
  expect(d.s).toBeLessThan(50);
  expect(behind.s).toBeLessThan(d.s-4);
},60_000);

it('a car is not gone from the mirrors: near by to any side, or some way straight behind',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='guildford-1')!),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4}) as unknown as {noticed(p:{x:number;z:number},l:unknown):boolean};
  // (Heading 0 looks towards -z.)
  expect([[0,-100],[40,0],[-40,5],[0,70]].map(([x,z])=>traffic.noticed({x:x!,z:z!},learner))).toEqual([true,true,true,true]);
  expect([[60,20],[0,90],[0,-200]].map(([x,z])=>traffic.noticed({x:x!,z:z!},learner))).toEqual([false,false,false]);
},60_000);

it('a road ending on the corner of another leads on to it (Worthing, Chesterfield Road: cars stood at its end, in front of the learner)',async()=>{
  const road=(id:string,line:Array<[number,number]>)=>({id,name:id,oneway:false,level:0,centreline:line.map(([x,z])=>({x,z})),lanes:{count:2,width:3},surfaceHeight:0,pavementWidth:2,kerbHeight:.1,markings:[]});
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='guildford-1')!),far={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const roads=[road('street',[[-193,0],[0,0]]),road('round',[[9,0],[0,0],[0,23],[17,23],[17,3],[9,0],[7,-131]])];
  const traffic=new Traffic({...place,roads,blocks:[]} as unknown as typeof place,{count:0,buses:0,cycles:0,parked:[],learner:()=>far,seed:4}) as unknown as
    {location:{roads:unknown[]};probe(r:unknown,dir:1|-1):unknown;waysOn(l:unknown,kind:string):Array<{road:{id:string};dir:number}>};
  expect(traffic.waysOn(traffic.probe(traffic.location.roads[0],1),'car').map(w=>[w.road.id,w.dir])).toEqual([['round',1]]);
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

it('one leading the learner into a junction kept clear goes straight on out of it, though that way is kept clear too (Durham 2, Cock o\' the North: all the way round, and back past the car\'s line)',async()=>{
  type P={x:number;z:number};type Way={road:{centreline:P[]};dir:1|-1;at?:number;make():{points:P[]}};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='durham-2')!),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:5},zones:Array<P&{radius:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,keepClear:()=>zones,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:Array<{oneway?:boolean}>};afresh():void;probe(r:unknown,dir:1|-1):{points:P[];lengths:number[]};waysOn(l:unknown,kind:string):Way[];keepsGoing(r:unknown,dir:1|-1):boolean;choose(l:unknown,kind:string,q:unknown,from?:unknown):{road:unknown}|null};
  const turn=(a:P,b:P)=>Math.abs(Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z)),dir=(a:P,b:P)=>({x:b.x-a.x,z:b.z-a.z});
  let met=0;
  for(const r of traffic.location.roads)for(const way of r.oneway?[1] as const:[1,-1] as const){
    const leg=traffic.probe(r,way),end=leg.points.at(-1)!,before=leg.points.at(-2)!;
    if(leg.lengths.at(-1)!<40)continue;
    const ways=traffic.waysOn(leg,'car').filter(w=>w.at===undefined&&traffic.keepsGoing(w.road,w.dir)&&traffic.waysOn(traffic.probe(w.road,w.dir),'car').length),heads=ways.map(w=>{const l=w.dir>0?w.road.centreline:[...w.road.centreline].reverse();return turn(dir(before,end),dir(l[0]!,l[1]!))});
    const on=ways.filter((_,i)=>heads[i]!<.4),off=ways.filter((_,i)=>heads[i]!>1);
    if(on.length!==1||!off.length||ways.length!==on.length+off.length)continue;
    const far=(w:Way)=>w.dir>0?w.road.centreline.at(-1)!:w.road.centreline[0]!;
    if(Math.hypot(far(on[0]!).x-end.x,far(on[0]!).z-end.z)<60||off.some(w=>Math.hypot(far(w).x-far(on[0]!).x,far(w).z-far(on[0]!).z)<60||Math.hypot(far(w).x-end.x,far(w).z-end.z)<60))continue;
    const h=Math.atan2(end.x-before.x,before.z-end.z),back=(m:number)=>({x:end.x-Math.sin(h)*m,y:0,z:end.z+Math.cos(h)*m});
    learner.pose={position:back(30),heading:h};
    zones.splice(0,zones.length,{x:end.x,z:end.z,radius:10},{...far(on[0]!),radius:10});traffic.afresh();
    met++;
    expect(traffic.choose(leg,'car',learner,{position:back(8),heading:h})!.road).toBe(on[0]!.road);
  }
  expect(met).toBeGreaterThan(0);
},60_000);

it('one waved on short of a junction kept clear goes on into it, ahead of the learner behind it',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='pembroke-dock-2')!);
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>({pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0}),seed:4,careful:true,oncoming:true,range:20_000}),d=(traffic as unknown as {drivers:Array<{why?:string;letOut?:number;car:{id:string}}>}).drivers[0]!;
  d.why='lights';traffic.waveOn(d.car.id);
  expect(d.letOut??0).toBe(0);
  d.why='junction kept clear';traffic.waveOn(d.car.id);
  expect(d.letOut).toBeGreaterThan(0);
},60_000);

it('nobody is brought in on a road that ends just short of a junction kept clear, only to stand there (Chertsey 2, The Knoll: one after another, in the way of the black car)',async()=>{
  type P={x:number;z:number};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='chertsey-london-2')!),zones=[{x:-62,z:449,radius:12},{x:-80,z:449,radius:12},{x:-93,z:461,radius:12},{x:-70,z:478,radius:14}];
  // (The learner on Guildford Road, 100 m short of the roundabout: the road from the west is out of its sight.)
  const learner={pose:{position:{x:26,y:0,z:399},heading:-1.05},speed:8};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,ways:()=>[],keepClear:()=>zones,careful:true,oncoming:true}) as unknown as
    {afresh():void;closedTo(r:unknown,dir:1|-1):boolean;intoQuiet(r:unknown,dir:1|-1):boolean;nearPlace(d:null,i:number,kind:string,l:unknown):{leg:{road:unknown;dir:1|-1;exit?:unknown;points:P[]}}|null};
  traffic.afresh();
  let placed=0;
  for(let k=0;k<300;k++){
    const at=traffic.nearPlace(null,0,'car',learner);
    if(!at||at.leg.exit||traffic.intoQuiet(at.leg.road,at.leg.dir))continue;
    placed++;
    expect(traffic.closedTo(at.leg.road,at.leg.dir)).toBe(false);
  }
  expect(placed).toBeGreaterThan(20);
},60_000);

it('one in a circle kept clear, however it came to be there, is known to be only going by (Pembroke Dock 2, the Ferry Road roundabout: waved on into it, and "go" waited for it)',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='pembroke-dock-2')!,{place}=await loadScene(route),start={pose:{position:{x:route.start.x,y:0,z:route.start.z},heading:0},speed:0},zones:Array<{x:number;z:number;radius:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>start,seed:4,ways:()=>[],keepClear:()=>zones,careful:true,oncoming:true}),car=traffic.cars[0]!;
  for(let k=0;k<6000&&!car.visible;k++)traffic.fixedUpdate(1/60);
  expect(car.visible).toBe(true);
  zones.push({x:car.pose.position.x,z:car.pose.position.z,radius:60});
  Object.assign((traffic as unknown as {drivers:object[]}).drivers[0]!,{goes:undefined,letOut:3,waved:3});
  // (In the learner's sight, 45 m ahead: out of it, it is looked at anyway.)
  start.pose={position:{x:car.pose.position.x,y:0,z:car.pose.position.z+45},heading:0};
  traffic.fixedUpdate(1/60);traffic.fixedUpdate(1/60);
  expect([...traffic.goingBy()]).toEqual([car.id]);
},60_000);

it('one ahead of the learner on the road up to a junction kept clear, out of its sight, turns off: come upon there, slowing for the lights, it was between the learner and the question (Cambridge 1, Kings Hedges Road)',async()=>{
  type P={x:number;z:number};type Leg={points:P[];lengths:number[];lane:number};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='cambridge-brookmount-court-1')!),learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:8},zones:Array<P&{radius:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,keepClear:()=>zones,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:unknown[]};afresh():void;drivers:Array<Record<string,unknown>&{s:number;car:{visible:boolean;speed:number;pose:{position:P;heading:number}}}>;probe(r:unknown,dir:1|-1):Leg;place(d:unknown):void;fixedUpdate(dt:number):void};
  const d=traffic.drivers[0]!,long=(l:Leg)=>l.lengths.at(-1)!,straight=(l:Leg)=>Math.hypot(l.points.at(-1)!.x-l.points[0]!.x,l.points.at(-1)!.z-l.points[0]!.z)>long(l)*.995;
  const leg=traffic.location.roads.map(r=>traffic.probe(r,1)).find(l=>long(l)>320&&straight(l))!;
  /** The learner this far behind it, and the circle's edge this far ahead of it: is it still there a step later? */
  const there=(behind:number,ahead:number)=>{
    Object.assign(d,{leg,s:165,lat:leg.lane,next:null,upcoming:undefined,via:undefined,bend:undefined,waited:0,goes:undefined});d.car.speed=6;d.car.visible=true;traffic.place(d);
    const {position:p,heading:h}=d.car.pose,on=(m:number)=>({x:p.x+Math.sin(h)*m,y:0,z:p.z-Math.cos(h)*m});
    learner.pose={position:on(-behind),heading:h};
    zones.splice(0,zones.length,{...on(ahead+3),radius:3});traffic.afresh();
    traffic.fixedUpdate(1/60);
    return d.car.visible;
  };
  expect(there(135,60)).toBe(false);
  expect(there(100,60),'in its sight').toBe(true);
  expect(there(135,150),'a good way off the junction yet').toBe(true);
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

it('one already going round a corner goes on round it though the road there has been closed since (Stafford 2, County Road: set down 5 m off, at the start of another)',async()=>{
  type P={x:number;z:number};type Leg={road:{centreline:P[]};dir:1|-1;points:P[];lengths:number[];lane:number};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='stafford-2')!),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0};
  const zones:Array<P&{radius:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,keepClear:()=>zones,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:Array<{oneway?:boolean}>};drivers:Array<Record<string,unknown>&{leg:Leg;car:{speed:number;visible:boolean;pose:{position:P}}}>;legOf(r:unknown,dir:1|-1):Leg;waysOn(l:Leg,kind:string):Array<{make():Leg}>;
      bend(a:Leg,b:Leg,car:unknown):{before:number}|null;closedTo(r:unknown,dir:1|-1):boolean;bending(d:unknown):unknown;place(d:unknown):void;fixedUpdate(dt:number):void};
  const d=traffic.drivers[0]!;
  let tried=0,worst=0;
  for(const r of traffic.location.roads)for(const dir of r.oneway?[1] as const:[1,-1] as const){
    if(tried>=12)break;
    const leg=traffic.legOf(r,dir),ways=traffic.waysOn(leg,'car').map(o=>o.make()),to=ways.find(w=>(traffic.bend(leg,w,d.car)?.before??0)>4&&w.lengths.at(-1)!>40);
    if(ways.length<2||!to||leg.lengths.at(-1)!<30)continue;
    // (Set off round it with the road open; closed as it goes.)
    zones.length=0;
    Object.assign(d,{leg,s:leg.lengths.at(-1)!-traffic.bend(leg,to,d.car)!.before-.5,lat:leg.lane,next:null,upcoming:to,via:undefined,bend:undefined,came:undefined,backing:undefined,yieldTo:undefined,waited:0,goes:undefined,leaving:undefined});
    d.car.speed=3;d.car.visible=true;traffic.place(d);
    const p=d.car.pose.position;learner.pose.position={x:p.x+24,y:0,z:p.z+4};
    for(let i=0;i<120&&!traffic.bending(d);i++)traffic.fixedUpdate(1/60);
    if(!traffic.bending(d))continue;
    const far=to.points.at(-1)!;zones.push({...far,radius:5});
    if(!traffic.closedTo(to.road,to.dir)||ways.every(w=>traffic.closedTo(w.road,w.dir)))continue;
    tried++;
    let was={...d.car.pose.position};
    for(let i=0;i<300&&d.car.visible;i++){traffic.fixedUpdate(1/60);const q=d.car.pose.position;if(d.car.visible)worst=Math.max(worst,Math.hypot(q.x-was.x,q.z-was.z));was={...q}}
  }
  expect(tried).toBeGreaterThan(3);
  expect(worst,'metres in a step').toBeLessThan(1.2);
},120_000);

it('one that found no way on in good time looks again while there is room for the turn (Brentwood 1, Eastfield Road: round on the spot at the end, 2 m in a step)',async()=>{
  type P={x:number;z:number};type Leg={points:P[];lengths:number[];lane:number};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='stafford-2')!),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,keepClear:()=>[],careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:Array<{oneway?:boolean}>};drivers:Array<Record<string,unknown>&{leg:Leg;car:{speed:number;visible:boolean;pose:{position:P}}}>;legOf(r:unknown,dir:1|-1):Leg;waysOn(l:Leg,kind:string):Array<{make():Leg}>;
      bend(a:Leg,b:Leg,car:unknown):{before:number}|null;place(d:unknown):void;fixedUpdate(dt:number):void};
  const d=traffic.drivers[0]!;
  let tried=0,worst=0;
  for(const r of traffic.location.roads)for(const dir of r.oneway?[1] as const:[1,-1] as const){
    if(tried>=12)break;
    const leg=traffic.legOf(r,dir),ways=traffic.waysOn(leg,'car').map(o=>o.make());
    if(leg.lengths.at(-1)!<40||!ways.length||!ways.every(w=>(traffic.bend(leg,w,d.car)?.before??0)>4))continue;
    Object.assign(d,{leg,s:leg.lengths.at(-1)!-20,lat:leg.lane,next:null,upcoming:null,via:undefined,bend:undefined,came:undefined,backing:undefined,yieldTo:undefined,waited:0,goes:undefined,leaving:undefined});
    d.car.speed=4;d.car.visible=true;traffic.place(d);
    const p=d.car.pose.position;learner.pose.position={x:p.x+24,y:0,z:p.z+4};
    let was={...p};
    for(let i=0;i<1500&&d.car.visible&&d.leg===leg;i++){traffic.fixedUpdate(1/60);const q=d.car.pose.position;if(d.car.visible)worst=Math.max(worst,Math.hypot(q.x-was.x,q.z-was.z));was={...q}}
    if(d.leg!==leg)tried++;
  }
  expect(tried).toBeGreaterThan(3);
  expect(worst,'metres in a step').toBeLessThan(.6);
},120_000);

it('one held at a junction kept clear is not let on for a hand\'s width more room, so that it does not creep into it (Malton 1, Peasey Hills Road)',async()=>{
  type P={x:number;z:number};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='pembroke-dock-2')!),far={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const zones:Array<P&{radius:number}>=[];let ways:Array<P&{t:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>far,seed:4,ways:()=>ways,keepClear:()=>zones,learnerWay:()=>null,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:unknown[]};drivers:Array<Record<string,unknown>&{car:{halfWidth:number}}>;probe(r:unknown,dir:1|-1):{points:P[];lengths:number[]};afresh():void;wayAhead(d:unknown,reach:number):P[];goesOn(d:unknown,l:unknown):boolean};
  // A straight road, longer than its way is looked at.
  const leg=traffic.location.roads.map(r=>traffic.probe(r,1)).find(l=>l.lengths.at(-1)!>130&&Math.hypot(l.points.at(-1)!.x-l.points[0]!.x,l.points.at(-1)!.z-l.points[0]!.z)>l.lengths.at(-1)!*.999)!;
  const d=traffic.drivers[0]!,[a,b]=[leg.points[0]!,leg.points.at(-1)!],l=Math.hypot(b.x-a.x,b.z-a.z);
  Object.assign(d,{leg,s:5,next:null,upcoming:undefined,via:undefined,goes:undefined,red:false});
  zones.push({...leg.points[Math.floor(leg.points.length/3)]!,radius:15});
  /** Let on, the learner's way this much further from its own (metres) than it is kept. */
  const letOn=(by:number)=>{
    const off=2.6-.9+d.car.halfWidth+by;
    ways=traffic.wayAhead(d,95).map(p=>({x:p.x-(b.z-a.z)/l*off,z:p.z+(b.x-a.x)/l*off,t:0}));traffic.afresh();Object.assign(d,{goesAge:9});
    return traffic.goesOn(d,far);
  };
  expect(letOn(.1),'not held before').toBe(true);
  expect(letOn(-.1)).toBe(false);
  for(let k=0;k<3;k++)expect(letOn(.1),'held').toBe(false);
  expect(letOn(.6),'well clear').toBe(true);
},60_000);

it('one ahead of the learner at a junction kept clear, with no way straight on, does not turn into the way of a question\'s own where another road is free (Stornoway 1, Perceval Road: it went round a roundabout across the learner\'s front as the question came)',async()=>{
  type P={x:number;z:number};type Leg={points:P[];lengths:number[];cruise:number};type Way={road:{centreline:P[]};dir:1|-1;at?:number;make():Leg};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='durham-2')!),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:5},zones:Array<P&{radius:number}>=[],ways:Array<P&{t:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,ways:()=>ways,keepClear:()=>zones,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:Array<{oneway?:boolean}>};afresh():void;legOf(r:unknown,dir:1|-1):Leg&{exit?:unknown};probe(r:unknown,dir:1|-1):Leg;waysOn(l:unknown,kind:string):Way[];keepsGoing(r:unknown,dir:1|-1):boolean;closedTo(r:unknown,dir:1|-1):boolean;choose(l:unknown,kind:string,q:unknown,from?:unknown):{road:unknown}|null};
  const turn=(a:P,b:P)=>Math.abs(Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z)),dir=(a:P,b:P)=>({x:b.x-a.x,z:b.z-a.z});
  let met=0;
  for(const r of traffic.location.roads)for(const way of r.oneway?[1] as const:[1,-1] as const){
    const leg=traffic.legOf(r,way),end=leg.points.at(-1)!,before=leg.points.at(-2)!;
    if(leg.exit||leg.lengths.at(-1)!<40||met>=6)continue;
    const on=traffic.waysOn(leg,'car').filter(w=>w.at===undefined&&traffic.keepsGoing(w.road,w.dir)).map(w=>({road:w.road,dir:w.dir,to:w.make()}));
    if(on.length!==2||traffic.waysOn(leg,'car').length!==2||on.some(w=>w.to.lengths.at(-1)!<60||turn(dir(before,end),dir(w.to.points[0]!,w.to.points[1]!))<1))continue;
    const h=Math.atan2(end.x-before.x,before.z-end.z),back=(m:number)=>({x:end.x-Math.sin(h)*m,y:0,z:end.z+Math.cos(h)*m});
    learner.pose={position:back(30),heading:h};
    zones.splice(0,zones.length,{x:end.x,z:end.z,radius:10});
    for(const taken of on){
      // (Somebody in the question all along the first 40 m of one of the two, now.)
      ways.splice(0,ways.length,...taken.to.points.filter((_,i)=>taken.to.lengths[i]!>15&&taken.to.lengths[i]!<45).map(p=>({x:p.x,z:p.z,t:0})));traffic.afresh();
      if(on.some(w=>traffic.closedTo(w.road,w.dir)))continue;
      met++;
      for(let k=0;k<12;k++)expect(traffic.choose(leg,'car',learner,{position:back(8),heading:h})!.road).not.toBe(taken.road);
    }
  }
  expect(met).toBeGreaterThan(3);
},60_000);

it('one stopping for a junction kept clear stops though it rolls a little over its edge (Bury (Manchester) 1, Bell Lane: held by nothing once in, it sped up into the picture)',async()=>{
  type P={x:number;z:number};type Leg={points:P[];lengths:number[];lane:number};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='cambridge-brookmount-court-1')!),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0},zones:Array<P&{radius:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,ways:()=>[],keepClear:()=>zones,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:unknown[]};afresh():void;goesOn(d:unknown):boolean;drivers:Array<Record<string,unknown>&{s:number;goes?:string;car:{visible:boolean;speed:number;pose:{position:P;heading:number}}}>;probe(r:unknown,dir:1|-1):Leg;place(d:unknown):void;fixedUpdate(dt:number):void};
  const d=traffic.drivers[0]!,long=(l:Leg)=>l.lengths.at(-1)!,straight=(l:Leg)=>Math.hypot(l.points.at(-1)!.x-l.points[0]!.x,l.points.at(-1)!.z-l.points[0]!.z)>long(l)*.995;
  const leg=traffic.location.roads.map(r=>traffic.probe(r,1)).find(l=>long(l)>320&&straight(l))!;
  Object.assign(d,{leg:{...leg,cruise:10},s:165,lat:leg.lane,next:null,upcoming:undefined,via:undefined,bend:undefined,waited:0,goes:undefined});d.car.speed=5;d.car.visible=true;traffic.place(d);
  const {position:p,heading:h}=d.car.pose;
  // (The learner stands at the side road beyond, and sees it.)
  learner.pose={position:{x:p.x+Math.sin(h)*40+Math.cos(h)*20,y:0,z:p.z-Math.cos(h)*40+Math.sin(h)*20},heading:h-Math.PI/2};
  // (Its edge right ahead of its middle, and its way through meeting somebody's.)
  zones.push({x:p.x+Math.sin(h)*20.5,z:p.z-Math.cos(h)*20.5,radius:20});traffic.afresh();
  traffic.goesOn=q=>{(q as {goes?:string}).goes='meets';return false};
  for(let i=0;i<240;i++)traffic.fixedUpdate(1/60);
  expect(d.car.visible).toBe(true);
  expect(d.car.speed).toBeLessThan(.1);
  expect(d.s).toBeGreaterThan(165.6);
  expect(d.s).toBeLessThan(170);
},60_000);

it('one leading the learner on to a roundabout kept clear goes straight on over it, though the road up to it ends just outside the circle (Stornoway 1, Perceval Road: .3 m, and three quarters of the way round across the learner\'s front)',async()=>{
  type P={x:number;z:number};type Way={road:{centreline:P[]};dir:1|-1;at?:number};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='stornoway-1')!),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:5},zones:Array<P&{radius:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,keepClear:()=>zones,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:Array<{name?:string;oneway?:boolean}>};afresh():void;inQuiet(p:P):boolean;probe(r:unknown,dir:1|-1):{points:P[];lengths:number[]};waysOn(l:unknown,kind:string):Way[];choose(l:unknown,kind:string,q:unknown,from?:unknown):{road:unknown}|null};
  // (The way in from the north, and a circle its end is .3 m outside of, as it was there.)
  const ways=traffic.location.roads.flatMap(r=>(r.oneway?[1] as const:[1,-1] as const).map(dir=>traffic.probe(r,dir)));
  const leg=ways.find(l=>Math.hypot(l.points.at(-1)!.x+259,l.points.at(-1)!.z+684.8)<1)!,end=leg.points.at(-1)!,before=leg.points.at(-2)!;
  const h=Math.atan2(end.x-before.x,before.z-end.z),back=(m:number)=>({x:end.x-Math.sin(h)*m,y:0,z:end.z+Math.cos(h)*m});
  const on=traffic.waysOn(leg,'car'),straight=on.reduce((a,b)=>{const off=(w:Way)=>{const l=w.dir>0?w.road.centreline:[...w.road.centreline].reverse(),t=Math.atan2(l[1]!.x-l[0]!.x,l[0]!.z-l[1]!.z)-h;return Math.abs(Math.atan2(Math.sin(t),Math.cos(t)))};return off(a)<=off(b)?a:b});
  expect(on.length).toBeGreaterThan(1);
  learner.pose={position:back(100),heading:h};
  zones.push({x:back(-15.3).x,z:back(-15.3).z,radius:15});traffic.afresh();
  expect(traffic.inQuiet(end)).toBe(false);
  for(let k=0;k<12;k++)expect(traffic.choose(leg,'car',learner,{position:back(40),heading:h})!.road).toBe(straight.road);
},60_000);
