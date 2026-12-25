// node alone.mjs <route-id> <challenge-id> : one challenge driven on its own, as decisionDrive.alone.test.ts does, with where the car ended and what held it.
import {engine} from './lib.mjs';
const [id,cid]=process.argv.slice(2),E=await engine();
const {ALL_ROUTES:DECISION_ROUTES}=await E.L('/src/decision/routes/index.ts');const {drive,loadScene}=await E.L('/tests/unit/decisionDrive.ts');const {withPassedTraffic}=await E.L('/src/decision/passing.ts'),{withStops}=await E.L('/src/decision/stopLines.ts');
const a=DECISION_ROUTES.find(r=>r.id===id),{place,keepClear}=await loadScene(a),path=E.decisionPath(place,a,keepClear),route=withPassedTraffic(withStops(place,a,path),()=>1,path);
const r=await drive({},route.challenges.findIndex(c=>c.id===cid),0,undefined,route);
console.log('closest',r.closest.toFixed(2),r.closestWho);console.log(cid,'result',!!r.result,'pauses',r.pauses.map(p=>p.at.stage.id).join(','),'held by',r.heldBy,'car',r.car.position.x.toFixed(1),r.car.position.z.toFixed(1),'fixed',r.fixedHits.join(';'),'off',r.offAt.slice(0,2).join(';'),'final',JSON.stringify(r.final));
await E.vite.close();process.exit(0);
