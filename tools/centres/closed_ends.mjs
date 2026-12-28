// Which road ends the map says are closed to cars, for the everyday traffic (src/world/closedEnds.ts): bollards or a gate, only a path on, or nothing at all.
//
//   node tools/centres/closed_ends.mjs <folder for what the map answers>     looks up what has not been looked up, and writes the two files
//   node tools/centres/closed_ends.mjs --check                               asks nothing; says which ends have not been looked up, exit 1 if any
//
// Of every scene and every centre's streets, whole: each end where cars could go over to a road it does not meet (Traffic.overEnds), looked up in
// OpenStreetMap by its way: what stands at the end, and what other ways go on from it. Closed is only what the map says plainly (a kerb across it too, with no road on).
//   content/closedEnds.json                {"32647951":"e"}: the way's end (e) or start (s) is closed. The app reads this one.
//   tools/centres/closed_ends_open.json    the ends looked up that stay open, by why: "road" (it meets a road the app has not), "service" (it goes on as a
//                                          service road or a track), "unknown" (not found, or a piece of a way the map has whole), "byHand" (written there by hand, and left:
//                                          a set is driven over it (Enfield's own way in, whose line only stops short of Solar Way; Butterfly Lane, closed in truth, in Newtown 1), or
//                                          nothing is marked and the street goes on by the same name in line with it (Wolverhampton, Ambergate Road)).
// Run it after making a scene or a centre (8 minutes, and a second or two for each new end). Map data (c) OpenStreetMap contributors, ODbL.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {engine} from './draft/lib.mjs';

const CLOSED='content/closedEnds.json',OPEN='tools/centres/closed_ends_open.json',check=process.argv[2]==='--check',kept=process.argv[2];
if(!kept){console.log('node tools/centres/closed_ends.mjs <folder> | --check');process.exit(2)}
const read=f=>fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{},ID=/-(\d{4,})(?:-(\w+))?$/;

/** Every such end of every map, as "way:e" or "way:s"; `pieces`: ends inside a way the app has in several pieces. */
async function overEnds(){
  const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{Traffic}=await E.L('/src/actors/traffic.ts'),{buildArea}=await E.L('/src/generator/area.ts'),{finishPlace}=await E.L('/src/decision/finishPlace.ts');
  const ends=new Set(),pieces=new Set(),put=place=>{
    for(const {road,atEnd} of new Traffic(place,{count:0,parked:[],learner:()=>({pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0})}).overEnds()){
      const id=ID.exec(road.id);if(!id)continue;
      (id[2]===undefined||id[2]==='0'&&!atEnd?ends:pieces).add(`${id[1]}:${atEnd?'e':'s'}`);
    }
  };
  for(const scene of new Set(ALL_ROUTES.map(r=>r.scene)))put(E.loadRoads(ALL_ROUTES.find(r=>r.scene===scene)));
  globalThis.__ASSET_VERSIONS__=Object.fromEntries(fs.readdirSync('public/sea').map(f=>[`sea/${f}`,'']));
  const file=async url=>{const f=`public/${String(url).split('?')[0]}`;return fs.existsSync(f)?new Response(new Uint8Array(fs.readFileSync(f))):new Response(null,{status:404})};
  for(const centre of JSON.parse(fs.readFileSync('public/centres/index.json','utf8')).centres){
    const {location,sea,onMap}=await buildArea({label:centre,lat:0,lon:0,testCentre:true,centre},()=>{},file);
    finishPlace(location,{sea,passing:onMap});put(location);
  }
  return {ends:[...ends].sort(),pieces:[...pieces].filter(p=>!ends.has(p)),close:()=>E.vite.close()};
}

function ask(path){
  const f=`${kept}/${path.replaceAll('/','-')}`;
  if(!fs.existsSync(f))for(let k=0;;k++){
    try{fs.writeFileSync(f,execFileSync('curl',['-sS','--compressed','-m','60','-A','route-tools/1.0','-w','\n%{http_code}',`https://api.openstreetmap.org/api/0.6/${path}`],{maxBuffer:1<<26}));
      const code=/\n(\d+)$/.exec(fs.readFileSync(f,'utf8'))[1];if(code==='200'||code==='404'||code==='410')break;fs.rmSync(f)}catch{fs.rmSync(f,{force:true})}
    if(k>3)throw new Error(`no answer: ${path}`);
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,5000*(k+1));
  }
  const text=fs.readFileSync(f,'utf8'),i=text.lastIndexOf('\n');return text.slice(i+1)==='200'?JSON.parse(text.slice(0,i)).elements:null;
}
const DRIVEN=/^(?:motorway|trunk|primary|secondary|tertiary)(?:_link)?$|^(?:unclassified|residential|living_street)$/,PATH=/^(?:footway|path|cycleway|steps|pedestrian|bridleway|corridor)$/,SHUT=/^(?:bollard|gate|swing_gate|lift_gate|block|jersey_barrier|fence|wall|planter|kissing_gate|cycle_barrier|chain|yes|log|debris)$/;
/** Ways our own copy of the map has as roads, whatever the map says, each for a reason written there (Stoke, Elder Road: narrowings mapped as pedestrian). */
const MENDED=new Map(fs.globSync('content/packs/*/osm-patches.json').flatMap(f=>JSON.parse(fs.readFileSync(f,'utf8'))).filter(p=>p.op==='set-tag'&&p.type==='way'&&p.k==='highway').map(p=>[p.id,p.v]));
/** What the map says of a way's end: closed (null), or why it stays open. */
function open(key){
  const [way,which]=key.split(':'),got=ask(`way/${way}/full.json`),w=got?.find(e=>e.type==='way');if(!w)return 'unknown';
  // (A ring's own ends meet each other.)
  if(w.nodes[0]===w.nodes.at(-1))return 'unknown';
  const id=which==='e'?w.nodes.at(-1):w.nodes[0],n=got.find(e=>e.type==='node'&&e.id===id),on=ask(`node/${id}/ways.json`);if(!n||!on)return 'unknown';
  if(SHUT.test(n.tags?.barrier??'')&&!/^(?:yes|permissive|designated)$/.test(n.tags.motor_vehicle??n.tags.access??''))return null;
  const ways=on.filter(e=>e.id!==w.id&&e.tags?.highway).map(e=>MENDED.get(e.id)??e.tags.highway);
  return ways.some(h=>DRIVEN.test(h))?'road':ways.some(h=>!PATH.test(h))?'service':!['kerb',undefined].includes(n.tags?.barrier)?'unknown':null;
}

const {ends,pieces,close}=await overEnds(),closed=read(CLOSED),opened=read(OPEN),known=new Set([...Object.entries(closed).flatMap(([w,e])=>[...e].map(x=>`${w}:${x}`)),...Object.values(opened).flat()]);
if(check){
  const news=[...ends,...pieces].filter(k=>!known.has(k)),old=[...known].filter(k=>!ends.includes(k)&&!pieces.includes(k));
  console.log(`${ends.length+pieces.length} ends; ${news.length} not looked up: ${news.join(' ')}\n${old.length} looked up that no map has now: ${old.join(' ')}`);
  await close();process.exit(news.length?1:0);
}
fs.mkdirSync(kept,{recursive:true});
const shut={},left={road:[],service:[],unknown:[...pieces],byHand:opened.byHand??[]};
for(const k of ends){if(left.byHand.includes(k))continue;const why=open(k);if(why)left[why].push(k);else{const [w,e]=k.split(':');shut[w]=(shut[w]??'')+e}}
for(const l of Object.values(left))l.sort();
fs.writeFileSync(CLOSED,`{\n${Object.entries(shut).map(([w,e])=>`"${w}":"${e}"`).join(',\n')}\n}\n`);
fs.writeFileSync(OPEN,`${JSON.stringify(left).replaceAll('],','],\n')}\n`);
console.log(`${ends.length} ends: ${Object.values(shut).join('').length} closed; open: ${left.road.length} meet a road, ${left.service.length} go on as a service road, ${left.unknown.length} unknown`);
await close();process.exit(0);
