// Keep-left bollards on the splitters of roundabouts (src/world/roundaboutLayout.ts), at every place:
//   node tools/centres/bollard_signs.mjs [scene ids] [--part=1/3] [--list] [--ways]
// at the nose, further back (one in the way of a car at the nose), or none (nowhere clear in the hatching).
// --ways: also how near the learner's way and the road users' come to those further back (slow: whole scenes).
import {engine} from './draft/lib.mjs';
const args=process.argv.slice(2),ids=args.filter(a=>!a.startsWith('--')),[k,n]=(args.find(a=>a.startsWith('--part='))?.slice(7)??'1/1').split('/').map(Number);
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{layoutRoundabouts,standingBollards}=await E.L('/src/world/roundaboutLayout.ts');
const {kerbClear}=await E.L('/src/decision/kerbClear.ts'),{gatherRound}=await E.L('/src/decision/gather.ts'),{segDistance}=await E.L('/tests/unit/decisionDrive.ts');
const near=(way,p)=>way.reduce((m,q,i)=>i?Math.min(m,segDistance(way[i-1],q,p)):m,Infinity);
const sum={scenes:0,bollards:0,back:0,none:0,scenesBack:0,scenesNone:0};
for(const id of (ids.length?ids:[...new Set(ALL_ROUTES.map(r=>r.scene))]).filter((_,i)=>i%n===k-1)){
  const routes=ALL_ROUTES.filter(r=>r.scene===id),place=E.loadRoads(routes[0]);
  place.kerbClear=kerbClear(id);const g=gatherRound(routes);if(g)place.gather=g;
  const all=layoutRoundabouts(place).bollards,standing=new Map(standingBollards(place).map(b=>[b.id,b]));
  const back=all.filter(b=>standing.has(b.id)&&standing.get(b.id)!==b).map(b=>standing.get(b.id)),none=all.filter(b=>!standing.has(b.id));
  sum.scenes++;sum.bollards+=all.length;sum.back+=back.length;sum.none+=none.length;if(back.length)sum.scenesBack++;if(none.length)sum.scenesNone++;
  if(args.includes('--ways')&&back.length){
    const full=await E.loadScene(routes[0]),ways=routes.map(r=>E.decisionPath(full.place,r,full.keepClear)).filter(Boolean),users=routes.flatMap(r=>r.actors.filter(a=>a.kind!=='pedestrian').map(a=>a.path));
    for(const b of back)console.log(id,b.id,`${b.at.x.toFixed(1)},${b.at.z.toFixed(1)}`,`learner ${Math.min(...ways.map(w=>near(w,b.at))).toFixed(2)}`,`users ${Math.min(...users.map(w=>near(w,b.at))).toFixed(2)}`);
  }
  if(args.includes('--list'))for(const b of none)console.log(id,b.id,`${b.at.x.toFixed(1)},${b.at.z.toFixed(1)}`,'none');
}
console.log(JSON.stringify(sum));
await E.vite.close();process.exit(0);
