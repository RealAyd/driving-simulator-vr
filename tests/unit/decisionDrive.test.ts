import {describe,expect,it} from 'vitest';
import {decisionPath} from '../../src/decision/plan';
import type {DecisionRoute} from '../../src/decision/route';
import {published} from './routesWanted';
import {EVERYDAY,asDriven,drive,loadScene,segDistance,misplaced} from './decisionDrive';
import {BACK_TO_CENTRE,TO_NEXT} from '../../src/decision/runner';

/** As learners get them. */
const BRENTWOOD_ROUTE_1=published('brentwood-1'),BRENTWOOD_ROUTE_2=published('brentwood-2'),CHELMSFORD_ROUTE_1=published('chelmsford-1'),CHELMSFORD_ROUTE_2=published('chelmsford-2');

/** A Brentwood 1 challenge's place in the route (practised on its own), by id: the route gains challenges. */
const indexOf=(id:string)=>BRENTWOOD_ROUTE_1.challenges.findIndex(c=>c.id===id);

/** Every pause of each route driven right, in order. */
const PAUSES:Record<string,string[]>={
  'brentwood-1':['leave-test-centre/footway','leave-test-centre/line','leave-test-centre/clear',
    'station-crossing/green',
    'queens-road-roundabout/approach','queens-road-roundabout/clear',
    'chatham-mini/approach','chatham-mini/clear',
    'high-street-lights/approach','high-street-lights/clear',
    'wilsons-corner/approach','wilsons-corner/clear',
    'ingrave-mini/approach','ingrave-mini/clear',
    'queens-road-meeting/approach','queens-road-meeting/held',
    'crown-street-mini/approach','crown-street-mini/clear',
    'rose-valley-pull-up/approach','rose-valley-pull-up/stopped',
    'rose-valley-move-off/check','rose-valley-move-off/clear',
    'king-edward-emerge/approach','king-edward-emerge/clear'],
  'brentwood-2':['crescent-road-zebra/approach','crescent-road-zebra/clear',
    'kavanaghs-emerge/approach','kavanaghs-emerge/clear',
    'london-road-pull-up/approach','london-road-pull-up/stopped',
    'london-road-move-off/check','london-road-move-off/clear',
    'brook-street-lights/approach','brook-street-lights/green',
    'eagle-way-crossroads/approach','eagle-way-crossroads/clear',
    'the-drive-mini/approach',
    'test-centre-entry/approach','test-centre-entry/clear'],
  'chelmsford-1':['leave-test-centre/approach','leave-test-centre/green',
    'westway-lights/approach',
    'britvic-roundabout/approach','britvic-roundabout/clear',
    'st-johns-right/approach','st-johns-right/clear',
    'hamlet-pull-up/approach','hamlet-pull-up/stopped',
    'hamlet-move-off/check','hamlet-move-off/clear',
    'hamlet-emerge/approach','hamlet-emerge/clear',
    'moulsham-zebra/approach','moulsham-zebra/clear'],
  'chelmsford-2':['leave-test-centre/approach',
    'primrose-emerge/approach','primrose-emerge/line','primrose-emerge/clear',
    'chignal-lights/approach','chignal-lights/clear',
    'melbourne-pull-up/approach','melbourne-pull-up/stopped',
    'melbourne-move-off/check','melbourne-move-off/clear',
    'melbourne-zebra/approach','melbourne-zebra/clear',
    'north-avenue-roundabout/approach','north-avenue-roundabout/clear',
    'kings-road-emerge/approach','kings-road-emerge/clear']
};
/** Where each route's drive ends: inside the test centre's way in (Brentwood), or back on Cromar Way short of the
 * units (Chelmsford: the centre's own gate is not in the map). */
const END:Record<string,{x:number;z:number}>={
  'brentwood-1':{x:480,z:14},'brentwood-2':{x:480,z:14},'chelmsford-1':{x:-661.6,z:-105},'chelmsford-2':{x:-6.6,z:1008.2}
};
const ROUTES:DecisionRoute[]=[BRENTWOOD_ROUTE_1,BRENTWOOD_ROUTE_2,CHELMSFORD_ROUTE_1,CHELMSFORD_ROUTE_2];

type Run=Awaited<ReturnType<typeof drive>>;
const keyOf=(p:Run['pauses'][number])=>`${p.at.challenge.id}/${p.at.stage.id}`;
/** Each pause as its challenge depicts it: stopped at a line, or on the move; the road user the moment waits for where it
 * should be; the road users shown waiting not yet moving. */
function asDepicted(r:Run,route:DecisionRoute){
  for(const p of r.pauses){
    const key=keyOf(p);
    if(p.at.place.pause.kind==='stop')expect(p.car.speed,key).toBeLessThan(.06);
    // (On the move: slowed behind traffic, it may be, but not stopped.)
    else expect(p.car.speed,key).toBeGreaterThan(1.5);
    expect(misplaced(p)).toBeNull();
  }
  const at=(key:string)=>r.pauses.find(p=>keyOf(p)===key)!;
  const near=(key:string,actor:string)=>{const p=at(key),a=p.actors[actor]!;return Math.hypot(a.x-p.car.position.x,a.z-p.car.position.z)};
  if(route===BRENTWOOD_ROUTE_1){
    // Waiting where they are shown waiting.
    expect(at('station-crossing/green').actors['station-pedestrian']!.started).toBe(true);
    // The pulled-up car: the cyclist close behind as it is to move off.
    expect(near('rose-valley-move-off/check','cyclist'),'cyclist behind').toBeLessThan(25);
  }else if(route===BRENTWOOD_ROUTE_2){
    // The van close behind as the car is to pull up, and as it is to move off.
    expect(near('london-road-pull-up/approach','pullup-van'),'van behind').toBeLessThan(30);
    expect(near('london-road-move-off/check','pullup-van'),'van behind').toBeLessThan(20);
    // Stopped in Mascalls Lane, in the way, when the lights turn green.
    expect(at('brook-street-lights/green').actors['brook-car']!.started).toBe(false);
    expect(near('brook-street-lights/green','brook-car'),'brown car in the way').toBeLessThan(30);
  }else if(route===CHELMSFORD_ROUTE_1){
    // Still on the crossing as the lights turn green; the cyclist close behind as the car is to move off.
    expect(near('leave-test-centre/green','cromar-pedestrian'),'pedestrian in front').toBeLessThan(9);
    expect(near('hamlet-move-off/check','cyclist'),'cyclist behind').toBeLessThan(30);
  }else if(route===CHELMSFORD_ROUTE_2){
    // The grey car close behind as the car is to move off.
    expect(near('melbourne-move-off/check','melbourne-car'),'grey car behind').toBeLessThan(30);
  }
}

describe('decision routes, driven',()=>{
  for(const route of ROUTES){
    it(`${route.id}: plans a way through the route on the scene's roads`,async()=>{
      const {place,keepClear}=await loadScene(route);
      const path=decisionPath(place,route,keepClear);
      expect(path&&path.length).toBeGreaterThan(500);
    },60_000);
    it(`${route.id}: has cars parked at the kerbs, none on the car's way or the road users' paths`,async()=>{
      const {place,kerb,keepClear}=await loadScene(route);
      const path=decisionPath(place,route,keepClear)!;
      expect(kerb.length).toBeGreaterThan(60);
      // (Passed with room: a car's half-width and a little more from the parked car's side.)
      const near=(line:readonly {x:number;z:number}[])=>kerb.filter(k=>line.some((p,i)=>i>0&&segDistance(line[i-1]!,p,k)<k.halfWidth+1.2));
      expect(near(path)).toEqual([]);
      for(const a of route.actors)expect(near(a.path),a.id).toEqual([]);
    },60_000);
    it(`${route.id}: drives the right answers to a pass: each pause where it should be, the traffic as depicted, nothing hit`,async()=>{
      const r=await drive({},null,0,undefined,await asDriven(route));
      expect(r.result?.passed).toBe(true);
      expect(r.result?.faults).toEqual([]);
      expect(r.pauses.map(keyOf)).toEqual(PAUSES[route.id]);
      asDepicted(r,route);
      // The directions, in order; and between challenges far apart, that the drive goes on to the next.
      expect(r.said.filter(t=>t!==TO_NEXT&&t!==BACK_TO_CENTRE)).toEqual(route.challenges.map(c=>c.instruction));
      expect(r.said).toContain(TO_NEXT);
      // (A cyclist or van passing the car pulled up at the kerb is the closest: centre to centre.)
      expect(r.closest,r.closestWho).toBeGreaterThan(2.2);
      expect(r.offRoad,r.offAt.join('; ')).toBe(0);
      expect(r.redRun,r.redAt.join('; ')).toBe(0);
      expect(r.fixedHits).toEqual([]);
      // Back at the test centre at the end.
      const end=END[route.id]!;
      expect(Math.hypot(r.car.position.x-end.x,r.car.position.z-end.z)).toBeLessThan(12);
    },900_000);
  }
  it('holds the car when the learner pulls out of the test centre in front of the brown car, records it, and asks again',async()=>{
    const r=await drive({'leave-test-centre/line':['look-right','signal-left','go']},0,0,undefined,await asDriven(BRENTWOOD_ROUTE_1));
    expect(r.result?.dangerous).toBe(1);
    expect(r.result?.interventions).toBe(1);
    expect(r.result?.passed).toBe(false);
    expect(r.pauses.map(p=>p.at.stage.id)).toEqual(['footway','line','clear']);
    // Held at the line: the clear pause finds the car where the line pause did.
    expect(Math.hypot(r.pauses[2]!.car.position.x-r.pauses[1]!.car.position.x,r.pauses[2]!.car.position.z-r.pauses[1]!.car.position.z)).toBeLessThan(.5);
    expect(r.closest).toBeGreaterThan(3);
  },120_000);
  it('holds the car behind the van when the learner tries to squeeze past into the oncoming car',async()=>{
    const r=await drive({'queens-road-meeting/approach':['mirror-interior','go']},indexOf('queens-road-meeting'),0,undefined,await asDriven(BRENTWOOD_ROUTE_1));
    expect(r.result?.interventions).toBe(1);
    expect(r.result?.dangerous).toBe(1);
    expect(r.pauses.map(p=>p.at.stage.id)).toEqual(['approach','held']);
    expect(r.pauses[1]!.car.speed).toBeLessThan(.06);
    expect(r.closest).toBeGreaterThan(2.2);
  },120_000);
  it('practises one challenge on its own, from a little before it, and pulls up just past it',async()=>{
    const r=await drive({'rose-valley-move-off/clear':['mirror-interior','mirror-left','blind-spot-left','blind-spot-right','mirror-right','give-way']},indexOf('rose-valley-move-off'),0,undefined,await asDriven(BRENTWOOD_ROUTE_1));
    expect(r.result?.practice).toBe(true);
    expect(r.pauses.map(keyOf)).toEqual(['rose-valley-move-off/check','rose-valley-move-off/clear']);
    expect(r.result?.faults.map(f=>f.ruleId)).toEqual(['hesitation']);
    // Not on round the rest of the route.
    expect(Math.hypot(r.car.position.x-790.7,r.car.position.z+573.6)).toBeLessThan(45);
  },120_000);
  it('route 2: waits on green at the Brook Street lights when there is no space to complete the turn',async()=>{
    const r=await drive({'brook-street-lights/green':['look-left','go']},4,0,undefined,await asDriven(BRENTWOOD_ROUTE_2));
    expect(r.result?.interventions).toBe(1);
    expect(r.result?.faults.map(f=>[f.ruleId,f.level])).toEqual([['no-space','serious']]);
    // (Held; once the brown car is out of the way the car goes by itself, as in PAUSES: nothing more is asked at these lights.)
    expect(r.pauses.map(p=>p.at.stage.id)).toEqual(['approach','green']);
    expect(r.closest).toBeGreaterThan(3);
  },120_000);
});

describe('decision routes with Skip ahead pressed whenever it is offered',()=>{
  for(const route of ROUTES)it(`${route.id}: every challenge still comes, as depicted, with traffic about; the drive is shorter`,async()=>{
    const r=await drive({},null,EVERYDAY,4,await asDriven(route),true);
    console.log(`${route.id} with skips: ${r.skips} skips, ${Math.round(r.driven)} s driven`);
    expect(r.skips).toBeGreaterThan(1);
    expect(r.result?.passed).toBe(true);
    expect(r.result?.faults).toEqual([]);
    expect(r.pauses.map(keyOf)).toEqual(PAUSES[route.id]);
    asDepicted(r,route);
    expect(r.pauses.flatMap(p=>p.quiet)).toEqual([]);
    expect(r.metWho).toEqual([]);
    expect(r.closest).toBeGreaterThan(2.2);
    expect(r.redRun,r.redAt.join('; ')).toBe(0);
    expect(r.offRoad,r.offAt.join('; ')).toBe(0);
    expect(r.fixedHits).toEqual([]);
    expect(Math.hypot(r.car.position.x-END[route.id]!.x,r.car.position.z-END[route.id]!.z)).toBeLessThan(12);
  },1_500_000);
});

describe('decision routes with background traffic',()=>{
  // Several patterns of traffic (each seed brings the cars in differently).
  for(const route of ROUTES)for(const seed of [4,14]){
    it(`${route.id}: drives the right answers to a pass as depicted, with traffic about (pattern ${seed})`,async()=>{
      const r=await drive({},null,EVERYDAY,seed,await asDriven(route));
      console.log(`${route.id} pattern ${seed}: ${r.nearby.toFixed(1)} road users within 100 m on average, ${r.ahead.toFixed(1)} of them ahead; quiet ${JSON.stringify(r.pauses.map(p=>p.quiet))}; met ${r.metWho}; closest ${r.closestTraffic.toFixed(2)} ${r.closestTrafficWho}; stand ${r.longestStand.toFixed(1)} ${r.standAt}`);
      expect(r.result?.passed).toBe(true);
      expect(r.result?.faults).toEqual([]);
      expect(r.pauses.map(keyOf)).toEqual(PAUSES[route.id]);
      // Each moment as depicted, however the traffic held the car up on the way.
      asDepicted(r,route);
      // No background car coming towards the car in a junction in hand when the scene stops.
      expect(r.pauses.flatMap(p=>p.quiet)).toEqual([]);
      // Nothing touches: background traffic, the route's road users, the learner's car; no red light run.
      expect(r.metWho).toEqual([]);
      expect(r.closestTraffic,r.closestTrafficWho).toBeGreaterThan(.25);
      expect(r.closest).toBeGreaterThan(2.2);
      expect(r.redRun,r.redAt.join('; ')).toBe(0);
      expect(r.offRoad,r.offAt.join('; ')).toBe(0);
      expect(r.fixedHits).toEqual([]);
      // Never stuck: a stand while driving on is a wait at a line or a red light (a long one at a busy junction).
      expect(r.longestStand,r.standAt).toBeLessThan(45);
    },1_500_000);
  }
});
