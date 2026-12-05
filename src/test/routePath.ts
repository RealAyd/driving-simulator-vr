import {forwardFromHeading,rightFromHeading,type Vec2} from '../contracts';
import {aroundMini,miniAt,roundMinis,type MiniRoundabout} from '../world/miniRoundabout';
import {aroundRing,onRing,ringLanes} from '../world/roundaboutLanes';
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

/** Out past a parked car and back in: the most the path moves across per metre along. 1 in 16 turns it by under
 * 0.07 radians, which the bend braking (SteeringAssist.brakeFor) takes for a bend no sharper than 30 mph allows. */
const EASE=1/16;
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

/** Turning right by more than this at the end of a leg (radians) takes the right-hand lane of a one-way road. */
const RIGHT_TURN=.5;

/**
 * The lane along a leg (metres left of the centreline): the left lane; on a one-way road of two lanes or more, the
 * left-hand lane, or the right-hand lane for a right turn at its end (Highway Code rule 186, and rule 177 for a
 * right turn off a one-way street).
 */
function laneFor(leg:RouteLeg,next:RouteLeg|undefined):number{
  const {count,width}=leg.road.lanes;
  if(!leg.road.oneway||count<2)return keepLeftOffset(leg.road,HALF_WIDTH);
  const outer=(count-1)*width/2;
  if(!next)return outer;
  const a=pointAtAlong(leg.road,leg.to).direction,b=pointAtAlong(next.road,next.from).direction;
  const ax=a.x*leg.dir,az=a.z*leg.dir,bx=b.x*next.dir,bz=b.z*next.dir;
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
  const raw:Array<{x:number;z:number;dx:number;dz:number;lane:number;hi:number;lo:number;leg:number;edge:number}>=[];
  for(const [legIndex,leg] of legs.entries()){
    const n=Math.max(1,Math.ceil(Math.abs(leg.to-leg.from)/3)),lane=laneFor(leg,legs[legIndex+1]);
    for(let k=0;k<=n;k++){
      const p=pointAtAlong(leg.road,leg.from+(leg.to-leg.from)*k/n),dx=p.direction.x*leg.dir,dz=p.direction.z*leg.dir;
      let hi=lane,lo=-Infinity;
      for(const c of parked){
        const ox=c.x-p.x,oz=c.z-p.z,along=ox*dx+oz*dz,left=ox*dz-oz*dx;
        // (On the centre line, such as a traffic island's bollard: passed on the right, keeping left.)
        if(Math.abs(along)>12||Math.abs(left)>4.5)continue;
        // The parked car's extent along the road and across it.
        const hw=c.halfWidth??.9,hl=c.halfLength??2.2;
        const f=c.heading===undefined?{x:dx,z:dz}:forwardFromHeading(c.heading),r=c.heading===undefined?{x:-dz,z:dx}:rightFromHeading(c.heading);
        const extAlong=hl*Math.abs(f.x*dx+f.z*dz)+hw*Math.abs(r.x*dx+r.z*dz);
        const extAcross=hl*Math.abs(f.x*dz-f.z*dx)+hw*Math.abs(r.x*dz-r.z*dx);
        if(Math.abs(along)>extAlong+HALF_LENGTH+ALONGSIDE)continue;
        const room=extAcross+HALF_WIDTH+CLEARANCE;
        if(left>=.3)hi=Math.min(hi,left-room);else lo=Math.max(lo,left+room);
      }
      // (How far left the car can go: to just short of the left kerb.)
      const edge=Math.max(lane,roadHalfWidth(leg.road)-HALF_WIDTH-KERB_ROOM);
      raw.push({x:p.x,z:p.z,dx,dz,lane,hi,lo,leg:legIndex,edge});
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
  const along=[0];
  for(let i=1;i<raw.length;i++)along.push(along[i-1]!+Math.hypot(raw[i]!.x-raw[i-1]!.x,raw[i]!.z-raw[i-1]!.z));
  const legStart=raw.map(p=>raw.findIndex(q=>q.leg===p.leg)); // (index of the first point of each point's leg)
  const need=raw.map(p=>p.hi);
  for(let i=0,last=-1;i<raw.length;i++){
    if(need[i]!>=raw[i]!.lane-.05)continue;
    if(last>=0&&last<i-1&&raw[last]!.leg===raw[i]!.leg
      &&along[i]!-along[last]!<(raw[last]!.lane-need[last]!+raw[i]!.lane-need[i]!)/EASE){
      const shallow=Math.max(need[last]!,need[i]!);
      for(let k=last+1;k<i;k++)need[k]=Math.min(need[k]!,shallow);
    }
    last=i;
  }
  const lanePoints=raw.map((p,i)=>{
    let hi=p.lane,lo=-Infinity;
    for(let j=i;j>=0&&along[i]!-along[j]!<EASE_REACH;j--)hi=Math.min(hi,need[j]!+(along[i]!-along[j]!)*EASE);
    for(let j=i;j<raw.length&&along[j]!-along[i]!<EASE_REACH;j++){
      const ahead=along[j]!-along[i]!,sameRoad=p.leg>0&&raw[j]!.leg===p.leg,start=along[legStart[i]!]!;
      // (The part of the way to it within SETTLE of the corner.)
      const settling=sameRoad?Math.max(0,Math.min(along[j]!,start+SETTLE)-along[i]!):0;
      hi=Math.min(hi,need[j]!+(sameRoad&&along[j]!-start<=TURN_IN?ahead*EASE/3:(ahead-settling)*EASE+settling*SETTLE_EASE));
    }
    for(let j=Math.max(0,i-8);j<=Math.min(raw.length-1,i+8);j++)lo=Math.max(lo,raw[j]!.lo-Math.abs(j-i)*(j<i?.6:.3));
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
        out.push(...aroundRing(ring,a2,next,dir(from2,a2),before!==next?dir(before,next):dir(next,after)).points.slice(1));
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
