import {describe,expect,it} from 'vitest';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {drive} from './decisionDrive';
import {routesWanted} from './routesWanted';

/**
 * The line the learner's car really drives round whole routes, nobody else about, written down for car_line.mjs: its steering looks
 * ahead, so it runs inside a turn planned tighter than it can go round.
 *
 *   DRIVEN=<route ids|all> PART=1/4 OUT=<folder> npx vitest run tests/unit/drivenLine.test.ts --testTimeout=3600000
 *   node tools/centres/car_line.mjs <the same ids> --kept <folder> --driven <the folder>
 */
const node=(m:string)=>import(/* @vite-ignore */ m);
const env=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
const [part,of]=(env['PART']??'1/1').split('/').map(Number) as [number,number],ids=env['DRIVEN'];
const routes=!ids?[]:(ids==='all'?DECISION_ROUTES:routesWanted(ids,undefined)).filter((_,i)=>i%of===part-1);
/** A point this often (metres). */
const EVERY=.25;

(routes.length?describe:describe.skip)('the line driven',()=>{
  it.each(routes.map(r=>[r.id,r] as const))('%s',async(id,route)=>{
    const {writeFileSync,mkdirSync}=await node('node:fs'),line:[number,number,number][]=[];
    (globalThis as {__driveTrace?:unknown}).__driveTrace=({car}:{car:{position:{x:number;z:number};heading:number}})=>{
      const {x,z}=car.position,was=line.at(-1);
      if(!was||Math.hypot(x-was[0],z-was[1])>=EVERY)line.push([+x.toFixed(2),+z.toFixed(2),+car.heading.toFixed(3)]);
    };
    try{await drive({},null,0,undefined,route)}finally{delete (globalThis as {__driveTrace?:unknown}).__driveTrace}
    mkdirSync(env['OUT'],{recursive:true});
    writeFileSync(`${env['OUT']}/${id}.json`,JSON.stringify(line));
    expect(line.length).toBeGreaterThan(100);
  });
});
