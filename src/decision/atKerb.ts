import type {Location,Vec2} from '../contracts';
import {surfaceAt} from '../world/roadGeometry';
import type {ChallengeDef,DecisionRoute} from './route';

/** Someone about to cross is at the kerb: this far short of the road at most (metres). */
const AT_KERB=.2;
/** Along someone's way, looked at this often (metres). */
const STEP=.1;

/**
 * Someone on foot the car is to stop for, as the question comes on the move: at the kerb, stepping out, as the words have it. Many
 * routes have the question come with them 2 to 5 m back from the road, behind a fence or among others on the pavement (Inverness
 * Longman Drive 1): nothing in the picture says that they are about to cross.
 */
export function atKerb(place:Location,route:DecisionRoute,c:ChallengeDef):ChallengeDef{
  const moved=c.stages.flatMap(st=>{
    const at=c.place[st.id],w=at?.when,who=w&&route.actors.find(a=>a.id===w.actor);
    if(!at||!w||who?.kind!=='pedestrian'||st.safe!=='wait'||at.pause.kind!=='moving')return [];
    const kerb=toKerb(place,who.path,w.at);
    return kerb?[[st.id,{...at,when:{...w,at:kerb}}] as const]:[];
  });
  return moved.length?{...c,place:{...c.place,...Object.fromEntries(moved)}}:c;
}

/** Where someone at `at` on their way comes to the kerb; nothing if they are there already, or in the road, or never come to one. */
function toKerb(place:Location,path:readonly Vec2[],at:Vec2):Vec2|null{
  const way=path.slice(1).flatMap((q,i)=>{const p=path[i]!,n=Math.max(1,Math.round(Math.hypot(q.x-p.x,q.z-p.z)/STEP));return Array.from({length:n},(_,k)=>({x:p.x+(q.x-p.x)*k/n,z:p.z+(q.z-p.z)*k/n}))});
  const far=(p:Vec2)=>Math.hypot(p.x-at.x,p.z-at.z),from=way.reduce((b,p,k)=>far(p)<far(way[b]!)?k:b,0);
  const road=way.findIndex((p,k)=>k>=from&&surfaceAt(place,p.x,p.z)?.kind==='carriageway'),kerb=road-Math.round(AT_KERB/STEP);
  return kerb>from?way[kerb]!:null;
}
