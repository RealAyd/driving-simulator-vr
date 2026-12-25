// Shared helpers: load engine modules through vite from the repo (cwd must be the repo).
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createServer} from 'vite';
export async function engine(){
  const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error'});
  const L=m=>vite.ssrLoadModule(m);
  const {loadScene}=await L('/tests/unit/decisionDrive.ts');
  const {decisionPath}=await L('/src/decision/plan.ts');
  const {roundaboutRings,drivingView}=await L('/src/world/roundabouts.ts');
  const {TrafficSignals}=await L('/src/world/trafficSignals.ts');
  const {parseLocation}=await L('/src/contracts/index.ts'),{routeBlocks}=await L('/src/decision/plan.ts');
  const {finishPlace}=await L('/src/decision/finishPlace.ts'),{rightBuildings}=await L('/src/world/rightBuildings.ts'),{settleSpawn}=await L('/src/world/settleSpawn.ts'),{Sea}=await L('/src/world/sea.ts'),{ALL_ROUTES}=await L('/src/decision/routes/index.ts');
  const read=f=>JSON.parse(gunzipSync(fs.readFileSync(f)).toString()),landmarks=JSON.parse(fs.readFileSync('content/landmarks.json','utf8'));
  const {giveLanes}=await L('/src/world/roadLanes.ts'),roadLanes=JSON.parse(fs.readFileSync('content/roadLanes.json','utf8'));
  /** A route's place as the app has it before its streets are laid out (finishPlace): roads, crossings, lights, no parked cars; ten times quicker than loadScene. `asMapped`: without the give way lines its scenarios settle. `after(step,place)`: told as each step of finishPlace is done. */
  const loadRoads=(route,asMapped=false,after)=>{
    const place=parseLocation(read(`public/scenes/${route.scene}.json.gz`).location),sea=`public/sea/${route.scene}.json.gz`;
    rightBuildings(place,landmarks);giveLanes(place,roadLanes);
    place.blocks.push(...routeBlocks(route));
    finishPlace(place,{scene:route.scene,routes:asMapped?[]:ALL_ROUTES.filter(r=>r.scene===route.scene),sea:fs.existsSync(sea)?new Sea(read(sea)):null,after:s=>after?.(s,place)});
    settleSpawn(place);
    return place;
  };
  return {vite,L,loadScene,loadRoads,decisionPath,roundaboutRings,drivingView,TrafficSignals};
}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function cumOf(path){const c=[0];for(let i=1;i<path.length;i++)c.push(c[i-1]+dist(path[i-1],path[i]));return c}
export function at(path,cum,s){ // point + unit dir at path metres s
  s=Math.max(0,Math.min(cum.at(-1),s));let i=1;while(i<path.length-1&&cum[i]<s)i++;
  const a=path[i-1],b=path[i],l=cum[i]-cum[i-1]||1e-9,t=(s-cum[i-1])/l;
  return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l};
}
export function project(path,cum,p,from=0,to=Infinity){ // nearest: {s,d,across(+right)}
  let best=null;
  for(let i=1;i<path.length;i++){if(cum[i]<from||cum[i-1]>to)continue;const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1e-9;
    const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(l*l))),d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);
    if(!best||d<best.d)best={d,s:cum[i-1]+t*l,across:((p.x-a.x)*-dz+(p.z-a.z)*dx)/l}}
  return best;
}
export function roadAt(roads,p){
  let best=null,bd=Infinity;
  for(const r of roads){const c=r.centreline;
    for(let i=1;i<c.length;i++){const a=c[i-1],b=c[i];if(Math.min(Math.abs(a.x-p.x),Math.abs(b.x-p.x))>150)continue;
      const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l2));
      const d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);if(d<bd){bd=d;best=r}}}
  return best&&{road:best,d:bd};
}
export const hdg=(dx,dz)=>((Math.atan2(dx,-dz)*180/Math.PI)+360)%360; // 0 north, 90 east
export const r1=v=>Math.round(v*10)/10;
export function sceneFeatures(E,place,kerb){
  const sig=new E.TrafficSignals(place);
  const stops=sig.stops.map(s=>({x:s.lane.x,z:s.lane.z,heading:s.heading*180/Math.PI,group:s.group,line:s.line}));
  const cross=place.crossings.map(c=>{const r=place.roads.find(x=>x.id===c.roadId);if(!r)return null;const cl=r.centreline,cu=cumOf(cl),q=at(cl,cu,c.along);return {x:q.x,z:q.z,kind:c.kind,id:c.id,road:r.name??r.id,dx:q.dx,dz:q.dz,half:(r.lanes.count*r.lanes.width)/2}}).filter(Boolean);
  const minis=place.junctions.filter(j=>j.kind==='mini-roundabout').map(j=>({x:j.position.x,z:j.position.z,r:j.radius}));
  const rings=E.roundaboutRings(place).map(g=>({x:g.position.x,z:g.position.z,r:g.reach}));
  return {stops,cross,minis,rings,groups:place.signals.map(g=>({id:g.id,kind:g.kind,x:g.position.x,z:g.position.z}))};
}
