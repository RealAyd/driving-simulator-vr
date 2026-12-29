import {it} from 'vitest';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {EVERYDAY,drive} from './decisionDrive';

/**
 * The driving report (not a check): each decision route driven headless with background traffic, the numbers that say
 * how the drive goes, one JSON line a route appended to REPORT (a file path).
 *
 *   REPORT=/tmp/report.jsonl ROUTES=brentwood-1,chelmsford-2 SEED=4 npx vitest run tests/unit/driveReport.test.ts
 */
const env=(k:string)=>(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env[k];
const out=env('REPORT'),wanted=env('ROUTES')?.split(',').map(s=>s.trim()).filter(Boolean),seed=Number(env('SEED')??4);
const routes=out?DECISION_ROUTES.filter(r=>!wanted||wanted.includes(r.id)):[];
(routes.length?it:it.skip)('driving report',async()=>{
  const fs='node:fs',{appendFileSync}=await import(/* @vite-ignore */ fs) as {appendFileSync:(p:string,d:string)=>void};
  for(const route of routes){
    const t0=Date.now();
    try{
      const r=await drive({},null,EVERYDAY,seed,route);
      const minutes=r.driven/60;
      appendFileSync(out!,JSON.stringify({route:route.id,seed,passed:r.result?.passed??null,faults:(r.result?.faults??[]).map(f=>f.ruleId),
        minutes:+minutes.toFixed(1),weavesPerMin:+(r.reversals/Math.max(minutes,.1)).toFixed(1),wheelWeavesPerMin:+(r.wheelReversals/Math.max(minutes,.1)).toFixed(1),meanOff:+r.meanOff.toFixed(2),worstOff:+r.worstOff.toFixed(2),worstOffAt:r.worstOffAt,
        closestTraffic:+r.closestTraffic.toFixed(2),closestTrafficWho:r.closestTrafficWho,closestActor:+r.closest.toFixed(2),
        touches:r.metWho,offRoadSteps:r.offRoad,offAt:r.offAt,fixedHits:r.fixedHits,redRun:r.redRun,
        longestStand:+r.longestStand.toFixed(1),standAt:r.standAt,quiet:r.pauses.flatMap(p=>p.quiet),
        slowMoving:r.pauses.filter(p=>p.at.place.pause.kind!=='stop'&&p.car.speed<=1.5).map(p=>`${p.at.challenge.id}/${p.at.stage.id} ${p.car.speed.toFixed(2)} m/s`),
        nearby:+r.nearby.toFixed(1),finished:!!r.result,wallSeconds:Math.round((Date.now()-t0)/1000)})+'\n');
    }catch(error){appendFileSync(out!,JSON.stringify({route:route.id,seed,error:String(error)})+'\n')}
  }
},6*3600_000);
