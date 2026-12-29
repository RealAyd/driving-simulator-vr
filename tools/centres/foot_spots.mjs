// Where people on foot step into the road, and whether anyone would there. For every question that waits for someone on foot: the
// crossing they use, or how far off the nearest is; and, off a crossing, what speaks for the spot (a path, a shop, a bus stop, a
// side road, parked cars) and what against it. A line is a place to look at, not always a fault.
//
//   node tools/centres/foot_spots.mjs <route ids|all> [--part 1/3] [--json <file>] [--odd]      (--odd: only those with something against)
//   node tools/centres/foot_spots.mjs <route ids|all> --mend     slides those said to be on a crossing along the road on to the one
//                                                                within SLIDE of them, their way and their points in the questions
//   node tools/centres/foot_spots.mjs <route ids|all> --move     slides a scenario with somebody at an odd spot along its road, the car's
//                                                                places with it, to the nearest within MOVE of it (or --within 300) with nothing against
//   node tools/centres/foot_spots.mjs <route ids|all> --osm      asks OpenStreetMap for the crossings near those said to be on one
//                                                                the scene does not have (network; one small request each)
//
// - said: the words say crossing, or zebra, and the scene has none where they walk.
// - corner: in the mouth of a wide junction, across the road that goes through it.
// - dual: over a dual carriageway, with no gap or crossing.
// - round: on to a roundabout, or within ROUND_NEAR of its ring, with no island half way.
// - nowhere: nothing within reach of either side that anyone would walk to or from.
// - fast: a road of 50 mph or more. wide: more than WIDE metres at once. slant: not straight across.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {engine,cumOf,at,project,dist} from './draft/lib.mjs';
import {inOrder} from './word_checks.mjs';

/** On a crossing: their way comes this near its middle line along the road, past half its width (metres). */
const ON_IT=1.5;
/** Near: a path or shop, a bus stop, a side road's mouth, a parked car; somebody's door, or any other building; a post box, bench or
 * bin; a park, a pitch or a car park (metres). */
const NEAR={path:9,shop:22,stop:35,side:22,parked:9,home:25,post:15,park:12};
/** Worth moving somebody to: right by it (metres), not just within reach. */
const CLOSE={path:5,shop:12,stop:12,side:16,home:14,park:5};
/** Nobody is moved to within this of a roundabout to come: its traffic is kept clear of another question (metres). */
const ROUND_CLEAR=110;
const ROUND_NEAR=12,WIDE=11,SLANT=35,WIDE_ROAD=8.5;
const SLIDE=14,MOVE=90,APART=300;
export const SAID=/\b(?:the|signal|zebra|a) crossing\b(?! (?:the|over|its|[A-Z]))|zebra|crossing(?:'s)? lights|^(?:.*, )?Pedestrian crossing|, pedestrian crossing/;
const r1=v=>Math.round(v*10)/10,wrap90=d=>Math.abs(((d+90)%180+180)%180-90);

/** What is at the spot where someone steps out: `walk` their way, `place` the scene, G roadGeometry.ts. */
export function spot(place,G,rings,walk,parked=[]){
  const cum=cumOf(walk),kind=s=>{const p=at(walk,cum,s);return G.surfaceAt(place,p.x,p.z)?.kind},end=cum.at(-1);
  let inAt=null,out=null;for(let s=0;s<=end;s+=.2){const on=kind(s)==='carriageway';if(on&&inAt===null)inAt=s;if(!on&&inAt!==null){out=s;break}}
  if(inAt===null)return null;
  out??=end;
  const last=(()=>{for(let s=end;s>=0;s-=.2)if(kind(s)==='carriageway')return s;return out})();
  const step=at(walk,cum,inAt),mid=at(walk,cum,(inAt+out)/2),cums=new Map(),to=(o,p)=>{if(!cums.has(o.id))cums.set(o.id,cumOf(o.centreline));return project(o.centreline,cums.get(o.id),p)};
  const under=place.roads.map(o=>({o,q:to(o,mid)})).filter(x=>x.q&&x.q.d<G.roadHalfWidth(x.o)+.5).sort((a,b)=>a.q.d-b.q.d);
  if(!under.length)return null;
  // (The road they go straight across, where two run together at a junction.)
  const angle=x=>{const q=at(x.o.centreline,cums.get(x.o.id),x.q.s);return wrap90((Math.atan2(q.dx,q.dz)-Math.atan2(mid.dx,mid.dz))*180/Math.PI)};
  const road=under.sort((a,b)=>angle(b)-angle(a))[0],o=road.o,half=G.roadHalfWidth(o);
  let near=null;for(const c of place.crossings){const cr=place.roads.find(q=>q.id===c.roadId);if(!cr)continue;const p=G.pointAtAlong(cr,c.along);
    // (One over another road than theirs, round the corner, is not theirs.)
    const over=at(walk,cum,Math.min(end,(inAt+out)/2)),turn=Math.abs(over.dx*p.direction.x+over.dz*p.direction.z);if(turn>.8)continue;
    for(let s=inAt;s<=out;s+=.5){const w=at(walk,cum,s),along=Math.abs((w.x-p.x)*p.direction.x+(w.z-p.z)*p.direction.z),aside=Math.abs((w.x-p.x)*p.direction.z-(w.z-p.z)*p.direction.x);
      const off=Math.max(0,along-c.width/2)+Math.max(0,aside-G.roadHalfWidth(cr)-1);if(!near||off<near.off)near={off:r1(off),id:c.id,kind:c.kind,to:((w.x-p.x)*p.direction.x+(w.z-p.z)*p.direction.z),dir:p.direction}}}
  const ring=rings.map(g=>dist(g.position,step)-g.reach).sort((a,b)=>a-b)[0]??999,island=last-out>.5;
  // Other roads that come in here: their end on this one, or this one going on past their middle.
  const arms=place.roads.filter(q=>q!==o&&(q.name??q.id)!==(o.name??o.id)).flatMap(q=>[q.centreline[0],q.centreline.at(-1)].map(e=>({q,e,on:to(o,e)}))).filter(a=>a.on&&a.on.d<half+3).map(a=>({far:Math.abs(a.on.s-road.q.s),half:G.roadHalfWidth(a.q),q:a.q})).sort((a,b)=>a.far-b.far);
  const twin=o.oneway?place.roads.find(q=>q!==o&&q.oneway&&(q.name??'')===(o.name??'')&&(()=>{const t=to(q,mid);if(!t||t.d<half||t.d>28)return false;const a=at(q.centreline,cums.get(q.id),t.s),b=at(o.centreline,cums.get(o.id),road.q.s);return a.dx*b.dx+a.dz*b.dz<-.8})()):null;
  const ends=[step,at(walk,cum,last)],close=list=>Math.min(...ends.map(p=>Math.min(999,...list.map(q=>dist(p,q))))),
    // (To their sides, not their corners.)
    edge=lists=>Math.min(999,...ends.flatMap(p=>lists.flatMap(l=>l.map((b,i)=>{const a=l[(i||l.length)-1],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z)}))));
  const areas=(...k)=>place.areas.filter(a=>k.includes(a.kind)&&a.polygon.some(q=>dist(q,step)<400)).map(a=>a.polygon),near60=b=>b.footprint.some(q=>dist(q,step)<120);
  return {road:o.name??o.id,roadId:o.id,mph:o.speedLimitMph,wide:r1(out-inAt),slant:Math.round(90-angle(road)),step:{x:r1(step.x),z:r1(step.z)},crossing:near,ring:r1(ring),island,dual:!!twin,
    arm:arms[0]?{far:r1(arms[0].far),half:arms[0].half,name:arms[0].q.name??arms[0].q.id}:null,through:half*2,
    by:{path:r1(edge(areas('paved'))),shop:r1(edge(place.buildings.filter(b=>b.use==='shop'&&near60(b)).map(b=>b.footprint))),stop:r1(close(place.furniture.filter(f=>f.kind==='bus-stop').map(f=>f.position))),side:arms[0]?r1(arms[0].far):999,parked:r1(close(parked)),home:r1(edge(place.buildings.filter(b=>b.use!=='utility'&&near60(b)).map(b=>b.footprint))),post:r1(close(place.items.filter(i=>i.kind!=='bollard'))),park:r1(edge(areas('green','pitch','parking')))}};
}
/** OpenStreetMap's crossings within `far` metres of a point of a scene, the nearest first. */
export function mapped(scene,p,far=45){
  const map=JSON.parse(gunzipSync(fs.readFileSync(`public/scenes/${scene}.json.gz`))),said=/\((-?[\d.]+), (-?[\d.]+)\)/.exec(map.location.description),{lat,lon}=map.origin??{lat:+said[1],lon:+said[2]},KX=111320*Math.cos(lat*Math.PI/180),la=lat-p.z/111320,lo=lon+p.x/KX,a=far/111320,b=far/KX;
  const xml=execFileSync('curl',['-sS','--compressed','--fail','--retry','3','-m','60','-A','DrivingPractice-scene-builder/1.0',`https://api.openstreetmap.org/api/0.6/map?bbox=${[lo-b,la-a,lo+b,la+a].map(v=>v.toFixed(6)).join(',')}`],{encoding:'utf8',maxBuffer:64*1024*1024});
  const tags=inside=>Object.fromEntries([...(inside??'').matchAll(/<tag k="([^"]*)" v="([^"]*)"/g)].map(m=>[m[1],m[2]])),nodes=new Map();
  for(const [,head,,inside] of xml.matchAll(/<node ([^>]*?)(\/>|>([\s\S]*?)<\/node>)/g)){
    const y=+/ lat="([^"]*)"/.exec(' '+head)[1],x=+/ lon="([^"]*)"/.exec(' '+head)[1];
    nodes.set(/id="(\d+)"/.exec(head)[1],{x:r1((x-lon)*KX),z:r1(-(y-lat)*111320),tag:tags(inside)});
  }
  const ways=[...xml.matchAll(/<way ([^>]*?)>([\s\S]*?)<\/way>/g)].map(([,head,inside])=>({id:/id="(\d+)"/.exec(head)[1],tag:tags(inside),nodes:[...inside.matchAll(/<nd ref="(\d+)"/g)].map(m=>m[1])}));
  const roads=ways.filter(w=>/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service)(_link)?$/.test(w.tag.highway??''));
  const one=(tag,node,q,more='')=>({node,x:q.x,z:q.z,off:r1(dist(q,p)),kind:`${tag.crossing??'crossing'}${tag.crossing_ref?` ${tag.crossing_ref}`:''}${tag['crossing:markings']?` ${tag['crossing:markings']}`:''}${more}`});
  return [
    // A crossing's own point; or lights the map says are for people on foot.
    ...[...nodes].filter(([,q])=>q.tag.crossing!=='no'&&(q.tag.highway==='crossing'||q.tag.crossing)||q.tag.traffic_signals==='pedestrian_crossing').map(([id,q])=>one(q.tag.crossing==='no'?{crossing:'pedestrian lights'}:q.tag,id,q,roads.some(w=>w.nodes.includes(id))?', on the road':'')),
    // A short way drawn across the road.
    ...ways.filter(w=>w.tag.footway==='crossing'||w.tag.cycleway==='crossing').flatMap(w=>w.nodes.filter(n=>nodes.has(n)&&!nodes.get(n).tag.crossing&&roads.some(o=>o.nodes.includes(n))).map(n=>one(w.tag,n,nodes.get(n),' (way)')))
  ].filter(c=>c.off<=far).sort((a,b)=>a.off-b.off);
}
/** What speaks against a spot off a crossing. */
export function against(s){
  const out=[];
  // (At traffic lights people cross in front of the line, however wide the road: that is the place for it.)
  if(s.lights)return out;
  if(s.arm&&s.arm.far<s.arm.half+1&&s.through>=WIDE_ROAD)out.push('corner');
  if(s.dual&&!s.island)out.push('dual');
  if(s.ring<ROUND_NEAR&&!s.island)out.push('round');
  // (A lane with the national limit, a car wide, is not driven at it; nor a side road's end by a car turning in.)
  if(s.mph>=50&&s.through>5&&!s.turn)out.push('fast');
  if(s.wide>WIDE)out.push('wide');
  // (Nearly along it: they cross the road that joins, not this one.)
  if(s.slant>SLANT&&s.slant<75)out.push('slant');
  // (Over the mouth of the road the car turns into, or out of, they are walking on along the pavement.)
  if(!s.turn&&!reasons(s).length)out.push('nowhere');
  return out;
}
export const reasons=s=>Object.entries(NEAR).filter(([k,d])=>s.by[k]<=d).map(([k])=>`${k} ${s.by[k]}`);

/** Slides a scenario along the car's way to where somebody would cross. */
function move(place,G,rings,r,c,who,way,parked,within=MOVE){
  const cum=cumOf(way),actor=r.actors.find(a=>a.id===who),W=inOrder(way,cum,r),i=r.challenges.indexOf(c),here=W[i],from=here.said,to=here.end,mid=project(way,cum,actor.path.reduce((a,p)=>({x:a.x+p.x/actor.path.length,z:a.z+p.z/actor.path.length}),{x:0,z:0}),from,to+30).s;
  // (What is kept clear for the place after it stays where it is.)
  const by=(p,d)=>{const s=project(way,cum,p,from-30,to+150);if(s.s>to+10||s.d>30)return p;const q=at(way,cum,s.s+d);return {x:r1(q.x-q.dz*s.across),z:r1(q.z+q.dx*s.across)}};
  const crossedAt=k=>{const w=W[k],q=r.challenges[k];return w&&q?w[q.stages.at(-1).id]:null},before=crossedAt(i-1),after=crossedAt(i+1),stop=here[c.stages.at(-1).id];
  const straight=(a,b)=>{const p=at(way,cum,a),q=at(way,cum,b);return p.dx*q.dx+p.dz*q.dz>.94},named=s=>{const p=at(way,cum,s);return place.roads.map(o=>({o,d:project(o.centreline,cumOf(o.centreline),p)?.d??99})).sort((x,y)=>x.d-y.d)[0]?.o.name};
  const road=named(mid),ask=here[c.stages[0].id],round=rings.map(g=>project(way,cum,g.position,from-within-60,to+within+60)).filter(q=>q&&q.d<30).map(q=>q.s),lit=place.signals.map(g=>project(way,cum,g.position,from-within-60,to+within+60)).filter(q=>q&&q.d<20).map(q=>q.s);
  for(let k=1;k<=within/3;k++)for(const d of [3*k,-3*k]){
    if(from+d<(W[i-1]?.end??0)+5||W[i+1]&&to+d>W[i+1].said-5||named(mid+d)!==road||!straight(ask+d-5,mid+d+5))continue;
    // (Nobody steps out by lights they could cross at, and no lights come between the question and them.)
    if(lit.some(s=>s>ask+d-15&&s<mid+d+35))continue;
    if(round.some(s=>s>ask+d-10&&s<mid+d+ROUND_CLEAR))continue;
    // (No nearer the scenarios either side than they may be; or than they were.)
    if(before!==null&&d<0&&stop+d-before<APART||after!==null&&d>0&&after-stop-d<APART)continue;
    const s=spot(place,G,rings,actor.path.map(p=>by(p,d)),parked);
    if(!s||Math.abs(s.wide-0)>WIDE||s.crossing&&s.crossing.off<25||s.arm&&s.arm.far<14||against(s).length||!Object.entries(CLOSE).some(([k,m])=>s.by[k]<=m))continue;
    if(!rewrite(r.id,c.id,who,p=>by(p,d)))return 'NOT moved, by hand';
    return `moved ${d} m: ${Object.entries(CLOSE).filter(([k,m])=>s.by[k]<=m).map(([k])=>`${k} ${s.by[k]}`).join(', ')}`;
  }
  return 'NOT moved: nowhere better on its road';
}
/** Every point of a scenario, and of its person's way, put through `by` in the route's file. */
function rewrite(route,scenario,who,by){
  const DIR='src/decision/routes/',own=new RegExp(`^\\s*"?id"?:\\s*['"]${route}['"]`,'m'),file=fs.readdirSync(DIR).filter(f=>/Route\d+\.ts$/.test(f)).map(f=>DIR+f).find(f=>own.test(fs.readFileSync(f,'utf8')));if(!file)return false;
  let text=fs.readFileSync(file,'utf8');const N='(-?[\\d.]+)',pt=s=>s.replace(new RegExp(`\\bp\\(${N},\\s*${N}\\)`,'g'),(_,x,z)=>{const q=by({x:+x,z:+z});return `p(${q.x},${q.z})`}).replace(new RegExp(`\\{x:${N},z:${N},radius`,'g'),(_,x,z)=>{const q=by({x:+x,z:+z});return `{x:${q.x},z:${q.z},radius`});
  const pair=s=>s.replace(new RegExp(`\\[\\s*${N}\\s*,\\s*${N}\\s*\\]`,'g'),(_,x,z)=>{const q=by({x:+x,z:+z});return `[${q.x},${q.z}]`});
  const a=text.search(new RegExp(`^ {6}id:'${scenario}'`,'m'));if(a<0)return false;
  const next=text.indexOf("\n      id:'",a+10),b=next<0?text.length:next;text=text.slice(0,a)+pt(text.slice(a,b))+text.slice(b);
  const early=new RegExp(`^  '${scenario}':\\{[\\s\\S]*?(?=\\n  '|\\n\\};)`,'m');text=text.replace(early,pt);
  const named=text.match(new RegExp(`id:'${who}'[^{}]*?path:pts\\((\\w+|\\[\\[.*?\\]\\])\\)`));if(!named)return false;
  if(named[1].startsWith('['))text=text.replace(named[0],named[0].replace(named[1],pair(named[1])));
  else{
    const line=new RegExp(`(const ${named[1]}\\b[^=]*=\\s*)(\\[\\s*\\[[\\s\\S]*?\\]\\s*\\])(;)`),paths=[file.replace('.ts','Paths.ts'),file].find(f=>fs.existsSync(f)&&line.test(f===file?text:fs.readFileSync(f,'utf8')));if(!paths)return false;
    if(paths===file)text=text.replace(line,(_,x,w,y)=>x+pair(w)+y);else fs.writeFileSync(paths,fs.readFileSync(paths,'utf8').replace(line,(_,x,w,y)=>x+pair(w)+y));
  }
  fs.writeFileSync(file,text);return true;
}
/** Moves someone's way, and where they are at each question, in their route's file. */
function slide(route,who,by){
  const DIR='src/decision/routes/',own=new RegExp(`^\\s*"?id"?:\\s*['"]${route}['"]`,'m'),file=fs.readdirSync(DIR).filter(f=>/Route\d+\.ts$/.test(f)).map(f=>DIR+f).find(f=>own.test(fs.readFileSync(f,'utf8')));
  if(!file)return false;
  let text=fs.readFileSync(file,'utf8');const moved=s=>s.replace(/\[\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\]/g,(_,x,z)=>`[${r1(+x+by.x)},${r1(+z+by.z)}]`);
  const named=text.match(new RegExp(`id:'${who}'[^{}]*?path:pts\\((\\w+|\\[\\[.*?\\]\\])\\)`));if(!named)return false;
  text=text.replace(new RegExp(`(when:\\{actor:'${who}',at:p\\()(-?[\\d.]+),\\s*(-?[\\d.]+)(\\))`,'g'),(_,a,x,z,b)=>`${a}${r1(+x+by.x)},${r1(+z+by.z)}${b}`);
  if(named[1].startsWith('['))text=text.replace(named[0],named[0].replace(named[1],moved(named[1])));
  else{
    const way=new RegExp(`(const ${named[1]}\\b[^=]*=\\s*)(\\[\\s*\\[[\\s\\S]*?\\]\\s*\\])(;)`),paths=[file.replace('.ts','Paths.ts'),file].find(f=>fs.existsSync(f)&&way.test(f===file?text:fs.readFileSync(f,'utf8')));
    if(!paths)return false;
    if(paths===file)text=text.replace(way,(_,a,w,b)=>a+moved(w)+b);else fs.writeFileSync(paths,fs.readFileSync(paths,'utf8').replace(way,(_,a,w,b)=>a+moved(w)+b));
  }
  fs.writeFileSync(file,text);return true;
}

/** What is odd about where a scenario's someone on foot steps out, as a list of words; empty: anyone would there. `actor` theirs. */
export function oddSpot(place,G,rings,c,actor,explain='',parked=[]){
  const s=spot(place,G,rings,actor.path,parked);if(!s)return ['comes to no road'];
  s.lights=!!c.lights;s.turn=c.turn??null;
  const on=s.crossing&&s.crossing.off<=ON_IT;if(on)return [];
  return [...(SAID.test(`${c.title} ${Object.values(c.place).map(p=>p.state).join(' ')} ${explain}`)?['said to be on a crossing: there is none']:[]),...against(s)];
}

async function main(){
  const args=process.argv.slice(2),opt=k=>{const i=args.indexOf(k);return i<0?undefined:args[i+1]},[part,of]=(opt('--part')??'1/1').split('/').map(Number),ids=args.filter((a,i)=>!a.startsWith('--')&&!['--part','--json','--within'].includes(args[i-1]));
  if(!ids.length){console.log('node tools/centres/foot_spots.mjs <route ids|all> [--part 1/3] [--json file] [--odd] [--osm]');process.exit(1)}
  const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),G=await E.L('/src/world/roadGeometry.ts'),{withStepsOff}=await E.L('/src/decision/onFootAt.ts'),{routeParking}=await E.L('/src/decision/plan.ts'),rows=[];
  for(const w of ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1)){
    if(!w.actors.some(a=>a.kind==='pedestrian'))continue;
    const place=E.loadRoads(w),r=withStepsOff(place,w),way=args.includes('--move')?E.decisionPath(place,w,[]):null,rings=[...E.roundaboutRings(place),...place.junctions.filter(j=>j.kind==='mini-roundabout').map(j=>({position:j.position,reach:j.radius}))];
    for(const c of r.challenges){
      const st=c.stages.find(q=>r.actors.find(a=>a.id===c.place[q.id]?.when?.actor)?.kind==='pedestrian');if(!st)continue;
      const who=r.actors.find(a=>a.id===c.place[st.id].when.actor),s=spot(place,G,rings,who.path,routeParking(r));
      if(!s){rows.push({id:`${r.id}/${c.id}`,none:true});continue}
      s.lights=!!c.lights;s.turn=c.turn??null;
      const on=s.crossing&&s.crossing.off<=ON_IT,said=SAID.test(`${c.title} ${c.stages.map(q=>`${c.place[q.id]?.state} ${q.explain}`).join(' ')}`);
      rows.push({id:`${r.id}/${c.id}`,scene:r.scene,who:who.id,on,said,odd:on?[]:against(s),why:reasons(s),title:c.title,...s});
      if(way&&!on&&rows.at(-1).odd.length&&!c.turn)console.log(`${r.id}/${c.id}\t${move(place,G,rings,w,w.challenges.find(q=>q.id===c.id),who.id,way,routeParking(r),+(opt('--within')??MOVE))}`);
    }
  }
  for(const s of rows){
    if(s.none){console.log(`${s.id}\tcomes to no road`);continue}
    const bad=s.said&&!s.on;if(process.argv.includes('--odd')&&!bad&&!s.odd.length)continue;
    if(!s.on)console.log(`${s.id}\t${bad?'SAID ':''}${s.odd.join(' ')||'-'}\t${s.road} ${s.mph} mph, ${s.wide} m across${s.slant>15?`, ${s.slant} degrees off straight`:''}\tcrossing ${s.crossing?`${s.crossing.off} m (${s.crossing.kind})`:'none'}\t${s.why.join(', ')||'nothing near'}\t${s.title}`);
  }
  if(args.includes('--mend'))for(const s of rows.filter(s=>s.said&&!s.on&&s.crossing&&s.crossing.off<=SLIDE)){
    const by={x:-s.crossing.dir.x*s.crossing.to,z:-s.crossing.dir.z*s.crossing.to};
    console.log(`${s.id}\t${slide(s.id.split('/')[0],s.who,by)?`slid ${r1(Math.abs(s.crossing.to))} m on to it`:'NOT mended, by hand'}`);
  }
  if(args.includes('--osm'))for(const s of rows.filter(s=>s.said&&!s.on)){
    s.osm=mapped(s.scene,s.step);
    console.log(`${s.id}\ton the map: ${s.osm.slice(0,5).map(c=>`${c.off} m ${c.kind} (${c.x}, ${c.z}) ${c.node}`).join('; ')||'none within 45 m'}`);
  }
  const off=rows.filter(s=>!s.on&&!s.none),n={};for(const s of off)for(const k of s.odd)n[k]=(n[k]??0)+1;
  console.log(`${rows.length} on foot: ${rows.filter(s=>s.on).length} on a crossing, ${off.length} off one, of which ${off.filter(s=>s.said).length} said to be on one and ${off.filter(s=>s.odd.length).length} at an odd spot (${Object.entries(n).map(([k,v])=>`${k} ${v}`).join(', ')}), ${off.filter(s=>!s.why.length).length} with nothing near`);
  if(opt('--json'))fs.writeFileSync(opt('--json'),JSON.stringify(rows));
  await E.vite.close();process.exit(0);
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href)await main();
