// Where the learner's car stands for each question: the kind of place, and how far its front is behind the line it is at (metres;
// minus: past it), or, waiting to turn right off a road, how far short of level with the middle of the side road. As written in the
// route, and as the app has it (src/decision/stopLines.ts puts a stop at its line). Changes nothing.
//
//   node tools/centres/stops.mjs <route ids|all> [--part 1/4] [--json file] [--kept dir] [--parked dir] [--list]
//
// --list: every stop at a line outside 0.3 to 1 m, and every right turn more than 4 m short or past, as the app has them.
// It says `on` where the car stands on a crossing or on zig-zags.
// --kept: a folder for the ways planned, written on the first run and read on the next (three times quicker; empty it after a
// change to a route or the planner). The way is without parked cars: they move it across the road, not along it, but out beside one
// a car waiting to turn right may stop further back. --parked: with them, as car_line.mjs --kept wrote them to that folder.
// Several --json files counted together: node tools/centres/stops.mjs --count <file> <file> ...
import fs from 'node:fs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},LIST=process.argv.includes('--list'),out=arg('--json'),kept=arg('--kept'),parked=arg('--parked'),[part,of]=arg('--part','1/1').split('/').map(Number);
const skip=new Set([arg('--part'),out,kept,parked]),ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&!skip.has(a)).flatMap(a=>a.split(',')).filter(Boolean);
if(!ids.length){console.log('node tools/centres/stops.mjs <route ids|all> [--part 1/4] [--json file] [--kept dir] [--parked dir] [--list]');process.exit(1)}
const KINDS={'give-way':'give way',stop:'stop line',lights:'lights',zebra:'zebra',crossing:'other crossing',mini:'mini-roundabout',roundabout:'roundabout, no line painted'};
/** Counts per kind: how many, in the right place, and how far off (10%, middle, 90%). */
function count(rows){
  const by=new Map();
  for(const r of rows)(by.get(r.kind)??by.set(r.kind,[]).get(r.kind)).push(r);
  const spread=v=>{const s=v.slice().sort((a,b)=>a-b);return [.1,.5,.9].map(q=>s[Math.floor((s.length-1)*q)].toFixed(1)).join(' / ')};
  const good=(r,v)=>r.kind==='right turn into a side road'?v>=-.05&&v<=4:v>=.3&&v<=.8;
  console.log('kind'.padEnd(34),'stops'.padStart(6),'| written: right, 10 / 50 / 90%'.padEnd(36),'| now');
  for(const [k,v] of [...by].sort((a,b)=>b[1].length-a[1].length)){
    const m=v.filter(r=>r.now!==null);
    console.log(k.padEnd(34),String(v.length).padStart(6),m.length?`| ${String(m.filter(r=>good(r,r.was)).length).padStart(5)}, ${spread(m.map(r=>r.was))}`.padEnd(36):'|'.padEnd(36),m.length?`| ${String(m.filter(r=>good(r,r.now)).length).padStart(5)}, ${spread(m.map(r=>r.now))}`:'|');
  }
}
if(process.argv.includes('--count')){count(ids.flatMap(f=>fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l))));process.exit(0)}
const {engine}=await import('./draft/lib.mjs'),E=await engine();
const {AUTHORED_ROUTES}=await E.L('/src/decision/routes/index.ts'),S=await E.L('/src/decision/stopLines.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts');
const routes=AUTHORED_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1),rows=[],r2=v=>Math.round(v*100)/100;
for(const r of routes){
  const place=E.loadRoads(r),file=kept&&`${kept}/${r.id}.json`,had=file&&fs.existsSync(file),path=had?JSON.parse(fs.readFileSync(file,'utf8')):E.decisionPath(place,r,parked?JSON.parse(fs.readFileSync(`${parked}/${r.id}.json`,'utf8')):[]);
  if(!path){console.log(`${r.id}: no way planned`);continue}
  if(file&&!had){fs.mkdirSync(kept,{recursive:true});fs.writeFileSync(file,JSON.stringify(path))}
  const way=new S.Way(path),lines=S.linesOn(place,way),app=S.withStops(place,r,path),was=placeRoutePoints(r,path),now=placeRoutePoints(app,path);
  for(const [n,c] of r.challenges.entries())for(const st of c.stages){
    const pl=c.place[st.id],a=was.get(pl.pause.at),b=now.get(app.challenges[n].place[st.id].pause.at),row={route:r.id,challenge:c.id,stage:st.id,state:pl.state,s:r2(b),moved:r2(b-a),x:r2(way.at(b).x),z:r2(way.at(b).z),was:null,now:null};
    rows.push(row);
    if(pl.pause.kind==='moving'){row.kind='on the move';continue}
    const to=S.standFor(place,way,lines,c,st.id,a);
    const on=S.onWalk(way,lines,b,false),zig=!on&&S.onWalk(way,lines,b,true);if(on)row.on='crossing';else if(zig)row.on='zig-zags';
    if(to.line){row.kind=KINDS[to.line.line.kind];row.line=to.line.line.id;row.was=r2(S.behind(way,a,to.line.line));row.now=r2(S.behind(way,b,to.line.line))}
    else if(to.opening){row.kind='right turn into a side road';row.was=r2(S.shortOf(way,a,to.opening));row.now=r2(S.shortOf(way,b,to.opening))}
    else row.kind=/kerb|side of the road|pulled up/i.test(pl.state)?'at the kerb':/^(Stopped|Waiting|Still) short of/.test(pl.state)?'short of someone crossing':/\bend of|edge of|\bline\b/.test(pl.state)?'end of a road, no line painted':'elsewhere';
  }
}
if(out)fs.writeFileSync(out,rows.map(r=>JSON.stringify(r)).join('\n')+'\n');
if(LIST)for(const r of rows)if(r.now!==null&&(r.kind.startsWith('right')?r.now>4||r.now<-.05:r.now<.3||r.now>1||r.on==='crossing'))console.log(`${r.route} ${r.challenge}/${r.stage} [${r.kind}] ${r.now} m, written ${r.was} m${r.on?`, on ${r.on}`:''}, at p(${r.x},${r.z}): ${r.state}`);
if(!out)count(rows);
await E.vite.close();process.exit(0);
