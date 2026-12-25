// Paint on paint: over every scene a route is driven in, the metres of one road marking lying on another or run through it
// (src/world/roadPaint.ts, the list the app paints from), by the two kinds. Changes nothing.
//
//   node tools/centres/paint.mjs [--part 1/4] [--only scene,scene] [--list] [--json file]
import fs from 'node:fs';
import {engine} from './draft/lib.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},[part,of]=arg('--part','1/1').split('/').map(Number),LIST=process.argv.includes('--list'),only=arg('--only')?.split(',');
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{RoadPaint,overlaps}=await E.L('/src/world/roadPaint.ts');
const byScene=new Map(ALL_ROUTES.map(r=>[r.scene,r])),kinds={},got=[];let places=0,metres=0,touched=0;const there={};
for(const [scene,route] of [...byScene].filter(([s],i)=>only?only.includes(s):i%of===part-1)){
  let place;try{place=E.loadRoads(route)}catch(e){console.log(`${scene}: ${e.message}`);continue}
  const all=new RoadPaint(place).all();for(const m of all)(there[m.kind]??=[0,0])[0]++,there[m.kind][1]+=m.strokes.reduce((n,{a,b})=>n+Math.hypot(b.x-a.x,b.z-a.z),0);
  const found=overlaps(all).filter(o=>o.metres>=.1);
  places++;if(found.length)touched++;
  for(const o of found.sort((a,b)=>b.metres-a.metres)){
    const k=`${o.over.kind} on ${o.under.kind}`,q=kinds[k]??=[0,0];q[0]++;q[1]+=o.metres;metres+=o.metres;
    got.push({scene,over:o.over.id,under:o.under.id,kinds:k,metres:+o.metres.toFixed(1),x:+o.at.x.toFixed(1),z:+o.at.z.toFixed(1)});
    if(LIST)console.log(`${scene} ${k} ${o.metres.toFixed(1)} m p(${o.at.x.toFixed(1)},${o.at.z.toFixed(1)}) ${o.over.id} on ${o.under.id}`);
  }
}
if(arg('--json'))fs.writeFileSync(arg('--json'),JSON.stringify(got));
for(const [k,[n,m]] of Object.entries(kinds).sort((a,b)=>b[1][1]-a[1][1]))console.log(`${k}: ${n} places, ${m.toFixed(0)} m`);
console.log('markings:',Object.entries(there).sort().map(([k,[n,m]])=>`${k} ${n} (${m.toFixed(0)} m)`).join(', '));
console.log(`${places} scenes, ${touched} with paint on paint, ${metres.toFixed(0)} m`);
await E.vite.close();process.exit(0);
