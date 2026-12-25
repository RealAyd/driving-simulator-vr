import {engine} from '../centres/draft/lib.mjs';
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{surfaceAt}=await E.L('/src/world/roadGeometry.ts');
const only=process.argv[2]?.split(',');
for(const r of ALL_ROUTES){if(only&&only[0]!=='all'&&!only.includes(r.id))continue;if(!r.actors.some(a=>a.kind==='pedestrian'))continue;const place=E.loadRoads(r);
 for(const c of r.challenges)for(const st of c.stages){const w=c.place[st.id]?.when,who=w&&r.actors.find(a=>a.id===w.actor);if(who?.kind!=='pedestrian'||st.safe!=='wait')continue;
  const k=p=>surfaceAt(place,p.x,p.z)?.kind??'none';const way=[];for(let i=1;i<who.path.length;i++){const p=who.path[i-1],q=who.path[i],L=Math.hypot(q.x-p.x,q.z-p.z),n=Math.max(1,Math.ceil(L/.1));for(let j=0;j<n;j++)way.push({x:p.x+(q.x-p.x)*j/n,z:p.z+(q.z-p.z)*j/n})}
  let i=way.reduce((b,p,j)=>Math.hypot(p.x-w.at.x,p.z-w.at.z)<Math.hypot(way[b].x-w.at.x,way[b].z-w.at.z)?j:b,0),i0=i;while(i<way.length&&k(way[i])!=='carriageway')i++;
  const m=(i-i0)*.1;if(m>1.2)console.log(r.id,c.id,st.id,c.place[st.id].pause.kind,'starts',k(who.path[0]),'mark',k(w.at),'to kerb',i<way.length?m.toFixed(1):'NEVER','kerb at',way[i]?`${way[i].x.toFixed(1)},${way[i].z.toFixed(1)}`:'','of',(way.length*.1).toFixed(0))}}
await E.vite.close();process.exit(0);
