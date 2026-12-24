import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {drive} from './decisionDrive';
// zz-time: WHAT='route@challenge,...' OUT=file: car and road user each half second from the direction to the end of a challenge.
const env=(globalThis as any).process.env,node=(m:string)=>import(/* @vite-ignore */ m);
for(const w of (env.WHAT??'').split(',').filter(Boolean)){
  const [id,ch]=w.split('@') as [string,string];
  it(w,async()=>{
    const route=ALL_ROUTES.find(r=>r.id===id)!,k=route.challenges.findIndex(c=>c.id===ch),c=route.challenges[k]!,fs=await node('node:fs'),out:string[]=[`== ${w}`];
    let last=-1;const ids=new Set(c.starts.map(s=>s.actor));
    (globalThis as any).__driveTrace=(s:any)=>{
      if(s.t-last<.5)return;last=s.t;
      const f=[Math.sin(s.car.heading),-Math.cos(s.car.heading)];
      const near=s.actors.filter((a:any)=>ids.has(a.id)).map((a:any)=>{const dx=a.x-s.car.position.x,dz=a.z-s.car.position.z;return `${a.id.slice(0,18)} ahead ${(dx*f[0]!+dz*f[1]!).toFixed(0)} right ${(-dx*f[1]!+dz*f[0]!).toFixed(0)} v ${a.speed.toFixed(1)} (${a.x.toFixed(0)},${a.z.toFixed(0)})`});
      out.push(`${s.t.toFixed(1)} car ${s.car.position.x.toFixed(0)},${s.car.position.z.toFixed(0)} v ${s.car.speed.toFixed(1)} ${s.state} ${s.heldBy??''} | ${near.join(' | ')}`);
    };
    const run=await drive({},env.FULL?null:k,0,undefined,route,true);delete (globalThis as any).__driveTrace;
    if(env.FULL){const mine=run.pauses.filter(p=>p.at.challenge.id===ch),a=mine[0]!.t-24,b=mine.at(-1)!.t+3;for(let i=out.length-1;i>0;i--){const t=parseFloat(out[i]!);if(t<a||t>b)out.splice(i,1)}}
    for(const p of run.pauses.filter(p=>p.at.challenge.id===ch))out.push(`? ${p.t.toFixed(1)} ${p.at.challenge.id}/${p.at.stage.id} ${p.at.place.pause.kind} safe ${p.at.stage.safe}`);
    fs.appendFileSync(env.OUT,out.join('\n')+'\n');
  },300000);
}
