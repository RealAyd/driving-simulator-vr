// Exports Scenarios routes as map lines: the path the car drives (the same planned path as the app), in latitude and
// longitude, with its distance, a normal driving time, the roundabouts and turns driven through, the challenges, and
// checks. Private by default: written outside public/ (the drawn path is ours; see centre_routes.mjs).
//
//   node tools/centres/route_geo.mjs <out-dir> [route-id ...]     (no ids: every route offered in sim/index.html)
//
// Scene metres to the Earth as the scenes are built (check_route.mjs): x = (lon - lon0) * 111320 cos(lat0),
// z = -(lat - lat0) * 111320, from the scene's origin.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createServer} from 'vite';

const [outDir,...only]=process.argv.slice(2);
if(!outDir){console.error('usage: node tools/centres/route_geo.mjs <out-dir> [route-id ...]');process.exit(1)}
const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true},appType:'custom',logLevel:'error'});
const {DECISION_ROUTES}=await vite.ssrLoadModule('/src/decision/routes/index.ts');
const {ROUTE_CENTRE}=await vite.ssrLoadModule('/src/decision/routeCentres.ts');
const {loadScene}=await vite.ssrLoadModule('/tests/unit/decisionDrive.ts');
const {decisionPath}=await vite.ssrLoadModule('/src/decision/plan.ts');
const {drivingView}=await vite.ssrLoadModule('/src/world/roundabouts.ts');

const html=fs.readFileSync('sim/index.html','utf8');
const label=id=>html.match(new RegExp(`data-decision-route="${id}"[^>]*>[\\s\\S]*?<b>([^<]+)</b>`))?.[1]?.trim()??null;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const M_PER_MILE=1609.344;
function roadAt(roads,p){let best=null,bd=Infinity;
  for(const r of roads){const c=r.centreline;for(let i=1;i<c.length;i++){const a=c[i-1],b=c[i];if(Math.abs(a.x-p.x)>80&&Math.abs(b.x-p.x)>80)continue;
    const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l2)),d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);if(d<bd){bd=d;best=r}}}
  return best}

fs.mkdirSync(outDir,{recursive:true});
const manifest={version:1,generatedAt:new Date().toISOString(),
  note:'Driving practice routes built from OpenStreetMap data, not official DVSA routes.',centres:[]};
const centres=new Map(),inventory=[];
for(const route of DECISION_ROUTES){
  const key=route.id.replace(/-\d+$/,''),centre=ROUTE_CENTRE[key]??null,name=label(route.id);
  inventory.push({route_id:route.id,centre,offered:!!name});
  if(only.length?!only.includes(route.id):!name)continue;
  const pack=JSON.parse(gunzipSync(fs.readFileSync(`public/scenes/${route.scene}.json.gz`)).toString());
  // (An older scene gives its origin in its description, as the app reads it.)
  const written=/\((-?\d+\.\d+), (-?\d+\.\d+)\)/.exec(pack.location?.description??'');
  const o=pack.origin??(written?{lat:Number(written[1]),lon:Number(written[2])}:null);
  if(!o){console.log(`skipped ${route.id}: scene has no origin`);continue}
  const KX=111320*Math.cos(o.lat*Math.PI/180),KY=111320;
  const geo=p=>[+(o.lon+p.x/KX).toFixed(7),+(o.lat-p.z/KY).toFixed(7)];
  const back=([lon,lat])=>({x:(lon-o.lon)*KX,z:-(lat-o.lat)*KY});
  const {place,keepClear}=await loadScene(route);
  const path=decisionPath(place,route,keepClear);
  if(!path){console.log(`skipped ${route.id}: cannot be planned`);continue}
  const coords=path.map(geo);

  // Distance and a normal driving time: each stretch at 70% of its limit (traffic, bends), plus time at junctions.
  let metres=0,seconds=0,maxGap=0;const byRoad=new Map();
  for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],l=dist(a,b),r=roadAt(place.roads,{x:(a.x+b.x)/2,z:(a.z+b.z)/2});
    metres+=l;maxGap=Math.max(maxGap,l);
    const mph=r?.speedLimitMph??(r?.markings?.centre==='none'?20:30);seconds+=l/(mph*0.44704*0.7);
    if(r?.name)byRoad.set(r.name,(byRoad.get(r.name)??0)+l)}
  const cum=[0];for(let i=1;i<path.length;i++)cum.push(cum[i-1]+dist(path[i-1],path[i]));
  const sAt=p=>{let best=0,bd=Infinity;for(let i=0;i<path.length;i++){const d=dist(path[i],p);if(d<bd){bd=d;best=i}}return {s:cum[best],d:bd}};

  // Roundabouts driven through (not every one nearby): the path passes inside the ring, in the order met.
  const view=drivingView(place);
  const rounds=[];
  for(const j of view.junctions.filter(j=>j.kind==='mini-roundabout')){
    const r=j.radius??6;let enter=-1;
    for(let i=0;i<path.length;i++){const inside=dist(path[i],j.position)<r+2;
      if(inside&&enter<0)enter=i;
      if((!inside||i===path.length-1)&&enter>=0){rounds.push({s:cum[enter],id:j.id,kind:'roundabout',at:geo(j.position)});enter=-1}}
  }
  rounds.sort((a,b)=>a.s-b.s);
  // Turns: the heading changes by more than 50 degrees over 30 m, away from roundabouts.
  const headingAt=i=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];return Math.atan2(b.x-a.x,-(b.z-a.z))};
  const idxAt=s=>{let i=0;while(i<cum.length-1&&cum[i]<s)i++;return i};
  const turns=[];
  for(let s=15;s<metres-15;s+=3){
    if(rounds.some(r=>Math.abs(r.s-s)<35)||turns.some(t=>Math.abs(t.s-s)<40))continue;
    const h0=headingAt(idxAt(s-15)),h1=headingAt(idxAt(s+15));let d=(h1-h0)*180/Math.PI;d=((d+540)%360)-180;
    if(Math.abs(d)>50)turns.push({s,dir:d>0?'right':'left',at:geo(path[idxAt(s)])});
  }
  const challenges=route.challenges.map((c,n)=>{const first=c.place[c.stages[0].id].pause.at,at=sAt(first);
    return {n:n+1,id:c.id,title:c.title,where:c.where??'',s:at.s,at:geo(first)}});

  // Checks: the conversion goes back to the same metres, no gaps in the line, ends back at the centre,
  // the challenges lie on the line in the route's order.
  const roundTrip=Math.max(...path.map((p,i)=>dist(p,back(coords[i]))));
  const endGap=dist(path.at(-1),route.start);
  const inOrder=challenges.every((c,i)=>i===0||c.s>=challenges[i-1].s);
  const offLine=Math.max(...route.challenges.map(c=>sAt(c.place[c.stages[0].id].pause.at).d));
  const flags=[];
  if(roundTrip>0.05)flags.push(`coordinate round trip off by ${roundTrip.toFixed(2)} m`);
  if(maxGap>40)flags.push(`gap of ${maxGap.toFixed(0)} m in the line`);
  if(endGap>150)flags.push(`ends ${endGap.toFixed(0)} m from the start`);
  if(!inOrder)flags.push('challenges out of order along the line');
  if(offLine>15)flags.push(`a challenge ${offLine.toFixed(0)} m off the line`);

  const props={route_id:route.id,centre,name,number:+route.id.match(/-(\d+)$/)[1],title:route.title,
    main_roads:[...byRoad].sort((x,y)=>y[1]-x[1]).slice(0,3).map(([n])=>n),
    distance_miles:+(metres/M_PER_MILE).toFixed(1),duration_minutes:Math.round((seconds+12*(rounds.length+turns.length))/60),
    roundabouts:rounds.length,roundabouts_distinct:new Set(rounds.map(r=>r.id)).size,turns:turns.length,start:geo(path[0]),finish:geo(path.at(-1)),centre_at:geo(route.start),
    status:flags.length?'check':'ok',flags,version:pack.date,
    note:'Driving practice route built from OpenStreetMap data, not an official DVSA route.'};
  const fc={type:'FeatureCollection',features:[
    {type:'Feature',properties:props,geometry:{type:'LineString',coordinates:coords}},
    ...rounds.map((r,i)=>({type:'Feature',properties:{kind:r.kind,order:i+1},geometry:{type:'Point',coordinates:r.at}})),
    ...turns.map((t,i)=>({type:'Feature',properties:{kind:'turn',dir:t.dir,order:i+1},geometry:{type:'Point',coordinates:t.at}})),
    ...challenges.map(c=>({type:'Feature',properties:{kind:'challenge',n:c.n,title:c.title,where:c.where},geometry:{type:'Point',coordinates:c.at}}))]};
  fs.writeFileSync(`${outDir}/${route.id}.geojson`,JSON.stringify(fc));
  // The streets round the route (for a plain background map): centrelines within 150 m of its box.
  const xs=path.map(p=>p.x),zs=path.map(p=>p.z),x0=Math.min(...xs)-150,x1=Math.max(...xs)+150,z0=Math.min(...zs)-150,z1=Math.max(...zs)+150;
  const streets=place.roads.filter(r=>r.centreline.some(p=>p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1))
    .map(r=>({w:+(r.lanes.count*r.lanes.width).toFixed(1),c:r.centreline.map(p=>geo(p).map(v=>+v.toFixed(6)))}));
  fs.writeFileSync(`${outDir}/${route.id}.streets.json`,JSON.stringify(streets));
  if(!centres.has(centre))centres.set(centre,{centre,key,routes:[]});
  centres.get(centre).routes.push({...props,file:`${route.id}.geojson`});
  console.log(`${route.id}: ${props.distance_miles} mi, ${props.duration_minutes} min, ${rounds.length} roundabouts, ${turns.length} turns, ${props.status}${flags.length?' ('+flags.join('; ')+')':''}`);
}
manifest.centres=[...centres.values()];
manifest.inventory=inventory;
fs.writeFileSync(`${outDir}/manifest.json`,JSON.stringify(manifest,null,1));
await vite.close();
process.exit(0);
