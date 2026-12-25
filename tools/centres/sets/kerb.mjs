// The parked cars in the way of sets: what tests/unit/kerbClear.test.ts lists, but for those the car goes by with the room
// the app itself now leaves beside a parked car (src/decision/inLane.ts: .45 m, a hand's width under the 1.35 m that test
// asks for from the middle of the car). Taking those out as well would empty the kerbs: 85 of Goodmayes's 344.
//
//   node tools/centres/sets/kerb.mjs <set ids> [--put]      (--put: writes them into src/decision/kerbClear.json)
import fs from 'node:fs';
import {engine} from '../draft/lib.mjs';

/** Room from the middle of the learner's car, a road user's, someone on foot, to a parked car's side (metres). */
const LEARNER=1.3,USER=1.1,FOOT=.4,MIDDLE=1.2;
const segD=(a,b,p)=>{const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l));return Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z)};
const args=process.argv.slice(2),put=args.includes('--put'),ids=args.filter(a=>!a.startsWith('--')),FILE='src/decision/kerbClear.json';
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{ownWays}=await E.L('/src/actors/ownWays.ts'),kept=JSON.parse(fs.readFileSync(FILE,'utf8'));void ownWays;
let more=0;
for(const id of ids){
  const route=ALL_ROUTES.find(r=>r.id===id);if(!route){console.log(`${id}: no such set`);process.exitCode=1;continue}
  const {place,kerb,furniture}=await E.loadScene(route),taken=[];let left=kerb;
  const inWay=(line,room)=>left.filter(k=>{
    const fx=Math.sin(k.heading),fz=-Math.cos(k.heading),spine=[-1,-.5,0,.5,1].map(t=>({x:k.x+fx*t*(k.halfLength-k.halfWidth),z:k.z+fz*t*(k.halfLength-k.halfWidth)}));
    return line.some((p,i)=>{if(!i)return false;const a=line[i-1];if(Math.min(Math.hypot(a.x-k.x,a.z-k.z),Math.hypot(p.x-k.x,p.z-k.z))>12+Math.hypot(a.x-p.x,a.z-p.z))return false;return segD(a,p,k)<k.halfWidth+MIDDLE||spine.some(q=>segD(a,p,q)<k.halfWidth+room)});
  });
  for(let n=0;n<6;n++){
    const path=E.decisionPath(place,route,[...left,...furniture]),gone=new Set([...inWay(path,LEARNER),...route.actors.flatMap(a=>inWay(a.path,a.kind==='pedestrian'?FOOT:USER))]);
    if(!gone.size)break;for(const k of gone)taken.push([+k.x.toFixed(1),+k.z.toFixed(1)]);left=left.filter(k=>!gone.has(k));
  }
  const had=new Set((kept[route.scene]??[]).map(String)),fresh=taken.filter(p=>!had.has(String(p)));more+=fresh.length;
  console.log(`${id}: ${fresh.length} parked cars in the way${fresh.length?`: ${fresh.map(p=>`(${p})`).join(' ')}`:''}`);
  if(put&&fresh.length)kept[route.scene]=[...(kept[route.scene]??[]),...fresh];
}
if(put&&more)fs.writeFileSync(FILE,`{\n${Object.keys(kept).sort().map(k=>` ${JSON.stringify(k)}:${JSON.stringify(kept[k])}`).join(',\n')}\n}\n`);
await E.vite.close();process.exit(process.exitCode??(put||!more?0:1));
