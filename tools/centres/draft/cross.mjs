// node cross.mjs <route-id>... : where each road user really crosses or joins the car's way, the gap in seconds at the pause, and how far past it is at the clear moment
import {engine,cumOf,at,project} from './lib.mjs';const E=await engine();const {ALL_ROUTES:DECISION_ROUTES}=await E.L('/src/decision/routes/index.ts');
const X=(a,b,c,d)=>{const r={x:b.x-a.x,z:b.z-a.z},s={x:d.x-c.x,z:d.z-c.z},k=r.x*s.z-r.z*s.x;if(Math.abs(k)<1e-9)return null;const t=((c.x-a.x)*s.z-(c.z-a.z)*s.x)/k,u=((c.x-a.x)*r.z-(c.z-a.z)*r.x)/k;return t>=0&&t<=1&&u>=0&&u<=1?t:null};
for(const id of process.argv.slice(2)){const r=DECISION_ROUTES.find(x=>x.id===id);const {place,keepClear}=await E.loadScene(r);const p=E.decisionPath(place,r,keepClear),c=cumOf(p);let s0=0;
 for(const ch of r.challenges){const I=project(p,c,ch.instructAt,Math.max(0,s0-60),s0+1600).s;s0=I;const sw=ch.place[ch.stages[0].id],sc=ch.place.clear;if(!sw?.when||!sc?.when)continue;const a=r.actors.find(x=>x.id===sw.when.actor);if(a.kind)continue;const ac=cumOf(a.path);
  const stop=project(p,c,sc.pause.at,I,I+200).s;let hit=null,join=null;
  for(let i=1;i<a.path.length&&!hit;i++)for(let s=stop-1;s<stop+45;s+=1){const t=X(a.path[i-1],a.path[i],at(p,c,s),at(p,c,s+1));if(t!==null){hit={a:ac[i-1]+t*(ac[i]-ac[i-1]),s:s-stop};break}}
  for(let s=0;s<ac.at(-1)&&join===null;s+=.5){const o=project(p,c,at(a.path,ac,s),stop+1,stop+45);if(o.d<.8)join=s}
  const w=project(a.path,ac,sw.when.at).s,wc=project(a.path,ac,sc.when.at).s,x=hit?.a??join;const q=at(a.path,ac,wc),car=at(p,c,stop);
  console.log(id,ch.id,ch.turn??'-',hit?`crosses at ${hit.a.toFixed(0)} (${hit.s.toFixed(0)} m past the line)`:join!==null?`joins at ${join.toFixed(0)}`:'NO CROSSING',x!=null?`gap ${((x-w)/a.speed).toFixed(1)} s, clear ${((wc-x)).toFixed(0)} m after`:'',`| user ${Math.hypot(q.x-car.x,q.z-car.z).toFixed(0)} m away at clear`)}}
process.exit(0)
