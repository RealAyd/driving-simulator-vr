// How straight the learner's car stands along its lane where it stops for a question: the heading of the line really driven
// (tests/unit/drivenLine.test.ts) against the road's there. In a junction, waiting to turn, it may already be turning.
//
//   node tools/centres/stands_straight.mjs <route ids|all> --driven <folder> [--most 6] [--part 1/3] [--json file]
//
// And where across its lane it stands: how far its middle is from the lane's middle, and whether a corner of it is over a line of the
// lane. `turn right`: waiting to turn right off a road, how far short of the side road's middle its front is. --json: a line for each stop.
// Several --json files counted together, by kind: node tools/centres/stands_straight.mjs --count <file> <file> ...
import fs from 'node:fs';
import {engine} from './draft/lib.mjs';
/** By kind of stop: how many, over 6 degrees off, and how far from the lane's middle. */
function count(rows){
  const line=(name,v)=>{const m=v.filter(r=>r.across!==null),q=(f)=>{const a=m.map(r=>Math.abs(r.across)).sort((x,y)=>x-y);return a.length?a[Math.floor((a.length-1)*f)].toFixed(2):'-'},sh=v.filter(r=>r.short!==null).map(r=>r.short).sort((x,y)=>x-y);
    console.log(name.padEnd(12),`${v.length} stops; over 6 degrees ${v.filter(r=>r.off>6).length}, over 4 ${v.filter(r=>r.off>4).length}; from the lane's middle, middle / 90% / most ${q(.5)} / ${q(.9)} / ${q(1)} m, over .5 m ${m.filter(r=>Math.abs(r.across)>.5).length}; over a line ${m.filter(r=>r.over>.05).length}${sh.length?`; short of the opening, middle / 90% ${sh[Math.floor((sh.length-1)*.5)].toFixed(1)} / ${sh[Math.floor((sh.length-1)*.9)].toFixed(1)}, within 4 m ${sh.filter(x=>x<=4).length}`:''}`)};
  line('all',rows);for(const k of [...new Set(rows.map(r=>r.kind))].sort())line(k,rows.filter(r=>r.kind===k));
}
if(process.argv.includes('--count')){count(process.argv.slice(process.argv.indexOf('--count')+1).flatMap(f=>fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l))));process.exit(0)}
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},dir=arg('--driven'),MOST=+arg('--most','6'),[part,of]=arg('--part','1/1').split('/').map(Number);
const ids=process.argv.slice(2).filter((a,i,all)=>!a.startsWith('--')&&!['--driven','--most','--part','--json'].includes(all[i-1]));
if(!ids.length||!dir){console.log('node tools/centres/stands_straight.mjs <route ids|all> --driven <folder> [--most 6] [--part 1/3] [--json file]');process.exit(1)}
const out=arg('--json'),rows=[];
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),S0=await E.L('/src/decision/stopLines.ts'),{withStops}=S0,R=await E.L('/src/world/roadLanes.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts'),G=await E.L('/src/world/roadGeometry.ts');
let stops=0,found=0;
for(const written of ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1)){
  const file=`${dir}/${written.id}.json`;if(!fs.existsSync(file))continue;
  const S=await E.loadScene(written),P=S.place,path=E.decisionPath(P,written,S.keepClear),r=withStops(P,written,path),line=JSON.parse(fs.readFileSync(file,'utf8'));const way=new S0.Way(path),lines=S0.linesOn(P,way),points=placeRoutePoints(r,path);let from=0;
  for(const c of r.challenges){
    const done=new Set();
    for(const st of c.stages){
      const pause=c.place[st.id].pause;if(pause.kind!=='stop'||done.has(`${pause.at.x},${pause.at.z}`))continue;done.add(`${pause.at.x},${pause.at.z}`);
      // (The first time the car comes by there after the question before.)
      let best=-1,least=1.6;for(let i=from;i<line.length;i++){const d=Math.hypot(line[i][0]-pause.at.x,line[i][1]-pause.at.z);if(d<least){least=d;best=i}else if(best>=0&&i-best>40)break}
      if(best<0)continue;from=best;stops++;
      const [x,z,h]=line[best],f={x:Math.sin(h),z:-Math.cos(h)};let off=90,on=null;
      for(const road of G.roadsNear(P.roads,x,z)){const s=G.sampleRoad(road,x,z);if(s.distance>G.roadHalfWidth(road)+.3)continue;const a=Math.acos(Math.min(1,Math.abs(s.direction.x*f.x+s.direction.z*f.z)))*180/Math.PI;if(!on||a<off-3||a<off+3&&s.distance<on.s.distance){on={road,s}}off=Math.min(off,a)}
      const at=points.get(pause.at),stand=S0.standFor(P,way,lines,c,st.id,at),row={route:r.id,challenge:c.id,stage:st.id,x,z,off:+off.toFixed(1),kind:stand.line?stand.line.line.kind:stand.opening?'turn right':'elsewhere',across:null,over:null,short:stand.opening?+S0.shortOf(way,at,stand.opening).toFixed(2):null};
      // (Not in a junction, across every lane there is.)
      if(on&&off<30){
        const {road,s}=on,dir=s.direction.x*f.x+s.direction.z*f.z>0?1:-1,n=Math.max(1,R.lanesOn(road,dir)),side=q=>G.sampleRoad(road,q.x,q.z).lateral*-dir,mine=side({x,z});
        const lane=Array.from({length:n},(_,i)=>i+1).sort((a,b)=>Math.abs(R.laneMiddle(road,dir,a)-mine)-Math.abs(R.laneMiddle(road,dir,b)-mine))[0],mid=R.laneMiddle(road,dir,lane),half=n===1?Math.max(road.lanes.width/2,G.roadHalfWidth(road)-mid):road.lanes.width/2;
        const corners=[-2.05,2.05].flatMap(u=>[-.875,.875].map(v=>side({x:x+f.x*u-f.z*v,z:z+f.z*u+f.x*v})));
        row.across=+(mine-mid).toFixed(2);row.over=+Math.max(...corners.map(q=>Math.abs(q-mid)-half)).toFixed(2);row.lanes=n;
      }
      rows.push(row);
      if(off>MOST&&off<90){found++;console.log(`${r.id} ${c.id}/${st.id}: ${off.toFixed(0)} degrees across its lane at (${x.toFixed(1)}, ${z.toFixed(1)}) | ${c.title}`)}
    }
  }
}
console.log(`${stops} stops, ${found} more than ${MOST} degrees off straight`);
if(out)fs.writeFileSync(out,rows.map(r=>JSON.stringify(r)).join('\n')+'\n');
await E.vite.close();process.exit(0);
