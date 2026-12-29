// Test centres whose own map is too small for a whole mock test, and the scene of one of their scenario sets that is driven on in its
// place (src/generator/centreMaps.ts, content/centreMaps.json).
//
//   node tools/centres/centre_maps.mjs [centre names] [--part k/n] [--out file]
//   node tools/centres/centre_maps.mjs --merge <files>
//   node tools/centres/centre_maps.mjs --short
//
// For each centre in the file (or named): the metres and directions planMock gives on its own map, and on every scene it has, started as
// near the test centre as gives a whole test from a clear place to stand (clearStart; auditStart). Its own map from another start counts as a scene
// (kept without one). The nearest is kept, the smaller file of two alike.
// Prints the numbers; --out writes them, and --merge puts such files into content/centreMaps.json (a centre looked at with no
// whole test to be had is taken out, those not looked at stay as they are). --short: only lists the centres not in the file that a mock test is short at, with the scenes they have.
import fs from 'node:fs';
import {engine} from './draft/lib.mjs';
const args=process.argv.slice(2),take=(n,d)=>{const i=args.indexOf(n);return i<0?d:args.splice(i,2)[1]},flag=n=>{const i=args.indexOf(n);if(i>=0)args.splice(i,1);return i>=0};
const [part,parts]=take('--part','1/1').split('/').map(Number),out=take('--out',''),short=flag('--short'),FILE='content/centreMaps.json';
const kept=JSON.parse(fs.readFileSync(FILE,'utf8'));
if(flag('--merge')){
  const all={...kept};
  for(const f of args){const {found,numbers}=JSON.parse(fs.readFileSync(f,'utf8'));for(const c in numbers)delete all[c];Object.assign(all,found)}
  fs.writeFileSync(FILE,`{\n${Object.entries(all).sort(([a],[b])=>a<b?-1:1).map(([k,v])=>`${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`);
  process.exit();
}
/** What a mock test is asked for here, and what a whole one is at least (metres, directions); a centre with less than SHORT metres of
 * its own is short. */
const ASKED=2500,WHOLE=2000,STEPS=5,SEEDS=[1,2,3,4,5,6],SHORT=1300;
/** Starts are looked for this often along the roads, this far apart and as far as this from the test centre (further off is
 * somewhere else); a scene is better than
 * another for a start this much nearer (metres). */
const EVERY=30,APART=70,FAR=450,NEARER=60;
const E=await engine(),{buildArea,centreFile}=await E.L('/src/generator/area.ts'),{finishPlace}=await E.L('/src/decision/finishPlace.ts'),{clearStart}=await E.L('/src/world/settleSpawn.ts');
const {openFreeDrive}=await E.L('/tests/unit/freeDrivePlace.ts'),{auditStart}=await E.L('/tests/stress/freeDriveAudit.ts'),{leftLane}=await E.L('/src/world/roadLanes.ts');
const {RoadNetwork}=await E.L('/src/test/route.ts'),{planMock}=await E.L('/src/test/examiner.ts'),{centreRequest,TEST_CENTRES}=await E.L('/src/ui/areaSearch.ts');
globalThis.__ASSET_VERSIONS__=Object.fromEntries(fs.readdirSync('public/sea').map(f=>[`sea/${f}`,'']));
const fetcher=async url=>{const f=`public/${String(url).split('?')[0]}`;return fs.existsSync(f)?new Response(fs.readFileSync(f)):new Response(null,{status:404})};
// (Its scenes by the name its sets have, where that is another: Chelmsford's, whose centre is still listed as Hanbury Road.)
const scenes=fs.readdirSync('public/scenes'),{ROUTE_CENTRE}=await E.L('/src/decision/routeCentres.ts');
/** The place as the app has it before its streets are laid out, its start not looked for yet. */
async function open(request){
  const {location:place,sea,origin,onMap}=await buildArea(request,()=>{},fetcher);
  finishPlace(place,{sea,passing:onMap});
  return {place,origin};
}
const startAt=(place,spawn)=>{const l={...place,spawn};clearStart(l);return l};
/** The start the app makes of `spawn`, and the ways of a mock test from it. */
function plan(place,spawn=place.spawn){
  const l=startAt(place,{...spawn,position:{...spawn.position}}),{position:{x,z},headingDeg,roadId}=l.spawn,start=[+x.toFixed(2),+z.toFixed(2),+headingDeg.toFixed(2),roadId];
  // (The app looks at the start kept here again, as at any other: it must stay.)
  const again=startAt(place,{position:{x:start[0],z:start[1]},headingDeg:start[2],roadId}).spawn,stays=Math.hypot(again.position.x-x,again.position.z-z)<.1&&again.roadId===roadId;
  const net=new RoadNetwork(l),at=net.locate(start[0],start[1],start[2]*Math.PI/180),ways=at?SEEDS.map(s=>planMock(net,at,ASKED,s)):[];
  const metres=ways.map(w=>Math.round(w.length)),steps=ways.map(w=>w.steps.length),least=ways.length?Math.min(...metres):0,few=ways.length?Math.min(...steps):0;
  return {start,metres,steps,least,few,stays,whole:stays&&least>=WHOLE&&few>=STEPS};
}
const worth=p=>Math.min(p.least,WHOLE)*Math.min(p.few,STEPS);
const found={},numbers={};
for(const c of TEST_CENTRES.filter(c=>args.length?args.includes(c.name):short||kept[c.name]).filter((_,i)=>i%parts===part-1)){
  const request=centreRequest(c),key=centreFile(c.name).replace('.json.gz','');
  if(!fs.existsSync(`public/centres/${key}.json.gz`))continue;
  const own=plan((await open(request)).place),n=numbers[c.name]={own:own.metres,ownSteps:own.steps},its=scenes.filter(f=>[key,...Object.keys(ROUTE_CENTRE).filter(k=>ROUTE_CENTRE[k]===c.name)].some(k=>new RegExp(`^${k}-routes?(-\\d+)?\\.json\\.gz$`).test(f))).map(f=>f.replace('.json.gz',''));
  if(short){if(!kept[c.name]&&own.least<SHORT)console.log(c.name,own.least,'m,',own.few,'directions;',its.join(' ')||'no scene');continue}
  let best=null;
  for(const scene of ['',...its]){
    const {place,origin}=await open({...request,...(scene?{map:{scene,start:[0,0,0,'']}}:{})}),kb=Math.round(fs.statSync(`public/${scene?`scenes/${scene}`:`centres/${key}`}.json.gz`).size/1024);
    // (Where the test centre is on it.)
    const said=/\((-?\d+\.\d+), (-?\d+\.\d+)\)/.exec(place.description??''),o=origin??(said?{lat:+said[1],lon:+said[2]}:c),x=(c.lon-o.lon)*111320*Math.cos(o.lat*Math.PI/180),z=(o.lat-c.lat)*111320;
    const spots=[],from=s=>Math.hypot(s.x-x,s.z-z);
    for(const road of place.roads){
      if(!road.name)continue;
      let along=0;
      road.centreline.forEach((p,i)=>{
        const q=road.centreline[i+1];if(!q)return;
        const l=Math.hypot(q.x-p.x,q.z-p.z);
        for(let d=(EVERY-along%EVERY)%EVERY;d<l;d+=EVERY)for(const dir of road.oneway?[1]:[1,-1]){
          const dx=(q.x-p.x)/l*dir,dz=(q.z-p.z)/l*dir,lane=leftLane(road,dir);
          spots.push({x:p.x+(q.x-p.x)*d/l+dz*lane,z:p.z+(q.z-p.z)*d/l-dx*lane,heading:Math.atan2(dx,-dz)*180/Math.PI,road});
        }
        along+=l;
      });
    }
    const apart=[],seen=new Set();
    for(const s of spots.sort((a,b)=>from(a)-from(b)))if(from(s)<FAR&&!apart.some(p=>Math.hypot(p.x-s.x,p.z-s.z)<APART&&Math.cos((p.heading-s.heading)*Math.PI/180)>.7))apart.push(s);
    let mine=null;
    for(const s of [{x,z,heading:0,road:place.roads[0]},{x,z,heading:180,road:place.roads[0]},...apart]){
      const p=plan(place,{position:{x:s.x,z:s.z},headingDeg:(s.heading%360+360)%360,roadId:s.road.id}),k=String(p.start);
      if(seen.has(k))continue;
      seen.add(k);
      // (With its parked cars and posts about it, as the free drives are looked over.)
      if(p.whole&&auditStart(await openFreeDrive(c.name,{...(scene?{scene}:{}),start:p.start})).length)p.whole=false;
      if(!mine||p.stays&&(p.whole||worth(p)>worth(mine)))mine={...p,scene,kb,away:Math.round(from({x:p.start[0],z:p.start[1]}))};
      if(p.whole)break;
    }
    if(mine&&(!best||mine.whole&&(!best.whole||mine.away<best.away-NEARER||mine.away<best.away+NEARER&&mine.kb<best.kb)))best=mine;
  }
  if(best?.whole&&best.away<FAR&&best.least>own.least){found[c.name]={...(best.scene?{scene:best.scene}:{}),start:best.start};Object.assign(n,{chosen:best.scene||'its own',metres:best.metres,steps:best.steps,away:best.away,kb:best.kb,whole:best.whole})}
  console.log(c.name,JSON.stringify(n),best?`best: ${best.scene||'its own'} ${best.start} ${best.metres} steps ${best.steps} ${best.away} m off whole ${best.whole}`:'');
}
if(out)fs.writeFileSync(out,JSON.stringify({found,numbers}));
await E.vite.close();
