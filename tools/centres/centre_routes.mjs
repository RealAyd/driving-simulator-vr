// Writes public/integrations/centre-routes.json: every Scenarios route by test centre, for the Driving Practice
// (Practical) app, where learners say which of their centre's routes their test used (agreed with the Practical
// session, 12 December 2026). Public and read-only: route names and roads are in the app already. No route lines:
// the drawn path is ours, and Practical never needs it (agreed with the Practical session, 12 December 2026).
//
//   node tools/centres/centre_routes.mjs          (run after changing a route; a unit test checks it is current)
//   node tools/centres/centre_routes.mjs --new    (after only adding routes: those already listed keep their roads and length)
//
// route_id never changes once published; a route taken out stays listed with "retired": true (RETIRED below).
import fs from 'node:fs';
import {createServer} from 'vite';

// Taken out of the app, by route id, with the name it was listed under.
const RETIRED={'enfield-innova-4':'Enfield route 4'};
const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true},appType:'custom',logLevel:'error'});
const {DECISION_ROUTES}=await vite.ssrLoadModule('/src/decision/routes/index.ts');
const {ROUTE_CENTRE}=await vite.ssrLoadModule('/src/decision/routeCentres.ts');
const {loadScene}=await vite.ssrLoadModule('/tests/unit/decisionDrive.ts');
const {decisionPath}=await vite.ssrLoadModule('/src/decision/plan.ts');

const html=fs.readFileSync('sim/index.html','utf8');
const label=id=>html.match(new RegExp(`data-decision-route="${id}"[^>]*>[\\s\\S]*?<b>([^<]+)</b>`))?.[1]?.trim()??null;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function roadAt(roads,p){let best=null,bd=Infinity;
  for(const r of roads){const c=r.centreline;for(let i=1;i<c.length;i++){const a=c[i-1],b=c[i];if(Math.abs(a.x-p.x)>80&&Math.abs(b.x-p.x)>80)continue;
    const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l2)),d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);if(d<bd){bd=d;best=r}}}
  return best}

const FILE='public/integrations/centre-routes.json';
const listed=new Map(process.argv.includes('--new')?JSON.parse(fs.readFileSync(FILE,'utf8')).centres.flatMap(c=>c.routes.map(r=>[r.route_id,r])):[]);
const centres=new Map();
for(const route of DECISION_ROUTES){
  const key=route.id.replace(/-\d+$/,''),centre=ROUTE_CENTRE[key];
  if(!centre){console.log(`skipped ${route.id}: no centre in routeCentres.ts`);continue}
  const name=label(route.id)??RETIRED[route.id];
  if(!name){console.log(`skipped ${route.id}: no button in sim/index.html (not offered)`);continue}
  let known=listed.get(route.id);
  if(!known){
    const {place,keepClear}=await loadScene(route);
    const path=decisionPath(place,route,keepClear);
    if(!path){console.log(`skipped ${route.id}: cannot be planned`);continue}
    const byRoad=new Map();let total=0;
    for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],l=dist(a,b),r=roadAt(place.roads,{x:(a.x+b.x)/2,z:(a.z+b.z)/2});total+=l;
      if(r?.name)byRoad.set(r.name,(byRoad.get(r.name)??0)+l)}
    known={main_roads:[...byRoad].sort((x,y)=>y[1]-x[1]).slice(0,5).map(([n])=>n),length_km:+(total/1000).toFixed(1)};
  }
  const entry={route_id:route.id,name,title:route.title,main_roads:known.main_roads,length_km:known.length_km,retired:route.id in RETIRED};
  if(!centres.has(centre))centres.set(centre,{centre,key,routes:[]});
  centres.get(centre).routes.push(entry);
}
const out={version:1,generatedAt:new Date().toISOString(),centres:[...centres.values()].sort((a,b)=>a.centre.localeCompare(b.centre))};
fs.mkdirSync('public/integrations',{recursive:true});
fs.writeFileSync(FILE,JSON.stringify(out)+'\n');
console.log(`${FILE}: ${out.centres.length} centres, ${out.centres.reduce((n,c)=>n+c.routes.length,0)} routes`);
await vite.close();
process.exit(0);
