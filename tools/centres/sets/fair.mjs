// Whether each question of a set can be seen and answered as it is asked: faults that passed every other check, each found in a set's pictures by a reader.
// All of it from the map and the planned way, before any drive.
//
//   node tools/centres/sets/fair.mjs <set ids, or files of sets>
//
// A line a fault, and at the end the sets with one. `cases.mjs` has an old set for each, with the fault still in it.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {cumOf,at} from '../draft/lib.mjs';
import {asAsked} from '../asked.mjs';

/** From the middle of the learner's car to its nose (metres). */
const NOSE=2.15;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const plain=n=>(n??'').toLowerCase().replace(/^the /,'').replace(/[’']/g,'');
/** Waiting to turn, the car comes on to the road it turns into no further on than this (metres): 8 to 13 mostly, 25 and more where it waited round a bend from it. */
const ROAD_WITHIN=20;
/** The line it waits at is the nearest across its lane, within this of its front (metres). */
const AT_LINE=6;
/** Two of a kind along a straight in one set stop the car at least this far apart (metres). */
const ONE_PLACE=20;
/** Another vehicle turns no further than this (radians) within so many metres: 77 degrees at most in 1,013 paths of the builder's, 114 where it snapped round. */
const SNAP=95*Math.PI/180,STEP=3;
/** Whoever the car waits for at a turn is no further off than this as the app asks it (metres; asked.mjs). Across the oncoming lane: 27 at most in the builder's
 * sets, and at 38 a reader of the pictures could not make it out (Oxford Cowley 3). Out of a side road, elsewhere: 40 at most, seen by the readers. */
const ACROSS_SEEN=35,IN_SIGHT=42;
/** A car pulls up at least this far from the edge of any road that goes across its own (metres; the Highway Code, rule 243), one over 35 degrees from its way. */
const CLEAR_OF=10,ACROSS=Math.sin(35*Math.PI/180);

/** The faults of a set: {challenge,check,text}. `scene`: loadScene's; `path`: the car's planned way (decisionPath). */
export function fair(K,route,scene,path){
  const {place}=scene,{placeRoutePoints}=K.over,app=asAsked(K.over,place,route,path),points=placeRoutePoints(app,path),cum=cumOf(path),out=[],add=(c,check,text)=>out.push({challenge:c.id,check,text});
  const head=s=>{const q=at(path,cum,Math.max(0,Math.min(cum.at(-1),s)));return Math.atan2(q.dx,-q.dz)};
  const {G}=K.over,under=s=>{const p=at(path,cum,s);let best=null;for(const r of G.roadsNear(place.roads,p.x,p.z)){const d=G.sampleRoad(r,p.x,p.z).distance;if(!best||d<best.d)best={d,r}}return best?.r??null};
  for(const c of app.challenges){
    const last=c.place[c.stages.at(-1).id].pause;if(last.kind!=='stop')continue;const s0=points.get(last.at);
    // (Oxford Cowley 3, Irvine 2, Sunderland 2. At lights and roundabouts the line says where it waits.)
    if(/turn|side road/i.test(c.title)&&!/lights|roundabout/i.test(c.title)){
      const own=under(s0),to=/, (?:left|right) (?:at .+ )?(?:into|on to) (.+)$/.exec(c.where)?.[1],named=to&&!/side road|test centre/.test(to)&&plain(to);let s=s0+1;
      while(s<s0+90&&s<cum.at(-1)){const r=under(s);if(r&&r!==own&&(!named||plain(r.name)===named))break;s+=.5}
      if(s-s0>ROAD_WITHIN&&s<s0+90)add(c,'far short of the turn',`waits ${Math.round(s-s0)} m before the road it turns into: that road cannot be seen beside it`);
    }
  }
  // ("At the give way line", where the road has a STOP sign: Oswestry 4, the end of Middleton Road.)
  for(const c of app.challenges)for(const st of c.stages){
    const q=c.place[st.id];if(q.pause.kind!=='stop'||!/give way line/i.test(`${q.state} ${st.explain}`))continue;
    const s=points.get(q.pause.at),p=at(path,cum,s+NOSE),h=head(s);let line=null;
    for(const m of K.controls.junctionMouths(place)){const o=K.controls.mouthPoint(m,0,m.road.oneway?0:m.road.lanes.width/2),d=Math.hypot(o.x-p.x,o.z-p.z);if(d<AT_LINE&&Math.cos(Math.atan2(o.dir.x,-o.dir.z)-h)>.7&&(!line||d<line.d))line={d,kind:m.kind}}
    if(line?.kind==='stop'){add(c,'a STOP line',`${st.id}: "give way line", but the road has a STOP line there`);break}
  }
  // (From either side of the road, 4 m apart: Omagh 3. To a learner the same thing twice.)
  const met=app.challenges.filter(c=>/stepping out|meeting/i.test(c.title)).map(c=>({c,kind:/meeting/i.test(c.title)?'a van':'someone stepping out',p:c.place[c.stages.at(-1).id].pause.at}));
  met.forEach((a,i)=>{const b=met.slice(0,i).find(b=>b.kind===a.kind&&Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z)<ONE_PLACE);if(b)add(a.c,'twice at one place',`${a.kind} again, ${Math.round(Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z))} m from ${b.c.id}`)});
  // (A car or bicycle that turns round on the spot, on to a mini-roundabout: Lerwick 3 and 6.)
  for(const a of route.actors){
    if(a.kind==='pedestrian')continue;const pc=cumOf(a.path);let most=null;
    for(let s=STEP/2;s<pc.at(-1)-STEP/2;s+=.5){const u=at(a.path,pc,s-STEP/2),v=at(a.path,pc,s+STEP/2),t=Math.abs(wrap(Math.atan2(v.dx,-v.dz)-Math.atan2(u.dx,-u.dz)));if(!most||t>most.t)most={t,p:v}}
    const c=route.challenges.find(c=>c.starts.some(s=>s.actor===a.id));if(most?.t>SNAP&&c)add(c,'snaps round',`${a.id} turns ${Math.round(most.t*180/Math.PI)} degrees within ${STEP} m at p(${Math.round(most.p.x)},${Math.round(most.p.z)})`);
  }
  // (In the gap between the two halves of a dual carriageway, the road across without a name and no road's end there. One the map has below its bridge counts too: the picture has them level. Crawley 2, Horsham Road.)
  for(const c of app.challenges){
    const stop=c.place.stopped?.pause.at;if(!stop||!/pull(ing)? up/i.test(c.title))continue;
    const s=points.get(stop),p=at(path,cum,s),host=under(s),wide=host?G.roadHalfWidth(host):4;let near=null;
    for(const r of G.roadsNear(place.roads,p.x,p.z).concat(place.roads.filter(r=>r.centreline.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<60)))){
      if(r===host)continue;
      r.centreline.forEach((b,i)=>{
        const a=r.centreline[i-1];if(!a)return;const l=Math.hypot(b.x-a.x,b.z-a.z);if(l<.05)return;
        const on=q=>({along:(q.x-p.x)*p.dx+(q.z-p.z)*p.dz,right:-(q.x-p.x)*p.dz+(q.z-p.z)*p.dx}),A=on(a),B=on(b),across=Math.abs(B.right-A.right)/l;if(across<ACROSS)return;
        // (As much of it as lies on the road the car is on.)
        for(let t=0;t<=1;t+=Math.min(1,.5/l)){const right=A.right+(B.right-A.right)*t;if(Math.abs(right)>wide+1)continue;const gap=Math.max(0,Math.abs(A.along+(B.along-A.along)*t)-G.roadHalfWidth(r)/across-NOSE);if(!near||gap<near.gap)near={gap,name:r.name??'a road without a name'}}
      });
    }
    if(near&&near.gap<CLEAR_OF)add(c,'pulls up at a junction',`stops ${near.gap.toFixed(1)} m from the edge of ${near.name}, which goes across`);
  }
  // (A right turn asked with the car it waits for a speck far up the road: Bedford 3, Lowestoft 5, Oxford Cowley 3.)
  for(const c of app.challenges){
    const st=c.stages[0],q=c.place[st.id];if(!q.when||q.pause.kind!=='stop'||st.safe==='go'||!/turn|roundabout/i.test(c.title))continue;
    const a=route.actors.find(a=>a.id===q.when.actor),p=at(path,cum,points.get(q.pause.at)),d=Math.hypot(q.when.at.x-p.x,q.when.at.z-p.z);
    if(a&&a.kind!=='pedestrian'&&d>(/across oncoming/i.test(c.title)?ACROSS_SEEN:IN_SIGHT))add(c,'too far off',`${st.id}: ${a.id} is ${Math.round(d)} m off as it is asked`);
  }
  return out;
}

// (Not waited for here: judge.mjs takes this file in as well.)
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)look(process.argv.slice(2));
async function look(ids){
  if(!ids.length){console.log('node tools/centres/sets/fair.mjs <set ids, or files of sets>');process.exit(2)}
  const {setEngine}=await import('./engine.mjs'),{judgeKit}=await import('./judge.mjs'),E=await setEngine(),K=await judgeKit(E),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts');let n=0;
  for(const id of ids){
    const r=id.endsWith('.json')?K.route(JSON.parse(fs.readFileSync(id,'utf8'))):ALL_ROUTES.find(q=>q.id===id);if(!r){console.log(`${id}: no such set`);n++;continue}
    const scene=await E.loadScene(r),path=E.decisionPath(scene.place,r,scene.keepClear),l=path?fair(K.clearKit,r,scene,path):[{challenge:'-',check:'plan',text:'no way'}];
    for(const f of l)console.log(`${id} ${f.challenge} [${f.check}] ${f.text}`);if(l.length)n++;
  }
  console.log(`${ids.length} sets, ${n} with a fault`);process.exit(n?1:0);
}
