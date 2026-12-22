// Works out, for every pause that waits for a road user, whether the learner can see it: a quick screen of many routes
// (seconds each), for pause_pictures.mjs to look at properly (minutes each). It knows buildings, the panel and distance,
// not parked cars, trees or signs.
//
//   node tools/centres/pause_views.mjs [<route-id> ...] [-v]     (no route: every route; -v: the good ones too)
//
// SUSPECT: hidden or too small in the first view, or out of it, and no look the pause offers shows it either.
// note: out of the first view, but a look (or the app's marker) leads to it.
import {createServer} from 'vite';
import {fromSeat,shows,unseen} from './pauseFrame.mjs';
import {SMALLEST} from './pausePicture.mjs';

const args=process.argv.slice(2),verbose=args.includes('-v'),ids=args.filter(a=>a!=='-v');
const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true,ws:false},appType:'custom',logLevel:'error'});
const {DECISION_ROUTES}=await vite.ssrLoadModule('/src/decision/routes/index.ts');
const {loadScene}=await vite.ssrLoadModule('/tests/unit/decisionDrive.ts');
const {decisionPath}=await vite.ssrLoadModule('/src/decision/plan.ts');
const {withPassedTraffic}=await vite.ssrLoadModule('/src/decision/passing.ts');
const {ACTION_LOOK}=await vite.ssrLoadModule('/src/decision/actions.ts');
/** The direction of a line of points nearest p, going the way of `way` where given (a loop passes a place twice). */
function heading(line,p,way){let best=null;for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],dx=b.x-a.x,dz=b.z-a.z;if(way&&dx*way.x+dz*way.z<0)continue;const l=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l)),d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);if(!best||d<best.d-.01)best={d,h:Math.atan2(dx,-dz)}}return best.h}
const TURN={right:67,left:-67};let suspects=0,notes=0,pauses=0;
for(const r of DECISION_ROUTES){
  if(ids.length&&!ids.includes(r.id))continue;
  const {place,keepClear}=await loadScene(r),path=decisionPath(place,r,keepClear),driven=withPassedTraffic(r,()=>1,path);
  for(const c of driven.challenges)for(const st of c.stages){
    const pl=c.place[st.id],actor=pl?.when&&st.safe!=='go'?driven.actors.find(a=>a.id===pl.when.actor):null;if(!actor)continue;
    pauses++;
    const at=pl.pause.at,way={x:at.x-c.instructAt.x,z:at.z-c.instructAt.z},near=Math.hypot(way.x,way.z)<60?way:null,kind=actor.kind??'car';
    const car={x:at.x,z:at.z,heading:heading(path,at,near)},user={x:pl.when.at.x,z:pl.when.at.z,heading:heading(actor.path,pl.when.at)},h=shows(place,car,user,kind,pl.frame,pl.panel??'left',0),far=`${actor.name}, ${Math.round(Math.hypot(user.x-car.x,user.z-car.z))} m off`;
    if(h>=SMALLEST[kind]){if(verbose)console.log(`ok      ${r.id} ${c.id}/${st.id}: ${far}`);continue}
    const why=h?`too small in the first view (${Math.round(h)} px)`:unseen(place,car,user,kind,pl.frame,pl.panel??'left')==='hidden'?'behind a building in the first view':'outside the first view';
    // (Behind the car: the mirrors and the shoulder check show it.)
    const behind=(user.x-car.x)*Math.sin(car.heading)-(user.z-car.z)*Math.cos(car.heading)<-2;
    const looks=[...new Set(st.buttons.map(b=>ACTION_LOOK[b]).filter(Boolean))],by=looks.find(l=>TURN[l]!==undefined&&fromSeat(place,car,user,kind,TURN[l])>=SMALLEST[kind])??(behind?looks.find(l=>/shoulder|door|interior/.test(l)):undefined);
    if(by){notes++;console.log(`note    ${r.id} ${c.id}/${st.id}: ${far}: ${why}; ${by} shows it`)}
    // (A vehicle out of the first view: the app's marker points to it. Photographed, these were never faults.)
    else if(kind!=='pedestrian'&&/^outside/.test(why)){notes++;console.log(`note    ${r.id} ${c.id}/${st.id}: ${far}: ${why}; only the marker leads to it`)}
    else{suspects++;console.log(`SUSPECT ${r.id} ${c.id}/${st.id}: ${far}: ${why}, and no look shows it`)}
  }
}
console.log(`${pauses} pauses with a road user to wait for: ${pauses-notes-suspects} in the first view, ${notes} notes, ${suspects} suspects`);
await vite.close();process.exit(suspects?1:0);
