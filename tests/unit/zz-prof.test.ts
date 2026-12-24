import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {drive,loadScene} from './decisionDrive';
import {decisionPath} from '../../src/decision/plan';
const node=(m:string)=>import(/* @vite-ignore */ m);
it('p',async()=>{
  const env=(globalThis as any).process.env,route=ALL_ROUTES.find(r=>r.id===env.ID)!;
  const ins=await node('node:inspector'),fs=await node('node:fs'),s=new ins.Session();s.connect();
  const post=(m:string,a?:any)=>new Promise<any>((ok,no)=>s.post(m,a,(e:any,r:any)=>e?no(e):ok(r)));
  let t=Date.now();const {place,keepClear}=await loadScene(route);console.log('scene',Date.now()-t);t=Date.now();decisionPath(place,route,keepClear);console.log('path',Date.now()-t);
  await post('Profiler.enable');await post('Profiler.start');t=Date.now();
  const r=await drive({},env.ONLY?+env.ONLY:null,+(env.T??0),undefined,route,true);console.log('drive',Date.now()-t,'simulated',r.driven.toFixed(0),'s');
  const {profile}=await post('Profiler.stop');fs.writeFileSync(env.OUT,JSON.stringify(profile));
},300000);
