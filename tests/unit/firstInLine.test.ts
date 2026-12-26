import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {asDriven,drive,misplaced} from './decisionDrive';

/**
 * Who of the everyday traffic is between the car and what each question on the move is about, or hides whoever it names;
 * and at a stop, how much of the road user it names (not on foot) stands behind them, from the driver's seat and from behind the car:
 *   FIRST=<ids|all> [PART=1/4] [SEEDS=4,14] [SKIP=1] OUT=<file> npx vitest run tests/unit/firstInLine.test.ts --testTimeout=36000000
 * One line a question that has any, one for each asked away from its place, and one a drive, with who touched whom (SKIP=1: Skip ahead pressed). (That nobody is in front is also asserted in every drive with traffic: decisionDrive.ts.)
 */
const env=(globalThis as unknown as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
it.runIf(!!env.FIRST)('first in line at every question, and whoever it names in sight',async()=>{
  const fs=await import(/* @vite-ignore */ 'node:fs' as string) as {appendFileSync(p:string,s:string):void};
  const [k,n]=(env.PART??'1/1').split('/').map(Number) as [number,number],ids=env.FIRST==='all'?ALL_ROUTES.map(r=>r.id):env.FIRST!.split(/[ ,]+/).filter(Boolean);
  for(const [i,id] of ids.entries()){
    const route=ALL_ROUTES.find(r=>r.id===id);
    if(i%n!==k-1||!route)continue;
    // (As the app has it: whoever is waited for is closer in than written.)
    const driven=await asDriven(route);
    for(const seed of (env.SEEDS??'4').split(',').map(Number)){
      const r=await drive({},null,30,seed,driven,env.SKIP==='1'),moving=r.pauses.filter(p=>p.at.place.pause.kind==='moving');
      const lines=moving.filter(p=>p.front.length).map(p=>`${id} ${seed} ${p.at.challenge.id}/${p.at.stage.id} ${p.at.stage.safe} v=${p.car.speed.toFixed(1)}: ${p.front.map(f=>`${f.kind} ${f.id} ${f.on===null?'hides who it is about':`${f.on} m on`}, ${f.speed.toFixed(1)} m/s (${f.why})`).join(' | ')}`);
      const pc=(v:number)=>`${Math.round(v*100)}%`,named=r.pauses.filter(p=>p.hid),over=(k:'seat'|'behind')=>named.filter(p=>p.hid![k]>.5).length;
      lines.push(...named.filter(p=>p.hid!.by.length).map(p=>`${id} ${seed} ${p.at.challenge.id}/${p.at.stage.id} ${p.at.stage.safe} at a stop, ${p.at.place.when!.actor} hidden: seat ${pc(p.hid!.seat)} behind ${pc(p.hid!.behind)}: ${p.hid!.by.map(b=>`${b.kind} ${b.id} (${pc(b.seat)} ${pc(b.behind)}), ${b.speed.toFixed(1)} m/s (${b.why})`).join(' | ')}`));
      for(const p of r.pauses){const m=misplaced(p);if(m)lines.push(`${id} ${seed} ${p.at.challenge.id}/${p.at.stage.id} out of place: ${m}`)}
      fs.appendFileSync(env.OUT!,[...lines,`= ${id} ${seed}: ${r.result?'finished':'NOT finished'} after ${r.driven.toFixed(0)} s, ${r.pauses.length} questions, ${moving.length} on the move, ${moving.filter(p=>p.front.some(f=>f.on!==null)).length} with one in front, ${moving.filter(p=>p.front.some(f=>f.on===null)).length} with one hiding, ${named.length} at a stop for a road user, ${over('seat')} hidden from the seat, ${over('behind')} from behind, ${named.filter(p=>p.hid!.seat>.5&&p.hid!.behind>.5).length} from both; longest stand ${r.longestStand.toFixed(1)} s ${r.longestStand>40?r.standAt:''}; closest ${r.closestTraffic.toFixed(2)} ${r.closestTraffic<=.25?r.closestTrafficWho:''}; touched ${r.metWho.length} ${r.metWho.join(' | ')}; reds run ${r.redRun}; asked at ${r.pauses.map(p=>p.t.toFixed(0)).join(' ')}`].join('\n')+'\n');
    }
  }
},36_000_000);
