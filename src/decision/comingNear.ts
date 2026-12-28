import type {Vec2} from '../contracts';

/** One of the everyday traffic, the way it is about to go (from where it is) and what holds it (Traffic.reasons), as the runner's scene has them. */
export interface Passer{id:string;x:number;z:number;heading:number;speed:number;halfLength?:number;why?:string;way:ReadonlyArray<Vec2>}

/** Slower than this (m/s) it stands, or as good as; just in front of the car, only slower than CREEPS: rolling round a corner there it is in the way. */
const MOVES=1,CREEPS=.3;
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
/** Any of it this near the middle of the first metres of the car's way, this far on, and not heading the car's way there (radians), is across its nose. */
const NOSE_WIDE=1.9,NOSE_TO=10,SAME_WAY=Math.PI/3;
/** Further back in the lane joined than that: this near its middle (metres), and so much more a metre back, as the road bends. */
const BACK_WIDE=2.5,BACK_BENDS=.08;

/** It is coming in the lane joined if it goes along it, within this of its way; or turns across it, within ACROSS_IT of its way, having turned
 * more than TURNS from where it heads now (radians). */
const ALONG=Math.PI/3,ACROSS_IT=Math.PI*2/3,TURNS=Math.PI/4;

/** One's way is known only so far: taken to go on for this much more (metres), this much to the side of where it was heading (metres), as the
 * road bends. */
const BEYOND=30,BENDS=5;

/** How near the line down the middle of a vehicle comes to a point (metres). */
const onBody=(q:Vec2,hx:number,hz:number,half:number,p:Vec2)=>{const k=Math.max(-half,Math.min(half,(p.x-q.x)*hx+(p.z-q.z)*hz));return Math.hypot(q.x+hx*k-p.x,q.z+hz*k-p.z)};

type Heading=Vec2&{h:number};
const turn=(a:number,b:number)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));

const wayOut=(at:(d:number)=>Vec2):Heading[]=>Array.from({length:TO-FROM+1},(_,i)=>{const p=at(FROM+i),q=at(FROM+i+1);return {x:p.x,z:p.z,h:Math.atan2(q.x-p.x,p.z-q.z)}});
/** Where along its way the car is in the lane it turns into; -1 where it goes straight on. */
const intoAt=(mine:ReadonlyArray<Heading>,heading:number)=>mine.findIndex((p,i)=>i+5<mine.length&&turn(p.h,heading)>=TURNED&&turn(p.h,mine[i+5]!.h)<=STRAIGHT);
/** The lane the car turns into, the last of it before the car is in it; none where it goes straight on. */
function laneJoined(mine:ReadonlyArray<Heading>,heading:number):Heading[]{
  const into=mine[intoAt(mine,heading)];
  return into?Array.from({length:LANE_BEFORE/2},(_,i)=>({x:into.x-Math.sin(into.h)*2*(i+1),z:into.z+Math.cos(into.h)*2*(i+1),h:into.h})):[];
}
/** The same, for a car standing at `heading`; `h`: the way it goes. */
export const laneAhead=(heading:number,at:(d:number)=>Vec2):Heading[]=>laneJoined(wayOut(at),heading);

/**
 * The first of the everyday traffic that "go" cannot be said with, or null: one on the move that will be on the car's way, or in the lane
 * the car joins, within a few seconds, though it turn off just before the car would be there; or that is crossing just in front.
 * (Farnborough 2, Aerospace Boulevard: "clear", and a car 35 m off in that lane, in every one of 60 drives. Belvedere 2: one coming up beside
 * the car on the road alongside. East Kilbride 1, the Mavor roundabout: one at the car's nose.)
 * Not one in the other lane of the road joined, going the other way (Girvan 1, Old Street), nor one going straight on along the road the car
 * turns off, where what lies "before" the lane joined is that road's other lane (Craigavon 1, Charlestown Road): the 10 s of waiting ran out on
 * them, one after another. Nor does it matter where one that comes along the lane joined turns off: at the line nobody can know (Grantham Somerby 5,
 * Gorse Rise). But one turning right across it, into the car's own road, goes first (Tolworth 4, Red Lion Road).
 * `at`: the car's way, so many metres on from where it stands.
 */
export function comingNear(car:{x:number;z:number;heading:number},at:(d:number)=>Vec2,traffic:ReadonlyArray<Passer>):Passer|null{
  const moving=traffic.filter(q=>q.speed>=CREEPS);
  if(!moving.length)return null;
  const mine=wayOut(at),lane=laneJoined(mine,car.heading),into=mine[intoAt(mine,car.heading)],lies=into?mine[mine.indexOf(into)+5]!.h:0;
  const near=(ps:ReadonlyArray<Vec2>,p:Vec2,far:number)=>ps.some(q=>Math.abs(q.x-p.x)<far&&Math.abs(q.z-p.z)<far&&Math.hypot(q.x-p.x,q.z-p.z)<far);
  const fx=Math.sin(car.heading),fz=-Math.cos(car.heading);
  const speeds=new Map(traffic.map(q=>[q.id,q.speed]));
  return moving.find(q=>{
    // (Queued behind one that stands, as for the learner to go: it comes no nearer, and no wait was long enough. Chippenham 1, Woodlands Road.)
    const lead=/^behind (\S+)/.exec(q.why??'')?.[1];
    if(lead&&(speeds.get(lead)??MOVES)<MOVES)return false;
    // (Its tail across the car's nose still, turning into the road the car is to take: not gone ahead yet. Cardigan 4, Park Avenue: a van. Rolling there
    // slowly too.)
    const half=q.halfLength??2.2,hx=Math.sin(q.heading),hz=-Math.cos(q.heading),nose=mine.find((p,i)=>FROM+i<=NOSE_TO&&onBody(q,hx,hz,half,p)<NOSE_WIDE);
    if(nose&&turn(nose.h,q.heading)>=SAME_WAY)return true;
    if(q.speed<MOVES)return false;
    // (Driving on ahead, the way the car is to go.)
    if(mine.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<ON_WAY&&turn(p.h,q.heading)<Math.PI/3))return false;
    const dx=q.x-car.x,dz=q.z-car.z,on=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);
    if(on>0&&on<IN_FRONT&&side<TO_SIDE+half-2.2&&Math.abs(Math.sin(q.heading-car.heading))>Math.sin(ACROSS))return true;
    // (Coming along the lane joined from further back, wherever its way leaves it. As the lane lies once the car is straight in it: still in the bend
    // it was 7 m to the side 40 m back.)
    if(into&&turn(q.heading,lies)<SAME_WAY){
      const lx=Math.sin(lies),lz=-Math.cos(lies),ex=into.x-q.x,ez=into.z-q.z,back=ex*lx+ez*lz;
      if(back>0&&Math.abs(ex*lz-ez*lx)<BACK_WIDE+BACK_BENDS*back&&back-half<q.speed*SOON)return true;
    }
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
      if(near(lane,p,i<q.way.length?IN_LANE:BENDS)){
        const off=turn(goes,lane[0]!.h);
        if(off<=ALONG||off<=ACROSS_IT&&turn(goes,q.heading)>TURNS)return true;
      }
    }
    return false;
  })??null;
}
