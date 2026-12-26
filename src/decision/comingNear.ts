import type {Vec2} from '../contracts';

/** One of the everyday traffic, and the way it is about to go (from where it is), as the runner's scene has them. */
export interface Passer{id:string;x:number;z:number;heading:number;speed:number;halfLength?:number;way:ReadonlyArray<Vec2>}

/** Slower than this (m/s) it stands, or as good as. */
const MOVES=1;
/** On the car's way, or in the lane it joins, within this long (s): it is coming. */
const SOON=5;
/** Its middle this near the middle of the car's way (metres) is on it; in the lane joined, this near the middle of that. */
const ON_WAY=2.2,IN_LANE=1.6;
/** Across the way in front of the car no further off than this, and no further to the side (metres), within this angle of square to it. */
const IN_FRONT=15,TO_SIDE=6,ACROSS=Math.PI/5;
/** The car's way looked at: from and to this far past where it stands (metres). */
const FROM=3,TO=26;
/** The car is in the lane it turns into once it has turned this much and turns no more (radians); this much of the lane before that is on its
 * way too (metres). */
const TURNED=.7,STRAIGHT=.12,LANE_BEFORE=14;
/** Going along that lane: within this of its way (radians). Where the car turns off a road, what is "before" the lane it joins lies across the other
 * lane of that road, and all that came along it counted (Craigavon 1, Charlestown Road). */
const ALONG=Math.PI/3;

/** One's way is known only so far: taken to go on for this much more (metres), this much to the side of where it was heading (metres), as the
 * road bends. */
const BEYOND=30,BENDS=5;

type Heading=Vec2&{h:number};
const turn=(a:number,b:number)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));

const wayOut=(at:(d:number)=>Vec2):Heading[]=>Array.from({length:TO-FROM+1},(_,i)=>{const p=at(FROM+i),q=at(FROM+i+1);return {x:p.x,z:p.z,h:Math.atan2(q.x-p.x,p.z-q.z)}});
/** The lane the car turns into, the last of it before the car is in it; none where it goes straight on. */
function laneJoined(mine:ReadonlyArray<Heading>,heading:number):Heading[]{
  const into=mine.find((p,i)=>i+5<mine.length&&turn(p.h,heading)>=TURNED&&turn(p.h,mine[i+5]!.h)<=STRAIGHT);
  return into?Array.from({length:LANE_BEFORE/2},(_,i)=>({x:into.x-Math.sin(into.h)*2*(i+1),z:into.z+Math.cos(into.h)*2*(i+1),h:into.h})):[];
}
/** The same, for a car standing at `heading`. */
export const laneAhead=(heading:number,at:(d:number)=>Vec2):Heading[]=>laneJoined(wayOut(at),heading);

/**
 * The first of the everyday traffic that "go" cannot be said with, or null: one on the move that will be on the car's way, or in the lane
 * the car joins, within a few seconds, though it turn off just before the car would be there; or that is crossing just in front.
 * (Farnborough 2, Aerospace Boulevard: "clear", and a car 35 m off in that lane, in every one of 60 drives. Belvedere 2: one coming up beside
 * the car on the road alongside. East Kilbride 1, the Mavor roundabout: one at the car's nose.)
 * `at`: the car's way, so many metres on from where it stands.
 */
export function comingNear(car:{x:number;z:number;heading:number},at:(d:number)=>Vec2,traffic:ReadonlyArray<Passer>):Passer|null{
  const moving=traffic.filter(q=>q.speed>=MOVES);
  if(!moving.length)return null;
  const mine=wayOut(at),lane=laneJoined(mine,car.heading);
  const near=<T extends Vec2>(ps:ReadonlyArray<T>,p:Vec2,far:number)=>ps.find(q=>Math.abs(q.x-p.x)<far&&Math.abs(q.z-p.z)<far&&Math.hypot(q.x-p.x,q.z-p.z)<far);
  const fx=Math.sin(car.heading),fz=-Math.cos(car.heading);
  return moving.find(q=>{
    // (Driving on ahead, the way the car is to go.)
    if(mine.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<ON_WAY&&turn(p.h,q.heading)<Math.PI/3))return false;
    const dx=q.x-car.x,dz=q.z-car.z,on=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx),half=q.halfLength??2.2;
    if(on>0&&on<IN_FRONT&&side<TO_SIDE+half-2.2&&Math.abs(Math.sin(q.heading-car.heading))>Math.sin(ACROSS))return true;
    let far=-half,was:Vec2=q,goes=q.heading;
    // (Its way as far as it is known, and straight on from there: a fast one is further off.)
    const [u,v]=q.way.slice(-2),l=u&&v?Math.hypot(v.x-u.x,v.z-u.z):0;
    const further=l>.1?Array.from({length:BEYOND/2},(_,i)=>({x:v!.x+(v!.x-u!.x)/l*2*(i+1),z:v!.z+(v!.z-u!.z)/l*2*(i+1)})):[];
    for(const [i,p] of [...q.way,...further].entries()){
      const step=Math.hypot(p.x-was.x,p.z-was.z);
      if(step>.1)goes=Math.atan2(p.x-was.x,was.z-p.z);
      far+=step;was=p;
      if(far>q.speed*SOON)return false;
      // (Behind the car, in its own lane: it waits its turn.)
      if(Math.hypot(p.x-car.x,p.z-car.z)<2)return false;
      if(near(mine,p,ON_WAY))return true;
      const joined=near(lane,p,i<q.way.length?IN_LANE:BENDS);
      if(joined&&turn(joined.h,goes)<ALONG)return true;
    }
    return false;
  })??null;
}
