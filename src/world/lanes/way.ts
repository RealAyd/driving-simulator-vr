import type {LanePlace,Location,Road,Vec2} from '../../contracts';
import {roadHalfWidth} from '../roadGeometry';

/**
 * The way along a country lane (contracts: LaneSchema): one line from its start to its end, and how wide the tarmac is on
 * each side of it. Distances are metres along the way; across it, metres to the right of the middle (left is negative).
 */

/** A passing place narrows back to the lane over this much at each end (metres). */
export const TAPER=6;

const smooth=(t:number)=>{const k=Math.max(0,Math.min(1,t));return k*k*(3-2*k)};

export interface OnWay{s:number;lat:number;/** Metres from the line. */off:number}

export class LaneWay{
  readonly points:Vec2[]=[];
  private readonly at:number[]=[];
  readonly length:number;
  readonly roads:ReadonlySet<string>;
  readonly half:number;
  private readonly cells=new Map<string,number[]>();

  constructor(readonly location:Location){
    const lane=location.lane!;
    this.roads=new Set(lane.way.map(w=>w.roadId));
    const road=(id:string):Road=>{const r=location.roads.find(r=>r.id===id);if(!r)throw new Error(`The lane has no road ${id}`);return r};
    for(const w of lane.way){
      const line=road(w.roadId).centreline;
      for(const p of w.dir>0?line:[...line].reverse()){const q=this.points.at(-1);if(!q||Math.hypot(p.x-q.x,p.z-q.z)>.05)this.points.push(p)}
    }
    this.half=Math.min(...lane.way.map(w=>roadHalfWidth(road(w.roadId))));
    let s=0;
    this.points.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-this.points[i-1]!.x,p.z-this.points[i-1]!.z);this.at.push(s)});
    this.length=s;
    for(let i=1;i<this.points.length;i++){
      const a=this.points[i-1]!,b=this.points[i]!;
      for(let x=Math.floor((Math.min(a.x,b.x)-NEAR)/CELL);x<=Math.floor((Math.max(a.x,b.x)+NEAR)/CELL);x++)for(let z=Math.floor((Math.min(a.z,b.z)-NEAR)/CELL);z<=Math.floor((Math.max(a.z,b.z)+NEAR)/CELL);z++){
        const k=`${x},${z}`,l=this.cells.get(k);if(l)l.push(i);else this.cells.set(k,[i]);
      }
    }
  }

  private piece(s:number):number{
    let lo=1,hi=this.points.length-1;
    while(lo<hi){const mid=(lo+hi)>>1;if(this.at[mid]!<s)lo=mid+1;else hi=mid}
    return lo;
  }
  /** Which way the lane goes there (a unit vector), turned evenly round each corner of the line. */
  direction(s:number):Vec2{
    const a=this.on(s-1.5),b=this.on(s+1.5),l=Math.hypot(b.x-a.x,b.z-a.z)||1;
    return {x:(b.x-a.x)/l,z:(b.z-a.z)/l};
  }
  /** The middle of the lane there (straight on beyond its ends). */
  private on(s:number):Vec2{
    const i=this.piece(s),a=this.points[i-1]!,b=this.points[i]!,l=this.at[i]!-this.at[i-1]!||1,k=(s-this.at[i-1]!)/l;
    return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k};
  }
  /** A place on the lane: `lat` metres right of its middle. */
  point(s:number,lat=0):Vec2{
    const p=this.on(s);
    if(!lat)return p;
    const d=this.direction(s);
    return {x:p.x-d.z*lat,z:p.z+d.x*lat};
  }
  /** The learner's heading there (radians). */
  heading(s:number):number{const d=this.direction(s);return Math.atan2(d.x,-d.z)}

  /** Where a point is on the way; null further than NEAR from it. `about`: the piece near there only, where the way comes by itself. */
  find(x:number,z:number,about?:number):OnWay|null{
    let best:OnWay|null=null;
    for(const i of this.cells.get(`${Math.floor(x/CELL)},${Math.floor(z/CELL)}`)??[]){
      if(about!==undefined&&(this.at[i]!<about-60||this.at[i-1]!>about+60))continue;
      const a=this.points[i-1]!,b=this.points[i]!,l=this.at[i]!-this.at[i-1]!,ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,t=Math.max(0,Math.min(l,(x-a.x)*ux+(z-a.z)*uz)),dx=x-a.x-ux*t,dz=z-a.z-uz*t,off=Math.hypot(dx,dz);
      if(!best||off<best.off)best={s:this.at[i-1]!+t,lat:Math.sign(dz*ux-dx*uz)*off,off};
    }
    return best&&best.off<=NEAR?best:null;
  }

  /** The tarmac's edge on one side there (metres from the middle): wider at a passing place. */
  edge(s:number,side:'left'|'right'):number{
    let wide=0;
    for(const p of this.location.lane!.places)if(p.side===side)wide=Math.max(wide,p.depth*smooth((p.length/2+TAPER-Math.abs(s-p.at))/TAPER));
    return this.half+wide;
  }
  /** Whether a point is on tarmac the map's road does not have: a passing place, a lay-by. */
  widened(x:number,z:number):boolean{
    const q=this.find(x,z);
    return !!q&&q.off<=this.edge(q.s,q.lat<0?'left':'right');
  }

  place(id:string):LanePlace|undefined{return this.location.lane!.places.find(p=>p.id===id)}

  /** A way to drive, from `from` to `to`, `lat(s)` metres right of the middle; a point each metre. */
  path(from:number,to:number,lat:(s:number)=>number):Vec2[]{
    const out:Vec2[]=[],n=Math.max(1,Math.ceil(Math.abs(to-from)));
    for(let k=0;k<=n;k++){const s=from+(to-from)*k/n;out.push(this.point(s,lat(s)))}
    return out;
  }
}
/** Points this near the way are found on it (metres). */
const NEAR=9,CELL=12;

const ways=new WeakMap<object,LaneWay>();
/** A place's lane (null: it has none, as every place but those made for the country lessons). */
export function laneWay(location:Location):LaneWay|null{
  if(!location.lane)return null;
  let w=ways.get(location.lane);
  if(!w)ways.set(location.lane,w=new LaneWay(location));
  return w;
}

/** In a place, how far over a road user `half` wide keeps (metres from the middle of the lane): clear of the bank, and of the lane. */
export const inPlace=(way:LaneWay,p:LanePlace,half:number)=>way.half+p.depth-half-.35;
/** How far into a place along the way one is at `s`: 0 on the lane, 1 in it. `lead`: metres it takes to pull over. */
export const pulledIn=(p:LanePlace,s:number,lead=TAPER+3)=>smooth((p.length/2+TAPER-1-Math.abs(s-p.at))/lead);
