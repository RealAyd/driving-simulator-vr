import {beforeGoing,type Stage} from './assess';
import type {Vec2} from '../contracts';
import type {ChallengeDef,DecisionRoute} from './route';
import {metresToMeet,samples} from './gap';

/** How often a give way's traffic has already passed by the time the car reaches the line. */
export const PASSED_CHANCE=1/3;
/** And how often nobody comes as the car comes up behind a bus at its stop: passing it at once is as much the lesson as waiting is. */
export const CLEAR_BY_BUS=1/2;

/** How far on from where it was depicted the road user is when the car waits for it, of the way to where it has gone by. */
export const SOONER=0.3;
/** How near the car's line (metres) the road user waited for can be put. */
export const KEEP_CLEAR=12;
/** The least time (seconds at its speed) the road user waited for is put from reaching the car's way: still to come,
 * not alongside or gone on ahead of it. */
export const STILL_TO_COME=1.5;
/** How much of the car's way on from its line (metres) the road user's reaching it is measured on. */
const WAY_AHEAD=35;

/** Metres along a path to the point on it nearest `q`. */
function along(path:readonly Vec2[],q:Vec2):number{
  let best=Infinity,at=0,run=0;
  for(let i=1;i<path.length;i++){
    const a=path[i-1]!,b=path[i]!,dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||1e-9;
    const t=Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.z-a.z)*dz)/(len*len))),d=Math.hypot(a.x+dx*t-q.x,a.z+dz*t-q.z);
    if(d<best){best=d;at=run+t*len}
    run+=len;
  }
  return at;
}

/** The point `s` metres along a path. */
export function pointAt(path:readonly Vec2[],s:number):Vec2{
  for(let i=1;i<path.length;i++){
    const a=path[i-1]!,b=path[i]!,len=Math.hypot(b.x-a.x,b.z-a.z);
    if(s<=len){const t=len?s/len:0;return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}}
    s-=len;
  }
  return path[path.length-1]!;
}

/**
 * Where a give way waits for a road user that then goes by (a stage that asks to wait, followed by one that asks to
 * go once it has passed), the stage that asks to wait. Null where the challenge has none.
 */
export function passingStage(c:ChallengeDef):{wait:Stage;clear:Stage}|null{
  for(const wait of c.stages){
    if(wait.safe!=='wait'||!c.place[wait.id]?.when)continue;
    const to=wait.next.wait??wait.next.go;
    if(!to||(wait.next.go&&wait.next.go!==to))continue;
    const clear=c.stages.find(s=>s.id===to);
    if(clear?.safe==='go'&&c.place[clear.id]?.when&&c.place[clear.id]!.pause.kind===c.place[wait.id]!.pause.kind)return {wait,clear};
  }
  return null;
}

/** A stopped bus with nobody coming the other way: the question as the car comes up behind it is to pass now. */
function laneClear(c:ChallengeDef):ChallengeDef{
  const wait=c.stages[0]!,clear=c.stages[1]!,{when:_,...place}=c.place[wait.id]!;
  return {...c,stages:[{...clear,id:wait.id}],place:{[wait.id]:place},starts:c.starts.filter(s=>s.actor===c.passes),passed:true};
}

/**
 * The route as it is driven this time (where traffic is waited for, it is closer in than depicted, SOONER): at some give ways the road user has already gone by when the car reaches the
 * line (as on a real drive, traffic is not always there), and the right decision is to go, not to wait. The stage
 * that asked to wait is asked with the road user gone by: everything else in it (mirrors, signal, looks) as before,
 * going is now right and waiting is undue hesitation, as the stage after it (the road user gone by) has it, and going
 * takes the looks that stage asks for: pulling out without one was marked as nothing wrong.
 */
export function withPassedTraffic(route:DecisionRoute,random:()=>number=Math.random,way?:readonly Vec2[]|null):DecisionRoute{
  let changed=false;
  const challenges=route.challenges.map((c):ChallengeDef=>{
    if(c.passes){
      if(random()>=CLEAR_BY_BUS)return c;
      changed=true;
      return laneClear(c);
    }
    const found=passingStage(c);
    if(!found||!found.wait.go||!found.wait.wait)return c;
    if(random()>=PASSED_CHANCE){
      // (Waited for: asked with the road user closer in, so waiting is plainly right, not undue hesitation.)
      const w=c.place[found.wait.id]!.when!,g=c.place[found.clear.id]!.when!,actor=route.actors.find(a=>a.id===w.actor),path=actor?.path;
      if(!path||!way)return c;
      const from=along(path,w.at),to=along(path,g.at);
      if(to<=from)return c;
      // (Still to come when the car is there: at least STILL_TO_COME from reaching the car's way, measured along the way the
      // car drives on from its line. A fixed share of the way to where it has gone by took a car joining the road just
      // ahead of the car, or going on past the junction, beyond it: it looked gone by, and going was marked dangerous:
      // Bredbury 1, the Interchange roundabout and leaving the test centre.)
      const line=c.place[found.wait.id]!.pause.at,ls=along(way,line),meets=metresToMeet(samples(way,ls,ls+WAY_AHEAD),path,from);
      if(meets===null)return c;
      const most=from+meets-actor!.speed*STILL_TO_COME;
      // (No nearer the car's line than KEEP_CLEAR, nor than it was: held short of its point for a car still coming, it
      // would stand in the car's way, each waiting for the other.)
      const off=(q:Vec2)=>Math.hypot(q.x-line.x,q.z-line.z),least=Math.min(KEEP_CLEAR,off(w.at));
      const s=(f:number)=>Math.min(from+(to-from)*f,most);
      let f=SOONER,at=pointAt(path,s(f));
      while(f>0&&off(at)<least){f-=.05;at=pointAt(path,s(Math.max(0,f)))}
      if(f<=0||s(Math.max(0,f))-from<1)return c;
      changed=true;
      return {...c,place:{...c.place,[found.wait.id]:{...c.place[found.wait.id]!,when:{...w,at}}}};
    }
    changed=true;
    const {wait,clear}=found,go=wait.go!,hold=wait.wait!;
    const to=(id:string)=>id===clear.id?wait.id:id;
    const next:Stage['next']={};
    for(const k of ['wait','go','then'] as const){const t=clear.next[k];if(t!==undefined)next[k]=to(t)}
    const looks=beforeGoing(wait,clear),order=clear.accepted[0]??[];
    // (The looks going takes that are not in the answer yet, just before going, in the order the stage after has them.)
    const answer=(seq:readonly string[])=>{
      const missing=looks.filter(r=>!r.anyOf.some(a=>seq.includes(a))).map(r=>r.anyOf.find(a=>order.includes(a))??r.anyOf[0]!);
      return seq.flatMap(a=>a===hold?[...new Set([...order.filter(o=>missing.includes(o)),...missing]),go]:[a]);
    };
    const asked:Stage={...wait,safe:'go',next,explain:clear.explain,
      rules:[...wait.rules.filter(r=>r.kind!=='unsafe'&&!(r.kind==='before'&&r.action===hold)),...looks,...clear.rules.filter(r=>r.kind==='hesitation')],
      accepted:wait.accepted.map(answer)};
    const stages=c.stages.filter(s=>s!==clear).map(s=>s===wait?asked:s);
    const place={...c.place,[wait.id]:{...c.place[wait.id]!,when:c.place[clear.id]!.when!}};delete place[clear.id];
    // (At its own speed, not paced to meet the car: gone by before the car is there.)
    return {...c,stages,place,passed:true};
  });
  return changed?{...route,challenges}:route;
}
