import type {Location,Vec2} from '../contracts';
import {surfaceAt} from '../world/roadGeometry';
import type {DecisionRoute} from './route';
import {GOES} from '../world/peopleWith/things';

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
/** Waited for, and the answer is to go: they are across, this far on to the pavement (metres). */
const ACROSS=.3;
/** Everyone's way ends this far on to the pavement (metres); one that stopped in the road, at the nearest place off it within REST_OF_ROAD. */
const ONTO=.8,REST_OF_ROAD=6;
const STEP=.1;

/**
 * The route with whoever the learner sees stepping off the kerb, or on a crossing, doing it: many were written to be a pace or
 * more back, on the pavement or in a garden, as the question came. They set off from the kerb, so that they are there in time.
 * And with whoever the learner waited for across the road, not still in it, when the answer is to go.
 */
export function withStepsOff(place:Location,route:DecisionRoute):DecisionRoute{
  const inRoad=(p:Vec2)=>surfaceAt(place,p.x,p.z)?.kind==='carriageway';
  const paths=new Map<string,Vec2[]>();
  for(const a of route.actors)if(a.kind==='pedestrian'){
    const way=toPavement(place,a.path),from=fromPavement(place,way??a.path);if(from??way)paths.set(a.id,(from??way)!);
  }
  const challenges=route.challenges.map(c=>{
    const to=new Map<string,Vec2>();
    for(const st of c.stages){
      const q=c.place[st.id],who=q?.when&&route.actors.find(a=>a.id===q.when!.actor);
      if(!q?.when||who?.kind!=='pedestrian')continue;
      const path=paths.get(who.id)??who.path,way=steps(path);
      if(st.safe==='go'&&inRoad(q.when.at)){
        let i=nearest(way,q.when.at);while(i<way.length-1&&inRoad(way[i]!))i++;
        to.set(st.id,way[Math.min(way.length-1,i+Math.round(ACROSS/STEP))]!);
      }
      if(st.safe!=='wait'||q.pause.kind!=='moving')continue;
      const kerb=way.findIndex(inRoad),out=way[kerb+Math.round(STEPPING_OFF/STEP)];
      if(kerb<1||!out||nearest(way,q.when.at)>=kerb+Math.round(STEPPING_OFF/STEP)-1)continue;
      to.set(st.id,out);
      const from=kerb-Math.round((AT_KERB+(who.with?GOES[who.with].ahead:0))/STEP);
      if(from>1){paths.set(who.id,[way[from]!,...path.filter((_,i)=>along(path,i)>from*STEP+.05)])}
    }
    return to.size?{...c,place:Object.fromEntries(Object.entries(c.place).map(([id,q])=>[id,to.has(id)?{...q,when:{...q.when!,at:to.get(id)!}}:q]))}:c;
  });
  // Somebody with a pram, a dog, a wheelchair or a cane: at the pace that goes with it, and far enough back for it to be on the pavement too.
  const goes=(a:DecisionRoute['actors'][number])=>{
    const path=paths.get(a.id)??a.path;
    return a.kind==='pedestrian'&&a.with?{...a,speed:GOES[a.with].speed,path:roomForIt(path,GOES[a.with].ahead,inRoad)}:{...a,path};
  };
  if(route.actors.some(a=>a.kind==='pedestrian'&&a.with))return {...route,challenges,actors:route.actors.map(goes)};
  return paths.size||challenges.some((c,i)=>c!==route.challenges[i])?{...route,challenges,actors:route.actors.map(a=>paths.has(a.id)?{...a,path:paths.get(a.id)!}:a)}:route;
}
/** A way that starts far enough from the road for what somebody has with them, that reaches so far ahead: straight back from where it starts, as far as that is no road. */
function roomForIt(path:readonly Vec2[],ahead:number,inRoad:(p:Vec2)=>boolean):readonly Vec2[]{
  const way=steps(path),short=AT_KERB+ahead-way.findIndex(inRoad)*STEP,a=path[0]!,b=path[1]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;
  if(inRoad(a)||!way.some(inRoad)||short<=0)return path;
  const back=(d:number)=>({x:a.x-(b.x-a.x)/l*d,z:a.z-(b.z-a.z)/l*d});
  let d=0;while(d<short&&!inRoad(back(d+STEP)))d+=STEP;
  return d>0?[back(d),...path]:path;
}
/**
 * Someone's way ending a step on to the pavement (or the refuge) they cross to, if it does not: many went on into a garden, and a few
 * stopped in the road, at its far edge or a pace out in the next carriageway. Null where it is right, or crosses no road.
 */
function toPavement(place:Location,path:readonly Vec2[]):Vec2[]|null{
  const kind=(p:Vec2)=>surfaceAt(place,p.x,p.z)?.kind,way=steps(path),onto=Math.round(ONTO/STEP);
  let last=way.length-1;while(last>=0&&kind(way[last]!)!=='carriageway')last--;
  if(last<0)return null;
  const cut=(i:number)=>[...path.filter((_,k)=>along(path,k)<i*STEP-.05),way[i]!];
  if(last<way.length-1){
    if(way.slice(last+1).every(p=>kind(p)==='pavement'))return null;
    // (As far as the pavement goes, where there is one.)
    let to=Math.min(way.length-1,last+onto);while(to>last+1&&kind(way[to]!)!=='pavement'&&kind(way[last+1]!)==='pavement')to--;
    return to<way.length-1?cut(to):null;
  }
  const end=way[last]!,before=way[last-1]!,l=Math.hypot(end.x-before.x,end.z-before.z)||1,ahead={x:(end.x-before.x)/l,z:(end.z-before.z)/l};
  for(let d=STEP;d<=REST_OF_ROAD;d+=STEP)for(let k=0;k<16;k++){
    // (Straight on first, then to either side, and back last.)
    const t=(k%2?-1:1)*Math.ceil(k/2)*Math.PI/8,u={x:ahead.x*Math.cos(t)-ahead.z*Math.sin(t),z:ahead.x*Math.sin(t)+ahead.z*Math.cos(t)},p={x:end.x+u.x*d,z:end.z+u.z*d};
    if(kind(p)==='carriageway')continue;
    // (Behind them: the refuge they had come over.)
    if(Math.abs(t)>Math.PI/2){let i=last;while(i>0&&kind(way[i]!)==='carriageway')i--;if(i>0)return cut(i)}
    const on={x:end.x+u.x*(d+ONTO),z:end.z+u.z*(d+ONTO)};
    return [...path,kind(on)==='carriageway'?p:on];
  }
  return null;
}
/** Someone's way starting on the pavement, where it was written to start in the road: from the nearest place off it, a step back. (They
 * stood there in the road until the learner's car came: Tolworth 4, 20 s.) Null where it is right. */
function fromPavement(place:Location,path:readonly Vec2[]):Vec2[]|null{
  if(surfaceAt(place,path[0]!.x,path[0]!.z)?.kind!=='carriageway')return null;
  const back=[...path].reverse(),way=toPavement(place,back);
  return way&&way.length>path.length?way.reverse():null;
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
