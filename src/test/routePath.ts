import {forwardFromHeading,rightFromHeading,type Vec2} from '../contracts';
import {aroundMini,miniBetween,roundMinis,type MiniRoundabout} from '../world/miniRoundabout';
import {arrowLanes,laneMiddle,lanesFor,lanesOn,roundMove,roundPoints,type LinesOf,type Move} from '../world/roadLanes';
import {ahead as ringAhead,aroundRing,onRing,project,ringLanes} from '../world/roundaboutLanes';
import {keepLeftOffset,pointAtAlong,roadHalfWidth,sampleRoad} from '../world/roadGeometry';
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
/** Out round roadworks and back in: slowly, so more sharply, and back in its lane before whoever waits past them for their turn. */
const WORKS_EASE=1/9;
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
const EASE_REACH=120;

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
/** Where the last MEETING metres of one line cross the first of another: the point, and the points just before it on each. None within
 * a metre of their ends, where they meet as they are. */
function meeting(a:readonly Vec2[],b:readonly Vec2[]):{at:Vec2;i:number;j:number}|null{
  const end=a.at(-1)!,start=b[0]!,far=(p:Vec2,q:Vec2)=>Math.hypot(p.x-q.x,p.z-q.z);
  for(let i=a.length-2;i>0&&far(a[i+1]!,end)<MEETING;i--)for(let j=0;j<b.length-2&&far(b[j]!,start)<MEETING;j++){
    const p=a[i]!,q=a[i+1]!,r=b[j]!,t=b[j+1]!,ux=q.x-p.x,uz=q.z-p.z,vx=t.x-r.x,vz=t.z-r.z,cr=ux*vz-uz*vx;
    if(Math.abs(cr)<1e-6)continue;
    const u=((r.x-p.x)*vz-(r.z-p.z)*vx)/cr,v=((r.x-p.x)*uz-(r.z-p.z)*ux)/cr;
    if(u<0||u>1||v<0||v>1)continue;
    const at={x:p.x+ux*u,z:p.z+uz*u};
    return far(at,end)<1&&far(at,start)<1?null:{at,i,j};
  }
  return null;
}
const MEETING=16;
/** A way out this near round from the way in (metres) is beside it; aroundRing takes that for all the way round. */
const BESIDE=6;
/** A corner's curve begins and ends this far either side of it (metres), where it need be no wider. */
const CUT=5;
/** How far beyond the end of one lane, or before the start of the next, their crossing is used for a corner (m). */
const CROSSING_REACH=4;

/** A left turn (more than LEFT_FROM radians, less than LEFT_TO; a gentler one has a longer curve, to move over to its lane) is an arc from the one lane to the other, its radius (the car's
 * middle) the first that fits of LEFT_RADII: the whole car on the road round the kerb, and on its own half of the road it turns
 * into. (No wider than it needs: a wide one begins well before the line where the car waits, and it would stand there askew.) Its lanes are taken as straight as far as the arc reaches (within LEFT_STRAIGHT metres). */
const LEFT_FROM=.9,LEFT_TO=2.3,LEFT_RADII=[5.1,5.4,5.7,6,6.5,7,4.9,TIGHTEST_TURN],LEFT_STRAIGHT=.3,LEFT_WAY=[3,9] as const;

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

/** A roundabout shorter than this round its middle (metres; about 11 m radius) is driven in on the left lane. */
export const SMALL_RING=70;

/** Turning right by more than this at the end of a leg (radians) takes the right-hand lane of a one-way road. */
const RIGHT_TURN=.5;

/** The car is in its lane this far before a line or a turn (metres), before anyone waiting there; where the road is too short for
 * that, at least QUEUE_LEAST before it, and shorter still, from the corner it came round. */
const QUEUE=25,QUEUE_LEAST=8;
/** A line this near before a turn is that turn's; one this near before another line or turn has its lane for that one too. */
const LINE_OF=40,SOON=60;
/** A bend of less than this (radians) into a piece shorter than this (metres), and a turn the other way at its end, are one turn. */
const KINK=.9,KINK_LONG=25;
/** Where the road has fewer lanes past a junction, the car moves over once past the line: by at most this much per metre. */
const PAST_LINE=.4;
/** Where the road widens to its lanes just before a line, the car is across by RAMP_END before the line (metres), over at least RAMP_LEAST. */
const RAMP_END=7,RAMP_LEAST=6;
/** A piece of road shorter than this (metres), as in the middle of a junction, is too short to change lane on: moved over to before it. */
const STUB=12;

/** Which way the learner is told to go at the roundabout between the end of one road and the start of the next, or at a line, where that
 * is said. */
export type Told=(at:Vec2,out?:Vec2)=>Move|undefined;
/** Lanes for the legs of a way: where each is driven, which joins are turns, and how soon the car must be over. */
interface LanePlan{
  /** The lane (1: the left-hand one) `d` metres into a leg, and where it is (metres left of the centreline). */
  lane:(leg:number,d:number)=>number;offset:(leg:number,d:number)=>number;
  /** Whether a leg ends in a turn or a roundabout, not just in the next piece of the road. */
  turns:boolean[];
  /** Which way each leg's end leads. */
  move:Move[];
  /** From the end of a leg on to the next line (metres), and back to the last line; and whether it next goes right. */
  next:number[];last:number[];right:boolean[];
  /** Each line and turn: on which leg, how far along them all, the way on from there, and the lane for it, taken from `from`. */
  gates:ReadonlyArray<{leg:number;s:number;move:Move;points:Move;line:boolean;right:boolean;lane:number;lanes:number;from:number}>;
  /** The lane at the end of a leg, of how many. */
  out:Array<{lane:number;lanes:number}>;
}

/**
 * Which lane the car is in all along its way: the left-hand one, but at each line or turn the one for where it goes next (the
 * map's arrows, else the Highway Code: rules 179 to 186), reached before the queue there, and kept until past the junction.
 */
export function planLanes(legs:readonly RouteLeg[],minis:readonly MiniRoundabout[],lines?:LinesOf,told?:Told):LanePlan{
  const long=legs.map(l=>Math.abs(l.to-l.from)),start=[0];
  for(const l of long)start.push(start.at(-1)!+l);
  const dirAt=(l:RouteLeg,along:number)=>{const d=pointAtAlong(l.road,along).direction;return {x:d.x*l.dir,z:d.z*l.dir}};
  const turnTo=(i:number)=>{const l=legs[i],n=legs[i+1];if(!l||!n)return null;const a=dirAt(l,l.to),b=dirAt(n,n.from);return Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z)};
  const own=(i:number)=>!!legs[i+1]&&legs[i+1]!.road===legs[i]!.road&&legs[i+1]!.dir===legs[i]!.dir;
  const ringed=legs.map(()=>false);
  const joins=legs.map((leg,i):{move:Move;points:Move}|null=>{
    const next=legs[i+1];
    // (A road's own corner is driven as a turn, and is nothing to choose a lane for.)
    if(!next||own(i))return null;
    const end=pointAtAlong(leg.road,leg.to),begin=pointAtAlong(next.road,next.from),a=dirAt(leg,leg.to),b=dirAt(next,next.from);
    const m=miniBetween(minis,end,begin),ring=m&&ringLanes(m);
    if(ring){
      ringed[i]=true;
      const round=ringAhead(ring,project(ring,end).along,project(ring,begin).along);
      // (The way out beside the way in, on its left: the first exit, not all the way round. A small roundabout's first
      // exit leaves within a few metres of the way on.)
      if(round<8&&(begin.x-end.x)*a.z-(begin.z-end.z)*a.x>0)return {move:'left',points:'left'};
      const {exit}=aroundRing(ring,end,begin,a,b),part=(round<6?round+ring.length:round)/ring.length,by=told?.(end,begin);
      return by?{move:exit<=1&&by==='ahead'?'left':by,points:by}:{move:roundMove(exit,part),points:roundPoints(part)};
    }
    // (Positive: to the right, clockwise.)
    const turn=turnTo(i)!,then=long[i+1]!<KINK_LONG?turnTo(i+1):null;
    // (A slight bend one way in the junction itself, before the turn the other way: that turn is what the lane is for.)
    if(!m&&then!==null&&Math.abs(turn)<KINK&&turn*then<0&&Math.abs(then)>RIGHT_TURN)return null;
    const move:Move=turn>RIGHT_TURN?'right':turn<-RIGHT_TURN?'left':'ahead';
    return m||move!=='ahead'?{move,points:move}:null;
  });
  // Which way it goes past a line at the end of a leg: over a junction the map has in several short pieces (the gap in a dual
  // carriageway's middle), all their bends together.
  const past=legs.map((_,i)=>{
    if(joins[i]||own(i))return joins[i]!;
    let net=turnTo(i)??0;
    for(let k=i+1;k<legs.length-1&&long[k]!<KINK_LONG&&k<i+4&&!own(k);k++){
      if(minis.length&&miniBetween(minis,pointAtAlong(legs[k]!.road,legs[k]!.to),pointAtAlong(legs[k+1]!.road,legs[k+1]!.from)))break;
      net+=turnTo(k)!;
      if(Math.abs(net)>RIGHT_TURN)return {move:net>0?'right' as Move:'left' as Move,points:net>0?'right' as Move:'left' as Move};
    }
    return null;
  });
  // Where a lane is needed: at each line, for the turn close behind it, and at each turn.
  const gates=legs.flatMap((leg,i)=>{
    const end=long[i]!,join=joins[i],at=(lines?.(leg.road,leg.dir)??[]).map(s=>(s-leg.from)*leg.dir).filter(d=>d>0&&d<=end+3).map(d=>Math.min(d,end)).sort((a,b)=>a-b);
    const here=at.map(d=>({leg:i,s:start[i]!+d,...(past[i]&&end-d<LINE_OF?past[i]!:{move:'ahead' as Move,points:'ahead' as Move}),line:true}));
    if(join&&!(here.length&&end-at.at(-1)!<LINE_OF))here.push({leg:i,s:start[i]!+end,...join,line:false});
    return here;
  }).map(g=>{
    const l=legs[g.leg]!,by=g.line&&!ringed[g.leg]?told?.(pointAtAlong(l.road,l.from+(g.s-start[g.leg]!)*l.dir)):undefined;
    return by?{...g,move:by,points:by}:g;
  }).map(g=>({...g,right:false,from:0,lane:1,lanes:Math.max(1,lanesOn(legs[g.leg]!.road,legs[g.leg]!.dir))}));
  for(let k=gates.length-1;k>=0;k--){
    const g=gates[k]!,leg=legs[g.leg]!,then=gates[k+1],on=lanesFor(leg.road,leg.dir,g.move,g.points);
    // (On to another line or turn soon after: in the lane for that one, as far as this one's arrows let it.)
    const for2=g.move==='ahead'&&then&&then.s-g.s<SOON&&then.right?Math.max(1,g.lanes-(then.lanes-then.lane)):0,given=arrowLanes(leg.road,leg.dir,g.points);
    g.lane=Math.min(g.lanes,for2?given.length?given.reduce((a,b)=>Math.abs(b-for2)<Math.abs(a-for2)?b:a):for2:on[0]!);
    g.right=g.lane>1||g.move==='right'||for2>0;
  }
  // From where to where each lane is kept: before the queue at the line, to the end of its leg.
  const zones:Array<{from:number;to:number;lane:number;lanes:number}>=[];
  const ramps:Array<{from:number;to:number}>=[];
  for(const g of gates){
    // (Since the last corner; or since the road has had that many lanes.)
    let corner=0,flare=false;for(let i=0;i<g.leg;i++){const few=g.lane>1&&lanesOn(legs[i]!.road,legs[i]!.dir)<2;if(joins[i]||few){corner=start[i+1]!;flare=!joins[i]}}
    const over=(g.lane-1)*legs[g.leg]!.road.lanes.width/EASE,room=g.s-corner,before=zones.at(-1),leave=start[g.leg+1]!,end=leave-g.s<LINE_OF?leave:g.s;
    let from=g.lane===1?g.s-QUEUE:room>=over+QUEUE?g.s-QUEUE:room>=over+QUEUE_LEAST?corner+over:corner;
    // (No room to move over gently where the road widens: across as it does, straight again by the line.)
    if(g.lane>1&&from===corner&&flare&&long[g.leg]!>=STUB)ramps.push({from:corner,to:corner+Math.max(RAMP_LEAST,room-(room<18?RAMP_END/2:RAMP_END))});
    if(before&&before.to>corner&&before.lane>1&&g.lane>1&&from-before.to<2*over+20)from=before.to;
    if(before)from=Math.max(from,Math.min(before.to,g.s));
    g.from=from;
    zones.push({from,to:end,lane:g.lane,lanes:g.lanes});
  }
  const lane=(i:number,d:number)=>{
    const s=start[i]!+d,n=Math.max(1,lanesOn(legs[i]!.road,legs[i]!.dir)),z=zones.find(q=>s>=q.from-1e-6&&s<=q.to+1e-6&&(s<q.to-1e-6||q.to>start[i]!+1e-6));
    // (The same lane counted from the right, where a piece of the road before the line has fewer.)
    return !z||z.lane===1?1:Math.max(1,n-(z.lanes-z.lane));
  };
  const laid=(i:number,d:number)=>{
    const {road,dir}=legs[i]!;
    if(!road.oneway&&road.lanes.count<3)return keepLeftOffset(road,HALF_WIDTH);
    const to=laneMiddle(road,dir,lane(i,d)),s=start[i]!+d,ramp=ramps.find(q=>s>=q.from-1e-6&&s<q.to),left=laneMiddle(road,dir,1);
    return ramp?left+(to-left)*(s-ramp.from)/(ramp.to-ramp.from):to;
  };
  // (Its lane on the right ends where the road goes on narrower: over to the left before it does, past the line where there is one.)
  const offset=(i:number,d:number)=>{
    const here=laid(i,d),next=legs[i+1],left=long[i]!-d;
    if(!next||joins[i]||here>-.05)return here;
    const there=laid(i+1,0),over=there-here,line=Math.max(-Infinity,...gates.filter(g=>g.line&&g.leg===i&&long[i]!-(g.s-start[i]!)<LINE_OF).map(g=>g.s-start[i]!));
    if(over<.1||-here<=roadHalfWidth(next.road)-HALF_WIDTH)return here;
    const room=Math.max(over/PAST_LINE,Math.min(over/EASE,long[i]!-line));
    return left<room?here+over*(1-left/room):here;
  };
  return {lane,offset,gates,turns:joins.map((j,i)=>!!j||own(i)),move:joins.map((j,i)=>own(i)?turnTo(i)!>0?'right':'left':j?.move??'ahead'),
    next:legs.map((_,i)=>(gates.find(g=>g.s>start[i+1]!+1)?.s??Infinity)-start[i+1]!),
    last:legs.map((_,i)=>start[i+1]!-Math.max(-Infinity,...gates.filter(g=>g.line&&g.s<=start[i+1]!+1e-6).map(g=>g.s))),
    right:legs.map((_,i)=>!!gates.find(g=>g.s>start[i+1]!+1)?.right),
    out:legs.map((leg,i)=>({lane:lane(i,long[i]!),lanes:Math.max(1,lanesOn(leg.road,leg.dir))}))};
}

/** A road's own sharp corner (more than CORNER radians at one point, at least CORNER_FROM metres from where the leg begins and
 * ends, the road straight for CORNER_ALONE metres either side: two bends close together are gentle enough) is a turn like one into
 * another road: the leg in two there, so that it gets a curve. (Two-way roads: on a one-way road
 * of two lanes the lane would be chosen for a turn.) */
const CORNER=.7,CORNER_FROM=12,CORNER_ALONE=4;
function atCorners(leg:RouteLeg):RouteLeg[]{
  if(leg.road.oneway)return [leg];
  const line=leg.road.centreline,lo=Math.min(leg.from,leg.to)+CORNER_FROM,hi=Math.max(leg.from,leg.to)-CORNER_FROM,cuts:number[]=[];
  let along=0;
  for(let i=1;i+1<line.length;i++){
    const a=line[i-1]!,b=line[i]!,c=line[i+1]!;
    along+=Math.hypot(b.x-a.x,b.z-a.z);
    const ux=b.x-a.x,uz=b.z-a.z,vx=c.x-b.x,vz=c.z-b.z;
    if(Math.min(Math.hypot(ux,uz),Math.hypot(vx,vz))>CORNER_ALONE&&along>Math.max(lo,(cuts.at(-1)??-Infinity)+2*CORNER_FROM)&&along<hi&&Math.abs(Math.atan2(ux*vz-uz*vx,ux*vx+uz*vz))>CORNER)cuts.push(along);
  }
  if(leg.dir<0)cuts.reverse();
  // (Each part's ends a hair inside its own piece of the road: the way there is read off the piece it lies on.)
  const ends=[leg.from,...cuts,leg.to];
  return ends.slice(1).map((to,i)=>({...leg,from:ends[i]!+(i?leg.dir*.01:0),to:to-(i<cuts.length?leg.dir*.01:0)}));
}

/** The points (3 m apart at the most) of a stretch what is parked is looked for along. */
const STRETCH=10;
/**
 * The lane path along a mock test route, for assisted steering: points every 3 m in the left lane; past parked
 * cars, out towards the crown of the road (as a driver would), or between cars parked on both sides, easing in and
 * out over several metres. Offsets are metres left of the centreline. Each parked car is passed by its own size
 * (a van is wider than a small hatchback) with a clear gap; one given only as a point is taken as a typical car.
 * `lines`: where each road has a line across it, for the lane to be in there (planLanes); `told`: see Told.
 */
export function routeLanePath(planned:RouteLeg[],parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>,minis:readonly MiniRoundabout[]=[],
  onRoad?:(x:number,z:number)=>boolean,lines?:LinesOf,told?:Told):Vec2[]{
  const legs=planned.flatMap(atCorners);
  const plan=planLanes(legs,minis,lines,told);
  const raw:Array<{x:number;z:number;dx:number;dz:number;lane:number;hi:number;lo:number;leg:number;edge:number;half:number;oneway:boolean;works:boolean}>=[];
  for(const [legIndex,leg] of legs.entries()){
    const n=Math.max(1,Math.ceil(Math.abs(leg.to-leg.from)/3)),wide=Math.max(4.5,roadHalfWidth(leg.road));
    const line=leg.road.centreline,long=line.slice(1).reduce((s,q,i)=>s+Math.hypot(q.x-line[i]!.x,q.z-line[i]!.z),0);
    // (Those near this stretch of it only, and each found on the road once: along a kilometre of road, past hundreds, a hitch.)
    let near:typeof parked=[];
    const found=new Map<Vec2,ReturnType<typeof sampleRoad>>(),onIt=(c:Vec2)=>{let q=found.get(c);if(!q)found.set(c,q=sampleRoad(leg.road,c.x,c.z));return q};
    for(let k=0;k<=n;k++){
      const lane=plan.offset(legIndex,Math.abs(leg.to-leg.from)*k/n);
      const p=pointAtAlong(leg.road,leg.from+(leg.to-leg.from)*k/n),dx=p.direction.x*leg.dir,dz=p.direction.z*leg.dir;
      if(k%STRETCH===0)near=parked.filter(c=>Math.hypot(c.x-p.x,c.z-p.z)<STRETCH*3+12+wide);
      let hi=lane,lo=-Infinity,works=false;
      for(const c of near){
        const ox=c.x-p.x,oz=c.z-p.z,along=ox*dx+oz*dz,left=ox*dz-oz*dx;
        // (On the centre line, such as a traffic island's bollard: passed on the right, keeping left.)
        if(Math.abs(along)>12||Math.abs(left)>wide)continue;
        // (Beside another part of the road, round a bend from here: from here it can seem to stand on the other side of the way, and
        // the way went over to it instead of round it. Passed where it is.)
        const by=onIt(c);
        if(by.distance<wide&&by.along>.1&&by.along<long-.1&&(-by.lateral*leg.dir>=.3)!==(left>=.3))continue;
        // The parked car's extent along the road and across it.
        const hw=c.halfWidth??.9,hl=c.halfLength??2.2;
        const f=c.heading===undefined?{x:dx,z:dz}:forwardFromHeading(c.heading),r=c.heading===undefined?{x:-dz,z:dx}:rightFromHeading(c.heading);
        const extAlong=hl*Math.abs(f.x*dx+f.z*dz)+hw*Math.abs(r.x*dx+r.z*dz);
        const extAcross=hl*Math.abs(f.x*dz-f.z*dx)+hw*Math.abs(r.x*dz-r.z*dx);
        if(Math.abs(along)>extAlong+HALF_LENGTH+ALONGSIDE)continue;
        const room=extAcross+HALF_WIDTH+CLEARANCE;
        if(left>=.3){if('works' in c&&left-room<hi)works=true;hi=Math.min(hi,left-room)}else lo=Math.max(lo,left+room);
      }
      // (How far left the car can go: to just short of the left kerb.)
      const edge=Math.max(lane,roadHalfWidth(leg.road)-HALF_WIDTH-KERB_ROOM);
      raw.push({x:p.x,z:p.z,dx,dz,lane,hi,lo,leg:legIndex,edge,half:roadHalfWidth(leg.road),oneway:!!leg.road.oneway,works});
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
  const begins=legs.map(()=>-1),ends=legs.map(()=>-1);raw.forEach((p,i)=>{if(begins[p.leg]!<0)begins[p.leg]=i;ends[p.leg]=i});
  const legStart=raw.map(p=>begins[p.leg]!),legEnd=raw.map(p=>ends[p.leg]!); // (index of the first and the last point of each point's leg)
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
  // (Whether the car turns, or goes round a roundabout, between two legs; where it does not, the road only has more lanes or fewer.)
  const turned=(a:number,b:number)=>{for(let k=a;k<b;k++)if(plan.turns[k])return true;return false};
  const lanes=legs.map(l=>lanesOn(l.road,l.dir)),many=legs.map((l,k)=>lanes[k]!>1||l.road.lanes.count>2),several=(a:number,b:number)=>many[a]!||many[b]!;
  const his=raw.map((p,i)=>{
    let hi=p.lane;
    for(let j=i;j>=0&&along[i]!-along[j]!<EASE_REACH;j--){
      // (The right-hand lane of a one-way road behind, no parked car there.)
      const offRight=raw[j]!.leg!==p.leg&&raw[j]!.lane<-.05&&need[j]!>=raw[j]!.lane-.05;
      // (The lane of another road behind, no parked car there: over to this one at EASE, or within LANE_REACH where the
      // road is not turned off again soon. And a squeeze behind, a bollard on the right.)
      const other=raw[j]!.leg!==p.leg&&need[j]!>=raw[j]!.lane-.05,soon=backAt[i]===TURN_BACK,back=other?EASE:backAt[i]!;
      const lane=other&&!soon?(p.lane-raw[j]!.lane)/(turnsAfter[j]?several(raw[j]!.leg,p.leg)?Math.max(RAMP_LEAST,Math.min(LANE_REACH,plan.next[raw[j]!.leg]!-RAMP_END)):LANE_REACH:LANE_REACH_ON):0,pinch=los[j]!>raw[j]!.lane;
      // (Over to a lane further left as the road goes on: gently, or before the queue at the next line.)
      if(other&&several(raw[j]!.leg,p.leg)&&!turned(raw[j]!.leg,p.leg)){
        const next=plan.next[raw[j]!.leg]!,room=Math.max(LANE_REACH_ON,next<QUEUE+LANE_REACH_ON?next-RAMP_END:next-QUEUE);
        hi=Math.min(hi,need[j]!+(along[i]!-along[j]!)*(plan.right[raw[j]!.leg]?EASE:Math.max(EASE,(p.lane-raw[j]!.lane)/room)));
        continue;
      }
      const rate=raw[j]!.works?WORKS_EASE:offRight?OFF_RIGHT_LANE:Math.max(pinch?Math.max(PINCH_BACK,back):back,lane);
      hi=Math.min(hi,need[j]!+(along[i]!-along[j]!)*rate);
    }
    for(let j=i;j<raw.length&&along[j]!-along[i]!<EASE_REACH;j++){
      const ahead=along[j]!-along[i]!,other=raw[j]!.leg!==p.leg&&need[j]!>=raw[j]!.lane-.05&&several(p.leg,raw[j]!.leg);
      // (Another road's lane: come to in the turn, not before it, over the line between two lanes; where the road goes on with
      // fewer, once past the line.)
      if(other&&(turned(p.leg,raw[j]!.leg)||lanes[p.leg]!<2&&lanes[raw[j]!.leg]!>1&&along[legEnd[j]!]!-along[legStart[j]!]!>=STUB))continue;
      if(other){const last=plan.last[raw[j]!.leg-1]!;hi=Math.min(hi,need[j]!+ahead*(last<LINE_OF?Math.max(EASE,Math.min(PAST_LINE,(p.lane-raw[j]!.lane)/Math.max(3,last-1))):EASE));continue}
      const sameRoad=p.leg>0&&raw[j]!.leg===p.leg,start=along[legStart[i]!]!;
      // (The part of the way to it within SETTLE of the corner.)
      const settling=sameRoad?Math.max(0,Math.min(along[j]!,start+SETTLE)-along[i]!):0;
      hi=Math.min(hi,need[j]!+(sameRoad&&along[j]!-start<=TURN_IN?ahead*EASE/3:raw[j]!.works?ahead*WORKS_EASE:(ahead-settling)*EASE+settling*SETTLE_EASE));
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
  const cornered=new Set<number>();
  // The mini-roundabout at a join between two legs, to be driven round its disc. Where the roads meet at its middle
  // (mapped as one point) the lanes' ends are beside each other there, not either side of the disc: a curve round the
  // disc between them went all the way round. There the join is a corner like any other, which keeps the disc on
  // the right (the lane lines cross to the left of it, UK).
  const roundMini=(q:Vec2&{leg:number},r:Vec2&{leg:number})=>{
    const last=legs[q.leg]!,next=legs[r.leg]!;
    const m=miniBetween(minis,pointAtAlong(last.road,last.to),pointAtAlong(next.road,next.from),{x:(q.x+r.x)/2,z:(q.z+r.z)/2});
    if(cornered.has(r.leg))return null;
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
  /** How often the car's middle or a side of it is off the carriageway round a corner begun and ended `cut` metres either side of it. */
  const off=(a:readonly Vec2[],b:readonly Vec2[],cut:number)=>{
    const q=a.at(-1)!,r=b[0]!,from=beyond([...a].reverse(),q,cut),to=beyond(b,r,cut);
    if(!from||!to||!onRoad)return Infinity;
    const pts=[from,...curve(q,r,from,to),to];
    return pts.reduce((sum,m,i)=>{const n=pts[Math.min(i+1,pts.length-1)]!,o=pts[Math.max(i-1,0)]!,dx=n.x-o.x,dz=n.z-o.z,l=Math.hypot(dx,dz)||1;
      return sum+[0,1,-1].filter(k=>!onRoad(m.x-dz/l*HALF_WIDTH*k,m.z+dx/l*HALF_WIDTH*k)).length},0);
  };
  // Out of or into a lane well to one side of a road of several, the two lanes cross before the roads' middles meet: turned
  // there, not on past it to the end of the one and back to the start of the other (over the kerb inside the corner).
  for(let leg=1;leg<legs.length;leg++){
    const a=byLeg[leg-1]!,b=byLeg[leg]!;
    if(!plan.turns[leg-1]||!several(leg-1,leg)||a.length<3||b.length<3)continue;
    // (At a mini-roundabout only to the left: that way on leaves short of the disc. From there on to the end of the lane, past the
    // way out, the way round began again and went all round it.)
    const end=pointAtAlong(legs[leg-1]!.road,legs[leg-1]!.to),m=miniBetween(minis,end,pointAtAlong(legs[leg]!.road,legs[leg]!.from));
    if(m&&plan.move[leg-1]!=='left')continue;
    // (On to a bigger roundabout, only where the way out begins beside the way in: its left-hand lane is past there already.)
    const ring=m&&ringLanes(m);
    if(ring){
      const on=[...a].reverse().find(p=>!onRing(ring,p,.5))??a[0]!,out=b.find(p=>!onRing(ring,p,.5))??b.at(-1)!;
      const round=ringAhead(ring,project(ring,on).along,project(ring,out).along);
      if(round>=BESIDE&&round<ring.length*.8)continue;
    }
    const at=meeting(a,b);
    if(ring)cornered.add(leg);
    if(!at)continue;
    // (The way on to the end of the one road and from the start of the next is the wider turn: kept, unless more of it is off the road.)
    const to=[...a.slice(0,at.i+1),{...at.at,leg:leg-1}],from=[{...at.at,leg},...b.slice(at.j+1)];
    if(!m&&onRoad&&off(to,from,CUT)>=off(a,b,CUT))continue;
    if(m)cornered.add(leg);
    byLeg[leg-1]=to;byLeg[leg]=from;
  }
  const cutAt=legs.map((_,leg)=>{
    const a=byLeg[leg-1],b=byLeg[leg];
    if(!onRoad||!a||a.length<2||!b||b.length<2)return 5;
    const p=a.at(-2)!,q=a.at(-1)!,r=b[0]!,t=b[1]!;
    if(roundMini(q,r))return 5;
    const turn=Math.abs(Math.atan2((q.x-p.x)*(t.z-r.z)-(q.z-p.z)*(t.x-r.x),(q.x-p.x)*(t.x-r.x)+(q.z-p.z)*(t.z-r.z)));
    const want=Math.min(12,5*Math.tan(Math.min(turn,2.6)/2));
    for(let cut=Math.floor(want);cut>CUT;cut--)if(!off(a,b,cut))return cut;
    return 5;
  });
  // (Each lane's way a few metres from the join: a road is often mapped with a kink right at it.)
  const wayOf=(pts:readonly Vec2[],end:boolean)=>{
    const list=end?[...pts].reverse():pts,p=list.find(m=>Math.hypot(m.x-list[0]!.x,m.z-list[0]!.z)>=LEFT_WAY[0])??list[0]!,q=list.find(m=>Math.hypot(m.x-list[0]!.x,m.z-list[0]!.z)>=LEFT_WAY[1])??list.at(-1)!;
    const [f,t]=p===q?[list[0]!,q]:[p,q],l=Math.hypot(t.x-f.x,t.z-f.z)*(end?-1:1)||1;
    return {at:p,x:(t.x-f.x)/l,z:(t.z-f.z)/l};
  };
  const turnInto=legs.map((_,leg)=>{
    const a=byLeg[leg-1],b=byLeg[leg];if(!a||a.length<2||!b||b.length<2)return 0;
    const u=wayOf(a,true),v=wayOf(b,false);return Math.atan2(u.x*v.z-u.z*v.x,u.x*v.x+u.z*v.z);
  });
  const lefts=legs.map((l,leg)=>{
    const a=byLeg[leg-1],b=byLeg[leg],begin=raw.find(p=>p.leg===leg);
    if(!onRoad||!a||a.length<2||!b||b.length<2||!begin||minis.some(m=>[a.at(-1)!,b[0]!].some(p=>Math.hypot(p.x-m.position.x,p.z-m.position.z)<m.radius+3)))return null;
    const u=wayOf(a,true),v=wayOf(b,false),cr=u.x*v.z-u.z*v.x,turn=-Math.atan2(cr,u.x*v.x+u.z*v.z);
    if(turn<LEFT_FROM||turn>LEFT_TO)return null;
    // Where the lanes cross.
    const p=u.at,q=v.at,k=((q.x-p.x)*v.z-(q.z-p.z)*v.x)/cr,c={x:p.x+u.x*k,z:p.z+u.z*k};
    if([a.at(-1)!,b[0]!].some(m=>Math.hypot(c.x-m.x,c.z-m.z)>CROSSING_REACH+JOINED))return null;
    const middle=begin.oneway||l.road.lanes.count%2?Infinity:begin.lane;
    // (On each lane, and along it, where it meets it.)
    const straight=(pts:readonly Vec2[],d:Vec2,reach:number)=>pts.every(m=>{const x=m.x-c.x,z=m.z-c.z;return Math.abs(x*d.x+z*d.z-reach)>2.5||Math.abs(x*d.z-z*d.x)<LEFT_STRAIGHT});
    // (A point of the lane between it and the corner at the leg's other end: without one the way went back on itself.)
    const left=(pts:readonly Vec2[],d:Vec2,way:1|-1,reach:number,other:Vec2|null)=>pts.some(m=>way*((m.x-c.x)*d.x+(m.z-c.z)*d.z)>reach+.5&&(!other||Math.hypot(m.x-other.x,m.z-other.z)>5));
    for(const radius of LEFT_RADII){
      const reach=radius*Math.tan(turn/2);
      if(!straight(a,u,-reach)||!straight(b,v,reach)||!left(a,u,-1,reach,leg>1?a[0]!:null)||!left(b,v,1,reach,leg<legs.length-1?b.at(-1)!:null))continue;
      const o={x:c.x-u.x*reach+u.z*radius,z:c.z-u.z*reach-u.x*radius},n=Math.max(4,Math.ceil(turn*radius));
      const pts=Array.from({length:n+1},(_,i)=>{const g=turn*i/n,s=Math.sin(g),e=Math.cos(g);
        // (From the middle out to the car, turned to the left as it goes; and its heading there.)
        return {x:o.x-(u.z*e-u.x*s)*radius,z:o.z+(u.x*e+u.z*s)*radius,fx:u.x*e+u.z*s,fz:u.z*e-u.x*s};
      });
      const fits=pts.every(m=>[-HALF_LENGTH,0,HALF_LENGTH].every(f=>[-HALF_WIDTH,HALF_WIDTH].every(w=>{
        const x=m.x+m.fx*f-m.fz*w,z=m.z+m.fz*f+m.fx*w;
        return onRoad(x,z)&&!((x-c.x)*v.x+(z-c.z)*v.z>1&&m.fx*v.x+m.fz*v.z>.5&&(z-c.z)*v.x-(x-c.x)*v.z>middle);
      })));
      if(fits)return {c,reach,u,v,pts};
    }
    return null;
  });
  // (Two on one leg: both only where a point of it is left between them.)
  lefts.forEach((off,k)=>{
    const into=lefts[k-1];
    if(into&&off&&!byLeg[k-1]!.some(p=>(p.x-into.c.x)*into.v.x+(p.z-into.c.z)*into.v.z>into.reach+.5&&(off.c.x-p.x)*off.u.x+(off.c.z-p.z)*off.u.z>off.reach+.5))lefts[k]=null;
  });
  const joined=()=>{
  const out:Vec2[]=[];
  for(let leg=0;leg<legs.length;leg++){
    const pts=byLeg[leg]!;
    if(pts.length===0)continue;
    const start=pts[0]!,end=pts.at(-1)!,cutStart=cutAt[leg]!,cutEnd=cutAt[leg+1]??5,into=lefts[leg],off=lefts[leg+1];
    const kept=pts.filter(p=>(leg===0||(into?(p.x-into.c.x)*into.v.x+(p.z-into.c.z)*into.v.z>into.reach+.5:Math.hypot(p.x-start.x,p.z-start.z)>cutStart))
      &&(leg===legs.length-1||(off?(off.c.x-p.x)*off.u.x+(off.c.z-p.z)*off.u.z>off.reach+.5:Math.hypot(p.x-end.x,p.z-end.z)>cutEnd)));
    // (A leg shorter than its two corners' cuts keeps its middle point, so both corners are driven: without it the
    // corner into it was skipped, and the next corner's curve, from the leg before, cut inside it over the pavement
    // (Bredbury 1, Stockport Road West into Ashton Road: 9 m of Ashton Road between two joins). Only where it joins the
    // legs either side: a plan can step across a stub of the other carriageway that meets neither (Chelmsford 4, on
    // Parkway), and a point on it pulled the line over the pavement.)
    const joins=(a:Vec2|undefined,b:Vec2|undefined)=>!!a&&!!b&&Math.hypot(a.x-b.x,a.z-b.z)<JOINED;
    if(kept.length===0&&leg>0&&leg<legs.length-1&&pts.length>1&&joins(byLeg[leg-1]?.at(-1),start)&&joins(end,byLeg[leg+1]?.[0]))
      kept.push(pts[Math.floor(pts.length/2)]!);
    const prev=leg>0?byLeg[leg-1]!.at(-1):undefined;
    const from=out.at(-1),to=kept[0];
    if(into)out.push(...into.pts.map(({x,z})=>({x,z})));
    else if(prev&&from&&to){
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
        // (From a road of several lanes, on in the lane it came in: the left-hand one stays outside, the right-hand one beside the island.)
        const {lane:own,lanes:of}=plan.out[leg-1]!,pick=of<2?undefined:()=>own===1?1:own===of?ring.lanes:Math.min(own,ring.lanes);
        out.push(...aroundRing(ring,a2,next,dir(from2,a2),before!==next?dir(before,next):dir(next,after),pick,undefined,ring.length>=SMALL_RING?start:undefined).points.slice(1));
        for(const p of kept)if(!onRing(ring,p,.5)&&p!==next)out.push({x:p.x,z:p.z});
        continue;
      }
      if(mini)out.push(...leaveMini(mini,aroundMini(mini,prev,start,TIGHTEST_TURN),to,onRoad));
      else out.push(...curve(prev,start,from,to));
    }
    for(const p of kept)out.push({x:p.x,z:p.z});
  }
  return out;
  };
  let out=joined();
  // (No arc where the way would double back at either end of it, on to a leg of a metre or two.)
  const back=(m:Vec2)=>out.some((p,i)=>{
    const o=out[i-1],n=out[i+1];
    return !!o&&!!n&&Math.hypot(p.x-m.x,p.z-m.z)<3&&(p.x-o.x)*(n.x-p.x)+(p.z-o.z)*(n.z-p.z)<0;
  });
  const bad=lefts.map(l=>!!l&&(back(l.pts[0]!)||back(l.pts.at(-1)!)));
  if(bad.some(Boolean)){bad.forEach((b,i)=>{if(b)lefts[i]=null});out=joined()}
  // (Where the map has a mini-roundabout as one point, the joins above cross its disc: taken round it.)
  return roundMinis(out,minis.filter(m=>!ringLanes(m)),TIGHTEST_TURN,onRoad);
}
