// The place a route gives for each question (`pause.at`), against the way the app drives: a marker further from it than MOST
// metres is listed, with the point of the way it belongs at. The car stands at its line whatever the marker says
// (src/decision/stopLines.ts), but the line it means, the picture and the map are found from the marker.
//
//   node tools/centres/markers.mjs <route ids|all> [--part 1/4] [--most 1] [--write]
//
// --write puts each into its route's file (src/decision/routes or content/sets); then npm run sets, and drive the route again.
import fs from 'node:fs';
import {engine,cumOf,at,dist,r1} from './draft/lib.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},WRITE=process.argv.includes('--write'),MOST=+arg('--most','1'),[part,of]=arg('--part','1/1').split('/').map(Number);
const given=process.argv.slice(2).filter((a,i,all)=>!a.startsWith('--')&&!['--part','--most'].includes(all[i-1])).flatMap(a=>a.split(',')).filter(Boolean);
if(!given.length){console.log('node tools/centres/markers.mjs <route ids|all> [--part 1/4] [--most 1] [--write]');process.exit(1)}
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts');
const none=given.filter(id=>id!=='all'&&!ALL_ROUTES.some(r=>r.id===id));
if(none.length){console.error(`no such route: ${none.join(', ')}`);process.exit(1)}
const routes=ALL_ROUTES.filter(r=>given.includes('all')||given.includes(r.id)).filter((_,i)=>i%of===part-1);
const files=fs.readdirSync('src/decision/routes').filter(f=>f.endsWith('.ts')&&!f.endsWith('Paths.ts')).map(f=>`src/decision/routes/${f}`);
// (All that is written at the same spot goes with it: a challenge's end, the next one's direction, where a road user is set going.)
const near=(a,b)=>Math.abs(+a-b)<.051;
let asked=0,off=0;const on=new Set();
for(const r of routes){
  const {place,keepClear}=await E.loadScene(r),path=E.decisionPath(place,r,keepClear);
  if(!path){console.log(`${r.id}: no way planned`);continue}
  const cum=cumOf(path),points=placeRoutePoints(r,path),moves=[];
  for(const c of r.challenges)for(const st of c.stages){
    const p=c.place[st.id].pause.at,q=at(path,cum,points.get(p)),d=dist(p,q);asked++;
    if(d<=MOST)continue;
    off++;on.add(r.id);moves.push({p,q:{x:r1(q.x),z:r1(q.z)}});
    console.log(`${r.id} ${c.id}/${st.id}: (${p.x}, ${p.z}) is ${d.toFixed(1)} m off the way: (${r1(q.x)}, ${r1(q.z)})`);
  }
  if(!WRITE||!moves.length)continue;
  const set=`content/sets/${r.id}.json`,file=fs.existsSync(set)?set:files.find(f=>new RegExp(`^ +(id:'${r.id}'|"id": "${r.id}")`,'m').test(fs.readFileSync(f,'utf8')));
  let text=fs.readFileSync(file,'utf8'),n=0;
  const to=(x,z)=>moves.find(m=>near(x,m.p.x)&&near(z,m.p.z))?.q;
  text=file===set
    ?text.replace(/("pause":\s*\["\w+",\s*)(-?[\d.]+),\s*(-?[\d.]+)(\])/g,(all,a,x,z,b)=>{const q=to(x,z);if(!q)return all;n++;return `${a}${q.x}, ${q.z}${b}`})
    :text.replace(/(\bp\()(-?[\d.]+),\s*(-?[\d.]+)(\))/g,(all,a,x,z,b)=>{const q=to(x,z);if(!q)return all;n++;return `${a}${q.x},${q.z}${b}`});
  // (A few routes are written as JSON, each point's x and z on lines of their own.)
  if(file!==set)text=text.replace(/("x": )(-?[\d.]+)(,\s*"z": )(-?[\d.]+)/g,(all,a,x,b,z)=>{const q=to(x,z);if(!q)return all;n++;return `${a}${q.x}${b}${q.z}`});
  fs.writeFileSync(file,text);console.log(`  ${file}: ${n} written`);
}
console.log(`${routes.length} routes, ${asked} questions: ${off} markers more than ${MOST} m off the way, on ${on.size} routes`);
await E.vite.close();process.exit(0);
