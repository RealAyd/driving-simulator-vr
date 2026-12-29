import {it} from 'vitest';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {EVERYDAY,asDriven,drive} from './decisionDrive';

/** Diagnosis only: TRACE=<file> ROUTE=<id> SEED=<n> FROM=<s> TO=<s> (SKIP=1: with Skip ahead pressed) writes the drive's steps in that window, a JSON line each half second. */
const env=(k:string)=>(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env[k];
const out=env('TRACE'),route=DECISION_ROUTES.find(r=>r.id===env('ROUTE'));
(out&&route?it:it.skip)('drive trace',async()=>{
  const fs='node:fs',{appendFileSync}=await import(/* @vite-ignore */ fs) as {appendFileSync:(p:string,d:string)=>void};
  const from=Number(env('FROM')??0),to=Number(env('TO')??9999);let last=-1;
  (globalThis as {__driveTrace?:(x:{t:number})=>void}).__driveTrace=x=>{if(x.t>=from&&x.t<=to&&x.t-last>=.5){last=x.t;appendFileSync(out!,JSON.stringify(x)+'\n')}};
  const r=await drive({},null,EVERYDAY,Number(env('SEED')??4),await asDriven(route!),env('SKIP')==='1');
  appendFileSync(out!,JSON.stringify({end:true,pauses:r.pauses.map(p=>({key:`${p.at.challenge.id}/${p.at.stage.id}`,speed:p.car.speed,x:p.car.position.x,z:p.car.position.z}))})+'\n');
},3600_000);
