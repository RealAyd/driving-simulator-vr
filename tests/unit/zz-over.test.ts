import {it} from 'vitest';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {loadScene} from './decisionDrive';
import {decisionPath} from '../../src/decision/plan';
// zz-over: where a challenge ends after the next one's direction or first question.
const env=(globalThis as any).process.env,node=(m:string)=>import(/* @vite-ignore */ m);
const [part,of]=(env.PART??'0/1').split('/').map(Number);
const along=(path:any[],p:any)=>{let best=1e9,at=0,s=0;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l/l)),d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);if(d<best){best=d;at=s+t*l}s+=l}return at};
it('over',async()=>{
  const fs=await node('node:fs');
  for(const route of DECISION_ROUTES.filter((_,i)=>i%of===part)){
    const {place,keepClear}=await loadScene(route),r:any=decisionPath(place,route,keepClear),path=Array.isArray(r)?r:r.path??r.points;
    // (A route passing the same spot twice: the nearest pass after the last challenge's.)
    route.challenges.forEach((c,i)=>{const n=route.challenges[i+1];if(!n)return;
      const e=along(path,c.endAt),ins=along(path,n.instructAt),first=along(path,Object.values(n.place)[0]!.pause.at);
      if(e>ins+1||e>first)fs.appendFileSync(env.OUT,`${route.id} ${c.id} -> ${n.id} end ${e.toFixed(0)} direction ${(ins-e).toFixed(0)} first ${(first-e).toFixed(0)}\n`)});
  }
},600000);
