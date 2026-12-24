import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {drive} from './decisionDrive';
const env=(globalThis as any).process.env;
// Background cars in a challenge's quiet circle when a question comes: what each did in the 14 s before.
it('quiet',async()=>{
  const route=ALL_ROUTES.find(r=>r.id===env.ID)!,log:Array<{t:number;car:any;state:string;by:any[]}>=[];
  let last=-1;
  (globalThis as any).__driveTrace=(s:any)=>{if(s.t-last<.5)return;last=s.t;log.push({t:s.t,car:{x:s.car.position.x,z:s.car.position.z,v:s.car.speed},state:s.state+' '+s.heldBy,by:s.traffic.map((q:any)=>({id:q.id,x:q.x,z:q.z,h:q.heading,v:q.speed,why:q.why}))})};
  const r=await drive({},null,30,Number(env.SEED??4),route,!!env.SKIP);
  for(const p of r.pauses)if(p.quiet.length){
    console.log('PAUSE',p.at.challenge.id,p.at.stage.id,'t',p.t.toFixed(1),'car',p.car.position.x.toFixed(1),p.car.position.z.toFixed(1),p.quiet.join(', '),'circles',JSON.stringify(p.at.challenge.quiet));
    for(const dt of [-6,-3,-1,0]){const l=log.filter(l=>l.t<=p.t+dt).at(-1);if(l)console.log('  all at',l.t.toFixed(1),l.by.filter(q=>Math.hypot(q.x-p.car.position.x,q.z-p.car.position.z)<55).map(q=>`${q.id}(${q.x.toFixed(0)},${q.z.toFixed(0)}) h${Math.round(q.h*180/Math.PI)} v${q.v.toFixed(1)} ${q.why}`).join(' ; '))}
    for(const id of p.quiet.map(q=>q.split(' ')[0]))for(const l of log.filter(l=>l.t>p.t-16&&l.t<=p.t+3)){const q=l.by.find(x=>x.id===id);if(q)console.log(' ',id,l.t.toFixed(1),`(${q.x.toFixed(0)}, ${q.z.toFixed(0)}) h ${Math.round(q.h*180/Math.PI)} v ${q.v.toFixed(1)} ${q.why}`,'| car',l.car.x.toFixed(0),l.car.z.toFixed(0),l.car.v.toFixed(1),l.state)}
  }
  console.log('end',r.result?.passed,r.pauses.length);
},3600000);
