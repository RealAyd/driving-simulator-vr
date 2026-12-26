// Where the learner's car runs on the road, all the way round each route: its body (4.06 x 1.75 m) over the kerb, over the
// middle line of a two-way road, on the hatched island before a roundabout, or nearer than 0.3 m to an island's bollard; and the
// same where it stands for each question. The way is the one the app plans: past the cars parked at the kerb and the posts
// on the road itself, its `shifts` with it. Changes nothing.
//
//   node tools/centres/car_line.mjs <route ids|all> [--part 1/4] [--json file] [--all] [--quick] [--kept dir] [--without 2] [--driven dir]
//
// A find is a stretch: how far in it goes at most (metres), how long it is, and the scenario it belongs to. Without --all, what
// lasts under 2 m or goes in less than 0.15 m is left out, and so is the middle line close to a turn (a car swings there) or
// past something parked. --quick: without parked cars and posts (five times quicker, and not quite the app's way). --kept:
// a folder for what stands beside each route's roads, written on the first run and read on the next (as quick, and the app's way;
// empty it after a change to what is parked or put up). --without: leaves out the routes' own `shifts` smaller than this (metres),
// to see which are still needed. --driven: the line really driven in place of the planned one (tests/unit/drivenLine.test.ts writes
// it, a file a route): the car runs inside a turn planned tighter than it can go round. Off the road where there is no pavement
// ("verge") is looked for there too.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {engine,cumOf,at,dist,r1} from './draft/lib.mjs';
const HALF=.875,LONG=2.03,NEAR_BOLLARD=.3;
// Planned to turn more than this (radians) within 4 m, the car cannot follow (0.85 is as tight as it goes round; src/test/drivable.ts).
const TIGHT=1.25;
const inside=(p,poly)=>{let h=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)h=!h}return h};
const SAY={kerb:'over the kerb',verge:'off the edge of the road',middle:'over the middle line',hatching:'on the hatched island',bollard:'too near a bollard',marker:'the marker is off the way driven'};
/** The app's own modules this needs. */
export async function lineKit(E){
  const {placeRoutePoints}=await E.L('/src/decision/routePoints.ts'),{withStops}=await E.L('/src/decision/stopLines.ts'),{routeParking}=await E.L('/src/decision/plan.ts'),{Line}=await E.L('/src/test/drivable.ts'),{layoutRoundabouts,splitterOutline}=await E.L('/src/world/roundaboutLayout.ts'),G=await E.L('/src/world/roadGeometry.ts');
  return {placeRoutePoints,withStops,routeParking,layoutRoundabouts,splitterOutline,G,Line};
}
/** A find in words. */
export const sayLine=f=>f.text??`${SAY[f.kind]??SAY[f.kind.replace('stands: ','')]} by ${f.most} m${f.length?` for ${f.length} m`:''} at p(${f.x},${f.z})`;
/** What the car runs over on a route's way (`path`, planned with `clear` kept out of the way), or as it drives it (`driven`:
 * [x, z, heading] every so often): one find a stretch. */
export function carLine({placeRoutePoints,withStops,routeParking,layoutRoundabouts,splitterOutline,G,Line},r,place,clear,path,ALL=false,driven=null){
  const finds=[];
  // (And the bus at its stop that a scenario has it pass, roundBus.ts; and roadworks on its side.)
  const beside=[...clear,...routeParking(r),...r.challenges.flatMap(c=>r.actors.filter(a=>a.id===c.passes).map(a=>({...a.path[0],halfLength:5.75}))),
    ...(r.works??[]).flatMap(w=>{const h=w.headingDeg*Math.PI/180;return Array.from({length:Math.ceil(w.length/8)+1},(_,i)=>({x:w.x+Math.sin(h)*i*8-Math.cos(h)*1.6,z:w.z-Math.cos(h)*i*8-Math.sin(h)*1.6,halfLength:2}))})];
  if(!path)return [{route:r.id,challenge:'',kind:'no way',text:'no way planned'}];
  const cum=cumOf(path),L=cum.at(-1),lay=layoutRoundabouts(place),islands=lay.splitters.map(s=>({o:splitterOutline(s),c:splitterOutline(s)[0]}));
  const roads=new Map(place.roads.map(q=>[q.id,q])),long=new Map();
  const lengthOf=q=>long.get(q)??long.set(q,cumOf(q.centreline).at(-1)).get(q);
  // The scenarios along the way: where each is said, stops and ends.
  // (Where the car stands: at its line. The marker is where the route has it.)
  const points=placeRoutePoints(r,path),there=withStops(place,r,path),stood=placeRoutePoints(there,path),stops=[],spans=[];
  for(const [n,c] of r.challenges.entries()){
    const a=points.get(c.instructAt);let end=a;
    for(const st of c.stages){const p=c.place[st.id].pause.at,s=stood.get(there.challenges[n].place[st.id].pause.at);stops.push({c:c.id,st:st.id,s,off:dist(p,at(path,cum,points.get(p)))});end=Math.max(end,s)}
    spans.push({c:c.id,a,b:end+25});
  }
  const whose=s=>(spans.findLast(x=>s>=x.a&&s<=x.b)??spans.findLast(x=>s>=x.a)??spans[0])?.c??'';
  // Where the way goes by something parked on its left; and whether it comes from or goes into another road within 14 m.
  const vehicles=beside.filter(c=>(c.halfLength??2)>=1.2),passes=[];
  for(let s=0;s<L;s+=2){const m=at(path,cum,s),near=vehicles.filter(c=>Math.abs(c.x-m.x)<6&&Math.abs(c.z-m.z)<6);if(!near.length)continue;
    const a=at(path,cum,Math.max(0,s-1)),b=at(path,cum,Math.min(L,s+1)),l=dist(a,b)||1,f={x:(b.x-a.x)/l,z:(b.z-a.z)/l};
    if(near.some(c=>{const dx=c.x-m.x,dz=c.z-m.z,u=dx*f.x+dz*f.z,v=-dx*f.z+dz*f.x;return Math.abs(u)<2.5&&v<0&&v>-4.5}))passes.push(s)}
  const turnsOff=(s,q,d)=>[-14,-11,-8,-5,-2,2,5,8,11,14].some(u=>{const m=at(path,cum,Math.max(0,Math.min(L,s+u))),o=roads.get(G.surfaceAt(place,m.x,m.z)?.roadId);
    if(!o||o===q)return false;const e=G.pointAtAlong(o,G.sampleRoad(o,m.x,m.z).along).direction;return Math.abs(d.x*e.x+d.z*e.z)<.87});
  // The line looked at: the one planned, or the one driven, there with how far along the plan each of its points is.
  const line=driven?driven.map(([x,z])=>({x,z})):path,lineCum=driven?cumOf(line):cum,Z=lineCum.at(-1),planned=driven?alongPlan(line,path,cum):null;
  const nth=s=>{let a=0,b=lineCum.length-1;while(b-a>1){const m=(a+b)>>1;if(lineCum[m]<=s)a=m;else b=m}return a};
  const look=d=>{
    const s=planned?planned[nth(d)]:d,m=at(line,lineCum,d),a=at(line,lineCum,d-1),b=at(line,lineCum,d+1),l=dist(a,b)||1,h=driven?.[nth(d)][2],f=driven?{x:Math.sin(h),z:-Math.cos(h)}:{x:(b.x-a.x)/l,z:(b.z-a.z)/l},R={x:-f.z,z:f.x},p=(u,v)=>({x:m.x+f.x*u+R.x*v,z:m.z+f.z*u+R.z*v}),got={};
    const on=q=>G.surfaceAt(place,q.x,q.z);
    // The kerb: a side of the body off every carriageway, where its middle is on one (a yard or a car park is no road).
    if(on(m)?.kind==='carriageway')for(const side of [-1,1]){
      let deep=0,off=0;for(const u of [-LONG*.8,0,LONG*.8]){
        let v=0;while(v<HALF&&on(p(u,side*(HALF-v)))?.kind==='pavement')v+=.1;if(on(p(u,0))?.kind==='carriageway')deep=Math.max(deep,v);
        if(driven){let w=0;while(w<HALF&&on(p(u,side*(HALF-w)))?.kind!=='carriageway')w+=.1;if(w>v&&on(p(u,0))?.kind==='carriageway')off=Math.max(off,w)}
      }
      if(deep>0)got.kerb=Math.max(got.kerb??0,deep);
      if(off>0)got.verge=Math.max(got.verge??0,off);
    }
    // The middle line.
    // (Of roads drawn over one another there, the one it is nearest the middle of.)
    const here=on(m),q=here&&(G.roadsNear(place.roads,m.x,m.z).map(o=>({o,k:G.sampleRoad(o,m.x,m.z)})).filter(({o,k})=>k.distance<=G.roadHalfWidth(o)&&Math.abs(k.direction.x*f.x+k.direction.z*f.z)>=.97).sort((a,b)=>a.k.distance-b.k.distance)[0]?.o??roads.get(here.roadId));
    if(q&&!q.oneway&&q.lanes.count===2){
      const k=G.sampleRoad(q,m.x,m.z),d=G.pointAtAlong(q,k.along).direction,same=d.x*f.x+d.z*f.z,over=(same>0?1:-1)*k.lateral+HALF;
      const turn=place.junctions.some(j=>dist(j.position,m)<j.radius+12)||k.along<10||k.along>lengthOf(q)-10||Math.abs(same)<.97||turnsOff(s,q,d);
      // (Out past something parked on the left, as a driver would.)
      const past=()=>passes.some(t=>Math.abs(t-s)<28);
      if(over>.05&&(ALL||(!turn&&!past())))got.middle=over;
    }
    for(const i of islands)if(dist(i.c,m)<25)for(let u=-LONG;u<=LONG;u+=.4)for(let v=-HALF;v<=HALF+.01;v+=.175)if(inside(p(u,v),i.o))got.hatching=Math.max(got.hatching??0,HALF-v);
    for(const o of lay.bollards){const dx=o.at.x-m.x,dz=o.at.z-m.z,u=dx*f.x+dz*f.z,v=dx*R.x+dz*R.z,d=Math.hypot(Math.max(0,Math.abs(u)-LONG),Math.max(0,Math.abs(v)-HALF))-.17;if(d<NEAR_BOLLARD)got.bollard=Math.max(got.bollard??0,NEAR_BOLLARD-d)}
    return got;
  };
  const open={};
  const close=(kind,s)=>{const o=open[kind];if(!o)return;delete open[kind];const len=s-o.a;
    if(ALL||kind==='bollard'||(len>=2&&o.most>=.15))finds.push({route:r.id,challenge:whose(planned?planned[nth(o.at)]:o.at),kind,most:+o.most.toFixed(2),length:Math.round(len),x:r1(at(line,lineCum,o.at).x),z:r1(at(line,lineCum,o.at).z),s:Math.round(o.at)})};
  for(let s=2;s<Z-2;s+=driven?.5:1){const g=look(s);for(const kind of ['kerb','verge','middle','hatching','bollard']){if(g[kind]){const o=open[kind]??={a:s,most:0,at:s};if(g[kind]>o.most){o.most=g[kind];o.at=s}}else close(kind,s)}}
  for(const kind of Object.keys(open))close(kind,Z);
  if(driven)return finds;
  const way=new Line(path);
  for(let s=4;s<L-4;s+=.5)if(way.turn(s)>TIGHT){let a=s;for(let k=s;k<s+4;k+=.5)if(way.turn(k)>way.turn(a))a=k;const m=way.at(a);finds.push({route:r.id,challenge:whose(a),kind:'tight',most:+way.turn(a).toFixed(2),length:4,x:r1(m.x),z:r1(m.z),s:Math.round(a),text:`turns ${way.turn(a).toFixed(2)} radians within 4 m at p(${r1(m.x)},${r1(m.z)}): the car goes round 0.85`});s=a+4}
  for(const t of stops){const g=look(Math.min(L-2,Math.max(2,t.s)));for(const kind of ['kerb','middle','hatching'])if((g[kind]??0)>=.1)finds.push({route:r.id,challenge:t.c,stage:t.st,kind:`stands: ${kind}`,most:+g[kind].toFixed(2),length:0,x:r1(at(path,cum,t.s).x),z:r1(at(path,cum,t.s).z),s:Math.round(t.s)})}
  for(const t of stops)if(t.off>1.2)finds.push({route:r.id,challenge:t.c,stage:t.st,kind:'marker',most:+t.off.toFixed(2),length:0,x:r1(at(path,cum,t.s).x),z:r1(at(path,cum,t.s).z),s:Math.round(t.s)});
  return finds;
}

/** How far along the plan each point of the line driven is (metres): the nearest of it, never back. */
function alongPlan(line,path,cum){
  let i=0;
  return line.map(p=>{
    let best=i,least=Infinity;
    for(let k=i;k<path.length&&cum[k]-cum[i]<12;k++){const d=dist(path[k],p);if(d<least){least=d;best=k}}
    i=best;return cum[best];
  });
}

if(import.meta.url===pathToFileURL(process.argv[1]).href){
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},ALL=process.argv.includes('--all'),QUICK=process.argv.includes('--quick'),out=arg('--json'),kept=arg('--kept'),without=+arg('--without',0),drove=arg('--driven'),[part,of]=arg('--part','1/1').split('/').map(Number);
const skip=new Set([arg('--part'),out,kept,arg('--without'),drove]),ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&!skip.has(a)).flatMap(a=>a.split(',')).filter(Boolean);
if(!ids.length){console.log('node tools/centres/car_line.mjs <route ids|all> [--part 1/4] [--json file] [--all] [--quick] [--kept dir] [--without 2] [--driven dir]');process.exit(1)}
const E=await engine(),K=await lineKit(E);
const AUTHORED_ROUTES=(await E.L('/src/decision/routes/index.ts')).asAuthored();
const routes=AUTHORED_ROUTES.map(r=>without?{...r,shifts:r.shifts?.filter(h=>Math.abs(h.left)>=without)}:r).filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1),finds=[];
for(const r of routes){
  const file=kept&&`${kept}/${r.id}.json`,had=!!file&&fs.existsSync(file),app=QUICK||had?null:await E.loadScene(r),place=app?.place??E.loadRoads(r);
  const clear=had?JSON.parse(fs.readFileSync(file,'utf8')):app?.keepClear??[],path=E.decisionPath(place,r,clear);
  if(file&&app){fs.mkdirSync(kept,{recursive:true});fs.writeFileSync(file,JSON.stringify(clear.map(({x,z,heading,halfWidth,halfLength})=>({x,z,heading,halfWidth,halfLength}))))}
  const line=drove&&`${drove}/${r.id}.json`;
  if(line&&!fs.existsSync(line)){console.log(`${r.id}: not driven`);continue}
  finds.push(...carLine(K,r,place,clear,path,ALL,line?JSON.parse(fs.readFileSync(line,'utf8')):null));
}
for(const f of finds)console.log(`${f.route} ${f.challenge}${f.stage?`/${f.stage}`:''} [${f.kind}] ${sayLine(f)}`);
if(out)fs.writeFileSync(out,finds.map(f=>JSON.stringify(f)).join('\n')+'\n');
console.log(`${routes.length} routes, ${new Set(finds.map(f=>f.route)).size} with something`);
await E.vite.close();process.exit(0);
}
