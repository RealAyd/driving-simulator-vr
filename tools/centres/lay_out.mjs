// Lays out every place the app can open (public/centres, public/scenes) as the app does, and looks for what would stop it or
// draw nonsense: an error, a number that is none (NaN, Infinity), a step that takes long, and a place that does not come out
// the same a second time. Changes nothing.
//
//   node tools/centres/lay_out.mjs <names|centres|scenes|all> [--part 1/4] [--again] [--solid] [--out file] [--table 10]
//
// --again: each place laid out a second time, after another one, and compared.  --solid: what is solid on a carriageway.
// --out: a line of JSON a place, added to the file.  --table 10: the slowest ten of what the files named hold (no laying out).
import {appendFileSync,readFileSync,readdirSync,existsSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import {createHash} from 'node:crypto';
const args=process.argv.slice(2),VALUED=['--part','--out','--table'],opt=(n,d)=>{const i=args.indexOf(n);return i<0?d:args[i+1]},has=n=>args.includes(n);
const names=args.filter((a,i)=>!a.startsWith('--')&&!VALUED.includes(args[i-1])).flatMap(a=>a.split(','));
if(!names.length){console.log('node tools/centres/lay_out.mjs <names|centres|scenes|all> [--part 1/4] [--again] [--solid] [--out file]\nnode tools/centres/lay_out.mjs <files written with --out> --table 10');process.exit(1)}

if(has('--table')){
  const rows=names.flatMap(f=>readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l))),ms=r=>Object.values(r.ms).reduce((n,v)=>n+v,0);
  for(const r of rows.sort((a,b)=>ms(b)-ms(a)).slice(0,+opt('--table'))){
    const [step,took]=Object.entries(r.ms).sort((a,b)=>b[1]-a[1])[0];
    console.log(`${r.place.padEnd(44)} ${String(Math.round(ms(r))).padStart(6)} ms   ${step} ${Math.round(took)} ms`);
  }
  process.exit(0);
}

const {engine}=await import('./draft/lib.mjs'),{vite,L}=await engine(),W=f=>L(`/src/world/${f}.ts`);
const {parseLocation}=await L('/src/contracts/index.ts'),{useVehicleSet}=await L('/src/assets/carSpecs.ts'),{ALL_ROUTES}=await L('/src/decision/routes/index.ts');
const {gatherRound,waysOf}=await L('/src/decision/gather.ts'),{kerbClear}=await L('/src/decision/kerbClear.ts'),{giveWayWhereWaited}=await L('/src/decision/giveWay.ts');
const [G,Rounds,Dual,Lines,Ends,Right,Bridges,Settle,Street,Town,Signs,Crowd,Mouths,Ground,Paint,Layout,Kerbs,SeaOf,Areas]=await Promise.all(['roadGeometry','roundabouts','dualCarriageway','signalLines','roadEnds','rightBuildings','roadBridges','settleSpawn',
  'streetscape','townscape','signage','crowd','junctionControls','roadGround','roadPaint','roundaboutLayout','kerbCorners','sea','groundAreas'].map(W));
useVehicleSet('traffic');
const landmarks=JSON.parse(readFileSync('content/landmarks.json','utf8'));

/** A place as the app opens it (main.ts openArea, dressStages), with the time each step took. */
function layOut(place){
  const [dir,name]=place.split('/'),ms={},step=(what,f)=>{const t=performance.now(),r=f();ms[what]=(ms[what]??0)+performance.now()-t;return r};
  const read=f=>JSON.parse(gunzipSync(readFileSync(f)).toString()),scene=dir==='scenes';
  const l=step('reading',()=>parseLocation(read(`public/${place}.json.gz`).location));
  step('buildings put right',()=>Right.rightBuildings(l,landmarks));
  if(!scene)step('bridges chosen',()=>Bridges.choosePassing(l));
  step('roundabouts',()=>Rounds.prepareRoundabouts(l));
  const routes=scene?ALL_ROUTES.filter(r=>r.scene===name):[];
  step('give way lines',()=>giveWayWhereWaited(l,routes));
  step('dual carriageways',()=>Dual.centralReservations(l));
  step('stop lines',()=>Lines.oneStopLine(l));
  if(scene){l.kerbClear=kerbClear(name);const g=gatherRound(routes);if(g)l.gather=g}
  const sea=existsSync(`public/sea/${place}.json.gz`)?new SeaOf.Sea(read(`public/sea/${place}.json.gz`)):null;
  step('road ends',()=>Ends.closeRoadEnds(l,waysOf(routes),sea?.land));
  if(scene)Ends.openRoadsOut(l);
  if(sea)step('sea',()=>SeaOf.clearOfSea(l,sea));
  step('start',()=>Settle.settleSpawn(l));
  step('kerb corners',()=>Kerbs.kerbCorners(l));
  const made={location:l};
  made.ground=step('ground',()=>{const g=new Ground.RoadGround(l);return [...l.roads.map(r=>g.of(r)),...l.junctions.map(j=>g.round(j)),...Layout.layoutRoundabouts(l).islands.map(i=>g.island(i,G.ISLAND_KERB))]});
  made.paint=step('paint',()=>{const p=new Paint.RoadPaint(l);return [l.roads.map(r=>p.laneLines(r)),p.markings]});
  made.bollards=step('islands',()=>Layout.standingBollards(l));
  made.layout=step('streets',()=>Street.layoutStreetscape(l)??Town.layoutTownscape(l));
  if(made.layout&&sea)step('sea',()=>SeaOf.layoutClearOfSea(made.layout,sea));
  made.edges=step('road ends',()=>Ends.edgeStrips(l));
  made.areas=step('areas',()=>l.areas.length?Areas.groundPieces(l.areas,-.02,.004,undefined,sea):null);
  made.signs=step('signs',()=>Signs.layoutSignage(l,made.layout));
  made.crowd=step('crowd',()=>Crowd.layoutCrowd(l,made.layout,made.signs));
  made.poses=step('crowd',()=>[0,7.3,61,1200].map(t=>made.crowd.map(p=>Crowd.personPose(p,t))));
  made.mouths=step('mouths',()=>Mouths.junctionMouths(l));
  made.sea=sea?step('sea',()=>SeaOf.seaColliders(sea)):[];
  return {made,ms};
}

/** The numbers that are none, by where they are (each kind of place once), and everything as one fingerprint. */
function look(made){
  const bad=new Map(),hash=createHash('sha1'),seen=new Map();
  const walk=(v,path)=>{
    if(typeof v==='number'){if(!Number.isFinite(v))bad.set(path,(bad.get(path)??0)+1);hash.update(`${v},`);return}
    if(v===null||typeof v!=='object'){hash.update(typeof v==='function'?'f':String(v));return}
    if(seen.has(v)){hash.update(`@${seen.get(v)}`);return}
    seen.set(v,seen.size);
    if(v instanceof Map||v instanceof Set||Array.isArray(v)){hash.update('[');for(const x of v)walk(x,`${path}[]`);hash.update(']');return}
    for(const k of Object.keys(v)){hash.update(`${k}:`);walk(v[k],`${path}.${k}`)}
  };
  walk(made,'');
  return {bad:[...bad].map(([p,n])=>`${p} x${n}`),print:hash.digest('hex')};
}

/** What is solid and stands on a carriageway: more than TOUCH metres of it past the kerb (a tree's trunk by the kerb is as mapped). */
const TOUCH=.3;
function onRoad({location:l,layout,signs}){
  const out=[],road=(x,z)=>G.surfaceAt(l,x,z)?.kind==='carriageway';
  for(const c of [...l.blocks,...(layout?.colliders??[]),...signs.colliders]){
    // (A splitter island's bollard stands on its paint, in the road.)
    if(c.kind==='parked-vehicle'||/^(edge-barrier|bridge-|route-|splitter-)/.test(c.id))continue;
    const h=c.headingDeg*Math.PI/180,f={x:Math.sin(h),z:-Math.cos(h)},r={x:Math.cos(h),z:Math.sin(h)},w=Math.max(0,c.size.width/2-TOUCH),d=Math.max(0,c.size.depth/2-TOUCH),n=Math.max(1,Math.ceil(d));
    let on=false;
    for(let i=-n;i<=n&&!on;i++)for(const j of [-1,0,1]){const a=d*i/n,b=w*j;if(road(c.position.x+f.x*a+r.x*b,c.position.z+f.z*a+r.z*b)){on=true;break}}
    if(on)out.push(`${c.id} ${c.position.x.toFixed(1)},${c.position.z.toFixed(1)}`);
  }
  return out;
}

const all=['centres','scenes'].flatMap(d=>readdirSync(`public/${d}`).filter(f=>f.endsWith('.json.gz')).map(f=>`${d}/${f.slice(0,-8)}`));
const [part,of]=opt('--part','1/1').split('/').map(Number),wanted=all.filter(p=>names.includes('all')||names.includes(p.split('/')[0])||names.includes(p)||names.includes(p.split('/')[1])).filter((_,i)=>i%of===part-1);
if(!wanted.length)console.log('No such place.');
let wrong=0,last=null;
for(const place of wanted){
  let row;
  try{
    const {made,ms}=layOut(place),{bad,print}=look(made);
    row={place,ms,bad,print,...(has('--solid')?{solid:onRoad(made)}:{})};
    if(has('--again')){
      // (Another place in between, and this one from its file again.)
      if(last)layOut(last);
      const second=look(layOut(place).made).print;
      if(second!==print)row.differs=true;
      last=place;
    }
  }catch(e){row={place,ms:{},bad:[],error:String(e?.stack??e).split('\n').slice(0,4).join(' | ')}}
  if(row.error||row.bad.length||row.differs){wrong++;console.log(place,row.error??'',row.bad.join('; '),row.differs?'NOT THE SAME A SECOND TIME':'')}
  for(const s of row.solid??[])console.log(place,'on the road:',s);
  if(opt('--out'))appendFileSync(opt('--out'),JSON.stringify(row)+'\n');
}
console.log(`${wanted.length} places, ${wrong} with something wrong`);
await vite.close();
process.exit(wrong?1:0);
