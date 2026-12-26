import {it} from 'vitest';
import {writeFileSync,appendFileSync,existsSync,readFileSync} from 'node:fs';
import {freeDriveCentres,openFreeDrive} from '../unit/freeDrivePlace';
import {driveMock} from './mockDrive';
import {centreMap} from '../../src/generator/centreMaps';

/**
 * A mock test at every centre, driven whole by a careful learner (mockDrive.ts). Writes what happened, a line of JSON a test:
 *   MOCK=all [PART=1/3] [SEEDS=1,2] [OUT=mock.jsonl] npx vitest run --config vitest.stress.config.ts tests/stress/mockTests.test.ts
 * MOCK is names of centres, or all; a test in OUT already is not driven again.
 */
const env=process.env,[part,of]=(env.PART??'1/1').split('/').map(Number) as [number,number],out=env.OUT??'mock.jsonl';
it.skipIf(!env.MOCK)('mock tests, whole',async()=>{
  const centres=(await freeDriveCentres()).filter((c,i)=>env.MOCK==='all'?i%of===part-1:env.MOCK!.split(',').some(n=>c.toLowerCase().startsWith(n.toLowerCase())));
  const had=new Set(existsSync(out)?readFileSync(out,'utf8').split('\n').filter(Boolean).map(l=>{const r=JSON.parse(l);return `${r.centre}|${r.seed}`}):[]);
  if(!existsSync(out))writeFileSync(out,'');
  for(const [i,c] of centres.entries()){
    const seeds=(env.SEEDS??String(1+i*of%6)).split(',').map(Number).filter(s=>!had.has(`${c}|${s}`));
    if(!seeds.length)continue;
    const fd=await openFreeDrive(c,centreMap(c));
    for(const seed of seeds){
      const from=Date.now();let r:object;
      try{r=driveMock(fd,seed)}catch(e){r={centre:c,seed,outcome:`crashed: ${String((e as Error).stack).slice(0,400)}`}}
      appendFileSync(out,`${JSON.stringify({...r,took:Math.round((Date.now()-from)/1000)})}\n`);
    }
  }
},0);
