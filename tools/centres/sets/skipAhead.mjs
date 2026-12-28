// Whether "Skip ahead" can put the learner's car down on one of the set's own road users, still on its way from the question just answered (Birmingham Kingstanding 5 as it
// first was: the red car, 12 s after the answer, where the car is put). By the way as it is planned, so in seconds: without everyday traffic the learner is always too near
// by then for it to show, and with it only a drive that watches the place without pressing finds it (list 01, 28 December 2026).
import fs from 'node:fs';
import {cumOf,at} from '../draft/lib.mjs';

/** Places the plan names and drives have shown clear, the button watched all the while: {set, scenario, planned, nearest, on}. `nearest`: the least distance of the set's road
 * users from where the car would be put, while the button is there (metres); `on`: the commit driven. It holds only as long as the plan says the same (`planned`): changed, the set is driven again. */
const DRIVEN=JSON.parse(fs.readFileSync(new URL('./skipDriven.json',import.meta.url),'utf8'));

/** As src/decision/runner.ts has them: over SKIP_MIN to go before it is offered (metres), set down so far before the next question comes in hand, or before the end of the way
 * (END_SHORT of which is not driven); a question is in hand to so far past its end. */
const SKIP_MIN=80,SKIP_LEAD=30,SKIP_END=70,QUIET_BEFORE=150,END_SHORT=12,IN_HAND=5;
/** Nearer than this to where the car is put (its middle, and AHEAD of it; metres), it is on it; within these seconds of the first and the last moment it can be pressed. */
const ON=5,AHEAD=3,BEFORE=4,AFTER=5;
/** Seconds to go so far from a standstill: 16 m in 4 s, then 9 m/s. */
const takes=m=>m<16?Math.sqrt(Math.max(0,m)):4+(m-16)/9;

/** `route`: as the app has it (withStops); `points`: placeRoutePoints. A line for each: {challenge,actor,text}. */
export function setDownOn(route,path,points){
  const cum=cumOf(path),out=[],C=route.challenges,S=p=>points.get(p);
  for(const [i,c] of C.entries()){
    const next=C[i+1],to=next?Math.min(S(next.instructAt)-QUIET_BEFORE,...next.starts.map(q=>S(q.at)))-SKIP_LEAD:cum.at(-1)-END_SHORT-SKIP_END,from=S(c.quietUntil??c.endAt)+IN_HAND;
    if(!(to-from>SKIP_MIN))continue;
    const spots=[at(path,cum,to),at(path,cum,Math.min(cum.at(-1),to+AHEAD))];
    for(const a of route.actors){
      // (A move-off's passer is set going by the pull-up before it: its moment is looked for in every question since the one that starts it. One that parks stays there.)
      const first=C.findIndex(q=>q.starts.some(s=>s.actor===a.id));if(a.parks||first<0||first>i)continue;
      const last=C.slice(first,i+1).flatMap(q=>q.stages.map(s=>({when:q.place[s.id].when,stands:S(q.place[q.stages.at(-1).id].pause.at)}))).filter(w=>w.when?.actor===a.id).at(-1);if(!last)continue;
      // (Both counted from that question, not from the one before the skip: it may be a later one, and the other long gone.)
      const {when,stands}=last,soonest=takes(from-stands),until=takes(to-SKIP_MIN-stands);
      const along=[0];for(let j=1;j<a.path.length;j++)along.push(along[j-1]+Math.hypot(a.path[j].x-a.path[j-1].x,a.path[j].z-a.path[j-1].z));
      const near=p=>a.path.reduce((b,q,j)=>{const d=Math.hypot(q.x-p.x,q.z-p.z);return d<b.d?{d,j}:b},{d:Infinity,j:0}),there=spots.map(near).sort((x,y)=>x.d-y.d)[0],secs=(along[there.j]-along[near(when.at).j])/a.speed;
      if(there.d<ON&&secs>soonest-BEFORE&&secs-until<AFTER)out.push({challenge:c.id,actor:a.id,planned:`${there.d.toFixed(1)} m, ${secs.toFixed(0)} s`,text:`${a.id} is ${there.d.toFixed(1)} m from where Skip ahead puts the car p(${spots[0].x.toFixed(1)},${spots[0].z.toFixed(1)}), ${secs.toFixed(0)} s after the question (it can be pressed from ${soonest.toFixed(0)} to ${until.toFixed(0)} s)`});
    }
  }
  return out;
}

/** The same for one set, `K`: judgeKit's. One that drives have shown clear has `driven`, and is no fault. */
export function skipOn(K,route,place,path){
  const app=K.withStops(place,route,path);
  return setDownOn(app,path,K.overKit.placeRoutePoints(app,path)).map(f=>{const driven=DRIVEN.find(d=>d.set===route.id&&d.scenario===f.challenge&&d.planned===f.planned);return driven?{...f,driven}:f});
}
/** As a line: what is known of one that is no fault. */
export const sayDriven=f=>`${f.challenge} [skip ahead] planned ${f.planned}; driven on ${f.driven.on}: never nearer than ${f.driven.nearest} m`;
