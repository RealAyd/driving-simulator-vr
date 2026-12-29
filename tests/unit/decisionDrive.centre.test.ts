import {challengesFor} from '../../tools/centres/challengeCount.mjs';
import {everyButtonPasses} from './everyButton';
import {describe,expect,it} from 'vitest';
import {assessStage} from '../../src/decision/assess';
import {decisionPath} from '../../src/decision/plan';
import {TURN_BUTTONS} from '../../src/decision/turnButtons';
import {withPassedTraffic} from '../../src/decision/passing';
import type {DecisionRoute} from '../../src/decision/route';
import {BACK_TO_CENTRE,JAM_AFTER,TO_NEXT} from '../../src/decision/runner';
import {routesWanted} from './routesWanted';
import {asDriven as asTheApp,drive,loadScene,segDistance,misplaced,miscoloured} from './decisionDrive';
import {asked} from '../../src/decision/plainGreen';

/**
 * Any centre's decision routes, checked and driven headless as the pilots were: the authoring rules, the planned way
 * clear of parked cars, and each route driven with the right answers, without and with background traffic (patterns
 * 4 and 14), and with Skip ahead. A new centre needs no test file of its own for these; only checks of its own
 * moments (a cyclist close behind as the car moves off) go in one.
 *
 *   CENTRE=morden-london npx vitest run tests/unit/decisionDrive.centre.test.ts        (a centre's routes)
 *   ROUTES=morden-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts      (one route, a held one too)
 *
 * Driving takes minutes a route, so nothing runs without CENTRE or ROUTES.
 */
const env=(k:string)=>(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env[k];
const centre=env('CENTRE');
// (As the app drives them, traffic waited for closer in. PASSED=1: every give way whose traffic can have gone by driven that way, as the app sometimes has it.)
const PASSED=env('PASSED')==='1';
const ROUTES:DecisionRoute[]=routesWanted(env('ROUTES'),centre).map(r=>PASSED?withPassedTraffic(r,()=>0):r);
/** The route as the app drives it: traffic waited for closer in (along the car's planned way), or gone by (PASSED=1). */
const driven=new Map<string,Promise<DecisionRoute>>();
const asDriven=(r:DecisionRoute)=>{
  let v=driven.get(r.id);
  if(!v){v=PASSED?Promise.resolve(r):asTheApp(r);driven.set(r.id,v)}
  return v;
};

type Run=Awaited<ReturnType<typeof drive>>;
const keyOf=(p:Run['pauses'][number])=>`${p.at.challenge.id}/${p.at.stage.id}`;

/** Routes with no way between challenges long enough for Skip ahead (runner.ts, SKIP_MIN): it is never offered. */
const NOTHING_TO_SKIP=new Set(['oxford-cowley-1','middlesbrough-1']);

(ROUTES.length?describe:describe.skip)(`decision routes${centre?` for ${centre}`:''}: as authored`,()=>{
  for(const route of ROUTES){
    // (Eight a route, seven for the few named in tools/centres/challengeCount.mjs; Brentwood 1, the roundabouts pilot, has twelve: every roundabout it drives through is tested.)
    const count=route.id==='brentwood-1'?12:challengesFor(route.id);
    it(`${route.id}: ${count===7?'seven':count===8?'eight':'twelve'} challenges, the decision rules every route keeps`,()=>{
      expect(route.challenges).toHaveLength(count);
      expect(new Set(route.challenges.map(c=>c.id)).size).toBe(count);
      for(const c of route.challenges){
        // (The number of stages and the turn each says are checked for every route in tests/unit/decision.test.ts.)
        // (Each stage marked with the model answers before it: a signal given at the first stage counts at the last.)
        const history=new Map<string,readonly string[]>();
        for(const st of c.stages){
          expect(c.place[st.id],`${c.id}/${st.id}`).toBeTruthy();
          for(const seq of st.accepted)expect(assessStage(c,st.id,seq,history).faults,`${c.id}/${st.id}: ${seq.join(', ')}`).toEqual([]);
          for(const b of st.buttons)expect(assessStage(c,st.id,[b]).faults.some(f=>f.ruleId.startsWith('unnecessary-')),`${c.id}/${st.id}: ${b}`).toBe(false);
          if(st.wait)expect(st.wait).toBe('give-way');
          expect(st.buttons).not.toContain('wait');
          if(st.wait==='give-way'||st.buttons.includes('slow-down')||c.place[st.id]?.pause.kind==='moving')expect(st.buttons,`${c.id}/${st.id}`).toContain('mirror-interior');
          if(c.turn&&st.id!=='stopped')for(const b of TURN_BUTTONS)expect(st.buttons,`${c.id}/${st.id}: ${b}`).toContain(b);
          history.set(st.id,st.accepted[0]!);
        }
        // Pressing every button never passes.
        expect(everyButtonPasses(c),c.id).toBe(false);
      }
    });
    it(`${route.id}: plans a way through the route on the scene's roads, clear of the cars parked at the kerbs`,async()=>{
      const {place,kerb,keepClear}=await loadScene(route);
      const path=decisionPath(place,route,keepClear)!;
      expect(path&&path.length).toBeGreaterThan(500);
      const near=(line:readonly {x:number;z:number}[])=>kerb.filter(k=>line.some((p,i)=>i>0&&segDistance(line[i-1]!,p,k)<k.halfWidth+1.2));
      expect(near(path)).toEqual([]);
      for(const a of route.actors)expect(near(a.path),a.id).toEqual([]);
    },120_000);
  }
});

/** Every pause in order (each stage of each challenge); each as depicted: stopped at a line or on the move, the road
 * user the moment waits for at its point. */
function drivenRight(r:Run,route:DecisionRoute,end:{x:number;z:number}){
  expect(r.result?.passed).toBe(true);
  expect(r.result?.faults).toEqual([]);
  expect(r.pauses.map(keyOf)).toEqual(route.challenges.flatMap(c=>asked(c).map(st=>`${c.id}/${st.id}`)));
  for(const p of r.pauses){
    const key=keyOf(p);
    expect(miscoloured(p)).toBeNull();
    if(p.at.place.pause.kind==='stop')expect(p.car.speed,key).toBeLessThan(.06);
    else expect(p.car.speed,key).toBeGreaterThan(1.5);
    const w=p.at.place.when;
    // (Traffic already gone by: it came at its own speed, so it is past its point, not on it.)
    const gone=p.at.challenge.passed;
    if(w&&gone){expect(p.actors[w.actor]!.started,key).toBe(true);continue}
    expect(misplaced(p)).toBeNull();
  }
  expect(r.closest,r.closestWho).toBeGreaterThan(2.2);
  // (Box to box: none of the question's own comes within half a metre of the learner's car, or someone on foot within .2 m of it as it stands.)
  expect(r.closestOwn,r.closestOwnWho).toBeGreaterThan(.5);
  expect(r.closestWalker,r.closestWalkerWho).toBeGreaterThan(.2);
  expect(r.offRoad,r.offAt.join('; ')).toBe(0);
  expect(r.redRun,r.redAt.join('; ')).toBe(0);
  expect(r.fixedHits).toEqual([]);
  expect(Math.hypot(r.car.position.x-end.x,r.car.position.z-end.z),'at the end of the route').toBeLessThan(8);
}
/** With traffic: none of it in a junction in hand when the scene stops, nothing touching, never stuck (a queue is
 * cleared after JAM_AFTER seconds, so a stand can reach that and no more). */
function trafficRight(r:Run){
  expect(r.pauses.flatMap(p=>p.quiet)).toEqual([]);
  expect(r.metWho).toEqual([]);
  expect(r.closestTraffic,r.closestTrafficWho).toBeGreaterThan(.25);
  expect(r.longestStand,r.standAt).toBeLessThan(JAM_AFTER+2);
}
/** Where the drive ends: the runner brings the car to a stop END_SHORT path metres before the planned way's end. */
const END_SHORT=12;
async function endOf(route:DecisionRoute){
  const {place,keepClear}=await loadScene(route);
  const path=decisionPath(place,route,keepClear)!;
  let left=END_SHORT;
  for(let i=path.length-1;i>0;i--){
    const a=path[i-1]!,b=path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);
    if(l>=left){const t=left/l;return {x:b.x+(a.x-b.x)*t,z:b.z+(a.z-b.z)*t}}
    left-=l;
  }
  return path[0]!;
}

/** ASKED=<file>: a line for each question of each drive, how fast the car goes as it comes and what holds it (nothing is judged by it). */
async function writeAsked(route:string,drive:string,r:Run){
  const file=env('ASKED');if(!file)return;
  const {appendFileSync}=await import(/* @vite-ignore */ 'node:fs' as string);
  appendFileSync(file,r.pauses.map(p=>JSON.stringify({route,drive,question:`${p.at.challenge.id}/${p.at.stage.id}`,kind:p.at.place.pause.kind,when:!!p.at.place.when,lights:p.at.place.lights,t:+p.t.toFixed(1),speed:+p.car.speed.toFixed(2),held:p.held})+'\n').join(''));
}

(ROUTES.length?describe:describe.skip)(`decision routes${centre?` for ${centre}`:''}: driven`,()=>{
  for(const authored of ROUTES){
    const id=authored.id;
    it(`${id}: drives the right answers to a pass, each pause as depicted, nothing hit`,async()=>{
      const route=await asDriven(authored);
      const r=await drive({},null,0,undefined,route);
      await writeAsked(route.id,'alone',r);
      drivenRight(r,route,await endOf(route));
      expect(r.said.filter(t=>t!==TO_NEXT&&t!==BACK_TO_CENTRE)).toEqual(route.challenges.map(c=>c.instruction));
    },1_800_000);
    for(const seed of [4,14])it(`${id}: with background traffic (pattern ${seed})`,async()=>{
      const route=await asDriven(authored);
      const r=await drive({},null,30,seed,route);
      console.log(`${route.id} pattern ${seed}: closest traffic ${r.closestTraffic.toFixed(2)} ${r.closestTrafficWho}; stand ${r.longestStand.toFixed(1)} ${r.standAt}`);
      await writeAsked(route.id,`pattern ${seed}`,r);
      drivenRight(r,route,await endOf(route));
      trafficRight(r);
    },2_400_000);
    it(`${id}: with Skip ahead pressed whenever it is offered, every challenge still comes as depicted`,async()=>{
      const route=await asDriven(authored);
      const r=await drive({},null,30,4,route,true);
      await writeAsked(route.id,'skip',r);
      console.log(`${route.id} with skips: ${r.skips} skips, ${Math.round(r.driven)} s driven`);
      if(NOTHING_TO_SKIP.has(route.id))expect(r.skips).toBe(0);else expect(r.skips).toBeGreaterThan(0);
      drivenRight(r,route,await endOf(route));
      trafficRight(r);
    },2_400_000);
  }
});
