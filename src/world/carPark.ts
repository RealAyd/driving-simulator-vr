import {headingDelta,type Bay,type Vec2} from '../contracts';

/**
 * Marked parking bays (a car park): where a bay's lines are, where a car sits in one, and the paths a car takes into
 * and out of one. Pure geometry: the drawing is carParkMesh.ts, the judging manoeuvres.ts.
 *
 * Bay-local coordinates: `u` from the bay's open end (0, on the aisle) towards its back (`depth`), `v` across it,
 * positive to the right looking into the bay. A bay is `width` across, its middle at v = 0.
 */

export interface BayFrame{bay:Bay;
  /** Unit vector into the bay (open end to back) and to its right. */
  into:Vec2;right:Vec2;
  /** The middle of the open end. */
  mouth:Vec2}

export function bayFrame(bay:Bay):BayFrame{
  const h=bay.headingDeg*Math.PI/180,into={x:Math.sin(h),z:-Math.cos(h)},right={x:-into.z,z:into.x};
  return {bay,into,right,mouth:{x:bay.position.x-into.x*bay.depth/2,z:bay.position.z-into.z*bay.depth/2}};
}
export const toBay=(f:BayFrame,p:Vec2)=>{const dx=p.x-f.mouth.x,dz=p.z-f.mouth.z;return {u:dx*f.into.x+dz*f.into.z,v:dx*f.right.x+dz*f.right.z}};
export const fromBay=(f:BayFrame,u:number,v:number):Vec2=>({x:f.mouth.x+f.into.x*u+f.right.x*v,z:f.mouth.z+f.into.z*u+f.right.z*v});

/** Whether a point is inside the bay's lines. */
export function inBay(bay:Bay,p:Vec2):boolean{
  const {u,v}=toBay(bayFrame(bay),p);
  return u>=0&&u<=bay.depth&&Math.abs(v)<=bay.width/2;
}

/** The bays no parked car is in. */
export const freeBays=(bays:readonly Bay[],parked:readonly Vec2[])=>bays.filter(b=>!parked.some(c=>inBay(b,c)));

/** How a car sits in a bay. Gaps are from the car's body to the inside of a line (m): negative is over it. */
export interface BayFit{
  /** Gaps to the left and right lines, looking into the bay. */
  left:number;right:number;
  /** Gap to the line across the back, and how far the car's end nearest the aisle is inside the bay's open end. */
  back:number;inside:number;
  /** Degrees off the bay's line (either way round). */
  angle:number;
  /** Which way the car faces: into the bay (driven in forwards) or out of it (reversed in). */
  facing:'in'|'out';
  /** The car's middle, across the bay (m from its middle line). */
  across:number;
}

/** The car (its middle, heading, half width and half length) in the bay. */
export function bayFit(bay:Bay,car:{x:number;z:number;heading:number},halfWidth:number,halfLength:number):BayFit{
  const f=bayFrame(bay),fwd={x:Math.sin(car.heading),z:-Math.cos(car.heading)},side={x:-fwd.z,z:fwd.x};
  let left=Infinity,right=Infinity,back=Infinity,inside=Infinity;
  for(const [a,s] of [[1,1],[1,-1],[-1,1],[-1,-1]] as const){
    const p={x:car.x+fwd.x*halfLength*a+side.x*halfWidth*s,z:car.z+fwd.z*halfLength*a+side.z*halfWidth*s};
    const {u,v}=toBay(f,p);
    left=Math.min(left,v+bay.width/2);right=Math.min(right,bay.width/2-v);back=Math.min(back,bay.depth-u);inside=Math.min(inside,u);
  }
  const d=Math.abs(headingDelta(car.heading,bay.headingDeg*Math.PI/180));
  return {left,right,back,inside,angle:Math.min(d,Math.PI-d)*180/Math.PI,facing:d<Math.PI/2?'in':'out',across:toBay(f,car).v};
}

/** The line markings of a set of bays: both sides and the back of each, a line shared by two bays drawn once. */
export function bayLines(bays:readonly Bay[]):Array<[Vec2,Vec2]>{
  const out:Array<[Vec2,Vec2]>=[],seen=new Set<string>();
  const key=(p:Vec2)=>`${Math.round(p.x*100)},${Math.round(p.z*100)}`;
  for(const bay of bays){
    const f=bayFrame(bay),w=bay.width/2;
    for(const [a,b] of [[fromBay(f,0,-w),fromBay(f,bay.depth,-w)],[fromBay(f,0,w),fromBay(f,bay.depth,w)],[fromBay(f,bay.depth,-w),fromBay(f,bay.depth,w)]] as const){
      const k=[key(a),key(b)].sort().join('|');
      if(seen.has(k))continue;
      seen.add(k);out.push([a,b]);
    }
  }
  return out;
}

/** Radius of the arcs the paths use (m): a little wider than the car's tightest turn (4.2 m), so assisted steering keeps to them. */
export const BAY_TURN=4.8;
/** Reversing round into or out of a bay, the assistance aims this near behind the car (m at a standstill): a tight
 * turn is followed closely (at the 2.5 m kept for reversing along a kerb, the car came round 20 cm wide). */
export const BAY_REVERSE_LOOKAHEAD=1.6;
/** Stop this far (m) beyond where the turn in starts, before reversing: room to stop a little short. */
const STOP_PAST=.6;
/** The tightest arc a path asks for (m). */
const MIN_TURN=4.5;
/** Driving in, how much later the turn starts (m): see forwardIn. */
const IN_LATE=.2;
/** How far from the back line the car's end should finish (m). */
export const BAY_BACK_GAP=.35;

/** Where the car is in the aisle beside a bay: its distance out from the bay's open end, and which way it is driving
 * along the row (+1: towards the bay's right). */
export function aislePosition(bay:Bay,car:{x:number;z:number;heading:number}){
  const f=bayFrame(bay),{u,v}=toBay(f,car),fwd={x:Math.sin(car.heading),z:-Math.cos(car.heading)};
  return {u,v,along:(fwd.x*f.right.x+fwd.z*f.right.z)>=0?1 as const:-1 as const};
}

const arc=(f:BayFrame,c:{u:number;v:number},r:number,from:number,to:number,n=10):Vec2[]=>
  Array.from({length:n+1},(_,i)=>{const t=from+(to-from)*i/n;return fromBay(f,c.u+r*Math.cos(t),c.v+r*Math.sin(t))});

/**
 * Paths for assisted steering (points in the order the car drives over them). `out`: the car's distance out from
 * the bay's open end while driving along the aisle (BAY_TURN by default); `along`: its direction along the row.
 */
export function bayPaths(bay:Bay,car:{x:number;z:number;heading:number},halfLength:number,along?:1|-1){
  const f=bayFrame(bay),here=aislePosition(bay,car),s=along??here.along,R=BAY_TURN,u0=-R;
  const end=bay.depth-BAY_BACK_GAP-halfLength;
  const line=(a:{u:number;v:number},b:{u:number;v:number},step=1.5)=>{const n=Math.max(1,Math.ceil(Math.hypot(b.u-a.u,b.v-a.v)/step));return Array.from({length:n+1},(_,i)=>fromBay(f,a.u+(b.u-a.u)*i/n,a.v+(b.v-a.v)*i/n))};
  // (Joining the aisle line from wherever the car is: a gentle move across over the first 8 m.)
  const approach=(to:number)=>{
    const pts:Vec2[]=[];const dist=(to-here.v)*s;
    for(let d=0;d<dist;d+=1.5){const k=Math.min(1,d/8),e=k*k*(3-2*k);pts.push(fromBay(f,here.u+(u0-here.u)*e,here.v+s*d))}
    return pts;
  };
  return {
    /** Forwards in: along the aisle, round into the bay, on to its back. */
    // (The turn starts IN_LATE further on than an arc onto the middle line would: the car follows a turn a little
    // inside it, and finished some 20 cm off the middle towards the bay's near side.)
    forwardIn:[...approach(-s*(R+IN_LATE)),...arc(f,{u:0,v:-s*(R+IN_LATE)},R,Math.PI,Math.PI/2*(s>0?1:3)),...line({u:0,v:0},{u:end+2,v:0}).slice(1)],
    /** Reversing in, from the stopping place past the bay: the forward part ends there. */
    passBay:approach(s*(R+STOP_PAST)+.01).concat([fromBay(f,u0,s*(R+STOP_PAST))]),
    /** Where the turn into the bay starts, driving in (the pin). */
    turnPlace:fromBay(f,u0,-s*(R+IN_LATE)),
    /** Where to stop before reversing in (the pin). */
    stopPlace:fromBay(f,u0,s*(R+STOP_PAST)),
    reverseIn:[fromBay(f,u0,s*R),...arc(f,{u:0,v:s*R},R,Math.PI,Math.PI+(s>0?Math.PI/2:-Math.PI/2)).slice(1),...line({u:0,v:0},{u:end+2,v:0}).slice(1)],
    /** Reversing in from where the car stopped: straight back to where the turn starts (if it stopped further on), round
     * on the tightest arc that lands on the bay's middle line (no tighter than the car can follow), and back in. */
    reverseInFrom:(from:{x:number;z:number}):Vec2[]=>{
      const p=toBay(f,from),past=p.v*s,r=Math.max(MIN_TURN,Math.min(R,past)),c={u:p.u+r,v:s*r};
      const start=past>r+.2?line({u:p.u,v:p.v},{u:p.u,v:s*r}).slice(0,-1):[];
      const turn=arc(f,c,r,Math.PI,Math.PI+(s>0?Math.PI/2:-Math.PI/2));
      return [...start,...turn,...line({u:c.u,v:0},{u:end+2,v:0}).slice(1)];
    },
    /** Reversing out after driving in: straight back out, then round so the car faces on along the aisle. */
    reverseOut:(from:{x:number;z:number})=>{
      const p=toBay(f,from),r=4.6,start={u:-1,v:0};
      return [...line({u:p.u,v:p.v},start).slice(0,-1),...arc(f,{u:-1,v:-s*r},r,Math.PI/2*s,Math.PI/2*s+Math.PI/2*s),fromBay(f,-1-r,-s*(r+3))];
    },
    /** Where the car's middle finishes. */
    end
  };
}

/** A heading's difference from the bay's line, folded to 0–90° (for the live chip). */
export const angleToBay=(bay:Bay,heading:number)=>{const d=Math.abs(headingDelta(heading,bay.headingDeg*Math.PI/180));return Math.min(d,Math.PI-d)*180/Math.PI};
