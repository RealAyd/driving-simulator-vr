/* A set driven in several traffic patterns, each drive told in full on one line ("FAIR {...}"), nothing asserted, so that two versions
 * can be compared: SET=<route id> DRIVES="7 40 skip7" (skip: Skip ahead pressed whenever it is offered) [CARS=30] npx vitest run … */
import {it} from 'vitest';
import {decisionPath} from '../../src/decision/plan';
import {withPassedTraffic} from '../../src/decision/passing';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {drive,loadScene} from './decisionDrive';
const env=(k:string)=>(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env[k];
const id=env('SET')??'';
for(const d of (env('DRIVES')??'').split(' ').filter(Boolean))it.skipIf(!id)(`${id} ${d}`,async()=>{
  const skip=d.startsWith('skip'),seed=Number(d.replace('skip','')),r0=DECISION_ROUTES.find(r=>r.id===id)!,out:Record<string,unknown>={set:id,drive:d};
  try{
    const {place,keepClear}=await loadScene(r0);
    const r=await drive({},null,Number(env('CARS')??30),seed,withPassedTraffic(r0,()=>1,decisionPath(place,r0,keepClear)),skip);
    const key=(p:(typeof r.pauses)[number])=>`${p.at.challenge.id}/${p.at.stage.id}`;
    Object.assign(out,{
      passed:!!r.result?.passed,faults:r.result?.faults.length??-1,asked:r.pauses.length,last:Math.round(r.pauses.at(-1)?.t??0),
      near:+Math.min(99,r.closestTraffic).toFixed(2),nearWho:r.closestTrafficWho,stand:+r.longestStand.toFixed(1),standAt:r.standAt,
      slow:r.pauses.filter(p=>p.at.place.pause.kind==='moving'&&p.car.speed<=1.5).map(p=>`${key(p)} ${p.car.speed.toFixed(2)}`),
      late:r.pauses.filter(p=>{const w=p.at.place.when,a=w&&p.actors[w.actor];return !!w&&!p.at.challenge.passed&&(!a||Math.hypot(a.x-w.at.x,a.z-w.at.z)>=2)}).map(key),
      quiet:r.pauses.flatMap(p=>p.quiet.map(q=>`${key(p)} ${q}`)),met:r.metWho,own:+Math.min(99,r.closest).toFixed(2),off:r.offRoad,red:r.redRun,fixed:r.fixedHits.length,
    });
  }catch(e){out.error=String(e).slice(0,200)}
  console.log('FAIR '+JSON.stringify(out));
},36e5);
