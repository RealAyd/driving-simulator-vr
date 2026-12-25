// How straight the learner's car stands along its lane where it stops for a question: the heading of the line really driven
// (tests/unit/drivenLine.test.ts) against the road's there. In a junction, waiting to turn, it may already be turning.
//
//   node tools/centres/stands_straight.mjs <route ids|all> --driven <folder> [--most 6] [--part 1/3]
import fs from 'node:fs';
import {engine} from './draft/lib.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},dir=arg('--driven'),MOST=+arg('--most','6'),[part,of]=arg('--part','1/1').split('/').map(Number);
const ids=process.argv.slice(2).filter((a,i,all)=>!a.startsWith('--')&&!['--driven','--most','--part'].includes(all[i-1]));
if(!ids.length||!dir){console.log('node tools/centres/stands_straight.mjs <route ids|all> --driven <folder> [--most 6] [--part 1/3]');process.exit(1)}
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{withStops}=await E.L('/src/decision/stopLines.ts'),G=await E.L('/src/world/roadGeometry.ts');
let stops=0,found=0;
for(const written of ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1)){
  const file=`${dir}/${written.id}.json`;if(!fs.existsSync(file))continue;
  const S=await E.loadScene(written),P=S.place,path=E.decisionPath(P,written,S.keepClear),r=withStops(P,written,path),line=JSON.parse(fs.readFileSync(file,'utf8'));let from=0;
  for(const c of r.challenges){
    const done=new Set();
    for(const st of c.stages){
      const pause=c.place[st.id].pause;if(pause.kind!=='stop'||done.has(`${pause.at.x},${pause.at.z}`))continue;done.add(`${pause.at.x},${pause.at.z}`);
      // (The first time the car comes by there after the question before.)
      let best=-1,least=1.6;for(let i=from;i<line.length;i++){const d=Math.hypot(line[i][0]-pause.at.x,line[i][1]-pause.at.z);if(d<least){least=d;best=i}else if(best>=0&&i-best>40)break}
      if(best<0)continue;from=best;stops++;
      const [x,z,h]=line[best],f={x:Math.sin(h),z:-Math.cos(h)};let off=90;
      for(const road of G.roadsNear(P.roads,x,z)){const s=G.sampleRoad(road,x,z);if(s.distance>G.roadHalfWidth(road)+.3)continue;off=Math.min(off,Math.acos(Math.min(1,Math.abs(s.direction.x*f.x+s.direction.z*f.z)))*180/Math.PI)}
      if(off>MOST&&off<90){found++;console.log(`${r.id} ${c.id}/${st.id}: ${off.toFixed(0)} degrees across its lane at (${x.toFixed(1)}, ${z.toFixed(1)}) | ${c.title}`)}
    }
  }
}
console.log(`${stops} stops, ${found} more than ${MOST} degrees off straight`);
await E.vite.close();process.exit(0);
