import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {EVERYDAY,drive} from './decisionDrive';

/**
 * Who of the everyday traffic is between the car and what each question on the move is about, or hides whoever it names:
 *   FIRST=<ids|all> [PART=1/4] [SEEDS=4,14] OUT=<file> npx vitest run tests/unit/firstInLine.test.ts --testTimeout=36000000
 * One line a question that has any, and one a drive. (That nobody is in front is also asserted in every drive with traffic: decisionDrive.ts.)
 */
const env=(globalThis as unknown as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
it.runIf(!!env.FIRST)('first in line at every question on the move',async()=>{
  const fs=await import(/* @vite-ignore */ 'node:fs' as string) as {appendFileSync(p:string,s:string):void};
  const [k,n]=(env.PART??'1/1').split('/').map(Number) as [number,number],ids=env.FIRST==='all'?ALL_ROUTES.map(r=>r.id):env.FIRST!.split(/[ ,]+/).filter(Boolean);
  for(const [i,id] of ids.entries()){
    const route=ALL_ROUTES.find(r=>r.id===id);
    if(i%n!==k-1||!route)continue;
    for(const seed of (env.SEEDS??'4').split(',').map(Number)){
      const r=await drive({},null,EVERYDAY,seed,route),moving=r.pauses.filter(p=>p.at.place.pause.kind==='moving');
      const lines=moving.filter(p=>p.front.length).map(p=>`${id} ${seed} ${p.at.challenge.id}/${p.at.stage.id} ${p.at.stage.safe} v=${p.car.speed.toFixed(1)}: ${p.front.map(f=>`${f.kind} ${f.id} ${f.on===null?'hides who it is about':`${f.on} m on`}, ${f.speed.toFixed(1)} m/s (${f.why})`).join(' | ')}`);
      fs.appendFileSync(env.OUT!,[...lines,`= ${id} ${seed}: ${r.result?'finished':'NOT finished'} after ${r.driven.toFixed(0)} s, ${r.pauses.length} questions, ${moving.length} on the move, ${moving.filter(p=>p.front.some(f=>f.on!==null)).length} with one in front, ${moving.filter(p=>p.front.some(f=>f.on===null)).length} with one hiding; longest stand ${r.longestStand.toFixed(1)} s ${r.longestStand>40?r.standAt:''}`].join('\n')+'\n');
    }
  }
},36_000_000);
