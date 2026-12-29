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

/** Path metres of the point nearest p, of every pass within SAME_ROAD of the nearest, the first at or after `from`. */
export const placeOnPath=(path:readonly Vec2[],p:Vec2,from=-Infinity):number=>placer(path)(p,from);
/** The same for many points of one path: its segments are measured once. */
function placer(path:readonly Vec2[]):(p:Vec2,from:number)=>number{
  const n=Math.max(0,path.length-1),long=new Float64Array(n),start=new Float64Array(n),on=new Float64Array(n),square=new Float64Array(n);
  for(let i=0,s=0;i<n;i++){const a=path[i]!,b=path[i+1]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;long[i]=l;start[i]=s;s+=l}
  return (p,from)=>{
    if(!n)return 0;
    let least=Infinity;
    for(let i=0;i<n;i++){
      const a=path[i]!,b=path[i+1]!,dx=b.x-a.x,dz=b.z-a.z,l=long[i]!,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l/l)),x=a.x+dx*t-p.x,z=a.z+dz*t-p.z,q=x*x+z*z;
      on[i]=t;square[i]=q;if(q<least)least=q;
    }
    // (Squares tell the far ones, a hair to spare for rounding; the few near ones are measured.)
    const far=(i:number)=>{const a=path[i]!,b=path[i+1]!,t=on[i]!;return Math.hypot(a.x+(b.x-a.x)*t-p.x,a.z+(b.z-a.z)*t-p.z)},s=(i:number)=>start[i]!+on[i]!*long[i]!;
    let best=0,d=Infinity;const nearest=least*(1+1e-9)+1e-9;
    for(let i=0;i<n;i++)if(square[i]!<=nearest){const f=far(i);if(f<d){d=f;best=i}}
    // Each pass's own nearest: a segment no further than the segments either side of it.
    const reach=(d+SAME_ROAD+1e-6)**2;
    for(let i=0;i<n;i++){
      if(square[i]!>reach||s(i)<from)continue;
      const f=far(i);
      if(f>d+SAME_ROAD||i>0&&far(i-1)<f||i<n-1&&far(i+1)<f)continue;
      return s(i);
    }
    return s(best);
  };
}

/** Every point of a route placed on its path in route order (by identity): where a road is driven both ways, a point
 * is put on the pass its challenge comes to, not whichever lane happens to be a few centimetres nearer. */
export function placeRoutePoints(route:DecisionRoute,path:readonly Vec2[]):Map<Vec2,number>{
  const at=new Map<Vec2,number>(),place=placer(path);
  const put=(p:Vec2|undefined,from:number)=>{if(p&&!at.has(p))at.set(p,place(p,from))};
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
  }
  for(const k of route.clear??[]){put(k.from,-Infinity);put(k.to,at.get(k.from)!)}
  return at;
}
