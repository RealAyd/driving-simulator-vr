import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {asDriven,drive} from './decisionDrive';

// Who is near when a question's "go" is asked. No checks: a line for each drive.
//   NEAR="<set> <challenge>" SEEDS=1,4,7 [OFF=1: without laneClear] npx vitest run near.test.ts
const env=process.env as Record<string,string|undefined>,[set,challenge]=(env.NEAR??'').split(' ');
for(const seed of (env.SEEDS??'4').split(',').map(Number))it(`${set} ${seed}`,async()=>{
  const found=ALL_ROUTES.find(r=>r.id===set)!,written=env.OFF?{...found,challenges:found.challenges.map(({laneClear:_,...c})=>c)} as typeof found:found;
  const route=await asDriven(written),at=route.challenges.find(c=>c.id===challenge)!.place.clear!.pause.at,rows:{t:number;v:number;held:string;near:string[]}[]=[];
  let last=0;
  (globalThis as any).__driveTrace=(x:any)=>{
    const c=x.car;
    if(Math.hypot(c.position.x-at.x,c.position.z-at.z)>16||x.t-last<.5)return;
    last=x.t;const fx=Math.sin(c.heading),fz=-Math.cos(c.heading);
    rows.push({t:+x.t.toFixed(1),v:+c.speed.toFixed(1),held:x.heldBy,near:x.traffic.map((o:any)=>({o,dx:o.x-c.position.x,dz:o.z-c.position.z})).filter((q:any)=>Math.hypot(q.dx,q.dz)<45)
      .map(({o,dx,dz}:any)=>`${o.id}: ${(dx*fx+dz*fz).toFixed(0)} on, ${(dz*fx-dx*fz).toFixed(0)} right, ${o.speed.toFixed(1)} m/s, ${((((o.heading-c.heading)*180/Math.PI)%360+540)%360-180).toFixed(0)}° ${o.why??''}`)});
  };
  const r=await drive({},null,30,seed,route),of=(id:string)=>r.pauses.find(q=>q.at.challenge.id===challenge&&q.at.stage.id===id)?.t??NaN,go=of('clear');
  console.log(`NEAR ${set} p${seed} ${env.OFF?'before':'after'}: go ${(go-of('approach')).toFixed(1)} s after, stand ${r.longestStand.toFixed(1)} s ${r.standAt.slice(0,70)}, touches ${r.metWho.length}, passed ${r.result?.passed}; ${JSON.stringify(rows.filter(q=>q.t>go-.7&&q.t<go+3).filter((_,i)=>i%2===0))}`);
},2_400_000);
