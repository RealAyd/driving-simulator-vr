// Turns the map says are banned (no right turn, no U-turn, only straight on ...) on a set's way. A learner is never sent round one.
//
//   node tools/centres/banned_turns.mjs <set ids|all> [--json file]     each ban a set's way breaks; exit 1 if any (half a second a set)
//   node tools/centres/banned_turns.mjs --fetch [the map's answer, kept]     writes tools/centres/banned_turns.json again: after making a scene or a centre
//
//   node tools/centres/banned_turns.mjs --app [centres' or scenes' names;]     writes content/bannedTurns/ again from that (10 minutes): the same turns on each centre's
//                                                                and set's own roads, which everyday cars, a free drive's guide and a mock test leave out (src/world/bannedTurns.ts)
//
// The bans are OpenStreetMap's (relations of type restriction; openstreetmap.org/relation/<number>), of every scene and every centre: which turn, from where
// to where, for cars. Left out: those for lorries, buses or bicycles only. Marked and not looked for: `when`, only at certain times; `doubt`, the map's
// entry and its drawing do not agree, or the only way on it leaves is one-way against it. The app does not read that file, only its own. This is what the map says, not a sign seen.
// The repository is public: what this finds on our ways goes in no file, test or commit here.
// Map data (c) OpenStreetMap contributors, ODbL.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {engine} from './draft/lib.mjs';

const FILE='tools/centres/banned_turns.json',args=process.argv.slice(2);
const ASK='[out:json][timeout:300][maxsize:900000000];relation["type"="restriction"](49.8,-8.7,61.0,1.9);out geom;',SERVERS=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
const KIND=/^(?:no|only)_(?:left_turn|right_turn|u_turn|straight_on|entry)$/,CAR=/^(?:motorcar|motor_vehicle|vehicle|car)$/;

/** Every ban for cars, as the file has them, of the places given ({lat, lon, half}). */
function bansOf(elements,places){
  const out=[],cells=new Map();
  for(const p of places){const a=(p.half+80)/111320,o=a/Math.cos(p.lat*Math.PI/180);for(let i=Math.floor((p.lat-a)*20);i<=(p.lat+a)*20;i++)for(let k=Math.floor((p.lon-o)*20);k<=(p.lon+o)*20;k++){const c=`${i},${k}`;cells.set(c,[...cells.get(c)??[],{...p,a,o}])}}
  const ours=q=>(cells.get(`${Math.floor(q[0]*20)},${Math.floor(q[1]*20)}`)??[]).some(p=>Math.abs(q[0]-p.lat)<p.a&&Math.abs(q[1]-p.lon)<p.o);
  for(const r of elements){
    const t=r.tags,line=m=>m.geometry?.filter(Boolean).map(p=>[p.lat,p.lon])??[],from=r.members.filter(m=>m.role==='from'&&line(m).length>1),to=r.members.filter(m=>m.role==='to'&&line(m).length>1);
    const via=r.members.filter(m=>m.role==='via').flatMap(m=>m.type==='node'?m.lat===undefined?[]:[[m.lat,m.lon]]:line(m));
    if(!via.length||!ours(via[0])||(t.except??'').split(/[;, ]+/).some(e=>CAR.test(e)))continue;
    const says=[];
    for(const k of ['restriction','restriction:motor_vehicle','restriction:motorcar','restriction:vehicle']){
      if(t[k])says.push([t[k],t.hour_on||t.day_on?[t.day_on,t.hour_on,t.hour_off].filter(Boolean).join(' '):'']);
      for(const [,kind,when] of (t[`${k}:conditional`]??'').matchAll(/(\w+)\s*@\s*(\([^)]*\)|[^;]+)/g))if(!/weight|hgv|length|height/.test(when))says.push([kind,when.replace(/[()]/g,'')]);
    }
    const kx=111320*Math.cos(via[0][0]*Math.PI/180),far=(a,b)=>Math.hypot((a[1]-b[1])*kx,(a[0]-b[0])*111320),near=p=>Math.min(...via.map(v=>far(p,v)));
    // The 25 m of a way next to the turn, from there outwards.
    const next=l=>{if(near(l.at(-1))<near(l[0]))l=[...l].reverse();const got=[l[0]];for(let i=1,left=25;i<l.length&&left>0;i++){const d=far(l[i-1],l[i]),u=Math.min(1,left/(d||1));got.push([l[i-1][0]+(l[i][0]-l[i-1][0])*u,l[i-1][1]+(l[i][1]-l[i-1][1])*u]);left-=d}return got.map(p=>p.map(n=>+n.toFixed(6)))};
    for(const [kind,when] of says)if(KIND.test(kind))for(const f of from)for(const o of to){
      const a=next(line(f)),b=next(line(o));if(near(a[0])>1||near(b[0])>1)continue;
      const way=(p,q)=>[(q[1]-p[1])*kx,(q[0]-p[0])*111320],u=way(a.at(-1),a[0]),v=way(b[0],b.at(-1)),right=Math.atan2(u[1]*v[0]-u[0]*v[1],u[0]*v[0]+u[1]*v[1])*180/Math.PI,side=/left/.test(kind)?-right:/right/.test(kind)?right:null;
      out.push({id:r.id,kind,...(when?{when}:{}),...(side!==null&&side<15?{doubt:`says ${/left/.test(kind)?'left':'right'}, is drawn ${side<-15?'the other way':'straight on'}`}:{}),ways:[f.ref,o.ref],from:a.reverse(),via:via.map(p=>p.map(n=>+n.toFixed(6))),to:b});
    }
  }
  return out.sort((a,b)=>a.id-b.id);
}

if(args[0]==='--fetch'){
  const kept=args[1];let text=kept&&fs.existsSync(kept)?fs.readFileSync(kept,'utf8'):'';
  for(const url of SERVERS){if(text)break;try{const t=execFileSync('curl',['-sS','--compressed','-m','400','-A','route-tools/1.0','--data-urlencode',`data=${ASK}`,url],{maxBuffer:1<<29}).toString();if(JSON.parse(t).elements.length>1000)text=t}catch{console.log(`no answer from ${url}`)}}
  if(!text){console.log('no answer: try again later');process.exit(2)}
  if(kept&&!fs.existsSync(kept))fs.writeFileSync(kept,text);
  // (One-way streets of our maps, by their way: the point each begins at.)
  const oneway=new Map(),map=JSON.parse(text),places=['public/scenes','public/centres'].flatMap(d=>fs.readdirSync(d).filter(f=>f.endsWith('.json.gz')).map(f=>{
    const l=JSON.parse(gunzipSync(fs.readFileSync(`${d}/${f}`))).location,m=/\((-?[\d.]+), (-?[\d.]+)\), (\d+) m/.exec(l.description),lat=+m[1],lon=+m[2],kx=111320*Math.cos(lat*Math.PI/180),at=p=>[lat-p.z/111320,lon+p.x/kx];
    for(const r of l.roads)if(r.oneway){const way=/-(\d{4,})(?:-[^-]*)?$/.exec(r.id)?.[1];if(way)oneway.set(+way,[...oneway.get(+way)??[],[at(r.centreline[0]),at(r.centreline.at(-1))]])}
    return {lat,lon,half:m[3]/2};
  }));
  const bans=bansOf(map.elements,places);
  // (Only one way on, and that a street one-way towards the junction: the way out beside it is meant. Ashford, Elwick Road.)
  for(const b of bans)if(b.kind.startsWith('only')&&!b.doubt){
    const go=[b.to.at(-1)[1]-b.to[0][1],b.to.at(-1)[0]-b.to[0][0]],k=Math.cos(b.to[0][0]*Math.PI/180);
    if(oneway.get(b.ways[1])?.some(([a,z])=>go[0]*(z[1]-a[1])*k*k+go[1]*(z[0]-a[0])<0))b.doubt='the only way on is one-way against it';
  }
  fs.writeFileSync(FILE,`{"date":"${map.osm3s.timestamp_osm_base.slice(0,10)}","source":"OpenStreetMap contributors, ODbL","bans":[\n${bans.map(b=>JSON.stringify(b)).join(',\n')}\n]}\n`);
  console.log(`${bans.length} bans at our places; ${bans.filter(b=>b.when).length} at certain times, ${bans.filter(b=>b.doubt).length} doubtful`);process.exit(0);
}

if(args[0]==='--app'){
  const DIR='content/bannedTurns',some=args[1]?.split(';').filter(Boolean),E=await engine(),{RoadNetwork}=await E.L('/src/test/route.ts'),{buildArea}=await E.L('/src/generator/area.ts'),{finishPlace}=await E.L('/src/decision/finishPlace.ts'),{centreMap}=await E.L('/src/generator/centreMaps.ts'),{bansAt,turnsFor}=await E.L('/tools/centres/bannedTurns.mjs');
  globalThis.__ASSET_VERSIONS__=Object.fromEntries(fs.readdirSync('public/sea').map(f=>[`sea/${f}`,'']));
  const file=async url=>{const f=`public/${String(url).split('?')[0]}`;return fs.existsSync(f)?new Response(new Uint8Array(fs.readFileSync(f))):new Response(null,{status:404})},read=async f=>JSON.parse(gunzipSync(fs.readFileSync(f))),data=JSON.parse(fs.readFileSync(FILE,'utf8')),out=some?Object.assign({},...fs.readdirSync(DIR).map(f=>JSON.parse(fs.readFileSync(`${DIR}/${f}`,'utf8')))):{};
  const {centreFile}=await E.L('/src/generator/area.ts'),made=new Set();
  for(const centre of JSON.parse(fs.readFileSync('public/centres/index.json','utf8')).centres){
    if(some&&!some.includes(centre))continue;
    const map=centreMap(centre),name=map?map.scene:centreFile(centre).replace('.json.gz','');
    const {location,sea,onMap}=await buildArea({label:centre,lat:0,lon:0,testCentre:true,centre,...(map?{map}:{})},()=>{},file);finishPlace(location,{sea,passing:onMap});delete location.bannedTurns;
    // (Where the map lies is said in the file's own description.)
    const own=(await read(`public/${map?'scenes':'centres'}/${name}.json.gz`)).location.description,turns=turnsFor(new RoadNetwork(location),bansAt({description:own},data));
    if(turns.length)out[name]=turns;else delete out[name];
    made.add(name);
  }
  // And every set's map, for its everyday traffic (a set's own way is as written); with the free drive's there, where it has that map too.
  const {ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),each=new Map(ALL_ROUTES.map(r=>[r.scene,r]));
  for(const [scene,route] of each){
    if(some&&!some.includes(scene))continue;
    if(!made.has(scene))delete out[scene];
    const place=E.loadRoads(route),turns=turnsFor(new RoadNetwork(place,true),bansAt(place,data)),known=new Set((out[scene]??[]).map(w=>w.join(' ')));
    const all=[...out[scene]??[],...turns.filter(w=>!known.has(w.join(' ')))].sort((a,b)=>a.join(' ')<b.join(' ')?-1:1);
    if(all.length)out[scene]=all;
  }
  // (A file for each first letter: a place is opened with a few of the others, not with all.)
  fs.rmSync(DIR,{recursive:true,force:true});fs.mkdirSync(DIR);
  for(const letter of new Set(Object.keys(out).map(k=>k[0])))fs.writeFileSync(`${DIR}/${letter}.json`,`{\n${Object.keys(out).filter(k=>k[0]===letter).sort().map(k=>`${JSON.stringify(k)}:${JSON.stringify(out[k])}`).join(',\n')}\n}\n`);
  console.log(`${Object.keys(out).length} places, ${Object.values(out).reduce((n,t)=>n+t.length,0)} turns`);await E.vite.close();process.exit(0);
}

const flag=args.indexOf('--json'),json=flag<0?null:args.splice(flag,2)[1];
if(!args.length){console.log('node tools/centres/banned_turns.mjs <set ids|all> [--json file] | --fetch [file]');process.exit(2)}
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{RoadNetwork}=await E.L('/src/test/route.ts'),{parseLocation}=await E.L('/src/contracts/index.ts'),{PLAN_REACH=12000}=await E.L('/src/decision/plan.ts'),{bansAt,middleOf,bannedTurns}=await E.L('/tools/centres/bannedTurns.mjs');
const data=JSON.parse(fs.readFileSync(FILE,'utf8')),ids=args.flatMap(a=>a.split(',')).filter(Boolean),none=ids.filter(i=>i!=='all'&&!ALL_ROUTES.some(r=>r.id===i));
if(none.length){console.log(`no such set: ${none.join(', ')}`);await E.vite.close();process.exit(2)}
const found=[];let at='',net,bans;
const routes=ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).sort((a,b)=>a.scene<b.scene?-1:a.scene>b.scene?1:0);
for(const r of routes){
  if(r.scene!==at){at=r.scene;const place=parseLocation(JSON.parse(gunzipSync(fs.readFileSync(`public/scenes/${at}.json.gz`))).location);net=new RoadNetwork(place);bans=bansAt(place,data)}
  const start=net.locate(r.start.x,r.start.z,r.start.headingDeg*Math.PI/180),way=start&&net.planThrough(start,r.through,20,PLAN_REACH);
  if(!way){console.log(`${r.id}: no way planned`);found.push({set:r.id});continue}
  for(const b of bannedTurns(middleOf(way.legs),bans)){found.push({set:r.id,...b});console.log(`${r.id}: ${b.kind.replaceAll('_',' ')} at p(${b.x},${b.z}), ${b.s} m along; openstreetmap.org/relation/${b.id}`)}
}
if(json)fs.writeFileSync(json,JSON.stringify(found,null,1));
console.log(`${routes.length} sets, ${found.length} finds in ${new Set(found.map(f=>f.set)).size}`);
await E.vite.close();process.exit(found.length?1:0);
