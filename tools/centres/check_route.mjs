// Checks a decision route against ROUTE_TEMPLATE_RULES (sections 3 and 4) and its centre's evidence file:
// length, the share on confirmed and likely roads, the challenges at known junctions, spacing, and the mix; and the
// review checks: "next road" instructions and the gaps marked unsafe (reviewChecks).
//
//   node tools/centres/check_route.mjs <route-id> [<route-id> …] [--evidence <slug>] [--origin <lat>,<lon>]
//   node tools/centres/check_route.mjs --all --json src/decision/routeEvidence.json
//
// The evidence file is content/sources/pass2/<slug>-evidence.json (slug: the route id without its "-N"). Known
// junctions are placed with the scene's origin, from the scene file (build_scene.mjs records it) or --origin.
// Exits 1 when a rule is not met, so it can gate a build; the challenge types are worked out from the scene and
// printed, for the author to check.
//
// The bar (the owner's decision, 12 December 2026): at least 50% on confirmed or likely roads and at least 2 of 8
// challenges at known junctions, with a varied mix of challenge types rotated across the centre's routes. NOT MET for a route not in EXISTING_ROUTES; for those it is a warning.
// Review findings on routes already live when a check was added are listed in tools/centres/liveFindings.json: shown
// as REVIEW, not failed (a live route is changed only with the owner's go-ahead). Take one out once it is put right.
// A car passing in the next lane of a roundabout is one to give way to: those are in tools/centres/acceptedFindings.json.
// --findings <file> writes every route's review findings, to compare.
// --all checks every route in DECISION_ROUTES; --json <file> also writes what the app shows of each route's evidence
// (tools/centres/routeEvidence.mjs): routes without an evidence file are left out.
import fs from 'node:fs';
import zlib from 'node:zlib';
import {createServer} from 'vite';
import {evidenceEntry,belowNewBar} from './routeEvidence.mjs';
import {MEET,MEET_BESIDE,MEET_ON_FOOT,metresToWay,notGoneBy,notPast} from './roadUsers.mjs';

/** The routes built before the new bar (DECISION_ROUTES on 12 December 2026): below it is a warning, not a failure. */
const EXISTING_ROUTES=new Set(['brentwood-1','brentwood-2','chelmsford-1','chelmsford-2','salisbury-1','salisbury-2','morden-london-1','morden-london-2','sheffield-middlewood-road-1','sheffield-middlewood-road-2','loughborough-1','loughborough-2','isleworth-fleming-way-1','isleworth-fleming-way-2','gillingham-1','gillingham-2','hendon-london-1','hendon-london-2','grantham-somerby-1','grantham-somerby-2','chesterfield-1','chesterfield-2','enfield-innova-1','enfield-innova-2','birmingham-garretts-green-1','birmingham-garretts-green-2','tottenham-1','tottenham-2','pembroke-dock-1','pembroke-dock-2','birmingham-south-yardley-1','birmingham-south-yardley-2','wood-green-london-1','wood-green-london-2','kettering-1','kettering-2','cardiff-llanishen-1','cardiff-llanishen-2','upton-1','upton-2','bletchley-1','bletchley-2','chertsey-london-1','chertsey-london-2','northampton-1','northampton-2','preston-1','preston-2','west-wickham-london-1','west-wickham-london-2','derby-alvaston-1','derby-alvaston-2','durham-1','durham-2','herne-bay-1','herne-bay-2','pontefract-1','sidcup-london-1','sidcup-london-2','bodmin-1','bodmin-2','colchester-1','colchester-2','leeds-old-fire-station-1','leeds-old-fire-station-2','warrington-1','warrington-2','belvedere-london-1','belvedere-london-2','worksop-1','worksop-2','stafford-1','stafford-2','tolworth-london-1','tolworth-london-2','chadderton-1','chadderton-2']);

const args=process.argv.slice(2);
const opt=k=>{const i=args.indexOf(k);return i<0?null:args.splice(i,2)[1]};
const evidenceArg=opt('--evidence'),originArg=opt('--origin'),jsonArg=opt('--json'),findingsArg=opt('--findings');
const allArg=args.includes('--all');if(allArg)args.splice(args.indexOf('--all'),1);
if(!args.length&&!allArg){console.error('Usage: node tools/centres/check_route.mjs <route-id> [...] [--all] [--json <file>] [--evidence <slug>] [--origin <lat>,<lon>]');process.exit(2)}

const ACCEPTED=JSON.parse(fs.readFileSync('tools/centres/acceptedFindings.json','utf8')).nextLane;
const LIVE_FINDINGS=JSON.parse(fs.readFileSync('tools/centres/liveFindings.json','utf8'));

const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true},appType:'custom',logLevel:'error'});
const {DECISION_ROUTES}=await vite.ssrLoadModule('/src/decision/routes/index.ts');
const {loadScene}=await vite.ssrLoadModule('/tests/unit/decisionDrive.ts');
const {decisionPath}=await vite.ssrLoadModule('/src/decision/plan.ts');
const {roundaboutRings}=await vite.ssrLoadModule('/src/world/roundabouts.ts');
const {TrafficSignals}=await vite.ssrLoadModule('/src/world/trafficSignals.ts');
// (As TrafficSignals.hold looks for the stop line to hold.)
const HOLD_WITHIN=15;
const {placeRoutePoints}=await vite.ssrLoadModule('/src/decision/routePoints.ts');
// (Kept open to the end: the drive harness loads node modules as it goes.)
if(allArg)args.push(...DECISION_ROUTES.map(r=>r.id).filter(id=>!args.includes(id)));

const SPACING=300,KNOWN_NEAR=60,FEATURE_NEAR=35,SNAP=250;
const MIX=['lights','roundabout','mini-roundabout','emerging-left','emerging-right','right-turn','crossing','pull-up','move-off'];
// (Road numbers dropped, A52 Somerby Hill is the map's Somerby Hill; and spellings that vary, Dyke and Dike.)
const norm=s=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/\b[abm]\d+[a-z]?\b/g,'').replace(/\bdyke\b/g,'dike').replace(/[’']/g,'').replace(/\b(the|road|rd|avenue|ave|street|st|lane|ln|drive|dr|close|way|hill|gardens|crescent)\b/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

/** The road a point of the path is on: the nearest centreline. */
function roadAt(roads,p){
  let best=null,bd=Infinity;
  for(const r of roads){const c=r.centreline;
    for(let i=1;i<c.length;i++){const a=c[i-1],b=c[i];if(Math.abs(a.x-p.x)>80&&Math.abs(b.x-p.x)>80)continue;
      const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l2));
      const d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);if(d<bd){bd=d;best=r}}}
  return best;
}


/** Along the path (s) and to its side (across, + is right of the car's way) of a point, from `from` metres on. */
function onPath(cum,path,p,from=0,to=Infinity){
  let best=null,first=null;
  for(let i=1;i<path.length;i++){if(cum[i]<from||cum[i-1]>to)continue;const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1e-9;
    const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(l*l))),d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);
    const o={d,s:cum[i-1]+t*l,across:((p.x-a.x)*-dz+(p.z-a.z)*dx)/l,dir:{x:dx/l,z:dz/l}};
    // (The first pass within 12 m, not the nearest: a loop passes its start twice.)
    if(first===null&&d<12)first=o;
    if(!best||d<best.d)best=o}
  return first&&first.d<=best.d+6?first:best;
}

/**
 * The review checks (the owner, 21 December 2026; the reviewers found these by hand again and again):
 * - "Take the next road on the left/right" is said after every earlier road on that side.
 * - A road user the learner waits for reaches the learner's way, and going is not marked unsafe for a gap that
 *   EXAMINER-RULES section 4 calls the learner's choice (4 s at a roundabout or turning left, 5 s turning right).
 * - Where going is right because the road user waited for has gone by, it is past the learner's way.
 * - A challenge's `lights` point is near enough a stop line for the simulator to hold those lights for the car.
 */
function reviewChecks(route,place,path,typesOf,placed){
  const out=[],cum=[0];
  for(let i=1;i<path.length;i++)cum.push(cum[i-1]+dist(path[i-1],path[i]));
  // (A one-way road's last point is where its traffic comes out: nobody can turn in there.)
  const ends=place.roads.flatMap(rd=>[[rd.centreline[0],rd.centreline[1]],...(rd.oneway?[]:[[rd.centreline.at(-1),rd.centreline.at(-2)]])]
    .filter(([e,n])=>n&&place.roads.some(o=>o!==rd&&o.name!==rd.name&&o.centreline.some((q,i)=>i>0&&segDist(e,o.centreline[i-1],q)<3)))
    .map(([e,n])=>({road:rd,e,n})));
  // The car's way on from where it waits, to the challenge's end (at least 35 m, as src/decision/passing.ts looks).
  const wayOn=(at,end)=>{const s=placed.get(at),to=Math.max(s+35,placed.get(end));return path.filter((q,i)=>cum[i]>=s&&cum[i]<=to)};
  const stopLines=route.challenges.some(c=>c.lights)?new TrafficSignals(place).stops.map(q=>q.lane):[];
  let sAt=0;
  for(const c of route.challenges){
    if(c.lights&&!stopLines.some(q=>dist(q,c.lights)<HOLD_WITHIN))out.push(`${c.id}: no stop line within ${HOLD_WITHIN} m of its lights point, so the lights are not held for the car`);
    // (Each challenge from where the last one was: a route can pass a place twice.)
    const i0=onPath(cum,path,c.instructAt,Math.max(0,sAt-50)),iE=onPath(cum,path,c.endAt,i0.s);sAt=i0.s;
    const m=/next (?:road|turning|street) on the (left|right)/i.exec(c.instruction??'');
    if(m){
      const side=m[1].toLowerCase(),here=roadAt(place.roads,c.instructAt),hereName=here?.name??here?.id;
      // (Where the car turns: the first point of its way that stays on a road of another name. The roads it then
      // drives, up to the challenge's end, are the ones it is sent into.)
      // (At least 15 m on it: passing a junction's mouth the nearest centreline can be the side road's for a moment.)
      // (A turn, not the same road under a new name: the way bends by more than 35 degrees there.)
      const at=x=>{let i=1;while(i<path.length-1&&cum[i]<x)i++;return Math.atan2(path[i].x-path[i-1].x,path[i].z-path[i-1].z)};
      const turnAt=x=>{const d=Math.abs(at(x+20)-at(x-20))*180/Math.PI;return Math.min(d,360-d)};
      let sTurn=null;const taken=new Set(),run=new Map();
      for(let i=2;i<path.length;i++){
        if(cum[i-1]<=i0.s+5||cum[i-1]>iE.s+5)continue;
        const r=roadAt(place.roads,path[i]),n=r?.name??r?.id;
        if(!r||n===hereName){run.clear();continue}
        const from=run.get(n)??cum[i-1];run.clear();run.set(n,from);
        if(cum[i]-from>=15&&!taken.has(n)){taken.add(n);if(sTurn===null&&turnAt(from)>35)sTurn=from}
      }
      if(sTurn!==null){
        const before=ends.filter(({road,e,n})=>{
          const nm=road.name??road.id;
          if(nm===hereName||taken.has(nm)||/test centre|car park|parking/i.test(nm))return false;
          const q=onPath(cum,path,e,i0.s-2,sTurn);if(!q||q.s<i0.s-2||q.s>sTurn-12||q.d>14)return false;
          const off=(n.x-e.x)*q.dir.z*-1+(n.z-e.z)*q.dir.x;
          return side==='right'?off>0:off<0;
        });
        const names=[...new Set(before.map(b=>b.road.name??b.road.id))];
        if(names.length)out.push(`${c.id}: "next road on the ${side}" is said before ${names.join(', ')} (on the ${side}), not the road taken`);
      }
    }
    const kinds=typesOf(c),need=kinds.some(k=>k==='right-turn'||k==='emerging-right')?5:4;
    for(const st of c.stages){
      const sp=c.place[st.id];if(!sp?.when||!st.go)continue;
      const unsafe=st.rules.find(r=>r.kind==='unsafe'&&r.action===st.go&&(r.fault.level==='dangerous'||r.fault.level==='serious'));
      if(!unsafe)continue;
      const actor=route.actors.find(a=>a.id===sp.when.actor);if(!actor||actor.kind==='pedestrian'||!actor.speed)continue;
      // The actor's way from where it is at the pause, to where it first meets the car's way on from there.
      const met=metresToWay(wayOn(sp.pause.at,c.endAt),actor.path,sp.when.at,kinds.includes('move-off')?MEET_BESIDE:MEET);
      if(met===null)out.push(`${c.id}/${st.id}: ${actor.name} never reaches the car's way, yet going is marked ${unsafe.fault.level}`);
      else if(met/actor.speed>=need)out.push(`${c.id}/${st.id}: ${actor.name} is about ${(met/actor.speed).toFixed(1)} s away (${Math.round(met)} m at ${actor.speed} m/s), yet going is marked ${unsafe.fault.level} (EXAMINER-RULES section 4: ${need} s or more is the learner's choice)`);
    }
    c.stages.forEach((st,i)=>{
      const w=c.place[st.id]?.when,actor=w&&route.actors.find(a=>a.id===w.actor);
      if(st.safe!=='go'||!actor||!c.stages.slice(0,i).some(b=>c.place[b.id]?.when?.actor===w.actor))return;
      const stop=c.place[st.id].pause.at;
      const wrong=kinds.includes('move-off')?notPast(stop,actor.path,w.at):notGoneBy(wayOn(stop,c.endAt),actor.path,w.at,actor.kind==='pedestrian'?MEET_ON_FOOT:MEET);
      if(wrong)out.push(`${c.id}/${st.id}: going is right because the ${actor.name} had gone by, but ${wrong}`);
    });
  }
  return out;
}
const segDist=(p,a,b)=>{const ex=b.x-a.x,ez=b.z-a.z,l=ex*ex+ez*ez||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*ex+(p.z-a.z)*ez)/l));return Math.hypot(a.x+ex*t-p.x,a.z+ez*t-p.z)};

let failed=false;
const usedKnown=new Map();
const out={},belowBar=[],findings={};
for(const id of args){
  const route=DECISION_ROUTES.find(r=>r.id===id);
  if(!route){console.error(`No route ${id} in src/decision/routes/index.ts`);failed=true;continue}
  const slug=evidenceArg??id.replace(/-\d+$/,'');
  const evFile=`content/sources/pass2/${slug}-evidence.json`;
  const ev=fs.existsSync(evFile)?JSON.parse(fs.readFileSync(evFile,'utf8')):null;
  const pack=JSON.parse(zlib.gunzipSync(fs.readFileSync(`public/scenes/${route.scene}.json.gz`)).toString());
  const {place,keepClear}=await loadScene(route);
  // (Older scenes keep their origin only in the place's description, as the app reads it.)
  const written=/\((-?\d+\.\d+), (-?\d+\.\d+)\)/.exec(place.description??'');
  const origin=originArg?(([lat,lon])=>({lat,lon}))(originArg.split(',').map(Number)):pack.origin??(written?{lat:Number(written[1]),lon:Number(written[2])}:null);
  const path=decisionPath(place,route,keepClear);
  if(!path){console.log(`${id}: the route cannot be planned`);failed=true;continue}
  const problems=[];

  // Length, and the share on the evidence's confirmed and likely roads (by OSM way, or by name).
  const roads=ev?ev.places.filter(p=>p.kind==='road'&&(p.confidence==='confirmed'||p.confidence==='likely')):[];
  const wayIds=new Set(roads.map(p=>p.map?.osm?.replace('way/','')).filter(Boolean));
  const names=new Set(roads.flatMap(p=>p.name.replace(/\(.*?\)/g,'').split(/\/|,| and /)).map(norm).filter(Boolean));
  // (The places each way and name come from: their sources back the route.)
  const placeOf=new Map();
  for(const p of roads){
    const w=p.map?.osm?.replace('way/','');if(w)placeOf.set('w:'+w,p);
    for(const n of p.name.replace(/\(.*?\)/g,'').split(/\/|,| and /).map(norm).filter(Boolean))if(!placeOf.has('n:'+n))placeOf.set('n:'+n,p);
  }
  const sourceIds=new Set();
  const byName=new Map();let total=0,onEvidence=0;
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],l=dist(a,b),r=roadAt(place.roads,{x:(a.x+b.x)/2,z:(a.z+b.z)/2});
    total+=l;const name=r?.name??r?.id??'?';byName.set(name,(byName.get(name)??0)+l);
    if(r&&(wayIds.has(String(r.id).split('-').at(-1))||(r.name&&names.has(norm(r.name))))){
      onEvidence+=l;
      const p=placeOf.get('w:'+String(r.id).split('-').at(-1))??(r.name?placeOf.get('n:'+norm(r.name)):null);
      for(const s of p?.sources??[])sourceIds.add(s);
    }
  }
  const share=total?onEvidence/total:0;
  console.log(`\n${id} (${route.title}): ${(total/1000).toFixed(1)} km`);
  if(ev){console.log(`  On confirmed or likely roads: ${Math.round(share*100)}%`);if(Math.round(share*100)<50)problems.push('under half of the length is on confirmed or likely roads')}
  else console.log(`  No evidence file (${evFile}): map-only, to be reviewed by a person`);
  console.log('  Roads: '+[...byName].sort((x,y)=>y[1]-x[1]).slice(0,8).map(([n,l])=>`${n} ${Math.round(l)} m`).join(', '));

  const rings=roundaboutRings(place);
  // Each challenge: where along the route, its type (from the scene), and the known junction it is at.
  const junctionsKnown=ev&&origin?ev.places.filter(p=>p.kind!=='road'&&p.map?.lat).map(p=>{
    const KX=111320*Math.cos(origin.lat*Math.PI/180);
    const q={name:p.name,confidence:p.confidence,sources:p.sources??[],x:(p.map.lon-origin.lon)*KX,z:-(p.map.lat-origin.lat)*111320};
    // (A roundabout or mini-roundabout is often recorded at a point on one of its roads: put at the one in the scene.)
    const like=p.kind==='mini-roundabout'?place.junctions.filter(j=>j.kind==='mini-roundabout').map(j=>j.position)
      :p.kind==='roundabout'?rings.map(g=>g.position):[];
    const snap=like.map(v=>({v,d:dist(v,q)})).sort((a,b)=>a.d-b.d)[0];
    return snap&&snap.d<SNAP?{...q,x:snap.v.x,z:snap.v.z}:q;
  }):null;
  if(ev&&!origin)console.log('  (No scene origin: known junctions not placed. Rebuild the scene, or pass --origin.)');
  /** The kinds in the mix a challenge counts for: from its title (as authors write them), else from the scene. */
  const typesOf=c=>{
    const t=c.title.toLowerCase(),out=new Set(),ids=new Set(c.stages.map(s=>s.id)),at=c.instructAt,end=c.endAt;
    const near=(q,r)=>dist(q,at)<r||dist(q,end)<r||Object.values(c.place).some(sp=>sp?.pause?.at&&dist(q,sp.pause.at)<r);
    if(/pulling up|pull up/.test(t)||ids.has('stopped'))out.add('pull-up');
    if(/moving off|move off/.test(t)||ids.has('check'))out.add('move-off');
    if(/mini-roundabout/.test(t))out.add('mini-roundabout');
    else if(/roundabout/.test(t))out.add('roundabout');
    if(/traffic lights/.test(t)||c.lights)out.add('lights');
    if(/emerging/.test(t))out.add(`emerging-${/right/.test(t)?'right':'left'}`);
    else if(/right turn|turning right|turn right/.test(t)&&!/roundabout/.test(t))out.add('right-turn');
    if(/zebra|pedestrian crossing/.test(t))out.add('crossing');
    if(!out.size){
      if(rings.some(g=>near(g.position,g.reach+FEATURE_NEAR)))out.add('roundabout');
      else if(place.junctions.some(j=>j.kind==='mini-roundabout'&&near(j.position,FEATURE_NEAR)))out.add('mini-roundabout');
      else if(ids.has('line')&&c.turn)out.add(`emerging-${c.turn}`);
      else if(ids.has('centre')&&c.turn==='right')out.add('right-turn');
    }
    return [...out];
  };
  let lastS=null,lastType=null,known=0;
  const atKnown={};
  const types=[];
  const placed=placeRoutePoints(route,path);
  route.challenges.forEach((c,i)=>{
    const s=placed.get(c.instructAt),kinds=typesOf(c),type=kinds.join('+')||'other';types.push(...kinds);
    const k=junctionsKnown?.map(j=>({j,d:Math.min(dist(j,c.instructAt),dist(j,c.endAt),...Object.values(c.place).filter(sp=>sp?.pause?.at).map(sp=>dist(j,sp.pause.at)))})).sort((a,b)=>a.d-b.d)[0];
    const at=k&&k.d<KNOWN_NEAR?k.j:null;
    if(at){known++;usedKnown.set(at.name,(usedKnown.get(at.name)??[]).concat(id));
      atKnown[c.id]={at:at.name,sources:new Set(at.sources).size};for(const s of at.sources)sourceIds.add(s)}
    const gap=lastS===null?null:s-lastS;
    const pair=lastType?.includes('pull-up')&&kinds.includes('move-off');
    if(gap!==null&&gap<SPACING&&!pair)problems.push(`challenges ${i} and ${i+1} are ${Math.round(gap)} m apart (under ${SPACING} m)`);
    console.log(`  ${i+1}. ${c.id.padEnd(28)} ${type.padEnd(22)} ${String(Math.round(s)).padStart(5)} m${gap===null?'':` (+${Math.round(gap)})`}${at?`  at ${at.name}`:''}`);
    lastS=s;lastType=type;
  });
  for(const r of reviewChecks(route,place,path,typesOf,placed)){
    if(/never reaches|had gone by/.test(r)&&ACCEPTED[id]?.includes(r.split('/')[0])){console.log(`  ACCEPTED (next lane at a roundabout): ${r}`);continue}
    (findings[id]??=[]).push(r);
    if(EXISTING_ROUTES.has(id)||LIVE_FINDINGS[id]?.includes(r))console.log(`  REVIEW: ${r}`);else problems.push(r);
  }
  if(route.challenges.length!==8)problems.push(`${route.challenges.length} challenges, not 8`);
  if(junctionsKnown){console.log(`  At known junctions: ${known} of ${route.challenges.length}`);if(known<2)problems.push(`${known} of 8 at known junctions (at least 2)`)}
  const missing=MIX.filter(m=>!types.includes(m));
  if(missing.length)console.log(`  Mix: not on this route: ${missing.join(', ')} (allowed where the area lacks one, or the centre's other route has it; say so in ROUTES.md)`);
  // The new bar: for routes built from 12 December 2026 (a warning for the routes already built).
  // (Known junctions not placed, no scene origin: counted as unknown, and for a new route not met.)
  const knownOrNull=junctionsKnown?known:null;
  const below=!ev?['no evidence file']:[...belowNewBar(share,knownOrNull),...(knownOrNull===null&&!EXISTING_ROUTES.has(id)?['known junctions not placed (no scene origin)']:[])];
  if(below.length){
    if(EXISTING_ROUTES.has(id)){if(ev){console.log(`  BELOW THE NEW BAR: ${below.join('; ')}`);belowBar.push({id,share,known:knownOrNull})}}
    else problems.push(...below.map(b=>`${b} (the bar for routes built from 12 December 2026)`));
  }
  if(ev)out[id]=evidenceEntry({share,known:knownOrNull,sourceIds,sources:ev.sources??[],challenges:atKnown});
  for(const p of problems)console.log(`  NOT MET: ${p}`);
  if(problems.length)failed=true;
}
if(belowBar.length)console.log(`\nBelow the new bar (existing routes, warnings): ${belowBar.map(b=>`${b.id} ${Math.round(b.share*100)}% ${b.known??'?'}/8`).join(', ')}`);
if(jsonArg){fs.writeFileSync(jsonArg,JSON.stringify(out,null,1)+'\n');console.log(`\nWrote ${Object.keys(out).length} routes to ${jsonArg}`)}
if(findingsArg){fs.writeFileSync(findingsArg,JSON.stringify(findings,null,1)+'\n');console.log(`\nWrote the review findings of ${Object.keys(findings).length} routes to ${findingsArg}`)}
if(usedKnown.size)console.log(`\nKnown junctions used: ${[...usedKnown].map(([n,r])=>`${n} (${[...new Set(r)].join(', ')})`).join('; ')}`);
await vite.close();
process.exit(failed?1:0);
