// Lights the learner's car would go through at red: every line of a set of lights on every route's way, and whether the car takes it
// for its own (runner.ts lightLine) in time to stop, 25 m or more before it (or from where the way begins). Changes nothing.
//
//   node tools/centres/reds_seen.mjs <route ids|all> [--part 1/3]
//
// A line a route with some it does not see; exit code 1 if there is any. All of them: about five minutes in three parts.
import {engine,cumOf,at} from './draft/lib.mjs';
const arg=n=>{const i=process.argv.indexOf(n);return i<0?undefined:process.argv[i+1]},[part,of]=(arg('--part')??'1/1').split('/').map(Number);
const ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&a!==arg('--part')).flatMap(a=>a.split(','));
if(!ids.length){console.log('node tools/centres/reds_seen.mjs <route ids|all> [--part 1/3]');process.exit(1)}
/** Seen this far before its line at least (metres); a way goes over a line this much along the way it faces (cosine), and within this of its road's edge. */
const BEFORE=25,ALONG=.5,EDGE=1;
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{lightLine}=await E.L('/src/decision/runner.ts'),{roadHalfWidth,roadsNear,sampleRoad}=await E.L('/src/world/roadGeometry.ts');
const routes=ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1);let lines=0,missed=0;
for(const r of routes){
  const place=E.loadRoads(r),path=E.decisionPath(place,r,[]);if(!path)continue;
  const cum=cumOf(path),end=cum.at(-1),out=[];
  for(const st of new E.TrafficSignals(place).stops){
    const fx=Math.sin(st.heading),fz=-Math.cos(st.heading),on=p=>(p.x-st.x)*fx+(p.z-st.z)*fz,half=roadHalfWidth(st.road)+EDGE;
    let p=at(path,cum,0);
    for(let s=.5;s<=end;s+=.5){
      const q=at(path,cum,s),before=on(p),now=on(q),side=Math.abs((q.x-st.x)*fz-(q.z-st.z)*fx),d=(q.x-p.x)*fx+(q.z-p.z)*fz;p=q;
      if(!(before<0&&now>=0)||side>half||d<.5*ALONG)continue;
      // (Off the line's own road, on another beside it that has no line there: Tottenham 2, The Roundway.)
      if(side>half-EDGE&&roadsNear(place.roads,q.x,q.z).some(o=>{const k=sampleRoad(o,q.x,q.z);return o!==st.road&&k.distance<roadHalfWidth(o)-1&&Math.abs(k.direction.x*fx+k.direction.z*fz)>.9}))continue;
      lines++;
      let seen=false;
      for(let back=Math.min(s,BEFORE);back<=Math.min(s,BEFORE+15)&&!seen;back+=1){const l=lightLine(k=>at(path,cum,Math.max(0,Math.min(end,s-back+k))),st);seen=l!==null&&Math.abs(l-back)<6}
      if(!seen){missed++;out.push(`${st.id} at ${Math.round(s)} m, ${Math.hypot(q.x-st.lane.x,q.z-st.lane.z).toFixed(1)} m off its lanes' middle`)}
    }
  }
  if(out.length)console.log(`${r.id}: ${out.join('; ')}`);
}
console.log(`${routes.length} routes, ${lines} lines at lights, ${missed} not seen in time`);
await E.vite.close();process.exit(missed?1:0);
