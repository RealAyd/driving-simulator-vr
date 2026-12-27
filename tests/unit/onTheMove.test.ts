import {it} from 'vitest';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {asDriven,drive} from './decisionDrive';

/**
 * How fast the car is as each question on the move is asked, and what held it, slowest first to be put right; and each time an everyday car
 * standing clear of a junction is waved on. (That none is asked under 1.5 m/s is asserted in every whole drive: decisionDrive.centre.test.ts.)
 *   MOVING=<ids|all> [PART=1/4] [SEEDS=4,14] OUT=<file> npx vitest run tests/unit/onTheMove.test.ts --testTimeout=36000000
 * One line a question asked under SLOW m/s, one a car waved on, and one a drive.
 */
const env=(globalThis as unknown as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
const SLOW=3,BEFORE=45;
it.runIf(!!env.MOVING)('questions on the move, the car on the move',async()=>{
  const fs=await import(/* @vite-ignore */ 'node:fs' as string) as {appendFileSync(p:string,s:string):void};
  const [k,n]=(env.PART??'1/1').split('/').map(Number) as [number,number],ids=env.MOVING==='all'?ALL_ROUTES.map(r=>r.id):env.MOVING!.split(/[ ,]+/).filter(Boolean);
  type Step={t:number;car:{speed:number;position:{x:number;z:number}};heldBy:string;state:string;traffic:Array<{id:string;why?:string}>};
  let last:Step|null=null,stood=0,held:Array<{t:number;by:string}>=[],waves:string[]=[],seen=new Set<string>();
  const waveOn=Traffic.prototype.waveOn;
  Traffic.prototype.waveOn=function(this:Traffic,id:string){
    const why=last?.traffic.find(q=>q.id===id)?.why??'';
    if(last&&!seen.has(id)){seen.add(id);waves.push(`waved ${id} "${why}" at ${last.t.toFixed(1)} s, the car at (${last.car.position.x.toFixed(1)}, ${last.car.position.z.toFixed(1)}) ${last.car.speed.toFixed(1)} m/s, stood ${stood.toFixed(1)} s`)}
    waveOn.call(this,id);
  };
  (globalThis as {__driveTrace?:(x:Step)=>void}).__driveTrace=x=>{
    last={...x,car:{speed:x.car.speed,position:{...x.car.position}}};
    if(x.state!=='drive'){stood=0;return}
    stood=x.car.speed<.1?stood+1/60:0;
    const who=/(traffic-\d+)/.exec(x.heldBy)?.[1],why=who&&x.traffic.find(q=>q.id===who)?.why;
    // (Only what slowed it: nobody asks what held a car at speed.)
    if(x.car.speed<SLOW)held.push({t:x.t,by:`${x.heldBy.replace(/traffic-\d+/g,'one')}${who?` "${(why??'').replace(/traffic-\d+/g,'one')}"`:''}`});
  };
  try{
    for(const [i,id] of ids.entries()){
      const route=ALL_ROUTES.find(r=>r.id===id);
      if(i%n!==k-1||!route)continue;
      const driven=await asDriven(route);
      for(const seed of (env.SEEDS??'4').split(',').map(Number)){
        last=null;stood=0;held=[];waves=[];seen=new Set();
        const r=await drive({},null,30,seed,driven),moving=r.pauses.filter(p=>p.at.place.pause.kind==='moving'),lines=waves.map(w=>`${id} ${seed} ${w}`);
        for(const p of moving)if(p.car.speed<SLOW){
          const by=new Map<string,number>();for(const h of held)if(h.t<=p.t&&h.t>p.t-BEFORE)by.set(h.by,(by.get(h.by)??0)+1/60);
          lines.push(`${id} ${seed} slow ${p.at.challenge.id}/${p.at.stage.id} ${p.at.stage.safe} v=${p.car.speed.toFixed(1)} at ${p.t.toFixed(1)} s (${p.car.position.x.toFixed(1)}, ${p.car.position.z.toFixed(1)}): ${[...by].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([w,s])=>`${w||'nothing'} ${s.toFixed(1)} s`).join(' | ')}`);
        }
        const under=(v:number)=>moving.filter(p=>p.car.speed<v).length;
        fs.appendFileSync(env.OUT!,[...lines,`= ${id} ${seed}: ${r.result?'finished':'NOT finished'} after ${r.driven.toFixed(0)} s, ${moving.length} on the move, under 1 m/s ${under(1)}, under 1.5 ${under(1.5)}, under ${SLOW} ${under(SLOW)}; waved ${waves.length}; longest stand ${r.longestStand.toFixed(1)} s${r.longestStand>45?` ${r.standAt}`:''}; touched ${r.metWho.length}`].join('\n')+'\n');
      }
    }
  }finally{Traffic.prototype.waveOn=waveOn;delete (globalThis as {__driveTrace?:unknown}).__driveTrace}
},36_000_000);
