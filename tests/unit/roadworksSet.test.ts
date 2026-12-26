import {describe,expect,it} from 'vitest';
import type {Vec2} from '../../src/contracts';
import {goingRoundWorks,type InTheWay} from '../../src/decision/passingWorks';
import type {ChallengeDef,DecisionRoute,RouteActor} from '../../src/decision/route';
import {ALL_ROUTES} from '../../src/decision/routes';
import {assessStage,summarise} from '../../src/decision/assess';
import {toTenths,writeSet} from '../../src/decision/sets/build';
import {readSet,type ChallengeForm} from '../../src/decision/sets/form';
import {placeOnStretch,standingOn} from '../../src/world/roadworks/place';
import {placeWorks,worksPoint} from '../../src/world/roadworks/works';
import {sampleRoad} from '../../src/world/roadGeometry';
import {boxesOverlap} from '../../src/world/obstacles';
import {drive,loadScene} from './decisionDrive';

/** The three scenarios as the README says to write them, on Weald Park Way in the Brentwood scene. */
const AT={x:-1218.9,z:-1149.6,headingDeg:154.2,length:38};
const base=ALL_ROUTES.find(r=>r.id==='brentwood-1')!;
async function scenario(who:'nobody'|'car'|'motorbike',lights=false):Promise<DecisionRoute>{
  const {place,layout}=await loadScene(base),{works,written,problems}=placeOnStretch(place,{...AT,...(lights?{length:60,lights:true as const}:{})},standingOn(layout),20);
  expect(problems).toEqual([]);
  const at=(s:number,lat:number):Vec2=>{const p=worksPoint(works!,s,lat);return {x:p.x,z:p.z}},
    // (A point at least every 6 m: the road bends a little on the way there.)
    line=(...p:Array<[number,number]>)=>p.flatMap(([s,lat],i)=>{const n=p[i+1];return n?Array.from({length:Math.max(1,Math.ceil(Math.abs(n[0]-s)/6))},(_,k)=>k*6/Math.abs(n[0]-s)).map(t=>at(s+(n[0]-s)*t,lat+(n[1]-lat)*t)):[at(s,lat)]});
  const actors:RouteActor[]=who==='car'?[{id:'works-car',name:'white car',colour:'#e5e7eb',speed:8,path:line([150,-1.6],[100,-1.6],[50,-1.6],[0,-1.6],[-50,-1.6],[-100,-1.6])}]
    :who==='motorbike'?[{id:'works-motorbike',name:'motorbike',colour:'#b91c1c',kind:'motorbike',speed:6,waits:true,path:line([-17,1.5],[-10,.9],[2,-.9],[12,-1.3],[34,-1.3],[50,.6],[62,1.6],[150,1.6])}]:[];
  const inWay:InTheWay|null=who==='car'?{coming:'white car'}:who==='motorbike'?{ahead:'motorbike'}:null,id=actors[0]?.id;
  const clear={frame:{yaw:0,pitch:20},state:'Before the roadworks on Weald Park Way.'};
  const c:ChallengeDef={id:'roadworks',title:'Going round roadworks',where:'Weald Park Way',instruction:'Follow the road ahead, please.',instructAt:at(-85,1.6),endAt:at(works!.length+30,1.6),
    starts:id?[{actor:id,at:at(who==='car'?-85:-52,1.6),delay:0}]:[],quiet:[0,20,40,60].map(s=>({...at(s-10,0),radius:18})),
    place:id?{
      coming:{pause:{kind:'moving',at:at(-42,1.6)},when:{actor:id,at:who==='car'?at(48,-1.6):at(-8,.6)},frame:{yaw:0,pitch:20},state:'On Weald Park Way, roadworks ahead.'},
      clear:{...clear,pause:{kind:'stop',at:at(-22,1.6)},when:{actor:id,at:who==='car'?at(-34,-1.6):at(48,.4)}}
    }:{clear:{...clear,pause:{kind:'moving',at:at(-42,1.6)}}},
    stages:goingRoundWorks(inWay)};
  return {id:'brentwood-99',title:'Roadworks',scene:base.scene,briefing:'',start:{...at(-120,1.6),headingDeg:AT.headingDeg},through:[at(100,1.6),at(180,1.6)],actors,works:[written],challenges:[c]};
}

describe('roadworks in a scenario set',()=>{
  for(const who of ['nobody','car','motorbike'] as const)it(`${who} in the way: every question comes, and the car goes round and back in, touching nothing`,async()=>{
    const route=await scenario(who),{place}=await loadScene(route),works=placeWorks(place)[0]!;
    const line:Array<{s:number;lat:number}>=[],touched=new Set<string>();
    (globalThis as {__driveTrace?:unknown}).__driveTrace=({car}:{car:{position:Vec2;heading:number}})=>{
      const q=sampleRoad(works.road,car.position.x,car.position.z);line.push({s:(q.along-works.from)*works.dir,lat:-q.lateral*works.dir});
      for(const t of works.things)if(boxesOverlap({id:'car',cx:car.position.x,cz:car.position.z,heading:car.heading,halfW:.95,halfD:2.2},{id:t.id,cx:t.x,cz:t.z,heading:t.heading,halfW:t.halfWidth,halfD:t.halfLength}))touched.add(t.id);
    };
    const r=await drive({},null,14,3,route).finally(()=>{delete (globalThis as {__driveTrace?:unknown}).__driveTrace});
    expect(r.result,`stopped by ${r.heldBy}: ${JSON.stringify(r.final)}`).toBeTruthy();
    expect(r.pauses.map(p=>p.at.stage.id)).toEqual(who==='nobody'?['clear']:['coming','clear']);
    expect(r.result!.passed).toBe(true);
    expect([...touched]).toEqual([]);
    expect(r.closestTraffic).toBeGreaterThan(.2);expect(r.closest,r.closestWho).toBeGreaterThan(2);
    const lat=(from:number,to:number)=>line.filter(p=>p.s>from&&p.s<to).map(p=>p.lat);
    expect(Math.max(...lat(12,works.length-4))).toBeLessThan(-.6);
    expect(Math.min(...lat(works.length+26,works.length+60))).toBeGreaterThan(1);
    expect(r.longestStand).toBeLessThan(25);
  },120_000);

  it('waits at its temporary lights, and goes through on green',async()=>{
    const r=await drive({},null,14,5,await scenario('nobody',true));
    expect(r.result,`stopped by ${r.heldBy}`).toBeTruthy();
    expect(r.redAt).toEqual([]);expect(r.closestTraffic).toBeGreaterThan(.2);
  },120_000);

  it('cannot be passed by pressing every button, and is by each answer it takes',()=>{
    for(const who of [null,{coming:'white car'},{ahead:'motorbike'}]){
      const stages=goingRoundWorks(who),c={id:'roadworks',stages};
      const judged=(of:(s:typeof stages[number])=>readonly string[])=>summarise(['roadworks'],stages.map(s=>({challengeId:'roadworks',verdict:assessStage(c,s.id,of(s))}))).passed;
      if(who)expect(judged(s=>s.buttons)).toBe(false);
      for(const s of stages)for(const a of s.accepted)expect(assessStage(c,s.id,a).faults).toEqual([]);
      expect(judged(s=>s.accepted[0]!)).toBe(true);
    }
  });

  it('is kept as it is written when a set is made data and read back',async()=>{
    const route=toTenths(await scenario('car',true)),set=JSON.parse(JSON.stringify(writeSet(route,c=>({stages:c.stages}))));
    expect(set.works[0]).toHaveLength(5);
    expect(readSet<ChallengeForm&{stages:ChallengeDef['stages']}>(set,c=>[...c.stages]).works).toEqual(route.works);
  });
});
