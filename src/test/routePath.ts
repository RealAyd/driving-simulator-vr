import {forwardFromHeading,rightFromHeading,type Vec2} from '../contracts';
import {aroundMini,miniAt,roundMinis,type MiniRoundabout} from '../world/miniRoundabout';
import {ahead as ringAhead,aroundRing,islandRoom,onRing,project,ringLanes,type RingLanes} from '../world/roundaboutLanes';
import {keepLeftOffset,pointAtAlong,roadHalfWidth} from '../world/roadGeometry';
import type {KerbFootprint} from '../world/townscape';
import type {RouteLeg} from './route';

/** The learner's car: half its width and length (metres). */
const HALF_WIDTH=.9,HALF_LENGTH=2.15;
/** Room kept between the learner's car and a parked one beside it (metres): enough that it never clips one. */
const CLEARANCE=.6;
/** How far before and after a parked car the path is fully out (metres, beyond the two cars' half-lengths): the car
 * follows the path a few metres ahead, so it would otherwise turn back in while still alongside. */
const ALONGSIDE=4;
/** The tightest circle (metres, the car's middle) the learner's car drives round a mini-roundabout: it can turn no
 * tighter than about 4.3 m. */
const TIGHTEST_TURN=4.7;
/** Kept this far from the left kerb, eased over for something on the right (metres). */
const KERB_ROOM=.3;
/** How near a leg's ends must come to the legs either side for it to count as joining them (metres; lane points
 * either side of a shared join sit a lane or two apart). */
const JOINED=4;

/** Out past a parked car and back in: the most the path moves across per metre along. 1 in 16 turns it by under
 * 0.07 radians, which the bend braking (SteeringAssist.brakeFor) takes for a bend no sharper than 30 mph allows. */
const EASE=1/16;
/** Within TURN_BACK_REACH metres of a turn (more than TURN_BACK_ANGLE radians at the end of a leg), back in after a
 * parked car at up to TURN_BACK across per metre: the car is slowing for the turn, and it waits to turn on its lane,
 * not out towards the crown where traffic coming the other way passes close by (at 1 in 16 it waited 1.1 m out to
 * turn right, and a cyclist coming the other way passed within 2 m). */
const TURN_BACK=1/8,TURN_BACK_REACH=25,TURN_BACK_ANGLE=.5;
/** Off the right-hand lane of a one-way road (taken for a right turn at its end): over to the lane of the road turned
 * into at up to OFF_RIGHT_LANE across per metre, most of it in the turn itself. At 1 in 16 the path stayed out towards
 * the crown of the new road for some 35 m, and turned in sharply at a bend just along it, where the car cut over the
 * kerb; at 1 in 5, off a short one-way stretch, the turn cut the corner and the car ran wide onto the pavement. */
const OFF_RIGHT_LANE=2/5;
/** Into a road whose lane is further left (a wider road, out of the middle of a one-way street): over to it within
 * LANE_REACH metres of a turn into it, however far (and no slower than EASE), or LANE_REACH_ON metres going straight
 * on into it. At 1 in 16 the car came 3.6 m over to the nearside lane of a four-lane road over some 50 m, and was
 * still out in the offside lane at the lights; straight on, it came along a metre out past a car waiting to come out
 * of a side road on the right. Not on a road turned off again within TURN_BACK_REACH (and the next turn does not
 * hurry it either): there the path stays at EASE, and the corner curves do the rest. Moving over quickly on the 20 m
 * between a right turn and a left one (Brentwood, onto Warley Hill), the car ran wide out of the left turn onto the
 * kerb. */
const LANE_REACH=18,LANE_REACH_ON=9;
/** Parked cars close together are passed in one swing only where that leaves ONCOMING_ROOM metres to the right-hand
 * kerb for a car coming the other way (or the road is one-way). On a narrow street lined with parked cars the one
 * swing held the car over the centre line the length of the street, face to face with oncoming traffic; it goes back
 * in at each gap, where traffic coming the other way can get by. */
const ONCOMING_ROOM=2.4;
/** Where the path turns out towards the crown (out past a parked car, or out again after a gap) the corner is rounded
 * over ROUND metres either side, never towards the parked cars: the sharp tip of a swing in to a gap and out again
 * read as a bend to the bend braking. */
const ROUND=4;
/** Squeezed between a parked car on the left and a traffic island's bollard on the right, back over to the left after
 * the car at up to PINCH_BACK across per metre (as before the gentler swings): at 1 in 16 the car stayed out by the
 * bollard and clipped it. The squeeze is passed slowly, so no bend braking to spare there. */
const PINCH_BACK=1/5;
/** Over the first SETTLE metres of a road turned into (the car slower, coming out of the turn): up to SETTLE_EASE
 * across per metre, so the car comes out of the turn onto its lane and eases out for a car parked further along
 * later. */
const SETTLE=30,SETTLE_EASE=1/8;
/** A car parked within this many metres of the corner of the road turned into: the car turns in already easing out. */
const TURN_IN=12;
/** The furthest a swing reaches either side of where the room is needed (metres). */
const EASE_REACH=60;

/**
 * Where the line from `a` through `b` crosses the line from `c` through `d`, if that is at or beyond `b` and at or
 * before `c` (each no more than CROSSING_REACH metres): null otherwise, or where the lines are near parallel.
 */
function crossing(a:Vec2,b:Vec2,c:Vec2,d:Vec2):Vec2|null{
  const la=Math.hypot(b.x-a.x,b.z-a.z),lc=Math.hypot(d.x-c.x,d.z-c.z);
  if(la<.1||lc<.1)return null;
  const ux=(b.x-a.x)/la,uz=(b.z-a.z)/la,vx=(d.x-c.x)/lc,vz=(d.z-c.z)/lc,cr=ux*vz-uz*vx;
  if(Math.abs(cr)<.3)return null;
  const wx=c.x-b.x,wz=c.z-b.z,s=(wx*vz-wz*vx)/cr,t=(wx*uz-wz*ux)/cr;
  return s>=0&&t<=0&&s<CROSSING_REACH&&-t<CROSSING_REACH?{x:b.x+ux*s,z:b.z+uz*s}:null;
}
/** How far beyond the end of one lane, or before the start of the next, their crossing is used for a corner (m). */
const CROSSING_REACH=4;

/** Off a mini-roundabout: the way round ends going round the disc, and the road out leaves at an angle to that (as
 * much as a right angle, more where the road is mapped from a point beside the ring), so the last LEAVE_MINI metres
 * of the way round are eased into the road out instead of a kink at the end of it. Through the kink the car ran wide,
 * onto the pavement beside the exit. */
const LEAVE_MINI=4;
/** How far the car's middle keeps from a mini-roundabout's painted disc's edge while easing out (metres; a little
 * inside how far the way round keeps, miniRoundabout.ts). */
const DISC_ROOM=2.3;
function leaveMini(m:MiniRoundabout,round:Vec2[],to:Vec2|undefined,onRoad?:(x:number,z:number)=>boolean):Vec2[]{
  const end=round.at(-1);
  if(!to||!end||round.length<4)return round;
  let k=round.length-1;
  while(k>round.length/2&&Math.hypot(round[k]!.x-end.x,round[k]!.z-end.z)<LEAVE_MINI)k--;
  const from=round[k]!,eased:Vec2[]=[];
  for(let n=1;n<6;n++){const t=n/6,u=1-t;eased.push({x:u*u*from.x+2*u*t*end.x+t*t*to.x,z:u*u*from.z+2*u*t*end.z+t*t*to.z})}
  // (Clear of the painted disc as the way round is, and with the car's whole width on the carriageway where that is
  // known.)
  const clear=Math.min(m.discDiameter/2+DISC_ROOM,...round.slice(k).map(p=>Math.hypot(p.x-m.position.x,p.z-m.position.z)))-.05;
  const pts=[from,...eased,to];
  const fits=pts.every((p,i)=>{
    if(Math.hypot(p.x-m.position.x,p.z-m.position.z)<clear)return false;
    if(!onRoad)return true;
    const n=pts[Math.min(i+1,pts.length-1)]!,o=pts[Math.max(i-1,0)]!,dx=n.x-o.x,dz=n.z-o.z,l=Math.hypot(dx,dz)||1;
    return onRoad(p.x,p.z)&&onRoad(p.x-dz/l*HALF_WIDTH,p.z+dx/l*HALF_WIDTH)&&onRoad(p.x+dz/l*HALF_WIDTH,p.z-dx/l*HALF_WIDTH);
  });
  return fits?[...round.slice(0,k+1),...eased]:round;
}

/** A splitter island's bollard as the lane passes it (metres, its half-width): it is passed square on, not turning. */
const SPLITTER_BOLLARD=.15;
/** How far the learner's car keeps from a splitter island's bollard (metres, its body from the bollard's middle: the
 * bollard's half-width, 0.2 m, and a margin). */
const BOLLARD_ROOM=.35;
/** The sharpest bend a way on to or off a roundabout should have (1/metres: a 6 m radius), measured over about 6 m.
 * Sharper, the steering assistance cuts the corner (it turns in early for a bend tighter than it can follow). */
const RING_BEND=1/6;
/** How far the car may stray from a way on to or off a roundabout following it round a corner (metres). */
const RING_STRAY=.5;
/** How far the learner's car's body keeps from a roundabout's island (metres): its chevrons stand at the edge. */
const ISLAND_ROOM=.3;
/** How badly a way on to or off a roundabout fits. Going wrong (`hard`), each point counts: with the car's middle off
 * the carriageway, three; within RING_STRAY of its edge, one a side; with the car's body within BOLLARD_ROOM of a
 * splitter's bollard, three; with a corner of it within ISLAND_ROOM of the island, three. Short of smooth (`soft`), each
 * point: with a side of the car off the carriageway, one a side; on a bend sharper than RING_BEND, one. */
function ringFit(pts:readonly Vec2[],ring:RingLanes,onRoad:(x:number,z:number)=>boolean):{hard:number;soft:number}{
  let hard=0,soft=0;
  for(let i=1;i<pts.length-1;i++){
    const m=pts[i]!,n=pts[i+1]!,o=pts[i-1]!,dx=n.x-o.x,dz=n.z-o.z,l=Math.hypot(dx,dz)||1,fx=dx/l,fz=dz/l;
    const off=(k:number)=>Number(!onRoad(m.x-fz*k,m.z+fx*k))+Number(!onRoad(m.x+fz*k,m.z-fx*k));
    if(!onRoad(m.x,m.z))hard+=3;
    hard+=off(RING_STRAY);soft+=off(HALF_WIDTH);
    // (Heading at the island on the way on, then turning, the car's front corner swung over its chevrons.)
    if([[1,1],[1,-1],[-1,1],[-1,-1]].some(([a,c])=>islandRoom(ring,{x:m.x+fx*HALF_LENGTH*a!-fz*HALF_WIDTH*c!,z:m.z+fz*HALF_LENGTH*a!+fx*HALF_WIDTH*c!})<ISLAND_ROOM))hard+=3;
    for(const b of ring.bollards){
      const bx=b.x-m.x,bz=b.z-m.z;
      if(Math.max(Math.abs(bx*fx+bz*fz)-HALF_LENGTH,Math.abs(bx*fz-bz*fx)-HALF_WIDTH)<BOLLARD_ROOM)hard+=3;
    }
    // (The turn between the 3 m or so before the point and after it.)
    const p=pts[Math.max(0,i-2)]!,q=pts[Math.min(pts.length-1,i+2)]!,ax=m.x-p.x,az=m.z-p.z,bx=q.x-m.x,bz=q.z-m.z;
    const turn=Math.abs(Math.atan2(ax*bz-az*bx,ax*bx+az*bz)),span=(Math.hypot(ax,az)+Math.hypot(bx,bz))/2;
    if(span>.5&&turn>RING_BEND*span)soft++;
  }
  return {hard,soft};
}

/** A roundabout shorter than this round its middle (metres; about 11 m radius) is driven in on the left lane. */
const SMALL_RING=70;

/** Turning right by more than this at the end of a leg (radians) takes the right-hand lane of a one-way road. */
const RIGHT_TURN=.5;

/**
 * The lane along a leg (metres left of the centreline): the left lane; on a one-way road of two lanes or more, the
 * left-hand lane, or the right-hand lane for a right turn at its end (Highway Code rule 186, and rule 177 for a
 * right turn off a one-way street).
 */
function laneFor(leg:RouteLeg,next:RouteLeg|undefined,minis:readonly MiniRoundabout[]=[]):number{
  const {count,width}=leg.road.lanes;
  if(!leg.road.oneway||count<2)return keepLeftOffset(leg.road,HALF_WIDTH);
  const outer=(count-1)*width/2;
  if(!next)return outer;
  const end=pointAtAlong(leg.road,leg.to),start=pointAtAlong(next.road,next.from),a=end.direction,b=start.direction;
  const ax=a.x*leg.dir,az=a.z*leg.dir,bx=b.x*next.dir,bz=b.z*next.dir;
  // On to a roundabout bigger than a mini for its third exit or further round, or an exit to the right: the approach
  // in the lane it goes round in (the right-hand lane; roundaboutLanes.ts), not across to it at the give way line.
  const m=miniAt(minis,{x:(end.x+start.x)/2,z:(end.z+start.z)/2}),ring=m&&ringLanes(m);
  // (A small roundabout keeps the left lane in: its lanes are too tight round the splitter islands for a car coming
  // in on the right.)
  if(ring&&ring.length>=SMALL_RING){
    // (The way out beside the way in, on its left: the first exit, not all the way round. A small roundabout's first
    // exit leaves within a few metres of the way on.)
    const beside=ringAhead(ring,project(ring,end).along,project(ring,start).along)<8&&(start.x-end.x)*az-(start.z-end.z)*ax>0;
    if(beside)return outer;
    const way=aroundRing(ring,end,start,{x:ax,z:az},{x:bx,z:bz});
    if(way.exit>=3||way.turn==='right')return outer-(Math.min(count,way.lane)-1)*width;
  }
  // (Positive: to the right, clockwise.)
  const turn=Math.atan2(ax*bz-az*bx,ax*bx+az*bz);
  return turn>RIGHT_TURN?-outer:outer;
}

/**
 * The lane path along a mock test route, for assisted steering: points every 3 m in the left lane; past parked
 * cars, out towards the crown of the road (as a driver would), or between cars parked on both sides, easing in and
 * out over several metres. Offsets are metres left of the centreline. Each parked car is passed by its own size
 * (a van is wider than a small hatchback) with a clear gap; one given only as a point is taken as a typical car.
 */
export function routeLanePath(legs:RouteLeg[],parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>,minis:readonly MiniRoundabout[]=[],
  onRoad?:(x:number,z:number)=>boolean):Vec2[]{
  const raw:Array<{x:number;z:number;dx:number;dz:number;lane:number;hi:number;lo:number;leg:number;edge:number;half:number;oneway:boolean}>=[];
  // (Not what stands on a roundabout's island, such as its chevrons: the way round keeps clear of the island itself,
  // and on the way to it they are not beside the road. Taken for something at the kerb, the island's chevrons straight
  // ahead pulled the way in over towards the splitter island's bollard. And a splitter island's bollard passed by its
  // own size (SPLITTER_BOLLARD), the lane's middle or a little to the left of it: kept as far from it as from a lamp
  // column (a corner swinging out past it, turning), the way in came in beside the kerb, and turning on to the ring
  // the car cut over the corner.)
  const rings=minis.map(m=>ringLanes(m)).filter(r=>!!r);
  // (On the way in to a roundabout, a splitter island's bollard is passed by its own size (SPLITTER_BOLLARD), the
  // lane's middle or a little to the left of it, and as standing on the road's centre line: kept as far from it as
  // from a lamp column, the way in came in beside the kerb, and turning on to the ring the car cut over the corner; and
  // where the road bends there, measured from a point round the bend, it read as standing at the left kerb, and the
  // way was pulled over on to it. On the way out, still turning, the car is kept as far from it as from a lamp column.)
  const inward=new Map<object,Vec2>();
  parked=parked.filter(c=>!rings.some(r=>islandRoom(r,c)<0));
  for(const c of parked){const b=rings.flatMap(r=>r.bollards).find(b=>Math.hypot(b.x-c.x,b.z-c.z)<.3);if(b)inward.set(c,b.travel)}
  for(const [legIndex,leg] of legs.entries()){
    const n=Math.max(1,Math.ceil(Math.abs(leg.to-leg.from)/3)),lane=laneFor(leg,legs[legIndex+1],minis);
    for(let k=0;k<=n;k++){
      const p=pointAtAlong(leg.road,leg.from+(leg.to-leg.from)*k/n),dx=p.direction.x*leg.dir,dz=p.direction.z*leg.dir;
      let hi=lane,lo=-Infinity;
      for(const c of parked){
        const ox=c.x-p.x,oz=c.z-p.z,along=ox*dx+oz*dz,left=ox*dz-oz*dx;
        // (On the centre line, such as a traffic island's bollard: passed on the right, keeping left.)
        if(Math.abs(along)>12||Math.abs(left)>4.5)continue;
        // The parked car's extent along the road and across it.
        const t=inward.get(c),coming=!!t&&t.x*dx+t.z*dz>0;
        const hw=coming?SPLITTER_BOLLARD:c.halfWidth??.9,hl=coming?SPLITTER_BOLLARD:c.halfLength??2.2;
        const f=c.heading===undefined?{x:dx,z:dz}:forwardFromHeading(c.heading),r=c.heading===undefined?{x:-dz,z:dx}:rightFromHeading(c.heading);
        const extAlong=hl*Math.abs(f.x*dx+f.z*dz)+hw*Math.abs(r.x*dx+r.z*dz);
        const extAcross=hl*Math.abs(f.x*dz-f.z*dx)+hw*Math.abs(r.x*dz-r.z*dx);
        if(Math.abs(along)>extAlong+HALF_LENGTH+ALONGSIDE)continue;
        const room=extAcross+HALF_WIDTH+CLEARANCE;
        if(left>=.3&&!coming)hi=Math.min(hi,left-room);else lo=Math.max(lo,left+room);
      }
      // (How far left the car can go: to just short of the left kerb.)
      const edge=Math.max(lane,roadHalfWidth(leg.road)-HALF_WIDTH-KERB_ROOM);
      raw.push({x:p.x,z:p.z,dx,dz,lane,hi,lo,leg:legIndex,edge,half:roadHalfWidth(leg.road),oneway:!!leg.road.oneway});
    }
  }
  // Out past parked cars and back in again at no more than EASE across per metre along: a sharper swing reads as a
  // bend to the assistance's bend braking, which held the car well under the limit past parked cars.
  // Parked cars too close together for the path to get back to its lane between them are passed in one swing, at the
  // shallower of the two, not in and out between them (a zig-zag, each kink of it another "bend").
  // Turning into a road with a car parked just inside (TURN_IN), the car turns in already easing out towards the crown
  // (it has no straight run to ease out on): from the corner it eases out three times as early. A car parked further
  // in is eased out to after the car is on its lane out of the turn (SETTLE): before, a car parked up to about 30 m
  // in had the path out towards the crown from the corner on, and the car came out of a right turn 1.5 m or more off
  // its lane, into the way of traffic coming the other way.
  // Approaching a turn the car comes back in after a parked car sooner (TURN_BACK); coming off the right-hand lane of a
  // one-way road, it moves over to its lane on the new road sooner (OFF_RIGHT_LANE), and into a road with its lane
  // further left, over to it within LANE_REACH (LANE_REACH_ON going straight on). Cars close together are passed in
  // one swing only where traffic coming the other way can still get by (ONCOMING_ROOM), and the tips of the swings are
  // rounded (ROUND).
  const along=[0];
  for(let i=1;i<raw.length;i++)along.push(along[i-1]!+Math.hypot(raw[i]!.x-raw[i-1]!.x,raw[i]!.z-raw[i-1]!.z));
  const legStart=raw.map(p=>raw.findIndex(q=>q.leg===p.leg)); // (index of the first point of each point's leg)
  const legEnd=raw.map((p,i)=>{let k=i;while(k+1<raw.length&&raw[k+1]!.leg===p.leg)k++;return k}); // (and the last)
  // (Whether each point's leg ends in a turn; how quickly each point may come back in after a parked car: quicker
  // approaching a turn.)
  const turnsAfter=raw.map((p,i)=>{
    const a=raw[legEnd[i]!]!,n=raw[legEnd[i]!+1];
    return !!n&&Math.abs(Math.atan2(a.dx*n.dz-a.dz*n.dx,a.dx*n.dx+a.dz*n.dz))>TURN_BACK_ANGLE;
  });
  const backAt=raw.map((p,i)=>turnsAfter[i]&&along[legEnd[i]!]!-along[i]!<TURN_BACK_REACH?TURN_BACK:EASE);
  const need=raw.map(p=>p.hi);
  for(let i=0,last=-1;i<raw.length;i++){
    if(need[i]!>=raw[i]!.lane-.05)continue;
    if(last>=0&&last<i-1&&raw[last]!.leg===raw[i]!.leg
      &&along[i]!-along[last]!<(raw[last]!.lane-need[last]!)/backAt[i]!+(raw[i]!.lane-need[i]!)/EASE){
      const shallow=Math.max(need[last]!,need[i]!);
      if(raw[i]!.oneway||raw[i]!.half+shallow-HALF_WIDTH>=ONCOMING_ROOM)for(let k=last+1;k<i;k++)need[k]=Math.min(need[k]!,shallow);
    }
    last=i;
  }
  // (How far left each point must be for things on its right, spread a few metres either way.)
  const los=raw.map((p,i)=>{
    let lo=-Infinity;
    for(let j=Math.max(0,i-8);j<=Math.min(raw.length-1,i+8);j++)lo=Math.max(lo,raw[j]!.lo-Math.abs(j-i)*(j<i?.6:.3));
    return lo;
  });
  const his=raw.map((p,i)=>{
    let hi=p.lane;
    for(let j=i;j>=0&&along[i]!-along[j]!<EASE_REACH;j--){
      // (The right-hand lane of a one-way road behind, no parked car there.)
      const offRight=raw[j]!.leg!==p.leg&&raw[j]!.lane<-.05&&need[j]!>=raw[j]!.lane-.05;
      // (The lane of another road behind, no parked car there: over to this one at EASE, or within LANE_REACH where the
      // road is not turned off again soon. And a squeeze behind, a bollard on the right.)
      const lanes=raw[j]!.leg!==p.leg&&need[j]!>=raw[j]!.lane-.05,soon=backAt[i]===TURN_BACK,back=lanes?EASE:backAt[i]!;
      const lane=lanes&&!soon?(p.lane-raw[j]!.lane)/(turnsAfter[j]?LANE_REACH:LANE_REACH_ON):0,pinch=los[j]!>raw[j]!.lane;
      const rate=offRight?OFF_RIGHT_LANE:Math.max(pinch?Math.max(PINCH_BACK,back):back,lane);
      hi=Math.min(hi,need[j]!+(along[i]!-along[j]!)*rate);
    }
    for(let j=i;j<raw.length&&along[j]!-along[i]!<EASE_REACH;j++){
      const ahead=along[j]!-along[i]!,sameRoad=p.leg>0&&raw[j]!.leg===p.leg,start=along[legStart[i]!]!;
      // (The part of the way to it within SETTLE of the corner.)
      const settling=sameRoad?Math.max(0,Math.min(along[j]!,start+SETTLE)-along[i]!):0;
      hi=Math.min(hi,need[j]!+(sameRoad&&along[j]!-start<=TURN_IN?ahead*EASE/3:(ahead-settling)*EASE+settling*SETTLE_EASE));
    }
    return hi;
  });
  const lanePoints=raw.map((p,i)=>{
    // (The mean over ROUND metres either side, on the same leg, where that is further right; not in a squeeze.)
    let sum=0,n=0;
    for(let k=i;k>=0&&raw[k]!.leg===p.leg&&along[i]!-along[k]!<=ROUND;k--){sum+=his[k]!;n++}
    for(let k=i+1;k<raw.length&&raw[k]!.leg===p.leg&&along[k]!-along[i]!<=ROUND;k++){sum+=his[k]!;n++}
    const hi=los[i]!>p.lane?his[i]!:Math.min(his[i]!,sum/n),lo=los[i]!;
    // Pressed from the right (a traffic island's bollard) with nothing on the left: over to the left as far as it
    // needs, short of the kerb; between things both sides, the middle of the gap.
    const off=hi>=lo?hi:hi>=p.lane?Math.min(lo,p.edge):(hi+lo)/2;
    return {x:p.x+p.dz*off,z:p.z-p.dx*off,leg:p.leg};
  });
  // Corners: the lane lines of two roads meet at an angle (and the lane offsets put the last point of one a little
  // past the first of the next), so the last and first few metres either side of each join are replaced with a
  // smooth curve through the corner, the way a car turns.
  // The curve starts and ends CUT metres either side of the join: 5 m (about a 5 m radius for a right angle, a turn
  // into a side road). A sharper turn (a road meeting at an acute angle) would ask for a tighter curve than the car can
  // turn (about 4.3 m at the least): there the curve is as wide as it can be (up to 12 m) with the whole car still on
  // the carriageway along it (`onRoad`, where given).
  const byLeg=legs.map((_,leg)=>lanePoints.filter(p=>p.leg===leg));
  // The mini-roundabout at a join between two legs, to be driven round its disc. Where the roads meet at its middle
  // (mapped as one point) the lanes' ends are beside each other there, not either side of the disc: a curve round the
  // disc between them went all the way round. There the join is a corner like any other, which keeps the disc on
  // the right (the lane lines cross to the left of it, UK).
  const roundMini=(q:Vec2,r:Vec2)=>{
    const m=miniAt(minis,{x:(q.x+r.x)/2,z:(q.z+r.z)/2});
    if(!m||ringLanes(m))return m;
    return Math.hypot(q.x-m.position.x,q.z-m.position.z)<m.radius/2&&Math.hypot(r.x-m.position.x,r.z-m.position.z)<m.radius/2?null:m;
  };
  // (Its middle control point: where the two lane lines cross, so the curve leaves one lane and joins the next in
  // line with each, where that is beyond the end of the one and before the start of the next (a right turn: the
  // lanes cross out in the junction). Halfway between the ends otherwise: a left turn's lanes cross short of the
  // corner, and a curve through there would be tighter than the car can turn.)
  // (The halfway point on a right turn left the curve joining the road turned into at about 7 degrees to it, towards
  // the left kerb: the car came out of the turn heading for the parked cars there.)
  const curve=(prev:Vec2,start:Vec2,from:Vec2,to:Vec2)=>{
    const c=crossing(from,prev,start,to)??{x:(prev.x+start.x)/2,z:(prev.z+start.z)/2},out:Vec2[]=[];
    for(let k=1;k<6;k++){const t=k/6,u=1-t;out.push({x:u*u*from.x+2*u*t*c.x+t*t*to.x,z:u*u*from.z+2*u*t*c.z+t*t*to.z})}
    return out;
  };
  const beyond=(pts:readonly Vec2[],from:Vec2,cut:number)=>pts.find(p=>Math.hypot(p.x-from.x,p.z-from.z)>cut);
  const cutAt=legs.map((_,leg)=>{
    const a=byLeg[leg-1],b=byLeg[leg];
    if(!onRoad||!a||a.length<2||!b||b.length<2)return 5;
    const p=a.at(-2)!,q=a.at(-1)!,r=b[0]!,t=b[1]!;
    if(roundMini(q,r))return 5;
    const turn=Math.abs(Math.atan2((q.x-p.x)*(t.z-r.z)-(q.z-p.z)*(t.x-r.x),(q.x-p.x)*(t.x-r.x)+(q.z-p.z)*(t.z-r.z)));
    const want=Math.min(12,5*Math.tan(Math.min(turn,2.6)/2));
    for(let cut=Math.floor(want);cut>5;cut--){
      const from=beyond([...a].reverse(),q,cut),to=beyond(b,r,cut);
      if(!from||!to)continue;
      const pts=[from,...curve(q,r,from,to),to];
      // The car's sides along the curve on the carriageway.
      if(pts.every((m,i)=>{const n=pts[Math.min(i+1,pts.length-1)]!,o=pts[Math.max(i-1,0)]!,dx=n.x-o.x,dz=n.z-o.z,l=Math.hypot(dx,dz)||1;
        return onRoad(m.x,m.z)&&onRoad(m.x-dz/l*HALF_WIDTH,m.z+dx/l*HALF_WIDTH)&&onRoad(m.x+dz/l*HALF_WIDTH,m.z-dx/l*HALF_WIDTH)}))return cut;
    }
    return 5;
  });
  const out:Vec2[]=[];
  for(let leg=0;leg<legs.length;leg++){
    const pts=byLeg[leg]!;
    if(pts.length===0)continue;
    const start=pts[0]!,end=pts.at(-1)!,cutStart=cutAt[leg]!,cutEnd=cutAt[leg+1]??5;
    const kept=pts.filter(p=>(leg===0||Math.hypot(p.x-start.x,p.z-start.z)>cutStart)&&(leg===legs.length-1||Math.hypot(p.x-end.x,p.z-end.z)>cutEnd));
    // (A leg shorter than its two corners' cuts keeps its middle point, so both corners are driven: without it the
    // corner into it was skipped, and the next corner's curve, from the leg before, cut inside it over the pavement
    // (Bredbury 1, Stockport Road West into Ashton Road: 9 m of Ashton Road between two joins). Only where it joins the
    // legs either side: a plan can step across a stub of the other carriageway that meets neither (Chelmsford 4, on
    // Parkway), and a point on it pulled the line over the pavement.)
    const joins=(a:Vec2|undefined,b:Vec2|undefined)=>!!a&&!!b&&Math.hypot(a.x-b.x,a.z-b.z)<JOINED;
    if(kept.length===0&&leg>0&&leg<legs.length-1&&pts.length>1&&joins(byLeg[leg-1]?.at(-1),start)&&joins(end,byLeg[leg+1]?.[0]))
      kept.push(pts[Math.floor(pts.length/2)]!);
    const prev=leg>0?lanePoints.filter(p=>p.leg===leg-1).at(-1):undefined;
    const from=out.at(-1),to=kept[0];
    if(prev&&from&&to){
      const c={x:(prev.x+start.x)/2,z:(prev.z+start.z)/2};
      // A mini-roundabout: clockwise round its disc (from where the road in meets it to where the road out leaves).
      const mini=roundMini(prev,start),ring=mini?ringLanes(mini):undefined;
      if(ring){
        // A bigger roundabout: from where the way in reaches the ring's edge, round in the lane for the exit (out a
        // lane at a time past the exits before), to where the way out leaves it (roundaboutLanes.ts).
        while(out.length>2&&onRing(ring,out.at(-1)!,.5))out.pop();
        const next=pts.slice(1).find(p=>!onRing(ring,p,.5))??kept[0]??start,from2=out.at(-2)??prev,a2=out.at(-1)??prev;
        // (The way out's direction where the car joins it, not further on where it may bend.)
        const i=pts.indexOf(next as typeof pts[number]),before=pts[i-1]&&i>0?pts[i-1]!:next,after=pts[i+1]??next;
        const dir=(p:Vec2,q:Vec2)=>{const l=Math.hypot(q.x-p.x,q.z-p.z)||1;return {x:(q.x-p.x)/l,z:(q.z-p.z)/l}};
        out.push(...aroundRing(ring,a2,next,dir(from2,a2),before!==next?dir(before,next):dir(next,after),undefined,undefined,ring.length>=SMALL_RING?start:undefined,
          onRoad&&(pts=>ringFit(pts,ring,onRoad))).points.slice(1));
        for(const p of kept)if(!onRing(ring,p,.5)&&p!==next)out.push({x:p.x,z:p.z});
        continue;
      }
      if(mini)out.push(...leaveMini(mini,aroundMini(mini,prev,start,TIGHTEST_TURN),to,onRoad));
      else out.push(...curve(prev,start,from,to));
    }
    for(const p of kept)out.push({x:p.x,z:p.z});
  }
  // (Where the map has a mini-roundabout as one point, the joins above cross its disc: taken round it.)
  return roundMinis(out,minis.filter(m=>!ringLanes(m)),TIGHTEST_TURN,onRoad);
}
