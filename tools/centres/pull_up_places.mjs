// Lists the pull-ups that stop too near a junction, at a bus stop or away from the kerb, on a fast road, or where others
// could not pass (pullUpPlace.mjs).
//
//   node tools/centres/pull_up_places.mjs [<route-id> ...] [-v] [--part 1/3]     (no route: every route, the held ones too; -v: the good ones too)
import {createServer} from 'vite';
import {pullUpPlace,pullUpProblems} from './pullUpPlace.mjs';

const args=process.argv.slice(2),pi=args.indexOf('--part'),[part,of]=pi<0?[1,1]:args.splice(pi,2)[1].split('/').map(Number),verbose=args.includes('-v'),ids=args.filter(a=>a!=='-v');
const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true,ws:false},appType:'custom',logLevel:'error'});
const {ALL_ROUTES}=await vite.ssrLoadModule('/src/decision/routes/index.ts');
const {loadScene}=await vite.ssrLoadModule('/tests/unit/decisionDrive.ts');
const {decisionPath}=await vite.ssrLoadModule('/src/decision/plan.ts');
let asked=0,wrong=0;
for(const [i,r] of ALL_ROUTES.entries()){
  if(i%of!==part-1||(ids.length&&!ids.includes(r.id)))continue;
  // (On the car's planned way, as the checker has it: a few seconds a route.)
  const {place,keepClear}=await loadScene(r),path=decisionPath(place,r,keepClear);
  for(const c of r.challenges){
    const at=pullUpPlace(place,c,path);if(!at)continue;
    asked++;const bad=pullUpProblems(place,c,path);if(bad.length)wrong++;
    for(const b of bad)console.log(`${r.id}/${b}`);
    if(verbose)console.log(`  ${r.id}/${c.id}: ${at.road} (${at.mph??'?'} mph), room ${at.room.toFixed(1)} m, kerb ${at.kerb.toFixed(2)} m; ${at.junctions.map(j=>`${j.road} (${j.side}) ${j.gap.toFixed(1)} m`).join(', ')||'no junction near'}${at.busStops[0]?`; bus stop ${at.busStops[0].gap.toFixed(1)} m`:''}`);
  }
}
console.log(`${wrong} of ${asked} pull-ups to put right`);
await vite.close();process.exit(wrong?1:0);
