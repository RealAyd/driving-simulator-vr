import {describe,expect,it} from 'vitest';
import {openFreeDrive} from './freeDrivePlace';
import {auditTraffic} from '../stress/freeDriveAudit';
import {parseLocation,type Location} from '../../src/contracts';
import {surfaceAt} from '../../src/world/roadGeometry';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {RoadNetwork} from '../../src/test/route';
import {driveRoute} from './trafficDrive';
import {Traffic} from '../../src/actors/traffic';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import goodmayesJson from '../../content/locations/goodmayes.json';

// (Node modules by name: the unit tests are type-checked for the browser.)
const node=(m:string)=>import(/* @vite-ignore */ m);

describe('Background traffic keeps to the road (one-lane streets, mini-roundabouts, overtaking)',()=>{
  // Before: cars in these towns had a wheel on the pavement 1.3 to 2.4% of the time (half a lane too far over on roads
  // one lane wide; round the outside of mini-roundabouts; round a bicycle where there is no room for it).
  // Swindon: into one-way streets off two-way roads, and turning round over a central reservation (.1% of the time, now none).
  for(const [scene,metres,most] of [['chorley-route-1',900,.008],['lanark-route-1',900,.008],['swindon-route-1',1500,.0005]] as const)it(scene,async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location);
    // As the app sets a scene up: its roundabouts prepared, the learner on the nearest road.
    prepareRoundabouts(loc);
    const b=new RoadNetwork(loc).startNear(loc.spawn.position.x,loc.spawn.position.z,loc.spawn.headingDeg*Math.PI/180)!;
    loc.spawn={...loc.spawn,position:{x:b.x,z:b.z},headingDeg:(b.heading*180/Math.PI+360)%360};
    const on=(x:number,z:number)=>surfaceAt(loc,x,z)?.kind==='carriageway';
    let step=0,seen=0,off=0;
    driveRoute(loc,5,{},metres,9,({traffic})=>{
      if(step++%6)return;
      for(const car of traffic.cars){
        if(!car.visible||car.parked||car.kind==='cycle')continue;
        const p=car.pose.position,fx=Math.sin(car.pose.heading),fz=-Math.cos(car.pose.heading),w=car.halfWidth-.45;
        seen++;
        if([-.6,.6].some(a=>[-1,1].some(s=>!on(p.x+fx*a*car.halfLength-fz*s*w,p.z+fz*a*car.halfLength+fx*s*w))))off++;
      }
    });
    expect(seen).toBeGreaterThan(500);
    expect(off/seen,`${(off/seen*100).toFixed(2)}% of the time over the edge`).toBeLessThan(most);
  },240_000);

  // Before: at each junction a car turned the whole corner in one step (569 in nine minutes here), to the far side of
  // the road it came into, and mostly without signalling.
  it('cars steer round a corner, on to their own side of the road they turn into, and signal first',()=>{
    const loc=parseLocation(goodmayesJson),parked=kerbFootprints(layoutTownscape(loc)!),sp=loc.spawn.position;
    prepareRoundabouts(loc);
    const learner={pose:{position:{x:sp.x,y:0,z:sp.z},heading:loc.spawn.headingDeg*Math.PI/180},speed:0};
    let spins=0,jumps=0,turns=0,signalled=0;
    for(const seed of [1,2]){
      const traffic=new Traffic(loc,{count:20,buses:1,cycles:2,parked,learner:()=>learner,seed}),was=new Map<string,Array<{t:number;x:number;z:number;h:number;sign:string;turned:boolean}>>();
      for(let t=0;t<120;t+=1/30){
        traffic.fixedUpdate(1/30);
        for(const c of traffic.cars){
          if(!c.visible){was.delete(c.id);continue}
          const {position:{x,z},heading:h}=c.pose,past=was.get(c.id)??[],last=past.at(-1),turn=(a:number)=>Math.atan2(Math.sin(h-a),Math.cos(h-a));
          // (Back elsewhere, out of sight: not a jump.)
          if(last&&Math.hypot(x-last.x,z-last.z)<20){if(Math.abs(turn(last.h))>.5)spins++;if(Math.hypot(x-last.x,z-last.z)>c.speed/30+.5)jumps++}
          else past.length=0;
          // (A right angle or so within 4 s: signalled in that time, or the 4 s before?)
          const from=past.find(p=>p.t>t-4),round=from?turn(from.h):0,turned=Math.abs(round)>1;
          if(turned&&!last!.turned){turns++;if(past.some(p=>p.sign===(round>0?'right':'left')))signalled++}
          past.push({t,x,z,h,sign:c.indicating??'off',turned});while(past[0]!.t<t-8)past.shift();
          was.set(c.id,past);
        }
      }
    }
    expect(turns).toBeGreaterThan(60);
    expect(spins/turns,`${spins} spins in ${turns} turns`).toBeLessThan(.05);
    expect(jumps/turns,`${jumps} jumps in ${turns} turns`).toBeLessThan(.05);
    expect(signalled/turns,`${signalled} of ${turns} signalled`).toBeGreaterThan(.9);
  },120_000);

  // Before: the map draws this road in pieces, the first 3 m long, and a car turned the whole corner inside that: round on
  // the spot (65 degrees at once).
  it('a corner into a short piece of road is driven on past it, not on the spot (Yeovil, Copse Road)',async()=>{
    const scene='yeovil-route-1',from='copse-road-4287634',piece='western-avenue-218966325';
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location);
    prepareRoundabouts(loc);
    type Leg={road:{id:string};dir:1|-1;exit?:unknown;endNode:number;lengths:number[]};type Way={road:{id:string};make():Leg};
    const traffic=new Traffic(loc,{count:1,parked:[],learner:()=>({pose:{position:{x:0,y:0,z:0},heading:0},speed:0}),seed:1}) as unknown as {
      drivers:Array<{car:object}>;legOf(road:object,dir:1|-1):Leg;waysOn(leg:Leg,kind:string):Way[];bendOf(d:object):{headings:number[];before:number;after:number}|null};
    const road=loc.roads.find(r=>r.id===from)!,car={...traffic.drivers[0]!.car,kind:'car'};
    let turns=0;
    for(const dir of [1,-1] as const){
      let leg=traffic.legOf(road,dir);for(let i=0;leg.exit&&i<20;i++)leg=traffic.legOf(road,dir);
      for(const way of traffic.waysOn(leg,'car').filter(w=>w.road.id===piece)){
        const d={leg,upcoming:way.make(),car,s:0,lat:0},bend=traffic.bendOf(d)!;turns++;
        const most=Math.max(...bend.headings.slice(1).map((h,i)=>Math.abs(Math.atan2(Math.sin(h-bend.headings[i]!),Math.cos(h-bend.headings[i]!)))));
        expect(most,'the most it turns in a twentieth of the corner (radians)').toBeLessThan(.3);
      }
    }
    expect(turns).toBeGreaterThan(0);
  },60_000);

  // Before: on a road under 20 m long (Oasthouse Close) one was put down half-way round the corner, and jumped 1.8 m to it.
  it('a car comes in at least 10 m from either end of its road (Swindon)',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const loc=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/swindon-route-1.json.gz')).toString()).location);
    prepareRoundabouts(loc);
    const learner={pose:{position:{x:-560,y:0,z:-440},heading:0},speed:0};
    const traffic=new Traffic(loc,{count:0,parked:[],learner:()=>learner,seed:1}) as unknown as {anyPlace(d:null,kind:string,learner:object):{leg:{lengths:number[]};s:number}|null};
    let placed=0;
    for(let i=0;i<1500;i++){
      const at=traffic.anyPlace(null,'car',learner);
      if(!at)continue;
      placed++;
      expect(Math.min(at.s,at.leg.lengths.at(-1)!-at.s)).toBeGreaterThanOrEqual(10);
    }
    expect(placed).toBeGreaterThan(500);
  },60_000);

  // Before: a car came back out of a turning head a few metres long on to the close it had come up, round a curve over the grass
  // (off the road for a second or more at 50 of the 350 places). One 15 m long or more is driven round, on the road.
  it('no car comes round in a turning head too short for it: loops, and the arms of a T',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    type Way={road:{id:string};dir:1|-1;make():object};
    for(const [file,close,head,comesRound] of [
      ['centres/swindon','lomond-close-11101929','lomond-close-142657238',false],['centres/atherton-manchester','knights-close-731532786','residential-796919969',false],
      ['centres/haddington','gourlaybank-4891215','gourlaybank-1190212578',false],['centres/aberfeldy','duntaylor-avenue-33387627','duntaylor-avenue-210554235',true],
    ] as const){
      const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/${file}.json.gz`)).toString()).location);
      prepareRoundabouts(loc);
      const traffic=new Traffic(loc,{count:0,parked:[],learner:()=>({pose:{position:{x:0,y:0,z:0},heading:0},speed:0}),seed:1}) as unknown as {
        location:{roads:object[]};legOf(road:object,dir:1|-1):{exit?:unknown};waysOn(leg:object,kind:string):Way[]};
      const road=traffic.location.roads.find(r=>(r as {id:string}).id===close)!;
      let into=0,back=0;
      for(const dir of [1,-1] as const){
        let leg=traffic.legOf(road,dir);for(let i=0;leg.exit&&i<20;i++)leg=traffic.legOf(road,dir);
        for(const way of traffic.waysOn(leg,'car').filter(w=>w.road.id===head)){into++;if(traffic.waysOn(way.make(),'car').some(w=>w.road.id===close))back++}
      }
      if(comesRound)expect(into,close).toBeGreaterThan(0);
      expect(back>0,close).toBe(comesRound);
    }
  },60_000);

  // Before, each of these jumped .8 to 3.5 m: moving over at the end of a one-way road for a two-way one it was not going to take
  // (Swansea, Rothesay); its way on chosen too late for a wide curve, and so by none (Scarborough); a bus with one turn hard on
  // another, its front axle still going by the last (Newton Abbot, Tolworth). Or turned on the spot, into a corner too sharp (Newtownards).
  for(const [centre,seconds] of [['Swansea',50],['Rothesay',47],['Scarborough',22],['Newton Abbot',76],['Tolworth (London)',26],['Newtownards',88]] as const)it(`nobody jumps from one road to the next (${centre})`,async()=>{
    const {faults}=auditTraffic(await openFreeDrive(centre),1,seconds);
    expect(faults.filter(f=>f.what==='a car jumps'||f.what==='a car turns on the spot').map(f=>f.where)).toEqual([]);
  },60_000);

  // Before: the road it was turning into closed for a question, a car half round the corner chose another, and jumped to it
  // (15 times in one drive of Macclesfield 1).
  it('a car already in a turn goes on round it when that road is closed for a question',()=>{
    const loc=parseLocation(goodmayesJson),sp=loc.spawn.position;
    prepareRoundabouts(loc);
    const learner={pose:{position:{x:sp.x,y:0,z:sp.z},heading:0},speed:0};
    let closed:Array<{x:number;z:number;radius:number}>=[],turns=0;
    const traffic=new Traffic(loc,{count:20,buses:0,cycles:0,parked:[],learner:()=>learner,seed:1,keepClear:()=>closed});
    const inside=traffic as unknown as {drivers:Array<{car:{id:string;visible:boolean;speed:number;pose:{position:{x:number;z:number}}};leg:object;upcoming?:{points:Array<{x:number;z:number}>;road:object|null}|null}>;bending(d:object):object|null};
    const jumps:string[]=[],seen=new Set<object>();
    for(let t=0;t<120;t+=1/30){
      const d=inside.drivers.find(d=>d.car.visible&&d.upcoming?.road&&inside.bending(d));
      closed=d?[{...d.upcoming!.points.at(-1)!,radius:5}]:[];
      if(d&&!seen.has(d.leg)){seen.add(d.leg);turns++}
      const was=new Map(inside.drivers.filter(d=>d.car.visible).map(d=>[d,{...d.car.pose.position}]));
      traffic.fixedUpdate(1/30);
      for(const [d,p] of was){const q=d.car.pose.position,far=Math.hypot(q.x-p.x,q.z-p.z);if(d.car.visible&&far<20&&far>d.car.speed/30+.5)jumps.push(`${d.car.id} ${far.toFixed(1)} m at ${t.toFixed(1)} s`)}
    }
    expect(turns).toBeGreaterThan(10);
    expect(jumps).toEqual([]);
  },60_000);

  // Before: a car turned off into the 4 m of Ingles Mews on the map and parked there, its back across Christchurch Road, with
  // the learner behind it for the rest of the drive.
  it('no car turns off into a dead end too short to stand in (Folkestone, Ingles Mews)',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const loc=parseLocation(JSON.parse(gunzipSync(readFileSync('public/centres/folkestone.json.gz')).toString()).location);
    const traffic=new Traffic(loc,{count:0,parked:[],learner:()=>({pose:{position:{x:0,y:0,z:0},heading:0},speed:0}),seed:1}) as unknown as {legOf(road:object,dir:1|-1):{exit?:{road:{id:string}}}};
    const road=loc.roads.find(r=>r.id==='christchurch-road-42867609')!,into=new Set<string>();
    for(const dir of [1,-1] as const)for(let i=0;i<200;i++){const exit=traffic.legOf(road,dir).exit;if(exit)into.add(exit.road.id)}
    expect([...into]).not.toContain('ingles-mews-763447279');
  },60_000);

  // Every turn from one road into another, as it is driven. Before: seven in these two places took its wheels over the
  // kerb (moving over to its lane in a two-way road while still in the one-way street before it, half as wide; or cutting a
  // corner), or swung it round on the spot.
  it('turns are driven in curves with the wheels on the road, all over a town (St Helens, Aberdeen South)',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    type Leg={road:{id:string};exit?:unknown;lengths:number[]};
    let turns=0;const bad:string[]=[];
    for(const scene of ['st-helens-liverpool-routes','aberdeen-south-cove-route-1']){
      const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location);
      prepareRoundabouts(loc);
      const traffic=new Traffic(loc,{count:1,parked:[],learner:()=>({pose:{position:{x:0,y:0,z:0},heading:0},speed:0}),seed:1}) as unknown as {
        drivers:Array<{car:object}>;roadNodes:Map<Location['roads'][number],unknown>;legOf(road:object,dir:1|-1):Leg;waysOn(leg:Leg,kind:string):Array<{make():Leg}>;bendOf(d:object):{off:number}|null};
      const car={...traffic.drivers[0]!.car,kind:'car'};
      for(const road of traffic.roadNodes.keys())for(const dir of road.oneway?[1] as const:[1,-1] as const){
        let leg=traffic.legOf(road,dir);for(let i=0;leg.exit&&i<20;i++)leg=traffic.legOf(road,dir);
        if(leg.exit||leg.lengths.at(-1)!<12)continue;
        for(const way of traffic.waysOn(leg,'car')){
          const to=way.make(),bend=traffic.bendOf({leg,upcoming:to,car,s:0,lat:0});
          if(!bend)continue;
          turns++;
          if(bend.off>3)bad.push(`${road.id} -> ${to.road.id}: ${bend.off}`);
        }
      }
    }
    expect(turns).toBeGreaterThan(900);
    expect(bad.length,bad.join(', ')).toBeLessThan(4);
  },120_000);

  // Before: Queen Street, drawn 6 m on past its junction, had a second one there with the same road: cars turned round through
  // the two, on the spot. And cars drove over the pavement into Gasworks Lane, which ends 5 m from the road they were on.
  it('a road is come on to only where it meets the one a car is on (Crewe, Ashford)',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    type Leg={exit?:{road:{id:string}}};
    const load=(scene:string)=>{
      const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location);
      prepareRoundabouts(loc);
      const traffic=new Traffic(loc,{count:0,parked:[],learner:()=>({pose:{position:{x:0,y:0,z:0},heading:0},speed:0}),seed:1}) as unknown as {probe(road:object,dir:1|-1):Leg;waysOn(leg:Leg,kind:string):Array<{road:{id:string}}>;legOf(road:object,dir:1|-1):Leg;choice(leg:Leg,kind:string,learner:object):{road:{id:string};dir:number}|null};
      return {traffic,road:(id:string)=>loc.roads.find(r=>r.id===id)!};
    };
    // (Off Hall O'Shaw Street into the stub past its junction, and back into it at once: never. Along Queen Street, into it: as drivers do.)
    const crewe=load('crewe-route-1'),shaw=crewe.road('hall-o-shaw-street-563656077'),queen=crewe.road('queen-street-126945131'),took=new Set<string>();
    for(let i=0;i<200;i++){const on=crewe.traffic.choice(crewe.traffic.probe(shaw,1),'car',{pose:{position:{x:0,y:0,z:0},heading:0}});if(on)took.add(`${on.road.id} ${on.dir}`)}
    expect([...took]).toEqual([`${queen.id} 1`]);
    const ashford=load('ashford-kent-route-1'),into=new Set<string>();
    for(let i=0;i<200;i++){const exit=ashford.traffic.legOf(ashford.road('elwick-road-29322180'),1).exit;if(exit)into.add(exit.road.id)}
    expect([...into]).not.toContain('gasworks-lane-4522343');
  },60_000);

  // Before: cars went on to the single-track part of Wilton Hill from both ends, met in the middle, and stood there for good.
  it('nobody goes on to a short single-track stretch with someone coming along it (Hawick, Wilton Hill)',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const loc=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/hawick-route-1.json.gz')).toString()).location);
    prepareRoundabouts(loc);
    type Driver={car:{visible:boolean;parked?:boolean;pose:{position:{x:number;y:number;z:number};heading:number}};leg:object;s:number;lat:number};
    const traffic=new Traffic(loc,{count:2,parked:[],learner:()=>({pose:{position:{x:0,y:0,z:0},heading:0},speed:0}),seed:1}) as unknown as {drivers:Driver[];probe(road:object,dir:1|-1):object;place(d:Driver):void;throughSingle(d:Driver,road:object):string|undefined};
    const road=(id:string)=>loc.roads.find(r=>r.id===id)!,[me,them]=traffic.drivers as [Driver,Driver],narrow=road('wilton-hill-297088722');
    me.leg=traffic.probe(road('wilton-hill-782866883'),-1);me.s=1;
    // (On the far piece of it, coming this way; then going away.)
    for(const [dir,who] of [[1,them],[-1,undefined]] as const){
      them.leg=traffic.probe(road('wilton-hill-130469427'),dir);them.s=10;them.lat=0;them.car.visible=true;them.car.parked=false;traffic.place(them);
      expect(traffic.throughSingle(me,narrow)).toBe((who as {car:{id?:string}}|undefined)?.car.id);
    }
  },60_000);

  // Before: one after another came in to meet the learner there, and none could back out for those behind it, for seven minutes.
  it('nor with the learner coming along it, on a drive of its own; with it going away, pulled up there or out of it they do (Rothesay, Gallowgate)',async()=>{
    const {place,kerb}=await openFreeDrive('Rothesay'),road=(id:string)=>place.roads.find(r=>r.id===id)!,lane=road('gallowgate-26774850'),[a,b]=[lane.centreline[0]!,lane.centreline.at(-1)!];
    const learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:3},at=(k:number,back=false)=>{learner.pose={position:{x:a.x+(b.x-a.x)*k,y:0,z:a.z+(b.z-a.z)*k},heading:Math.atan2(b.x-a.x,a.z-b.z)+(back?Math.PI:0)}};
    const made=(set:boolean)=>new Traffic(place,{count:1,buses:0,cycles:0,parked:kerb,learner:()=>learner,seed:1,motorbikes:false,...(set?{learnerWay:()=>null}:{})}) as unknown as {drivers:{leg:object;s:number;car:{speed:number;visible:boolean;pose:{position:{x:number;z:number}}}}[];learnerIdle:number;probe(r:object,dir:1|-1):{points:{x:number;z:number}[]};throughSingle(d:object,r:object):string|undefined};
    at(.3);
    const traffic=made(false),me=traffic.drivers[0]!;
    // (On the street before it, about to turn on to the few metres of two lanes at the far end of it: it waited on those, in the learner's way out.)
    const piece=road('gallowgate-1491684334'),out=piece.centreline.at(-1)!,street=place.roads.find(r=>r!==piece&&r!==lane&&[r.centreline[0]!,r.centreline.at(-1)!].some(e=>Math.hypot(e.x-out.x,e.z-out.z)<1)&&!r.oneway)!;
    const near=Math.hypot(street.centreline.at(-1)!.x-out.x,street.centreline.at(-1)!.z-out.z)<1;me.leg=traffic.probe(street,near?1:-1);me.s=1;
    expect(traffic.throughSingle(me,piece)).toBe('learner');
    // (Already on them, it goes on out of the way.)
    const was=me.leg;me.leg=traffic.probe(piece,-1);expect(traffic.throughSingle(me,lane)).toBeUndefined();me.leg=was;
    traffic.learnerIdle=61;expect(traffic.throughSingle(me,piece)).toBeUndefined();traffic.learnerIdle=0;
    at(.3,true);expect(traffic.throughSingle(me,piece)).toBeUndefined();
    at(-1.5);expect(traffic.throughSingle(me,piece)).toBeUndefined();
    // (On the learner's planned way in a set, its narrow places see to it.)
    at(.3);const set=made(true),one=set.drivers[0]!;one.leg=set.probe(street,near?1:-1);one.s=1;expect(set.throughSingle(one,piece)).toBeUndefined();
  },60_000);
});

// Since cars take the lane for where they go next: a curve kept from a car in another lane, a lane changed in the middle of a turn, and
// a bus with one axle on the next road, where it was to take another lane, put them metres to the side in one step (78 places).
describe('taking another lane',()=>{
  it.each(['Kendal (Oxenholme Road)','Fraserburgh','Arbroath'])('never moves a vehicle by a jump, nor turns it on the spot (%s)',async centre=>{
    const {faults}=auditTraffic(await openFreeDrive(centre),1,80);
    expect(faults.filter(f=>f.what==='a car jumps'||f.what==='a car turns on the spot')).toEqual([]);
  },120_000);
});
