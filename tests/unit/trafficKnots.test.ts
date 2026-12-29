import {describe,expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {ALL_ROUTES} from '../../src/decision/routes';
import {parseLocation,type Location} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {centralReservations} from '../../src/world/dualCarriageway';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import goodmayesJson from '../../content/locations/goodmayes.json';

const node=(m:string)=>import(/* @vite-ignore */ m);

/**
 * The owner's report (Basildon, Paycocke Road): cars and a bus stuck for good at a mini-roundabout. The map's roads
 * end at its middle, so cars waiting to come on stopped inside it, in the way of a bus going round, and each waited
 * for the other. Now they wait at its edge, give way to the right, and a knot where everyone stands is undone (the one
 * waiting longest is waved on). The learner stopped near it (where traffic gathers round it).
 */
describe('a busy mini-roundabout',()=>{
  it('never jams: no car stands for minutes',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const loc=parseLocation(JSON.parse(gunzipSync(readFileSync('public/centres/basildon.json.gz')).toString()).location);
    prepareRoundabouts(loc);
    const layout=layoutTownscape(loc)!;
    const longest:number[]=[];
    for(const [x,z] of [[188,27],[175,27]] as const)for(const seed of [3,7,11,19,23,31]){
      const learner={pose:{position:{x,y:0,z},heading:Math.PI/2},speed:0};
      const traffic=new Traffic(loc,{count:14,buses:2,busStops:loc.furniture.filter(f=>f.kind==='bus-stop').map(f=>f.position),
        parked:kerbFootprints(layout),learner:()=>learner,seed});
      const still=new Map<string,number>();let worst=0;
      for(let t=0;t<300;t+=1/30){
        traffic.fixedUpdate(1/30);
        for(const c of traffic.cars){
          if(!c.visible){still.delete(c.id);continue}
          const v=c.speed<.2?(still.get(c.id)??0)+1/30:0;still.set(c.id,v);worst=Math.max(worst,v);
        }
      }
      longest.push(worst);
    }
    longest.sort((a,b)=>a-b);
    console.log(`MINI-KNOTS longest stands (s): ${longest.map(v=>v.toFixed(0)).join(' ')}`);
    // Before: most runs had a car standing 3 to 5 minutes (stuck for good).
    expect(longest[Math.floor(longest.length/2)]!).toBeLessThan(70);
    expect(longest.at(-1)!).toBeLessThan(180);
  },900_000);
  // (66 s, and with a car that brakes a little sooner for good: round the middle, each behind the next, none of them at the front.)
  it('nor does anybody stand long there each behind the next, all the way round',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const loc=parseLocation(JSON.parse(gunzipSync(readFileSync('public/centres/basildon.json.gz')).toString()).location);
    prepareRoundabouts(loc);
    const learner={pose:{position:{x:188,y:0,z:27},heading:Math.PI/2},speed:0},still=new Map<string,number>();let worst=0;
    const traffic=new Traffic(loc,{count:14,buses:2,busStops:loc.furniture.filter(f=>f.kind==='bus-stop').map(f=>f.position),parked:kerbFootprints(layoutTownscape(loc)!),learner:()=>learner,seed:6});
    for(let t=0;t<300;t+=1/30){
      traffic.fixedUpdate(1/30);
      for(const c of traffic.cars){const v=c.visible&&c.speed<.2?(still.get(c.id)??0)+1/30:0;still.set(c.id,v);worst=Math.max(worst,v)}
    }
    expect(worst).toBeLessThan(47);
  },120_000);
});

/**
 * Bradford, Toller Lane: a car waited at the roundabout's line, the way across a side road; one coming out of that waited for
 * it, its front in the way off the roundabout; and those going round, letting each other by, waited for that one: for good. Each
 * waited for the next, and the one waved on is now followed along all of them.
 */
describe('a side road beside a roundabout',()=>{
  it('has nobody standing for minutes (Bradford, Toller Lane)',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const loc=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/bradford-heaton-route-1.json.gz')).toString()).location);
    prepareRoundabouts(loc);
    const learner={pose:{position:{x:-106.5939106494926,y:0,z:289.40189014959054},heading:0},speed:0},still=new Map<string,number>();
    const traffic=new Traffic(loc,{count:30,parked:kerbFootprints(layoutTownscape(loc)!),learner:()=>learner,seed:2});
    let worst=0;
    for(let t=0;t<600;t+=1/30){
      traffic.fixedUpdate(1/30);
      for(const c of traffic.cars){
        const v=c.visible&&!c.parked&&c.speed<.2?(still.get(c.id)??0)+1/30:0;still.set(c.id,v);worst=Math.max(worst,v);
      }
    }
    expect(worst,'the longest any of them stood (s)').toBeLessThan(75);
  },240_000);
});

/**
 * Goodmayes, Green Lane at Aberdour Road: one car stood waiting to turn right for the one coming the other way, and that
 * one, turning left into the same road, stood waiting for it: for good, with the learner behind them. And a car waved on
 * out of a knot still gave way to those standing in it.
 */
describe('a side road off a road that goes straight on',()=>{
  const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const road=(id:string,at:ReadonlyArray<readonly [number,number]>)=>({...structuredClone(like),id,name:id,oneway:false,speedLimitMph:30,ends:undefined,centreline:at.map(([x,z])=>({x,z}))});
  const place={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],
    roads:[road('main',[[-80,0],[0,0],[80,0]]),road('side',[[0,0],[0,40],[0,80]]),road('west',[[-80,0],[-80,80],[0,80]]),road('east',[[80,0],[80,80],[0,80]])],
    spawn:{position:{x:0,y:0,z:-300},headingDeg:180}} as unknown as Location;
  it('has nobody waiting for good for someone who waits for them',()=>{
    // (Watching from beside it: nobody is taken off out of sight. Before, a car stood 87 to 159 s in half of these.)
    for(const [x,z] of [[14,-12],[0,-30]] as const)for(const seed of [1,2,3,4,5,6]){
      const learner={pose:{position:{x,y:0,z},heading:Math.PI},speed:0};
      const traffic=new Traffic(place,{count:10,parked:[],learner:()=>learner,seed}),still=new Map<string,number>();
      for(let t=0;t<180;t+=1/20){
        traffic.fixedUpdate(1/20);
        for(const c of traffic.cars){
          const v=c.visible&&c.speed<.2?(still.get(c.id)??0)+1/20:0;still.set(c.id,v);
          if(v>45)expect.fail(`seed ${seed}, ${t.toFixed(0)} s: ${c.id} at (${c.pose.position.x.toFixed(0)},${c.pose.position.z.toFixed(0)}), ${traffic.reasons().find(r=>r.id===c.id)?.why}`);
        }
      }
    }
  },120_000);
});

/**
 * Two tangled on a roundabout, where nobody can back: both were let by each other at once, and drove off side by side, one inside
 * the other (Cookstown, Darlington, Belvedere: 8 to 14 seconds).
 */
describe('two tangled on a roundabout',()=>{
  it('the one in front slips by, and the other stands until it is clear',()=>{
    const loc=parseLocation(goodmayesJson);prepareRoundabouts(loc);
    type Driver={car:{id:string;visible:boolean;speed:number;halfLength:number;halfWidth:number;pose:{position:{x:number;y:number;z:number};heading:number}};leg:object;s:number;lat:number;slip?:number;stay?:{for:Driver}};
    const traffic=new Traffic(loc,{count:2,parked:[],learner:()=>({pose:{position:{x:900,y:0,z:900},heading:0},speed:0}),seed:1}) as unknown as {drivers:Driver[];slipBy(d:Driver,o:Driver):void};
    const [back,front]=traffic.drivers as [Driver,Driver],way=[{x:0,z:0},{x:0,z:-30},{x:0,z:-60}];
    for(const [d,s] of [[back,10],[front,13]] as const){
      d.leg={points:way,lengths:[0,30,60],road:null,dir:1,cruise:5,lane:0,endNode:-1};d.s=s;d.lat=d===back?0:-1.6;d.car.visible=true;d.car.speed=0;
      d.car.pose={position:{x:d===back?0:1.6,y:0,z:-s},heading:0};
    }
    traffic.slipBy(back,front);
    expect(front.slip).toBeGreaterThan(0);
    expect(back.slip??0).toBe(0);
    expect(back.stay?.for).toBe(front);
    // Asked by the other in its turn: not both.
    traffic.slipBy(front,back);
    expect(back.slip??0).toBe(0);
    expect(front.stay).toBeUndefined();
  });
  // Worksop: one went at once wherever its way took it, 2.6 m into the bus it went by.
  it('neither goes at once where that takes it into the other: the knot is left to loosen first',()=>{
    const loc=parseLocation(goodmayesJson);prepareRoundabouts(loc);
    type Driver={car:{visible:boolean;speed:number;pose:object};leg:object;s:number;lat:number;slip?:number};
    const traffic=new Traffic(loc,{count:2,parked:[],learner:()=>({pose:{position:{x:900,y:0,z:900},heading:0},speed:0}),seed:1}) as unknown as {drivers:Driver[];slipBy(d:Driver,o:Driver):void};
    const [a,b]=traffic.drivers as [Driver,Driver];
    // (Across each other, nose to side, each with its way through the other.)
    const put=(d:Driver,way:Array<{x:number;z:number}>,s:number,x:number,z:number,heading:number)=>{
      d.leg={points:way,lengths:[0,30,60],road:null,dir:1,cruise:5,lane:0,endNode:-1};d.s=s;d.lat=0;d.car.visible=true;d.car.speed=0;d.car.pose={position:{x,y:0,z},heading};
    };
    put(a,[{x:0,z:0},{x:0,z:-30},{x:0,z:-60}],10,0,-10,0);put(b,[{x:-15,z:-12.6},{x:15,z:-12.6},{x:45,z:-12.6}],13,-2,-12.6,Math.PI/2);
    for(let k=0;k<2;k++){traffic.slipBy(a,b);expect((a.slip??0)+(b.slip??0)).toBe(0)}
    traffic.slipBy(a,b);
    expect((a.slip??0)+(b.slip??0)).toBeGreaterThan(0);
  });
});

/**
 * Found by the measure of every place (tools/centres/traffic_all.mjs): a road that ends a few metres on, at the edge of the
 * area, in the learner's sight. The cars that took it stood there, the next ones behind them, back across the junction, and the
 * whole roundabout with them (Exeter, Alphinbrook Road; Bridgend, Quarella Road). And at Blackpool a bus backed for cars on the
 * other side of a dual carriageway, which it could never meet.
 */
describe('a junction beside the edge of the area',()=>{
  type Leg={road:{id:string}|null;lengths:number[]};
  type Driver={car:{id:string;visible:boolean;speed:number;kind:string;halfLength:number;pose:{position:{x:number;y:number;z:number};heading:number}};leg:Leg;next?:Leg|null;upcoming?:Leg|null|undefined;s:number;lat:number;why?:string};
  type Inside={drivers:Driver[];legOf(r:object,dir:1|-1,at:undefined,kind:string):Leg;place(d:Driver):void;fixedUpdate(dt:number):void;apart(a:Driver,b:Driver):boolean;choose():Leg|null};
  const at=async(id:string,learner:{x:number;z:number})=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${id}.json.gz`)).toString()).location);
    prepareRoundabouts(loc);centralReservations(loc);
    const traffic=new Traffic(loc,{count:2,parked:[],learner:()=>({pose:{position:{x:learner.x,y:0,z:learner.z},heading:0},speed:0}),seed:1}) as unknown as Inside;
    const put=(d:Driver,road:string,fromEnd:number)=>{
      d.leg=traffic.legOf(loc.roads.find(r=>r.id===road)!,1,undefined,'car');d.next=null;d.upcoming=undefined;d.car.visible=true;d.car.speed=0;d.lat=0;
      d.s=d.leg.lengths.at(-1)!-fromEnd;traffic.place(d);
    };
    return {traffic,put};
  };
  it('one stands short of the junction, not across it, while there is no room behind another at the edge',async()=>{
    const {traffic,put}=await at('bridgend-route-1',{x:512,z:-318}),[first,second]=traffic.drivers as [Driver,Driver];
    put(first,'quarella-road-1243848700',12);put(second,'quarella-road-24201036',18);
    // (As if it were the only way on.)
    traffic.choose=()=>first.leg;
    for(let t=0;t<25;t+=1/30)traffic.fixedUpdate(1/30);
    expect(first.why).toBe('dead end');
    expect(second.car.visible).toBe(true);
    expect(second.leg.road?.id).toBe('quarella-road-24201036');
    // (Nose short of the junction, and up to it.)
    const left=second.leg.lengths.at(-1)!-second.s-second.car.halfLength;
    expect(left).toBeGreaterThan(2);expect(left).toBeLessThan(12);
  });
  it('nobody gives way to the other side of a dual carriageway',async()=>{
    const {traffic,put}=await at('blackpool-route-1',{x:-550,z:-125}),[a,b]=traffic.drivers as [Driver,Driver];
    put(a,'squires-gate-lane-1362954241',14.2);put(b,'squires-gate-lane-622882830',12.6);
    expect(traffic.apart(a,b)).toBe(true);
    // On the one road, it is ahead of it.
    put(a,'squires-gate-lane-622882830',30);
    expect(traffic.apart(a,b)).toBe(false);
  });
});

/**
 * Burton upon Trent: going round side by side, the inner one stood to let the other by before it moved out to its exit, and the
 * other stood "behind" it: both for good, and the roundabout with them.
 */
it('one let by on a roundabout by a car in the next lane, and that car, both get away',async()=>{
  type Leg={road:{id:string}|null;ring?:unknown;lengths:number[]};
  type Driver={car:{id:string;visible:boolean;speed:number;pose:{position:{x:number;z:number}}};leg:Leg;next?:Leg|null;upcoming?:Leg|null|undefined;s:number;lat:number;waited:number};
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const loc=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/burton-on-trent-route-2.json.gz')).toString()).location);
  prepareRoundabouts(loc);centralReservations(loc);
  const traffic=new Traffic(loc,{count:2,parked:[],learner:()=>({pose:{position:{x:-150,y:0,z:-330},heading:0},speed:0}),seed:1}) as unknown as
    {drivers:Driver[];roadNodes:Map<(typeof loc.roads)[number],unknown>;legOf(r:object,dir:1|-1,at:undefined,kind:string):Leg;connector(a:Leg,b:Leg):Leg;place(d:Driver):void;fixedUpdate(dt:number):void};
  const leg=(id:string,dir:1|-1=1)=>traffic.legOf(loc.roads.find(r=>r.id===id)!,dir,undefined,'car');
  const [inner,outer]=traffic.drivers as [Driver,Driver];
  const put=(d:Driver,from:Leg,to:Leg,s:number)=>{Object.assign(d,{leg:traffic.connector(from,to),next:to,upcoming:undefined,s,lat:0,waited:0});d.car.visible=true;d.car.speed=0;traffic.place(d)};
  const out=leg('unclassified-24385099');
  const from=[...traffic.roadNodes.keys()].flatMap(r=>(r.oneway?[1] as const:[1,-1] as const).map(k=>leg(r.id,k))).find(l=>{const c=traffic.connector(l,out);return !!c.ring&&Math.abs(c.lengths.at(-1)!-162)<.2})!;
  expect(from,'the way round').toBeTruthy();
  put(inner,leg('a5121-4353011'),leg('a5121-4796225'),138.4);put(outer,from,out,113.4);
  const two=[inner,outer],at=two.map(d=>({...d.car.pose.position})),gone=[false,false];
  for(let t=0;t<30;t+=1/30){traffic.fixedUpdate(1/30);two.forEach((d,i)=>{const p=d.car.pose.position;gone[i]||=Math.hypot(p.x-at[i]!.x,p.z-at[i]!.z)>8})}
  expect(gone).toEqual([true,true]);
},60_000);

// Macclesfield 1: neither had found a way on until it was at the junction, there set across on to the curve of its turn, and each put
// back at every step for touching the other, for good.
it('two turning right across each other from opposite roads both get away',async()=>{
  type P={x:number;z:number};type Leg={points:P[];lengths:number[];lane:number};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='macclesfield-1')!),learner={pose:{position:{x:16,y:0,z:-25},heading:0},speed:0};
  const traffic=new Traffic(place,{count:2,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:Array<{oneway?:boolean}>};drivers:Array<Record<string,unknown>&{leg:Leg;s:number;car:{speed:number;visible:boolean;pose:{position:P;heading:number}}}>;legOf(r:unknown,dir:1|-1):Leg;waysOn(l:Leg,kind:string):Array<{make():Leg}>;choose(l:Leg,...a:unknown[]):unknown;place(d:unknown):void;fixedUpdate(dt:number):void};
  const dir=(a:P,b:P)=>Math.atan2(b.x-a.x,a.z-b.z),end=(l:Leg)=>l.points.at(-1)!,out=(l:Leg)=>dir(l.points.at(-2)!,end(l)),turn=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  const legs=traffic.location.roads.flatMap(r=>(r.oneway?[1] as const:[1,-1] as const).map(k=>traffic.legOf(r,k))).filter(l=>Math.hypot(end(l).x-16.5,end(l).z+54.5)<6);
  const two=[296,116].map(h=>legs.find(l=>Math.abs(turn(out(l),h*Math.PI/180))<.35)!);
  // (The way on each finds, when it looks again.)
  const turns=new Map<Leg,Leg>(),choose=traffic.choose.bind(traffic);traffic.choose=(leg,...a)=>turns.get(leg)??choose(leg,...a);
  two.forEach((leg,i)=>{
    const upcoming=traffic.waysOn(leg,'car').map(o=>o.make()).find(n=>turn(out(leg),dir(n.points[0]!,n.points[1]!))>.8)!;
    expect(upcoming,'a right turn').toBeTruthy();
    const d=traffic.drivers[i]!;
    Object.assign(d,{leg,s:leg.lengths.at(-1)!-18,lat:leg.lane,next:null,upcoming:null,via:undefined,bend:undefined,waited:0});d.car.speed=4;d.car.visible=true;traffic.place(d);
    turns.set(leg,upcoming);
  });
  const from=traffic.drivers.map(d=>({...d.car.pose.position})),gone=[false,false];
  for(let t=0;t<40&&gone.includes(false);t+=1/60){traffic.fixedUpdate(1/60);traffic.drivers.forEach((d,i)=>{const p=d.car.pose.position;gone[i]||=d.leg!==two[i]&&Math.hypot(p.x-from[i]!.x,p.z-from[i]!.z)>9})}
  expect(gone).toEqual([true,true]);
},60_000);

// Leicester (Cannock Street) 2, the end of Barkbythorpe Road: a bus turning in left, right across one waiting to come out. That one backed
// three metres, came straight on again, and the two met in the same place, again and again: 24 s, the learner behind them.
it('of two buses turning across each other at the end of a road, one backs out of all of the other\'s way and stays there until it is round',async()=>{
  type P={x:number;z:number};type Leg={road:unknown;points:P[];lengths:number[];lane:number};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='leicester-cannock-street-1')!),learner={pose:{position:{x:-560,y:0,z:67},heading:0},speed:0};
  const traffic=new Traffic(place,{count:2,buses:2,cycles:0,parked:[],learner:()=>learner,seed:4,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:Array<{id:string}>};drivers:Array<Record<string,unknown>&{leg:Leg;s:number;car:{kind:string;speed:number;visible:boolean;pose:{position:P;heading:number}}}>;legOf(r:unknown,dir:1|-1,from:number,kind:string):Leg;waysOn(l:Leg,kind:string):Array<{make():Leg}>;choose(l:Leg,...a:unknown[]):unknown;place(d:unknown):void;fixedUpdate(dt:number):void};
  const dir=(a:P,b:P)=>Math.atan2(b.x-a.x,a.z-b.z),end=(l:Leg)=>l.points.at(-1)!,out=(l:Leg)=>dir(l.points.at(-2)!,end(l)),turn=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  // (Each from 60 m before the junction, so that neither turns off before it.)
  const [waits,turnsIn]=['barkbythorpe-road-1394447428','humberstone-lane-4429906'].map(id=>traffic.legOf(traffic.location.roads.find(r=>r.id===id),-1,60,'bus')) as [Leg,Leg];
  const turns=new Map<Leg,Leg>(),choose=traffic.choose.bind(traffic);traffic.choose=(leg,...a)=>turns.get(leg)??choose(leg,...a);
  // (The one coming out is asked to back, as it was there: the first in the list asks.)
  const [two,one]=traffic.drivers as [typeof traffic.drivers[0],typeof traffic.drivers[0]];
  expect([one.car.kind,two.car.kind]).toEqual(['bus','bus']);
  for(const [d,leg,way,before] of [[one,waits,1,8.8],[two,turnsIn,-1,6.9]] as const){
    const upcoming=traffic.waysOn(leg,'bus').map(o=>o.make()).find(n=>turn(out(leg),dir(n.points[0]!,n.points[1]!))*way>.6)!;
    expect(upcoming,'a turn').toBeTruthy();
    Object.assign(d,{leg,s:leg.lengths.at(-1)!-before,lat:leg.lane,next:null,upcoming,via:undefined,bend:undefined,waited:0});d.car.speed=0;d.car.visible=true;traffic.place(d);
    turns.set(leg,upcoming);
  }
  const away=[Infinity,Infinity];
  for(let t=0;t<60&&away.includes(Infinity);t+=1/60){traffic.fixedUpdate(1/60);[one,two].forEach((d,i)=>{if(d.leg.road&&d.leg!==[waits,turnsIn][i]&&d.s>8)away[i]=Math.min(away[i]!,t)})}
  expect(Math.max(...away),'both are away (s)').toBeLessThan(25);
},60_000);
