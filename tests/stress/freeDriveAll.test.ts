import {expect,it} from 'vitest';
import {appendFileSync,writeFileSync} from 'node:fs';
import {freeDriveCentres,openFreeDrive} from '../unit/freeDrivePlace';
import {auditDrive,auditStart,auditTraffic} from './freeDriveAudit';
import {centreMap} from '../../src/generator/centreMaps';

/**
 * The free drive at every test centre: where it begins, standing there, driving on for the 90 s it lasts, and ten minutes
 * of its everyday traffic. FREE_REPORT (default free-drives.jsonl): a line for each place. FREE_PART=i/n: every n-th
 * place from the i-th, to run several side by side. FREE_ONLY=<part of a name>, FREE_PLACES=<names;>: only those.
 */
it('free drives at every centre',async()=>{
  const [part,of]=(process.env.FREE_PART??'0/1').split('/').map(Number),only=process.env.FREE_ONLY,file=process.env.FREE_REPORT??'free-drives.jsonl';
  const some=process.env.FREE_PLACES?.split(';').filter(Boolean);
  const centres=(await freeDriveCentres()).filter(c=>!some?.length||some.includes(c)).filter((c,i)=>only?c.toLowerCase().includes(only.toLowerCase()):i%(of??1)===part);
  writeFileSync(file,'');
  for(const centre of centres){
    const t0=performance.now();
    try{
      const fd=await openFreeDrive(centre,centreMap(centre)),t1=performance.now(),start=auditStart(fd),drives=[1,2].map(s=>auditDrive(fd,s)),t2=performance.now(),traffic=auditTraffic(fd,1,Number(process.env.FREE_SECONDS??600)),t3=performance.now();
      appendFileSync(file,JSON.stringify({centre,start:fd.start,mapped:fd.mapped,faults:[...start,...drives.flatMap((d,i)=>d.faults.map(f=>({...f,seed:i+1}))),...traffic.faults],
        metres:drives.map(d=>Math.round(d.metres)),nearby:traffic.nearLearner,ms:[t1-t0,t2-t1,t3-t2].map(Math.round)})+'\n');
    }catch(e){appendFileSync(file,JSON.stringify({centre,error:String((e as Error).stack??e).slice(0,900)})+'\n')}
  }
  expect(centres.length).toBeGreaterThan(0);
},36_000_000);
