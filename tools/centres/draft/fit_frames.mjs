// node fit_frames.mjs <spec.json> [...] : for each pause that waits for a road user, the camera that shows it (../pauseFrame.mjs), as the app
// drives the route. Writes `view` into the spec where the usual camera does not; run gen.mjs again after it.
import fs from 'node:fs';
import {engine,cumOf,at,project} from './lib.mjs';
import {frameFor,shows} from '../pauseFrame.mjs';
const E=await engine();const {ALL_ROUTES:DECISION_ROUTES}=await E.L('/src/decision/routes/index.ts');const {withPassedTraffic}=await E.L('/src/decision/passing.ts'),{withStops}=await E.L('/src/decision/stopLines.ts');
for(const file of process.argv.slice(2)){
  const spec=JSON.parse(fs.readFileSync(file,'utf8')),r=DECISION_ROUTES.find(x=>x.id===spec.id),{place,keepClear}=await E.loadScene(r),path=E.decisionPath(place,r,keepClear),cum=cumOf(path);
  const driven=withPassedTraffic(withStops(place,r,path),()=>1,path);let from=0;
  for(const c of driven.challenges){
    const i0=project(path,cum,c.instructAt,from,cum.at(-1)).s;from=Math.max(0,i0-40);
    const st=c.stages.find(s=>c.place[s.id].when&&s.safe!=='go');if(!st)continue;
    const pl=c.place[st.id],q=project(path,cum,pl.pause.at,from,from+500),t=at(path,cum,q.s),car={x:pl.pause.at.x,z:pl.pause.at.z,heading:Math.atan2(t.dx,-t.dz)};
    const actor=driven.actors.find(a=>a.id===pl.when.actor),ac=cumOf(actor.path),o=at(actor.path,ac,project(actor.path,ac,pl.when.at).s),kind=actor.kind??'car',user={x:pl.when.at.x,z:pl.when.at.z,heading:Math.atan2(o.dx,-o.dz)};
    const panel=pl.panel??'left',was=shows(place,car,user,kind,pl.frame,panel),f=frameFor(place,car,user,kind,pl.frame,panel),now=shows(place,car,user,kind,f,panel);
    console.log(`${spec.id} ${c.id}/${st.id}: ${actor.name} ${Math.round(Math.hypot(user.x-car.x,user.z-car.z))} m off; ${JSON.stringify(pl.frame)} shows ${Math.round(was)} px${f===pl.frame?'':`; ${JSON.stringify(f)} shows ${Math.round(now)} px`}${now?'':'  NO CAMERA SHOWS IT'}`);
    if(f!==pl.frame)spec.challenges.find(x=>x.id===c.id).view=f;
  }
  fs.writeFileSync(file,JSON.stringify(spec,null,1));
}
await E.vite.close();process.exit(0);
