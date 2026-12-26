// Where cars parked at the kerb leave two everyday cars no room to pass, on the ways a set drives: the learner's, and those of
// its questions' own cars. An everyday car goes over the middle round a parked one there, and meets whoever comes: it stood nose
// to nose with a question's own car, or touched it (Southall 1, Ludlow 1, Hinckley 1). Nothing is driven: seconds a set.
//   node tools/centres/narrow_roads.mjs <route ids|all> [--part=1/3] [--json=file]     a line a narrow piece, worst last
//   node tools/centres/narrow_roads.mjs --sum <json files> [--worst=60]                the sets, worst first (narrow-roads.md is that, of all)
// Narrow: a two-way road under WIDE, with less than ROOM left between a parked car and the far kerb. A piece is as long as the
// everyday car is over the middle there: the parked cars, and OVER before and after them; those nearer than that are one piece.
// `against`: parked on the other side from the question's own car, so that the ones coming towards it are over on its side.
import fs from 'node:fs';import {engine,cumOf,project,at} from './draft/lib.mjs';
const WIDE=6.5,ROOM=4.3,OVER=10,BESIDE=6,ALONG=Math.cos(25*Math.PI/180);
const args=process.argv.slice(2),opt=k=>args.find(a=>a.startsWith(`--${k}=`))?.split('=')[1],ids=args.filter(a=>!a.startsWith('--')).flatMap(a=>a.split(','));
if(args.includes('--sum')){
  const rows=ids.flatMap(f=>JSON.parse(fs.readFileSync(f,'utf8'))),by=new Map();
  for(const p of rows){const k=p.route,o=by.get(k)??by.set(k,{route:k,own:[],learner:[]}).get(k);(p.who==='learner'?o.learner:o.own).push(p)}
  const sum=l=>Math.round(l.reduce((n,p)=>n+p.length,0)),risk=o=>sum(o.own.filter(p=>p.against&&p.before)),list=[...by.values()].map(o=>({...o,risk:risk(o)})).sort((a,b)=>b.risk-a.risk||sum(b.own)-sum(a.own));
  const met=list.filter(o=>o.risk),pieces=o=>[...Map.groupBy(o.own.filter(p=>p.against&&p.before),p=>p.who)].map(([who,l])=>`${who}, ${l[0].road||'no name'}: ${l.map(p=>`${p.length} m at ${p.cars.map(c=>`(${c.x}, ${c.z})`).join(' ')}`).join('; ')}`).join('. ');
  const row=o=>`${o.learner.length}, ${sum(o.learner)} m, longest ${Math.max(0,...o.learner.map(p=>p.length))} m`;
  console.log(`${list.length} sets drive a road under ${WIDE} m with a narrow piece. In ${met.length} a question's own car comes, before its question, by one parked on the other side.\n`);
  console.log('| Set | Metres | Whose way, and the parked cars | The learner\'s way: pieces |\n| --- | ---: | --- | --- |');
  for(const o of met.slice(0,+(opt('worst')??1e9)))console.log(`| ${o.route} | ${o.risk} | ${pieces(o)} | ${row(o)} |`);
  const rest=list.filter(o=>!o.risk&&o.learner.length).sort((a,b)=>sum(b.learner)-sum(a.learner)).slice(0,+(opt('worst')??1e9));
  console.log(`\nThe other ${rest.length}, by the learner's own way: ${rest.map(o=>`${o.route} (${row(o)})`).join('; ')}.`);
  process.exit(0);
}
if(!ids.length){console.log('node tools/centres/narrow_roads.mjs <route ids|all> [--part=1/3] [--json=file], or --sum <json files> [--worst=60]');process.exit(1)}
const [part,of]=(opt('part')??'1/1').split('/').map(Number),E=await engine(),L=E.L,{ALL_ROUTES}=await L('/src/decision/routes/index.ts'),{sampleRoad,roadHalfWidth}=await L('/src/world/roadGeometry.ts'),{routeParking}=await L('/src/decision/plan.ts'),{ownWays}=await L('/src/actors/ownWays.ts'),{actorDefs}=await L('/src/decision/actors.ts');
const out=[];
for(const [i,r] of ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).entries()){
  if(i%of!==part-1)continue;
  const {place,kerb,keepClear}=await E.loadScene(r),way=E.decisionPath(place,r,keepClear),roads=place.roads.filter(d=>!d.oneway&&2*roadHalfWidth(d)<WIDE);
  // (Each parked car on such a road that leaves too little: how much, and on which.)
  const parked=[...kerb,...routeParking(r)].flatMap(k=>{
    let best=null;for(const d of roads){const q=sampleRoad(d,k.x,k.z);if(q.distance<roadHalfWidth(d)+k.halfWidth&&(!best||q.distance<best.off))best={off:q.distance,road:d}}
    if(!best||best.off<.5)return [];
    const left=roadHalfWidth(best.road)+best.off-k.halfWidth;
    return left<ROOM?[{...k,left,road:best.road.name??''}]:[];
  });
  const marks=new Map();for(const c of r.challenges)for(const p of Object.values(c.place))if(p.when){const l=marks.get(p.when.actor)??[];l.push(p.when.at);marks.set(p.when.actor,l)}
  const own=ownWays(place,actorDefs(r)).filter(a=>marks.has(a.id)&&a.body!=='pedestrian'&&!/cycl/.test(a.id)).map(a=>({who:a.id,path:a.path,to:marks.get(a.id)}));
  for(const w of [{who:'learner',path:way},...own]){
    const cum=cumOf(w.path),end=w.to?Math.max(...w.to.map(p=>project(w.path,cum,p).s)):Infinity,on=[];
    for(const k of parked){
      const q=project(w.path,cum,k);if(!q||q.d>BESIDE||q.s<=0||q.s>=cum.at(-1))continue;
      const t=at(w.path,cum,q.s);if(Math.abs(t.dx*Math.sin(k.heading)-t.dz*Math.cos(k.heading))<ALONG)continue;
      on.push({s:q.s,from:q.s-k.halfLength-OVER,to:q.s+k.halfLength+OVER,right:q.across>0,k});
    }
    on.sort((a,b)=>a.from-b.from);
    const pieces=[];for(const o of on){const l=pieces.at(-1);if(l&&o.from<=l.to&&l.right===o.right){l.to=Math.max(l.to,o.to);l.on.push(o)}else pieces.push({from:o.from,to:o.to,right:o.right,on:[o]})}
    for(const p of pieces){
      const from=Math.max(0,p.from),to=Math.min(cum.at(-1),p.to);
      out.push({route:r.id,scene:r.scene,who:w.who,against:p.right,before:from<end,length:Math.round(to-from),left:+Math.min(...p.on.map(o=>o.k.left)).toFixed(1),road:p.on[0].k.road,cars:p.on.map(o=>({x:+o.k.x.toFixed(1),z:+o.k.z.toFixed(1)}))});
      if(!opt('json'))console.log(`${r.id} ${w.who} ${p.right?'against':'own side'}${w.to?from<end?', before':', after':''} ${Math.round(to-from)} m, ${out.at(-1).left} m left, ${p.on[0].k.road} ${p.on.map(o=>`(${o.k.x.toFixed(1)}, ${o.k.z.toFixed(1)})`).join(' ')}`);
    }
  }
  if(opt('json'))fs.writeFileSync(opt('json'),JSON.stringify(out));
}
await E.vite.close();process.exit(0);
