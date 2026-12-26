// Questions asked with the car stopped on a roundabout: past the line it goes on by, or its nose on the circle; and give way lines drawn
// across a circle. Changes nothing.
//
//   node tools/centres/on_the_circle.mjs <route ids|all> [--part 1/3] [--json file]
//
// Mini-roundabouts are counted apart: the car's front past the line, or within the circle. One waiting there as its words say (on the
// roundabout, at its lights) is marked `said`. The ways are planned with what is parked, as the app plans them.
import fs from 'node:fs';
import {engine} from './draft/lib.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},[part,of]=arg('--part','1/1').split('/').map(Number),out=arg('--json');
const ids=process.argv.slice(2).filter((a,i,all)=>!a.startsWith('--')&&!['--part','--json'].includes(all[i-1]));
if(!ids.length){console.log('node tools/centres/on_the_circle.mjs <route ids|all> [--part 1/3] [--json file]');process.exit(1)}
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),S=await E.L('/src/decision/stopLines.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts'),J=await E.L('/src/world/junctionControls.ts'),{roundaboutRings}=await E.L('/src/world/roundabouts.ts'),G=await E.L('/src/world/roadGeometry.ts');
const rows=[];let sets=0,stops=0;
for(const w of ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1)){
  sets++;
  const sc=await E.loadScene(w),P=sc.place,path=E.decisionPath(P,w,sc.keepClear);if(!path)continue;
  const r=S.withStops(P,w,path),way=new S.Way(path),lines=S.linesOn(P,way),points=placeRoutePoints(r,path),rings=roundaboutRings(P);
  for(const m of J.junctionMouths(P))if(m.edge?.length!==0&&rings.some(g=>g.roads.has(m.road)))rows.push({route:w.id,kind:'line across a circle',line:m.id,...at(J.mouthPoint(m,0,0))});
  for(const c of r.challenges){
    const done=new Set();
    for(const st of c.stages){
      const p=c.place[st.id];if(p.pause.kind!=='stop')continue;
      const s=points.get(p.pause.at),k=s.toFixed(1);if(done.has(k))continue;done.add(k);stops++;
      const nose=way.front(s),said=/\bon the roundabout|\bon it\b|round the island|lights/i.test(p.state);
      const ring=rings.find(g=>nose.some(q=>[...g.roads].some(o=>{const e=G.sampleRoad(o,q.x,q.z);return e.distance<G.roadHalfWidth(o)-.1})));
      const mini=P.junctions.find(j=>!rings.some(g=>Math.hypot(g.position.x-j.position.x,g.position.z-j.position.z)<5)&&nose.some(q=>Math.hypot(q.x-j.position.x,q.z-j.position.z)<j.radius-.1));
      // (The line it goes on by: the last give way or mini line before the circle, just behind the car's nose.)
      const past=lines.find(l=>['give-way','mini','roundabout'].includes(l.line.kind)&&S.behind(way,s,l.line)<-.05&&l.s>s-8&&l.s<=s+2.05
        &&(l.line.kind!=='give-way'||rings.some(g=>Math.hypot(g.position.x-l.line.at.x,g.position.z-l.line.at.z)<g.reach+18)));
      if(ring||mini||past)rows.push({route:w.id,kind:mini||past?.line.kind==='mini'?'mini-roundabout':'roundabout',challenge:c.id,stage:st.id,nose:!!(ring||mini),past:past?+(-S.behind(way,s,past.line)).toFixed(1):null,said,...at(way.at(s)),state:p.state});
    }
  }
}
function at(p){return {x:+p.x.toFixed(1),z:+p.z.toFixed(1)}}
for(const r of rows)console.log(r.kind,'|',r.route,r.challenge?`${r.challenge}/${r.stage}`:r.line,`(${r.x}, ${r.z})`,r.nose?'nose on the circle':'',r.past?`${r.past} m past the line`:'',r.said?'said':'',r.state??'');
console.log(`${sets} sets, ${stops} stops:`,['roundabout','mini-roundabout','line across a circle'].map(k=>`${k} ${rows.filter(r=>r.kind===k).length}`).join(', '));
if(out)fs.writeFileSync(out,rows.map(r=>JSON.stringify(r)).join('\n')+'\n');
await E.vite.close();process.exit(0);
