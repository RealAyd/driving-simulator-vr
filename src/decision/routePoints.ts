import type {Vec2} from '../contracts';
import type {DecisionRoute} from './route';

/** Two passes of the path are told apart by order, not distance, when a point is less than this much nearer one than
 * the other (metres): about midway between the two lanes of a road driven both ways (3.6 m apart). A point in the near
 * half of a lane is on that lane's pass. */
const SAME_ROAD=2;
/** A challenge's road users may be set going this far before its instruction (metres); its pauses come after it. */
const BEFORE_INSTRUCTION=300;
/** A challenge's instruction may come this far before the end of the one before (metres). */
const BEFORE_LAST_END=60;

/** A challenge's end may be this far short of its last pause (metres). */
const END_SHORT=4;

/** Someone on foot asked about is no further back than this from where the car is asked (metres). */
const BEHIND_PAUSE=10;

/** Path metres of the point nearest p, from `from` to `to` along it. */
function nearestBetween(path:readonly Vec2[],p:Vec2,from:number,to:number):number{
  let best=Infinity,at=from,s=0;
  for(let i=1;i<path.length&&s<=to;i++){
    const a=path[i-1]!,b=path[i]!,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
    if(s+l>=from){
      const t=Math.max(Math.max(0,(from-s)/l),Math.min(1,(to-s)/l,((p.x-a.x)*dx+(p.z-a.z)*dz)/l/l)),d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);
      if(d<best){best=d;at=s+t*l}
    }
    s+=l;
  }
  return at;
}

/** Path metres of the point nearest p, of every pass within SAME_ROAD of the nearest, the first at or after `from`. */
export function placeOnPath(path:readonly Vec2[],p:Vec2,from=-Infinity):number{
  const near:{s:number;d:number}[]=[];
  let s=0;
  for(let i=1;i<path.length;i++){
    const a=path[i-1]!,b=path[i]!,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
    const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l/l));
    near.push({s:s+t*l,d:Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z)});
    s+=l;
  }
  if(!near.length)return 0;
  let best=near[0]!;
  for(const n of near)if(n.d<best.d)best=n;
  // Each pass's own nearest: a segment no further than the segments either side of it.
  for(let i=0;i<near.length;i++){
    const n=near[i]!;
    if(n.d>best.d+SAME_ROAD||n.s<from)continue;
    if((i>0&&near[i-1]!.d<n.d)||(i<near.length-1&&near[i+1]!.d<n.d))continue;
    return n.s;
  }
  return best.s;
}

/** Every point of a route placed on its path in route order (by identity): where a road is driven both ways, a point
 * is put on the pass its challenge comes to, not whichever lane happens to be a few centimetres nearer. */
export function placeRoutePoints(route:DecisionRoute,path:readonly Vec2[]):Map<Vec2,number>{
  const at=new Map<Vec2,number>();
  const put=(p:Vec2|undefined,from:number)=>{if(p&&!at.has(p))at.set(p,placeOnPath(path,p,from))};
  let lastEnd=-Infinity;
  for(const c of route.challenges){
    put(c.instructAt,lastEnd-BEFORE_LAST_END);
    const from=at.get(c.instructAt)!-BEFORE_INSTRUCTION;
    for(const st of c.starts)put(st.at,from);
    // The pauses in stage order; the end after the last of them (a roundabout left by the road it was entered from
    // passes its exit on the way in); the quiet's end after the end.
    let last=at.get(c.instructAt)!,pause=last-BEFORE_LAST_END;
    for(const pl of Object.values(c.place)){
      put(pl.pause.at,pause);
      const s=at.get(pl.pause.at)!;pause=Math.max(pause,s-BEFORE_LAST_END);last=Math.max(last,s);
    }
    put(c.lights,from);
    // (Or a little before it: written where the car pulls up, and the stop put a metre further on, it was taken for the next time
    // the car came by there, 3 km on, and the question about moving off with it: Bromley 1, Burnt Ash Lane.)
    put(c.endAt,last-END_SHORT);
    put(c.quietUntil,at.get(c.endAt)!-BEFORE_LAST_END);
    lastEnd=at.get(c.endAt)!;
    // Who a question waits for, on foot, on the pass it is asked on. Taken as the nearest of all, someone about to cross from the far side
    // was put where the car comes back along that road, 1,900 m on: everyday traffic anywhere on the way there kept them at the kerb, and
    // the car waited for them for good (Kettering 1, Pytchley Road; Pontefract 1, Colorado Way).
    for(const pl of Object.values(c.place))if(pl.when&&!at.has(pl.when.at)&&route.actors.find(a=>a.id===pl.when!.actor)?.kind==='pedestrian'){
      const s=at.get(pl.pause.at)!;
      at.set(pl.when.at,nearestBetween(path,pl.when.at,s-BEHIND_PAUSE,Math.max(s,last,lastEnd)));
    }
  }
  return at;
}
