// Exports Scenarios routes as map lines: the path the car drives (the same planned path as the app), in latitude and
// longitude, with its distance, a normal driving time, the roundabouts and turns driven through, the challenges, and
// checks. Private by default: written outside public/ (the drawn path is ours; see centre_routes.mjs).
//
//   node tools/centres/route_geo.mjs <out-dir> [route-id ...]     (no ids: every route offered in sim/index.html)
//   JOBS=4 node tools/centres/route_geo.mjs <out-dir>               (the routes split across 4 processes, then merged:
//                                                                   each takes 5 to 12 s, mostly building its scene)
//   ROUTE_GEO_CACHE=<dir> ...                                       (a route is rebuilt only when something its map
//                                                                   depends on changed: the path-planning and scene code,
//                                                                   its route data, scene, evidence, label, live state)
//
// Scene metres to the Earth as the scenes are built (check_route.mjs): x = (lon - lon0) * 111320 cos(lat0),
// z = -(lat - lat0) * 111320, from the scene's origin.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {createServer} from 'vite';

const [outDir,...only]=process.argv.slice(2);
if(!outDir){console.error('usage: node tools/centres/route_geo.mjs <out-dir> [route-id ...]');process.exit(1)}
const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true},appType:'custom',logLevel:'error'});
const {DECISION_ROUTES}=await vite.ssrLoadModule('/src/decision/routes/index.ts');
const {ROUTE_CENTRE}=await vite.ssrLoadModule('/src/decision/routeCentres.ts');
const {loadScene}=await vite.ssrLoadModule('/tests/unit/decisionDrive.ts');
const {decisionPath}=await vite.ssrLoadModule('/src/decision/plan.ts');
const {drivingView}=await vite.ssrLoadModule('/src/world/roundabouts.ts');
const CACHE=process.env.ROUTE_GEO_CACHE||null;

// The cache: a route's files and manifest entries, kept under a fingerprint of everything they come from. (Route
// wording, the stages' text and labels, is left out: the map does not show it.)
const sha=x=>createHash('sha256').update(x).digest('hex');
function codeHash(){
  const roots=['/src/decision/plan.ts','/src/world/roundabouts.ts','/src/decision/routeCentres.ts','/tests/unit/decisionDrive.ts'];
  const seen=new Set(),files=[],walk=m=>{if(!m?.file||seen.has(m.file))return;seen.add(m.file);
    if(/\/src\/decision\/routes\/|\/node_modules\//.test(m.file))return;files.push(m.file);for(const d of m.ssrImportedModules??m.importedModules)walk(d)};
  for(const r of roots)for(const m of vite.moduleGraph.getModulesByFile(process.cwd()+r)??[])walk(m);
  files.sort();
  return sha([fileURLToPath(import.meta.url),...files].map(f=>f+'\n'+fs.readFileSync(f,'utf8')).join('\n'));
}
function prune(used){
  const keep=new Set(used);let n=0;
  for(const f of fs.readdirSync(CACHE))if(!keep.has(f)){fs.rmSync(`${CACHE}/${f}`,{recursive:true,force:true});n++}
  if(n)console.log(`route_geo: ${n} old cache entries removed`);
}

// In parallel (JOBS): each process exports its share into a part folder; the parts are merged here, in route order.
const JOBS=Math.max(1,Number(process.env.JOBS)||1);
if(JOBS>1&&!process.env.ROUTE_GEO_PART){
  await vite.close();
  const order=DECISION_ROUTES.map(r=>r.id),ids=only.length?order.filter(id=>only.includes(id)):order;
  const shares=Array.from({length:JOBS},(_,k)=>ids.filter((_,i)=>i%JOBS===k)).filter(x=>x.length);
  const parts=shares.map((_,k)=>`${outDir}/.part-${k}`);
  const codes=await Promise.all(shares.map((share,k)=>new Promise(done=>{
    const child=spawn(process.execPath,[fileURLToPath(import.meta.url),parts[k],...share],{stdio:'inherit',env:{...process.env,ROUTE_GEO_PART:'1'}});
    child.on('exit',code=>done(code))})));
  if(codes.some(c=>c!==0)){console.error('route_geo: a part failed',codes);process.exit(1)}
  const manifests=parts.map(d=>JSON.parse(fs.readFileSync(`${d}/manifest.json`,'utf8')));
  const used=parts.flatMap(d=>{try{return JSON.parse(fs.readFileSync(`${d}/.cache-used.json`,'utf8'))}catch{return []}});
  for(const d of parts)for(const f of fs.readdirSync(d))if(f!=='manifest.json'&&f!=='.cache-used.json')fs.renameSync(`${d}/${f}`,`${outDir}/${f}`);
  const rank=id=>order.indexOf(id),centres=new Map();
  for(const c of manifests.flatMap(m=>m.centres)){const was=centres.get(c.key);if(was)was.routes.push(...c.routes);else centres.set(c.key,{...c,routes:[...c.routes]})}
  for(const c of centres.values())c.routes.sort((a,b)=>rank(a.route_id)-rank(b.route_id));
  // (Each part lists every route; a route's entry is from the part that exported it.)
  const inventory=order.map(id=>{const k=shares.findIndex(x=>x.includes(id));return (manifests[k]??manifests[0]).inventory.find(e=>e.route_id===id)});
  const merged={...manifests[0],centres:[...centres.values()].sort((a,b)=>rank(a.routes[0].route_id)-rank(b.routes[0].route_id)),inventory};
  fs.writeFileSync(`${outDir}/manifest.json`,JSON.stringify(merged,null,1));
  for(const d of parts)fs.rmSync(d,{recursive:true,force:true});
  if(CACHE&&!only.length)prune(used);
  process.exit(0);
}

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
  note:'Driving practice routes built from OpenStreetMap data, not official DVSA routes.',
  method:{
    geometry:'The planned path the simulator car drives (decisionPath, as the app plans it), converted with each scene\'s own projection from its origin: lon = lon0 + x / (111320 cos lat0), lat = lat0 - z / 111320.',
    duration_minutes:'Each stretch of the line at 70% of its road\'s speed limit (20 mph where a minor road has none, 30 mph otherwise), plus 12 s for each roundabout and turn driven through; rounded to the minute. Normal road driving, not the simulator\'s playback speed.',
    roundabouts:'Each time the line passes inside a roundabout or mini-roundabout ring (roundabouts); the number of different ones (roundabouts_distinct).',
    turns:'The heading changes by more than 50 degrees over 30 m, at least 35 m from a roundabout.',
    centre_marker:'The test centre position checked in the centre\'s evidence file (gov.uk address, recorded traces), kept apart from route start and finish.',
    launch_link:'Opens the route in the simulator, ready to start; live only where the route is on production (on_production).'},
  centres:[]};
const LIVE=process.env.LIVE_ROUTES?new Set(fs.readFileSync(process.env.LIVE_ROUTES,'utf8').split(/\s+/).filter(Boolean)):null;
const evidence=key=>{try{return JSON.parse(fs.readFileSync(`content/sources/pass2/${key}-evidence.json`,'utf8'))}catch{return null}};
const PROD='https://vr.drivingpractice.live';
const centres=new Map(),inventory=[];
const CODE=CACHE?codeHash():null,used=[];let hits=0;
const fileOr=f=>{try{return fs.readFileSync(f)}catch{return ''}};
const withoutWording=route=>({...route,challenges:route.challenges.map(({stages,...c})=>({...c,first:stages[0]?.id}))});
if(CACHE)fs.mkdirSync(CACHE,{recursive:true});
for(const route of DECISION_ROUTES){
  const key=route.id.replace(/-\d+$/,''),centre=ROUTE_CENTRE[key]??null,name=label(route.id);
  inventory.push({route_id:route.id,centre,offered:!!name});
  if(only.length&&!only.includes(route.id))continue;
  const fp=CACHE?sha([CODE,JSON.stringify(withoutWording(route)),sha(fileOr(`public/scenes/${route.scene}.json.gz`)),
    sha(fileOr(`content/sources/pass2/${key}-evidence.json`)),String(name),String(LIVE?LIVE.has(route.id):null),String(centre)].join('|')).slice(0,32):null;
  const hit=fp?`${CACHE}/${route.id}-${fp}`:null;
  if(hit)used.push(`${route.id}-${fp}`);
  if(hit&&fs.existsSync(`${hit}/entry.json`)){
    const e=JSON.parse(fs.readFileSync(`${hit}/entry.json`,'utf8'));
    Object.assign(inventory.at(-1),e.inventory);
    for(const f of e.files)fs.copyFileSync(`${hit}/${f}`,`${outDir}/${f}`);
    if(e.centre){if(!centres.has(centre))centres.set(centre,{...e.centre,routes:[]});centres.get(centre).routes.push(e.route)}
    hits++;console.log(e.log);continue}
  const save=(e)=>{if(!hit)return;fs.mkdirSync(hit,{recursive:true});
    for(const f of e.files)fs.copyFileSync(`${outDir}/${f}`,`${hit}/${f}`);
    fs.writeFileSync(`${hit}/entry.json`,JSON.stringify({inventory:{},files:[],...e}))};
  const ev=evidence(key),cp=ev?.centre_position??null;
  const pack=JSON.parse(gunzipSync(fs.readFileSync(`public/scenes/${route.scene}.json.gz`)).toString());
  // (An older scene gives its origin in its description, as the app reads it.)
  const written=/\((-?\d+\.\d+), (-?\d+\.\d+)\)/.exec(pack.location?.description??'');
  const o=pack.origin??(written?{lat:Number(written[1]),lon:Number(written[2])}:null);
  if(!o){const log=`skipped ${route.id}: scene has no origin`;save({log});console.log(log);continue}
  const KX=111320*Math.cos(o.lat*Math.PI/180),KY=111320;
  const geo=p=>[+(o.lon+p.x/KX).toFixed(7),+(o.lat-p.z/KY).toFixed(7)];
  const back=([lon,lat])=>({x:(lon-o.lon)*KX,z:-(lat-o.lat)*KY});
  const {place,keepClear}=await loadScene(route);
  const path=decisionPath(place,route,keepClear);
  if(!path){const log=`skipped ${route.id}: cannot be planned`;inventory.at(-1).exported=false;inventory.at(-1).reason='cannot be planned';
    save({log,inventory:{exported:false,reason:'cannot be planned'}});console.log(log);continue}
  const coords=path.map(geo);

  // Distance and a normal driving time: each stretch at 70% of its limit (traffic, bends), plus time at junctions.
  let metres=0,seconds=0,maxGap=0;const byRoad=new Map();
  for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],l=dist(a,b),r=roadAt(place.roads,{x:(a.x+b.x)/2,z:(a.z+b.z)/2});
    metres+=l;maxGap=Math.max(maxGap,l);
    const mph=r?.speedLimitMph??(r?.speedLimitKmh?r.speedLimitKmh/1.609344:r?.markings?.centre==='none'?20:30);seconds+=l/(mph*0.44704*0.7);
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
  // (Each challenge found along the line after the one before: a road driven twice has it twice.)
  let from=0;const sAfter=p=>{let best=from,bd=Infinity;for(let i=from;i<path.length;i++){const d=dist(path[i],p);if(d<bd-0.5||(d<bd&&i===from)){bd=d;best=i}}
    if(bd>15){const any=sAt(p);return any}from=best;return {s:cum[best],d:bd}};
  const challenges=route.challenges.map((c,n)=>{const first=c.place[c.stages[0].id].pause.at,at=sAfter(first);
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
  if(!name)flags.push('not offered in the app (no button)');
  // The verified centre marker against where the route starts and ends.
  const marker=cp?[cp.lon,cp.lat]:null,mk=marker?back(marker):null;
  const fromStart=mk?dist(mk,path[0]):null,fromFinish=mk?dist(mk,path.at(-1)):null;
  if(!marker)flags.push('no verified centre position');
  else if(Math.min(fromStart,fromFinish)>400)flags.push(`starts ${fromStart.toFixed(0)} m and ends ${fromFinish.toFixed(0)} m from the verified centre`);
  if(ev?.moved_note&&/moved (here|from|in|once|at)|car tests moved/i.test(ev.moved_note)&&!/not moved/i.test(ev.moved_note))flags.push('centre has moved before: '+ev.moved_note.slice(0,140));
  // The line on the map's roads: a point more than 12 m from any road centreline.
  // (Every road segment, boxed: a long straight segment counts wherever along it the point is.)
  const segs=place.roads.flatMap(r=>r.centreline.slice(1).map((q,k)=>{const a=r.centreline[k];return {a,b:q,x0:Math.min(a.x,q.x),x1:Math.max(a.x,q.x),z0:Math.min(a.z,q.z),z1:Math.max(a.z,q.z)}}));
  let offRoad=0;
  for(let i=0;i<path.length;i+=3){const p=path[i];let bd=Infinity;
    for(const s of segs){if(p.x<s.x0-bd||p.x>s.x1+bd||p.z<s.z0-bd||p.z>s.z1+bd)continue;
      const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,l2=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((p.x-s.a.x)*dx+(p.z-s.a.z)*dz)/l2));bd=Math.min(bd,Math.hypot(s.a.x+dx*t-p.x,s.a.z+dz*t-p.z))}
    offRoad=Math.max(offRoad,bd)}
  if(offRoad>12)flags.push(`the line runs ${offRoad.toFixed(0)} m from the nearest mapped road`);
  // Pull-up and move-off: the move-off starts where the pull-up stopped.
  const pairs=[];
  for(const c of route.challenges){if(!/-pull-up$/.test(c.id))continue;
    const m=route.challenges.find(x=>x.id===c.id.replace(/-pull-up$/,'-move-off'));
    if(!m){pairs.push({pull_up:c.id,move_off:null,gap_m:null});flags.push(`${c.id} has no move-off`);continue}
    const stop=m.place[m.stages[0].id].pause.at,gap=Math.max(dist(c.endAt,m.instructAt??c.endAt),dist(c.endAt,stop));
    pairs.push({pull_up:c.id,move_off:m.id,gap_m:+gap.toFixed(1)});
    if(gap>3)flags.push(`${m.id} starts ${gap.toFixed(1)} m from where ${c.id} stopped`)}

  const props={route_id:route.id,centre,name,number:+route.id.match(/-(\d+)$/)[1],title:route.title,
    main_roads:[...byRoad].sort((x,y)=>y[1]-x[1]).slice(0,3).map(([n])=>n),
    distance_miles:+(metres/M_PER_MILE).toFixed(1),duration_minutes:Math.round((seconds+12*(rounds.length+turns.length))/60),
    simulator_route_id:route.id,launch_link:`${PROD}/scenario/${route.id}`,on_production:LIVE?LIVE.has(route.id):null,offered:!!name,
    centre_marker:marker,centre_marker_source:cp?(ev.address_checked??'evidence file'):null,start_from_centre_m:fromStart===null?null:Math.round(fromStart),finish_from_centre_m:fromFinish===null?null:Math.round(fromFinish),
    pull_up_move_off:pairs,
    roundabouts:rounds.length,roundabouts_distinct:new Set(rounds.map(r=>r.id)).size,turns:turns.length,start:geo(path[0]),finish:geo(path.at(-1)),
    status:flags.length?'check':'ok',flags,version:pack.date,
    note:'Driving practice route built from OpenStreetMap data, not an official DVSA route.'};
  const fc={type:'FeatureCollection',features:[
    ...(marker?[{type:'Feature',properties:{kind:'test-centre',centre},geometry:{type:'Point',coordinates:marker}}]:[]),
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
  const head={centre,key,centre_marker:marker,centre_address:ev?.address??null,address_checked:ev?.address_checked??null,moved_note:ev?.moved_note??null};
  if(!centres.has(centre))centres.set(centre,{...head,routes:[]});
  centres.get(centre).routes.push({...props,file:`${route.id}.geojson`});
  const log=`${route.id}: ${props.distance_miles} mi, ${props.duration_minutes} min, ${rounds.length} roundabouts, ${turns.length} turns, ${props.status}${flags.length?' ('+flags.join('; ')+')':''}`;
  save({log,centre:head,route:{...props,file:`${route.id}.geojson`},files:[`${route.id}.geojson`,`${route.id}.streets.json`]});
  console.log(log);
}
if(CACHE){console.log(`route_geo: ${hits} from the cache, ${used.length-hits} built`);
  if(process.env.ROUTE_GEO_PART)fs.writeFileSync(`${outDir}/.cache-used.json`,JSON.stringify(used));else if(!only.length)prune(used)}
manifest.centres=[...centres.values()];
manifest.inventory=inventory;
fs.writeFileSync(`${outDir}/manifest.json`,JSON.stringify(manifest,null,1));
await vite.close();
process.exit(0);
