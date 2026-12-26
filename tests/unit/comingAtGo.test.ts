import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {asked} from '../../src/decision/plainGreen';
import {DecisionRunner,JAM_AFTER} from '../../src/decision/runner';
import {asDriven,drive,misplaced,miscoloured} from './decisionDrive';

/**
 * Whole drives, and at which "go" at a line one of the everyday traffic is still coming (comingOn, decisionDrive.ts):
 *   COMING=<ids|all> [PART=1/4] [SEEDS=4,14] [RULES=marks,all] OUT=<file> npx vitest run tests/unit/comingAtGo.test.ts --testTimeout=36000000
 * `marks`: the lane joined kept clear for the questions marked so (laneClear); `all`: for every question. One line of JSON a drive.
 */
const env=(globalThis as unknown as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
it.runIf(!!env.COMING)('who is coming at each "go"',async()=>{
  const fs=await import(/* @vite-ignore */ 'node:fs' as string) as {appendFileSync(p:string,s:string):void};
  const [k,n]=(env.PART??'1/1').split('/').map(Number) as [number,number],inner=DecisionRunner.prototype as unknown as {joins():boolean},marked=inner.joins;
  const routes=ALL_ROUTES.filter((r,i)=>env.COMING==='all'?i%n===k-1:env.COMING!.split(/[ ,]+/).includes(r.id));
  for(const written of routes)for(const seed of (env.SEEDS??'4,14').split(',').map(Number))for(const rule of (env.RULES??'marks,all').split(',')){
    inner.joins=rule==='all'?()=>true:marked;
    const line:Record<string,unknown>={id:written.id,seed,rule},wrong:string[]=[];
    try{
      const route=await asDriven(written),r=await drive({},null,30,seed,route),key=(p:(typeof r.pauses)[number])=>`${p.at.challenge.id}/${p.at.stage.id}`;
      const want=route.challenges.flatMap(c=>asked(c).map(s=>`${c.id}/${s.id}`));
      if(r.result?.passed!==true||r.result.faults.length)wrong.push('not passed');
      if(r.pauses.map(key).join()!==want.join())wrong.push('not every question');
      for(const p of r.pauses){
        const colour=miscoloured(p),off=p.at.challenge.passed?null:misplaced(p);
        if(colour)wrong.push(colour);
        if(off)wrong.push(off);
        if(p.at.place.pause.kind==='stop'?p.car.speed>=.06:p.car.speed<=1.5)wrong.push(`${key(p)} at ${p.car.speed.toFixed(1)} m/s`);
        if(p.quiet.length)wrong.push(`${key(p)} quiet ${p.quiet.join()}`);
      }
      if(r.closest<=2.2)wrong.push(`own ${r.closest.toFixed(2)} ${r.closestWho}`);
      if(r.offRoad)wrong.push(`off the road ${r.offAt[0]}`);
      if(r.redRun)wrong.push(`red ${r.redAt[0]}`);
      if(r.fixedHits.length)wrong.push(`hit ${r.fixedHits[0]}`);
      if(r.metWho.length)wrong.push(`touching ${r.metWho[0]}`);
      if(r.closestTraffic<=.25)wrong.push(`near ${r.closestTraffic.toFixed(2)} ${r.closestTrafficWho}`);
      if(r.longestStand>=JAM_AFTER+2)wrong.push(`stood ${r.longestStand.toFixed(0)} s ${r.standAt}`);
      const go=r.pauses.filter(p=>p.at.stage.safe==='go'&&p.at.place.pause.kind==='stop');
      Object.assign(line,{driven:Math.round(r.driven),stand:+r.longestStand.toFixed(1),about:+r.nearby.toFixed(2),go:go.length,
        coming:go.filter(p=>p.coming.length).map(p=>({q:key(p),t:Math.round(p.t),who:p.coming.map(c=>`${c.kind} ${c.id} ${c.far.toFixed(0)} m ${c.speed.toFixed(1)} m/s ${c.seconds.toFixed(1)} s ${c.why}`.trim())}))});
    }catch(e){wrong.push(`error ${String(e).slice(0,200)}`)}
    fs.appendFileSync(env.OUT!,JSON.stringify({...line,wrong})+'\n');
  }
  inner.joins=marked;
},36_000_000);
