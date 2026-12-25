import type {Location,Vec2} from '../contracts';
import {surfaceAt} from '../world/roadGeometry';
import type {DecisionRoute} from './route';

/** This far out from the kerb (metres), someone is crossing, no longer stepping off it. */
const STEPPED_OFF=1.5;
/** This far short of the kerb (metres), someone is walking up to it, not stepping off it. */
const SHORT_OF_KERB=1;

/** Who on foot a route's questions (as shown: withStepsOff) find in the road: `still` there where the answer is to go, `out` in it where it is to wait;
 * `yet`: the answer is to wait, and they have not come to it. */
export function onFoot(place:Location,route:DecisionRoute):Array<{id:string;is:'still'|'out'|'yet'}>{
  const inRoad=(p:Vec2)=>surfaceAt(place,p.x,p.z)?.kind==='carriageway';
  return route.challenges.flatMap(c=>c.stages.flatMap((st):Array<{id:string;is:'still'|'out'|'yet'}>=>{
    const w=c.place[st.id]?.when,who=w&&route.actors.find(a=>a.id===w.actor);
    if(!w||who?.kind!=='pedestrian')return [];
    const id=`${route.id}/${c.id}/${st.id}`;
    if(!inRoad(w.at))return st.safe==='wait'&&toRoad(who.path,w.at,inRoad)>=SHORT_OF_KERB?[{id,is:'yet' as const}]:[];
    if(st.safe==='go')return [{id,is:'still' as const}];
    return st.safe==='wait'&&outBy(who.path,w.at,inRoad)>=STEPPED_OFF?[{id,is:'out' as const}]:[];
  }));
}
/** A way walked, a point every tenth of a metre, and the number of the one nearest `at`. */
function walkedTo(path:readonly Vec2[],at:Vec2):{way:Vec2[];i:number}{
  const way=path.slice(1).flatMap((q,i)=>{const p=path[i]!,n=Math.max(1,Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.1));return Array.from({length:n},(_,k)=>({x:p.x+(q.x-p.x)*k/n,z:p.z+(q.z-p.z)*k/n}))});
  return {way,i:way.reduce((b,p,k)=>Math.hypot(p.x-at.x,p.z-at.z)<Math.hypot(way[b]!.x-at.x,way[b]!.z-at.z)?k:b,0)};
}
/** How far someone has walked in the road when they are at `at` on their way (metres). */
function outBy(path:readonly Vec2[],at:Vec2,inRoad:(p:Vec2)=>boolean):number{
  const {way,i:from}=walkedTo(path,at);let i=from,far=0;
  while(i>0&&inRoad(way[i]!)){far+=Math.hypot(way[i]!.x-way[i-1]!.x,way[i]!.z-way[i-1]!.z);i--}
  return far;
}
/** How far someone at `at` has still to walk to the road (metres; 0 where their way comes to none). */
function toRoad(path:readonly Vec2[],at:Vec2,inRoad:(p:Vec2)=>boolean):number{
  const {way,i:from}=walkedTo(path,at);let far=0;
  for(let i=from;i<way.length;i++){if(inRoad(way[i]!))return far;if(i+1<way.length)far+=Math.hypot(way[i+1]!.x-way[i]!.x,way[i+1]!.z-way[i]!.z)}
  return 0;
}

/** Seen on the move, someone on foot to be waited for sets off this far back from the road, and is this far out in it when the
 * question comes (metres; less than STEPPED_OFF, and the question may come MARK_NEAR (runner.ts) before that). */
const AT_KERB=.6,STEPPING_OFF=1.2;
const STEP=.1;

/**
 * The route with whoever the learner sees stepping off the kerb, or on a crossing, doing it: many were written to be a pace or
 * more back, on the pavement or in a garden, as the question came. They set off from the kerb, so that they are there in time.
 */
export function withStepsOff(place:Location,route:DecisionRoute):DecisionRoute{
  const paths=new Map<string,Vec2[]>();
  const challenges=route.challenges.map(c=>{
    const to=new Map<string,Vec2>();
    for(const st of c.stages){
      const q=c.place[st.id],who=q?.when&&route.actors.find(a=>a.id===q.when!.actor);
      if(st.safe!=='wait'||q?.pause.kind!=='moving'||!q.when||who?.kind!=='pedestrian')continue;
      const way=steps(who.path),kerb=way.findIndex(p=>surfaceAt(place,p.x,p.z)?.kind==='carriageway'),out=way[kerb+Math.round(STEPPING_OFF/STEP)];
      if(kerb<1||!out||nearest(way,q.when.at)>=kerb+Math.round(STEPPING_OFF/STEP)-1)continue;
      to.set(st.id,out);
      const from=kerb-Math.round(AT_KERB/STEP);
      if(from>1){paths.set(who.id,[way[from]!,...who.path.filter((_,i)=>along(who.path,i)>from*STEP+.05)])}
    }
    return to.size?{...c,place:Object.fromEntries(Object.entries(c.place).map(([id,q])=>[id,to.has(id)?{...q,when:{...q.when!,at:to.get(id)!}}:q]))}:c;
  });
  return challenges.some((c,i)=>c!==route.challenges[i])?{...route,challenges,actors:route.actors.map(a=>paths.has(a.id)?{...a,path:paths.get(a.id)!}:a)}:route;
}
/** How far along a path its point `i` is (metres). */
const along=(path:readonly Vec2[],i:number)=>path.slice(1,i+1).reduce((s,q,k)=>s+Math.hypot(q.x-path[k]!.x,q.z-path[k]!.z),0);
/** A path at every STEP along it. */
function steps(path:readonly Vec2[]):Vec2[]{
  const out:Vec2[]=[];let s=0,next=0;
  path.slice(1).forEach((q,i)=>{const p=path[i]!,l=Math.hypot(q.x-p.x,q.z-p.z);for(;next<s+l;next+=STEP)out.push({x:p.x+(q.x-p.x)*(next-s)/l,z:p.z+(q.z-p.z)*(next-s)/l});s+=l});
  return out;
}
const nearest=(way:readonly Vec2[],at:Vec2)=>way.reduce((b,p,k)=>Math.hypot(p.x-at.x,p.z-at.z)<Math.hypot(way[b]!.x-at.x,way[b]!.z-at.z)?k:b,0);
