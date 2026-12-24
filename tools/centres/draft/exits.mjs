// node exits.mjs <slug or route id>... : each roundabout instruction against the arms the scene's roads really make (ends on the ring, same level). Uses the route in index.ts.
// The scene leaves out some real arms (motorway slips, supermarket entrances), which count: check a flagged one on the full map before changing it.
import {engine,cumOf,at,project,dist,hdg} from './lib.mjs';
const E=await engine();const {ALL_ROUTES:DECISION_ROUTES}=await E.L('/src/decision/routes/index.ts');const O=['','first','second','third','fourth','fifth','sixth','seventh'];
for(const s of process.argv.slice(2)){const r=DECISION_ROUTES.find(q=>q.id===s||q.id===s+'-1');if(!r){console.log(s,'not wired');continue}const {place,keepClear}=await E.loadScene(r);const p=E.decisionPath(place,r,keepClear),c=cumOf(p);const rings=E.roundaboutRings(place).map(g=>({x:g.position.x,z:g.position.z,r:g.reach}));let from=0;
  for(const ch of r.challenges){const s0=project(p,c,ch.instructAt,from,from+1700)?.s??from;from=s0;const m=/take the (\w+) exit/.exec(ch.instruction);if(!m)continue;
    let g=null,i0=0;for(let i=1;i<p.length&&!g;i++)if(c[i]>s0){const k=rings.find(q=>dist(p[i],q)<q.r+2);if(k){g=k;i0=i}}if(!g){console.log(`${s} ${ch.id}: says ${m[1]}, no roundabout found on the path <<< CHECK`);continue}let k=i0;while(k<p.length-1&&dist(p[k],g)<g.r+2)k++;
    const ring=place.roads.filter(q=>q.oneway&&[q.centreline[0],q.centreline.at(-1)].every(e=>dist(e,g)<g.r+3)&&q.centreline.every(e=>dist(e,g)<g.r+6));
    const A=hdg(p[i0-4].x-g.x,p[i0-4].z-g.z),B=hdg(p[Math.min(p.length-1,k+4)].x-g.x,p[Math.min(p.length-1,k+4)].z-g.z);const rel=v=>(v-A+360)%360;
    const outs=[];for(const q of place.roads){if(ring.includes(q))continue;for(const e of [0,1]){if(e&&q.oneway)continue;const l=e?[...q.centreline].reverse():q.centreline;if(!ring.some(w=>w.centreline.some((v,j)=>dist(v,l[0])<1.2)))continue;if(dist(l.at(-1),g)<g.r+3)continue;const u=at(l,cumOf(l),Math.min(18,cumOf(l).at(-1)));const v=rel(hdg(u.x-g.x,u.z-g.z));if(!outs.some(o=>Math.abs(o.b-v)<8))outs.push({b:v,n:q.name??q.id})}}
    outs.sort((a,b)=>a.b-b.b);let t=rel(B);if(t<25)t+=360;for(const o of outs)if(o.b<12)o.b+=360;outs.sort((a,b)=>a.b-b.b);const near=outs.map((o,i)=>({i,d:Math.abs(o.b-t)})).sort((a,b)=>a.d-b.d)[0];
    console.log(`${s} ${ch.id}: says ${m[1]}, map ${near?O[near.i+1]:'?'} ${near&&O[near.i+1]===m[1]?'ok':'<<< CHECK'} | leaves at ${Math.round(t)} | exits ${outs.map(o=>`${o.n}@${Math.round(o.b)}`).join(', ')}`)}}
await E.vite.close();process.exit(0);
