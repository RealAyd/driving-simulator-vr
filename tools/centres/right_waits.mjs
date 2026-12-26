// The right turns off a road where the car waits well short of the side road, and what stands in the way of waiting further forward: it
// would be turned already, over the line between the two ways, on a crossing or its zig-zags, or too near a road user of the scenario that
// goes by. As the app has it (src/decision/stopLines.ts), with parked cars. Changes nothing.
//
//   node tools/centres/right_waits.mjs <route ids|all> [--over 5] [--part 1/3] [--parked dir]
//
// --parked: what stands beside each route's roads, as car_line.mjs --kept wrote it to that folder (four times quicker).
import fs from 'node:fs';
import {engine} from './draft/lib.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},OVER=+arg('--over','5'),parked=arg('--parked'),[part,of]=arg('--part','1/1').split('/').map(Number);
const ids=process.argv.slice(2).filter((a,i,all)=>!a.startsWith('--')&&!['--over','--part','--parked'].includes(all[i-1]));
if(!ids.length){console.log('node tools/centres/right_waits.mjs <route ids|all> [--over 5] [--part 1/3] [--parked dir]');process.exit(1)}
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),S=await E.L('/src/decision/stopLines.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts');
let turns=0,found=0;
for(const r of ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1)){
  const place=E.loadRoads(r),beside=parked?JSON.parse(fs.readFileSync(`${parked}/${r.id}.json`,'utf8')):(await E.loadScene(r)).keepClear,path=E.decisionPath(place,r,beside);
  if(!path)continue;
  const way=new S.Way(path),lines=S.linesOn(place,way),app=S.withStops(place,r,path),was=placeRoutePoints(r,path),now=placeRoutePoints(app,path);
  for(const [n,c] of r.challenges.entries()){
    const done=new Set();
    for(const st of c.stages){
      const pl=c.place[st.id];if(pl.pause.kind!=='stop')continue;
      const a=was.get(pl.pause.at),s=now.get(app.challenges[n].place[st.id].pause.at),to=S.standFor(place,way,lines,c,st.id,a);
      if(!to.opening||done.has(s.toFixed(1)))continue;
      done.add(s.toFixed(1));turns++;
      const o=to.opening,short=S.shortOf(way,s,o);if(short<=OVER)continue;
      found++;
      const users=r.actors.filter(u=>!u.yields&&u.kind!=='bus'&&c.starts.some(q=>q.actor===u.id));
      const p=way.at(s);console.log(`${r.id} ${c.id}/${st.id}: ${short.toFixed(1)} m short, at p(${p.x.toFixed(1)},${p.z.toFixed(1)}), into ${o.road.name??o.road.id}`);
      for(let d=0;d<=short+1;d+=1){
        const k=s+d,f=way.dir(k),askew=Math.atan2(o.dir.x*f.z-o.dir.z*f.x,o.dir.x*f.x+o.dir.z*f.z)*180/Math.PI,over=Math.max(...way.front(k).map(q=>(q.x-o.at.x)*-o.dir.z+(q.z-o.at.z)*o.dir.x))-o.side;
        const no=[Math.abs(askew)>5.7&&`turned ${askew.toFixed(0)} degrees`,over>0&&`${over.toFixed(1)} m over the middle`,S.onWalk(way,lines,k,false)?'on a crossing':S.onWalk(way,lines,k,true)&&'on zig-zags',...users.map(u=>{const g=S.passes(way,k,u);return g<.5&&`${u.id} ${g.toFixed(1)} m away`})].filter(Boolean);
        console.log(`  ${String(d).padStart(2)} m on, ${S.shortOf(way,k,o).toFixed(1)} short: ${no.join(', ')||'clear'}`);
      }
    }
  }
}
console.log(`${turns} waits to turn right off a road, ${found} more than ${OVER} m short`);
await E.vite.close();process.exit(0);
