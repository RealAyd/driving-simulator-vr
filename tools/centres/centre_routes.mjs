// Writes public/integrations/centre-routes.json: every Scenarios route by test centre, for the Driving Practice
// (Practical) app, where learners say which of their centre's routes their test used (agreed with the Practical
// session, 12 December 2026). Public and read-only: route names and roads are in the app already.
//
//   node tools/centres/centre_routes.mjs          (run after adding or changing a route; a unit test checks it is current)
//
// route_id never changes once published; a route taken out stays listed with "retired": true (RETIRED below).
import fs from 'node:fs';
import zlib from 'node:zlib';
import {createServer} from 'vite';

const RETIRED=[];
const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true},appType:'custom',logLevel:'error'});
const {DECISION_ROUTES}=await vite.ssrLoadModule('/src/decision/routes/index.ts');
const {ROUTE_CENTRE}=await vite.ssrLoadModule('/src/decision/routeCentres.ts');
const {loadScene}=await vite.ssrLoadModule('/tests/unit/decisionDrive.ts');
const {decisionPath}=await vite.ssrLoadModule('/src/decision/plan.ts');

const html=fs.readFileSync('sim/index.html','utf8');
const label=id=>html.match(new RegExp(`data-decision-route="${id}"[^>]*>[\\s\\S]*?<b>([^<]+)</b>`))?.[1]?.trim()??null;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
/** Douglas-Peucker down to about `n` points. */
function simplify(pts,n){
  let tol=1;let out=pts;
  const dp=(p,t)=>{if(p.length<3)return p;const a=p[0],b=p.at(-1);let im=0,dm=0;
    for(let i=1;i<p.length-1;i++){const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1e-9,d=Math.abs(dz*p[i].x-dx*p[i].z+b.x*a.z-b.z*a.x)/l;if(d>dm){dm=d;im=i}}
    return dm>t?[...dp(p.slice(0,im+1),t).slice(0,-1),...dp(p.slice(im),t)]:[a,b]};
  while((out=dp(pts,tol)).length>n)tol*=1.5;
  return out;
}
function roadAt(roads,p){let best=null,bd=Infinity;
  for(const r of roads){const c=r.centreline;for(let i=1;i<c.length;i++){const a=c[i-1],b=c[i];if(Math.abs(a.x-p.x)>80&&Math.abs(b.x-p.x)>80)continue;
    const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l2)),d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);if(d<bd){bd=d;best=r}}}
  return best}

const centres=new Map();
for(const route of DECISION_ROUTES){
  const key=route.id.replace(/-\d+$/,''),centre=ROUTE_CENTRE[key];
  if(!centre){console.log(`skipped ${route.id}: no centre in routeCentres.ts`);continue}
  const name=label(route.id);
  if(!name){console.log(`skipped ${route.id}: no button in sim/index.html (not offered)`);continue}
  const pack=JSON.parse(zlib.gunzipSync(fs.readFileSync(`public/scenes/${route.scene}.json.gz`)).toString());
  const {place,keepClear}=await loadScene(route);
  const path=decisionPath(place,route,keepClear);
  if(!path){console.log(`skipped ${route.id}: cannot be planned`);continue}
  const byRoad=new Map();let total=0;
  for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],l=dist(a,b),r=roadAt(place.roads,{x:(a.x+b.x)/2,z:(a.z+b.z)/2});total+=l;
    if(r?.name)byRoad.set(r.name,(byRoad.get(r.name)??0)+l)}
  // (Older scenes were built without their origin: no polyline for those until rebuilt.)
  const o=pack.origin,KX=o?111320*Math.cos(o.lat*Math.PI/180):0;
  const polyline=o?simplify(path,60).map(p=>[+(o.lat-p.z/111320).toFixed(6),+(o.lon+p.x/KX).toFixed(6)]):null;
  const entry={route_id:route.id,name,title:route.title,main_roads:[...byRoad].sort((x,y)=>y[1]-x[1]).slice(0,5).map(([n])=>n),
    length_km:+(total/1000).toFixed(1),polyline,retired:RETIRED.includes(route.id)};
  if(!centres.has(centre))centres.set(centre,{centre,key,routes:[]});
  centres.get(centre).routes.push(entry);
}
const out={version:1,generatedAt:new Date().toISOString(),centres:[...centres.values()].sort((a,b)=>a.centre.localeCompare(b.centre))};
fs.mkdirSync('public/integrations',{recursive:true});
fs.writeFileSync('public/integrations/centre-routes.json',JSON.stringify(out)+'\n');
console.log(`public/integrations/centre-routes.json: ${out.centres.length} centres, ${out.centres.reduce((n,c)=>n+c.routes.length,0)} routes`);
await vite.close();
process.exit(0);
