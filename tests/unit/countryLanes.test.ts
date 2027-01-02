import {beforeAll,describe,expect,it} from 'vitest';
import {LaneUsers,type LaneLearner} from '../../src/actors/laneUsers';
import {EventLog} from '../../src/app/eventLog';
import {allPhrases,sentences} from '../../src/audio/phrases';
import {phraseKey} from '../../src/audio/clips';
import {Instructor} from '../../src/lessons/instructor';
import {BEND_MPH,LANE_COACHING,LANE_WORDS,bendWords} from '../../src/lessons/laneCoach';
import {lanePath} from '../../src/lessons/lanePath';
import {LESSONS} from '../../src/lessons/syllabus';
import {bankColliders,laneBanks} from '../../src/world/lanes/banks';
import {LaneSight,speedToStopIn,stoppingDistance} from '../../src/world/lanes/sight';
import {laneWay} from '../../src/world/lanes/way';
import {onRoad,surfaceAt} from '../../src/world/roadGeometry';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';
import {VehicleController} from '../../src/vehicle/vehicleController';
import {driveLane,type LaneMistakes} from './laneDrive';
import {lessonPlace,type Place} from './lessonDrive';

/**
 * The Country roads lessons: the lanes themselves, and each thing coached noticed when a driver does not do it. (A careful driver, in
 * many patterns: countryLanesDrive.test.ts.)
 */
const ids=['country-bends','country-meeting','country-users'] as const,places=new Map<string,Place>();
const lessonOf=(id:string)=>LESSONS.find(l=>l.id===id)!;
beforeAll(async()=>{for(const id of ids)places.set(id,await lessonPlace(lessonOf(id).scene!))},60000);
const drive=(id:string,seed=1,mistakes:LaneMistakes={})=>{const p=places.get(id)!;return driveLane(p.location,p.obstacles,id,{seed,mistakes})};
const improve=(notes:readonly string[])=>notes.filter(n=>n.startsWith('To improve: ')).map(n=>n.slice(12));
const advice=(a:string)=>new RegExp(`^${a[0]!.toUpperCase()}${a.slice(1)}`.replace(/[()]/g,'\\$&'));

describe('the lanes',()=>{
  it.each(ids)('%s: a bank close on both sides all the way, but at ways in and other lanes; tarmac under the whole drive',id=>{
    const {location}=places.get(id)!,way=laneWay(location)!,banks=laneBanks(location),path=lanePath(way);
    expect(way.half*2).toBe(3);
    const near=(s:number,side:-1|1)=>{const e=way.edge(s,side<0?'left':'right'),p=way.point(s,side*(e+.3));return banks.some(b=>b.points.some(q=>Math.hypot(q.at.x-p.x,q.at.z-p.z)<1.4))};
    let open=0,looked=0;
    for(let s=20;s<way.length-20;s+=2)for(const side of [-1,1] as const){looked++;if(!near(s,side))open++}
    expect(open/looked).toBeLessThan(.12);
    for(const b of banks)for(const p of b.points){expect(p.top).toBeGreaterThan(1.9);expect(onRoad(location,p.at.x,p.at.z)).toBe(false)}
    for(const p of path)expect(surfaceAt(location,p.x,p.z)?.kind).toBe('carriageway');
    // (Solid: a car driven at the bank is stopped by it.)
    expect(bankColliders(location).length).toBeGreaterThan(500);
  });
  it('no more is seen than the banks let be seen: a few metres at the sharpest bends, far along the straights',()=>{
    for(const id of ids){
      const way=laneWay(places.get(id)!.location)!,sight=new LaneSight(way),seen=Array.from({length:Math.floor(way.length/5)-20},(_,k)=>sight.at(k*5+10));
      expect(Math.min(...seen)).toBeLessThan(18);expect(Math.max(...seen)).toBeGreaterThan(90);
      expect(sight.bends(50,way.length-60).length).toBeGreaterThanOrEqual(8);
    }
    // (The Highway Code's typical stopping distances, rule 126: 12 m at 20 mph, 23 at 30, 73 at 60.)
    for(const [mph,m] of [[20,12],[30,23],[60,73]] as const){expect(stoppingDistance(mph*.44704)).toBeCloseTo(m,-.3);expect(speedToStopIn(stoppingDistance(mph*.44704))).toBeCloseTo(mph*.44704,5)}
  });
  it('nobody comes on to the lane, or goes from it, in the learner\'s sight',()=>{
    for(const id of ids){
      const way=laneWay(places.get(id)!.location)!,sight=new LaneSight(way);
      for(const u of way.location.lane!.users)if(!(u.kind==='ahead'&&u.body==='tractor'))expect(u.from-4-u.when,`${id} ${u.id}`).toBeGreaterThan(sight.at(u.when));
    }
  });
  it('only these scenes have a lane',async()=>{
    const node=(m:string)=>import(/* @vite-ignore */ m),{readdirSync,readFileSync}=await node('node:fs'),{gunzipSync}=await node('node:zlib');
    const has=(readdirSync('public/scenes') as string[]).filter(f=>f.endsWith('.gz')&&gunzipSync(readFileSync(`public/scenes/${f}`)).includes('"lane":{"way"')).map(f=>f.replace('.json.gz',''));
    expect(has.sort()).toEqual(ids.map(id=>lessonOf(id).scene!).sort());
    // (And without one nothing of it is done: no banks, nothing solid, no wider tarmac, and the start is found as ever.)
    const {location}=await lessonPlace('alness-route-1');
    expect([laneWay(location),laneBanks(location).length,bankColliders(location).length]).toEqual([null,0,0]);
  },60000);
});

describe('each thing coached is noticed when it is not done',()=>{
  it.each([1,4])('meeting, pattern %i, never into a place nor back to one: the others back up, each time, and the lesson still ends',seed=>{
    const r=drive('country-meeting',seed,{noPlaces:true});
    expect({done:r.finished,hits:r.hits}).toEqual({done:true,hits:[]});
    expect(r.met.every(m=>m.backed)).toBe(true);expect(r.stood,r.standing).toBeLessThan(60);
    expect(improve(r.notes)[0]).toMatch(advice(LANE_COACHING.meeting));
  },60000);
  it.each([1,4])('meeting, pattern %i, stopping short of every place: the others use it, and the learner goes on',seed=>{
    const r=drive('country-meeting',seed,{shy:true});
    expect({done:r.finished,hits:r.hits}).toEqual({done:true,hits:[]});expect(r.stood,r.standing).toBeLessThan(60);expect(r.said).toContain(LANE_WORDS.through);
  },60000);
  it('backing up with no look round',()=>expect(improve(drive('country-meeting',1,{noLook:true}).notes)).toEqual([expect.stringMatching(advice(LANE_COACHING.look))]),60000);
  it('close behind, and fast over the mud',()=>{const r=improve(drive('country-users',1,{close:true}).notes);expect(r.some(t=>advice(LANE_COACHING.behind).test(t))).toBe(true);expect(r.some(t=>advice(LANE_COACHING.mud).test(t))).toBe(true)},60000);
  it('fast by someone walking, and by a cyclist',()=>{const r=improve(drive('country-users',1,{rush:9}).notes);expect(r.some(t=>advice(LANE_COACHING.walker).test(t))).toBe(true);expect(r.some(t=>advice(LANE_COACHING.cyclist).test(t))).toBe(true)},60000);
  it('pulled up out on the lane',()=>expect(improve(drive('country-users',1,{onLane:true}).notes)).toEqual([expect.stringMatching(advice(LANE_COACHING.layby))]),60000);
  it('round the bends at 30 mph: told before, and each bend seen in less than that noted',()=>{
    // (Carried along the lane at a steady speed: the assisted steering would brake for the bends itself.)
    const {location}=places.get('country-bends')!,way=laneWay(location)!,at=(v:number)=>{
      let time=0,s=40;const l=():LaneLearner=>({s,lat:0,speed:v}),users=new LaneUsers(way,l,()=>time),said:string[]=[];
      const i=new Instructor({location,lesson:lessonOf('country-bends'),events:new EventLog(()=>time),now:()=>time,learner:()=>({...way.point(s),heading:way.heading(s),speed:v,indicator:'off'}),traffic:()=>[],signals:()=>[],parked:[],say:t=>said.push(t),lane:users});
      i.reset();
      for(;s<1320;time+=1/60,s+=v/60)i.fixedUpdate(1/60);
      return {said,tally:i.lane!.tally,notes:i.notes()};
    };
    const fast=at(13.4),slow=at(4);
    expect(fast.said.filter(t=>t.startsWith(LANE_WORDS.bend)).length).toBeGreaterThanOrEqual(7);
    expect(fast.tally.bends-fast.tally.slow).toBeGreaterThanOrEqual(7);expect(improve(fast.notes)[0]).toMatch(advice(LANE_COACHING.bend));
    // The speed named goes by what is seen there: 10 mph at the blindest, more where more is seen, never more than stops in half of it.
    const named=at(20).said.flatMap(t=>/(\d+) mph would do here/.exec(t)?.[1]??[]).map(Number);
    expect(Math.min(...named)).toBe(10);expect(new Set(named).size).toBeGreaterThanOrEqual(3);
    for(const b of new LaneSight(way).bends(50,1310))expect(stoppingDistance(Number(/(\d+) mph/.exec(bendWords(speedToStopIn(b.sight/2)))![1])*.44704)).toBeLessThan(b.sight/2+.1);
    expect(slow.said.some(t=>t.startsWith(LANE_WORDS.bend))).toBe(false);expect(slow.tally.slow).toBe(slow.tally.bends);expect(improve(slow.notes)).toEqual([]);
  });
});

describe('into the bank',()=>{
  it.each([[-1,.25],[1,.25],[-1,.06],[1,.06]] as const)('side %i, turned %f: stopped by it, one touch, said; backs off it and drives on',(side,turned)=>{
    const {location,obstacles}=places.get('country-bends')!,way=laneWay(location)!;let time=0;
    const events=new EventLog(()=>time),p=way.point(160),controls={throttle:0,brake:0,steer:0,reverse:false};
    const car=new VehicleController({position:{x:p.x,y:0,z:p.z},heading:way.heading(160)+side*turned},{read:()=>controls} as never,
      {surfaceHeightAt:()=>0,surfaceKindAt:(x:number,z:number)=>surfaceAt(location,x,z)?.kind==='carriageway'?'carriageway':'none'} as never,obstacles,events);
    car.reset();
    const run=(seconds:number,c:Partial<typeof controls>)=>{Object.assign(controls,{throttle:0,brake:0,steer:0,reverse:false},c);for(let k=0;k<seconds*60;k++){time+=1/60;car.fixedUpdate(1/60)}},at=()=>way.find(car.state.position.x,car.state.position.z)!;
    run(7,{throttle:.5,steer:side*.1});
    const hits=()=>events.events.filter(e=>e.type==='vehicle.collision').length,s0=at().s;
    expect(hits()).toBe(1);expect(Math.abs(car.state.speed)).toBeLessThan(.5);
    run(2.2,{throttle:.4,reverse:true,steer:0});run(1,{brake:1});
    expect(at().s).toBeLessThan(s0-.8);
    // On, turned away from it and then along the lane.
    const assist=new SteeringAssist(lanePath(way),car.params);
    for(let k=0;k<60*8;k++)run(1/60,{throttle:car.state.speed<3?.4:0,steer:assist.steer({position:car.state.position,heading:car.state.heading,steerAngle:car.state.steerAngle},car.state.speed)});
    expect(at().s).toBeGreaterThan(s0+10);expect(hits()).toBe(1);
  });
});

it('what is said on the lanes is in the list to record, with no long dashes',()=>{
  const list=new Set(allPhrases().map(phraseKey)),said=[...Object.values(LANE_WORDS),...BEND_MPH.map(v=>bendWords(v/2.236)),...Object.values(LANE_COACHING).map(c=>`Next time, ${c}.`),...ids.map(id=>lessonOf(id).say)];
  for(const t of said)for(const s of sentences(t))expect(list.has(phraseKey(s)),s).toBe(true);
  for(const id of ids){const l=lessonOf(id);for(const t of [...said,l.title,l.summary,l.objective,l.rules,...l.steps,...l.briefing])expect(t).not.toMatch(/[—–]/)}
});
