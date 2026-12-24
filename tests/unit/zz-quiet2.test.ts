import {it,vi} from 'vitest';
vi.mock('../../src/actors/traffic',async(orig:any)=>(globalThis as any).process.env.OLD?await import('../../src/actors/zzTrafficOld'):await orig());
import {ALL_ROUTES} from '../../src/decision/routes';
import {drive,loadScene} from './decisionDrive';
import {decisionPath} from '../../src/decision/plan';
import {withPassedTraffic} from '../../src/decision/passing';
const env=(globalThis as any).process.env;
// Each scenario on its own, with traffic about: background cars in its junction when a question comes, touches, long stands.
it('quiet2',async()=>{
  const [part,of]=(env.PART??'0/1').split('/').map(Number),jobs:Array<[string,number,number]>=[];
  for(const id of env.IDS.split(','))for(const seed of (env.SEEDS??'4,9').split(',').map(Number)){const n=ALL_ROUTES.find(r=>r.id===id)!.challenges.length;for(let i=1;i<n;i++)jobs.push([id,i,seed])}
  let n=0,pauses=0,bad=0,goBad=0,met=0,stands=0,wait=0,near=0,fails=0;
  for(const [k,[id,i,seed]] of jobs.entries()){
    if(k%of!==part)continue;
    const authored=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(authored),route=withPassedTraffic(authored,()=>1,decisionPath(place,authored,keepClear));
    const r=await drive({},i,30,seed,route);n++;
    if(!r.result?.passed)fails++;
    met+=r.metWho.length?1:0;if(r.closestTraffic<.25)near++;
    if(r.longestStand>25){stands++;console.log(`  STAND ${id} ${route.challenges[i]!.id} seed ${seed}: ${r.longestStand.toFixed(0)} s ${r.standAt.slice(0,160)}`)}
    for(const p of r.pauses){pauses++;if(p.quiet.length){bad++;if(p.at.stage.safe==='go')goBad++;console.log(`  QUIET ${id} ${p.at.challenge.id}/${p.at.stage.id} seed ${seed} ${p.at.stage.safe}: ${p.quiet.join(', ')} car ${p.car.position.x.toFixed(0)},${p.car.position.z.toFixed(0)}`)}}
  }
  console.log(`SUM drives ${n} failed ${fails} pauses ${pauses} with a car in the junction ${bad} (at go ${goBad}); touched ${met}, near ${near}, long stands ${stands}`);
},3600000);
