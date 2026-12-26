// Hand-made moves to one side (a route's `shifts`) that the car's lane has made needless: on a road with lanes to choose from, where the
// way without the move is as good as with it, or better, by car_line.mjs, and as near the middle of a lane. A pull-up's own are left.
//
//   node tools/centres/needless_shifts.mjs <route ids|all> [--part 1/3] [--kept dir] [--mend]
//
// --kept: as car_line.mjs has it. --mend: takes them out of the route's file (read the comment above them after that, and drive it).
import fs from 'node:fs';
import {engine,cumOf,at,project} from './draft/lib.mjs';
import {carLine,lineKit} from './car_line.mjs';
const arg=n=>{const i=process.argv.indexOf(n);return i<0?undefined:process.argv[i+1]},[part,of]=(arg('--part')??'1/1').split('/').map(Number),kept=arg('--kept'),MEND=process.argv.includes('--mend');
const ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&a!==arg('--part')&&a!==kept);
if(!ids.length){console.log('node tools/centres/needless_shifts.mjs <route ids|all> [--part 1/3] [--kept dir] [--mend]');process.exit(1)}
/** A find this near a move is its own; a move this near a pull-up's stop is the pull-up's; and as good is within this (metres). */
const OWN=45,STOP=12,SAME=.03;
const E=await engine(),K=await lineKit(E),{ALL_ROUTES,asAuthored}=await E.L('/src/decision/routes/index.ts'),G=await E.L('/src/world/roadGeometry.ts'),L=await E.L('/src/world/roadLanes.ts');
const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),files=new Map(fs.readdirSync('src/decision/routes').filter(f=>/^\w+\.ts$/.test(f)).flatMap(f=>{const id=/^\s*id:'([a-z0-9-]+-\d+)'/m.exec(fs.readFileSync(`src/decision/routes/${f}`,'utf8'))?.[1];return id?[[id,`src/decision/routes/${f}`]]:[]}));
let looked=0,out=0;
for(const r of asAuthored().filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1)){
  if(!r.shifts?.length)continue;
  const stops=r.challenges.flatMap(c=>c.place.stopped?[c.place.stopped.pause.at]:[]),mid=h=>({x:(h.from.x+h.to.x)/2,z:(h.from.z+h.to.z)/2});
  const quick=E.loadRoads(r),wide=p=>G.roadsNear(quick.roads,p.x,p.z).some(q=>(L.lanesOn(q,1)>1||L.lanesOn(q,-1)>1)&&G.sampleRoad(q,p.x,p.z).distance<G.roadHalfWidth(q)+1);
  const asked=r.shifts.filter(h=>!stops.some(p=>far(p,h.to)<STOP||far(p,h.from)<STOP)&&[h.from,mid(h),h.to].some(wide));
  if(!asked.length)continue;
  const file=kept&&`${kept}/${r.id}.json`,had=!!file&&fs.existsSync(file),app=had?null:await E.loadScene(r),place=app?.place??quick,clear=had?JSON.parse(fs.readFileSync(file,'utf8')):app.keepClear;
  /** How bad the way is near a move, by kind, and how far it is from the middle of a lane there at most. */
  const judged=(route,h)=>{
    const path=E.decisionPath(place,route,clear),cum=cumOf(path),bad={},near=p=>Math.min(far(p,h.from),far(p,h.to),far(p,mid(h)))<OWN;
    for(const f of carLine(K,route,place,clear,path,true))if(f.kind!=='marker'&&near(f))bad[f.kind]=Math.max(bad[f.kind]??0,f.most);
    const a=project(path,cum,h.from),b=project(path,cum,h.to);let off=0;
    for(let s=Math.min(a.s,b.s);s<=Math.max(a.s,b.s)&&s<Math.min(a.s,b.s)+150;s+=2){
      const m=at(path,cum,s);let on=null;
      for(const q of G.roadsNear(place.roads,m.x,m.z)){const k=G.sampleRoad(q,m.x,m.z),c=k.direction.x*m.dx+k.direction.z*m.dz;if(k.distance<G.roadHalfWidth(q)&&Math.abs(c)>.94&&(!on||k.distance<on.k.distance))on={q,k,dir:c>0?1:-1}}
      if(!on)continue;
      const n=Math.max(1,L.lanesOn(on.q,on.dir)),left=-on.k.lateral*on.dir;off=Math.max(off,Math.min(...Array.from({length:n},(_,i)=>Math.abs(left-L.laneMiddle(on.q,on.dir,i+1)))));
    }
    return {bad,off};
  };
  let now=r;const gone=[];
  for(const h of asked){
    looked++;
    const less={...now,shifts:now.shifts.filter(q=>q!==h)},w=judged(now,h),o=judged(less,h);
    if(Object.keys(o.bad).some(k=>o.bad[k]>(w.bad[k]??0)+SAME)||o.off>w.off+SAME)continue;
    now=less;gone.push(h);out++;
    console.log(`${r.id}: left ${h.left} from p(${h.from.x},${h.from.z}) to p(${h.to.x},${h.to.z}); from the lane's middle ${w.off.toFixed(2)} m with it, ${o.off.toFixed(2)} without${Object.keys(w.bad).length?`; ${JSON.stringify(w.bad)} -> ${JSON.stringify(o.bad)}`:''}`);
  }
  if(!MEND||!gone.length)continue;
  const f=files.get(r.id);let t=fs.readFileSync(f,'utf8');const same=(a,b)=>Math.abs(Number(a)-b)<1e-9;
  for(const h of gone){
    let hit=0;
    t=t.replace(/\{from:p\(([-\d.]+),\s*([-\d.]+)\),\s*to:p\(([-\d.]+),\s*([-\d.]+)\),\s*left:([-\d.]+)[^}]*\},?/g,(all,a,b,c,d,e)=>!hit&&same(a,h.from.x)&&same(b,h.from.z)&&same(c,h.to.x)&&same(d,h.to.z)&&same(e,h.left)?(hit++,''):all);
    if(!hit)console.log(`${r.id}: not found in ${f}`);
  }
  fs.writeFileSync(f,t.replace(/,(\s*)\]\s*,(\s*\n\s*actors)/,'$1],$2').replace(/\n\s*shifts:\[\s*\],/,''));
}
console.log(`${looked} moves on roads with lanes to choose from, ${out} needless`);
await E.vite.close();process.exit(0);
