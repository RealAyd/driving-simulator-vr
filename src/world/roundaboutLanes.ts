import type {Vec2} from '../contracts';

/**
 * The lanes of a roundabout bigger than a mini, and the way round it in a lane (pure geometry: roundabouts.ts fills it
 * in for each ring; traffic.ts and routePath.ts drive it; the marking and the instructor judge by it).
 *
 * Which lane, by the owner's rules (an approved driving instructor), checked against the Highway Code (rule 186):
 * - the first exit (or any exit to the left): the left lane, signalling left on the approach;
 * - the second exit, straight on: the second lane (the right lane on a two-lane roundabout, the middle of three);
 * - the third exit and any further round, whichever way it points, exits to the right and all the way round: the
 *   right lane, signalling right on the approach, then left once past the exit before yours;
 * - the third exit of five or more on a three-lane roundabout (about twelve o'clock): the middle or the right lane;
 * - from a one-lane way in, on to the lane needed; then out one lane at a time as the exits before yours go by,
 *   checking the mirror on that side first, in the left lane by your exit (or leaving from the right lane where the
 *   way out has two lanes);
 * - in the wrong lane, go round again rather than cut across.
 * Rule 186 leaves intermediate exits to "the appropriate lane", unless signs or markings say otherwise: where the map
 * gives lane arrows they decide (lanesFor's `marked`).
 *
 * Lanes are numbered from the left (1: the outside of the ring, going round clockwise, the island on the right).
 */
export interface RingLanes{
  /** The ring's centreline in the way of travel (a closed loop, its first point not repeated), and the distance along
   * it at each point. */
  line:Vec2[];at:number[];length:number;
  /** The most lanes it has anywhere, and each stretch's own (from each point to the next: an interchange's ring has
   * more lanes in places, and lanes are kept to the carriageway there is). */
  lanes:number;stretch:Array<{count:number;width:number}>;
  /** Where each way out leaves the ring (distance along `line`). */
  exits:number[];
  /** The island's edge (`islandEdge`): the ways round keep clear of it, and the island is drawn to it. */
  island:Vec2[];
  /** The keep-left bollards at the noses of the splitter islands where roads meet it (splitters.ts), and the way the
   * traffic they face comes in: the ways on and off keep clear of them. */
  bollards:Array<Vec2&{travel:Vec2}>;
}

const known=new WeakMap<object,RingLanes>();
/** The lanes of a ring junction (from drivingView), if it is one. */
export function ringLanes(junction:object):RingLanes|undefined{return known.get(junction)}
export function setRingLanes(junction:object,lanes:RingLanes):void{known.set(junction,lanes)}

/** From the ring's roads in order round it, and the points where the ways out leave it. */
export function makeRingLanes(pieces:ReadonlyArray<{centreline:readonly Vec2[];lanes:{count:number;width:number}}>,exits:readonly Vec2[]):RingLanes{
  const line:Vec2[]=[],stretch:RingLanes['stretch']=[];
  for(const r of pieces)for(const p of r.centreline)if(!line.length||Math.hypot(p.x-line.at(-1)!.x,p.z-line.at(-1)!.z)>.05){
    line.push({x:p.x,z:p.z});stretch.push({count:r.lanes.count,width:r.lanes.width});
  }
  if(line.length>2&&Math.hypot(line[0]!.x-line.at(-1)!.x,line[0]!.z-line.at(-1)!.z)<.05){line.pop();stretch.pop()}
  // (A point's stretch is the road it starts: the last point of a piece starts the next one's.)
  for(let i=0;i<line.length;i++)stretch[i]=stretch[(i+1)%line.length]!;
  const at=[0];
  for(let i=1;i<line.length;i++)at.push(at[i-1]!+Math.hypot(line[i]!.x-line[i-1]!.x,line[i]!.z-line[i-1]!.z));
  const length=at.at(-1)!+Math.hypot(line[0]!.x-line.at(-1)!.x,line[0]!.z-line.at(-1)!.z);
  const r:RingLanes={line,at,length,lanes:Math.max(...stretch.map(x=>x.count)),stretch,exits:[],island:[],bollards:[]};
  r.island=islandEdge(r);
  // (Only roads that start at the ring itself: a big interchange's middle is far from its edge.)
  r.exits=exits.map(p=>project(r,p)).filter(q=>Math.abs(q.left)<r.lanes*1.8+2).map(q=>q.along).sort((a,b)=>a-b);
  return r;
}

/**
 * The island's edge: the inner edge of the ring's carriageway, each stretch's half-width in from its centreline,
 * square to it (where two stretches meet at a bend, where their edges cross). Not drawn in towards the ring's middle:
 * on an oval ring that put the island up to a lane's width over the carriageway at its sides, under the ways round.
 */
export function islandEdge(r:Pick<RingLanes,'line'|'stretch'>):Vec2[]{
  const n=r.line.length,out:Vec2[]=[];
  // (The island is on the right of the way round, clockwise: inward is right of travel, (−dz, dx). A ring mapped the
  // other way round has it on the left.)
  let area=0;
  for(let i=0;i<n;i++){const a=r.line[i]!,b=r.line[(i+1)%n]!;area+=a.x*b.z-b.x*a.z}
  const side=area<0?-1:1;
  const edge=(i:number)=>{
    const a=r.line[i]!,b=r.line[(i+1)%n]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1,dx=(b.x-a.x)/l,dz=(b.z-a.z)/l;
    const h=side*r.stretch[i]!.count*r.stretch[i]!.width/2;
    return {x:a.x-dz*h,z:a.z+dx*h,dx,dz,h};
  };
  for(let i=0;i<n;i++){
    const p=edge((i-1+n)%n),q=edge(i),cr=p.dx*q.dz-p.dz*q.dx;
    const v=r.line[i]!,h=(p.h+q.h)/2,reach=Math.abs(2*h);
    if(Math.abs(cr)<.02){out.push({x:v.x+(-p.dz-q.dz)/2*h,z:v.z+(p.dx+q.dx)/2*h});continue}
    // Where the edge of the stretch before meets the edge of the one after (no further from the centreline than the
    // carriageway is wide).
    const t=((q.x-p.x)*q.dz-(q.z-p.z)*q.dx)/cr,x=p.x+p.dx*t,z=p.z+p.dz*t,d=Math.hypot(x-v.x,z-v.z);
    out.push(d>reach?{x:v.x+(x-v.x)/d*reach,z:v.z+(z-v.z)/d*reach}:{x,z});
  }
  return out;
}

/** How far a point is outside the island (metres; negative inside it). */
export function islandRoom(r:Pick<RingLanes,'island'>,p:Vec2):number{
  const o=r.island;
  let d=Infinity,inside=false;
  for(let i=0,j=o.length-1;i<o.length;j=i++){
    const a=o[j]!,b=o[i]!,dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l2));
    d=Math.min(d,Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z));
    if((a.z>p.z)!==(b.z>p.z)&&p.x<a.x+(p.z-a.z)/(b.z-a.z)*(b.x-a.x))inside=!inside;
  }
  return inside?-d:d;
}

/** Forward distance round the ring from `from` to `to` (both distances along it). */
export const ahead=(r:RingLanes,from:number,to:number)=>((to-from)%r.length+r.length)%r.length;

/** The nearest point of the ring's centreline: how far along, and how far to its left (outward). */
export function project(r:RingLanes,p:Vec2):{along:number;left:number}{
  let best={along:0,left:0,d:Infinity};
  for(let i=0;i<r.line.length;i++){
    const a=r.line[i]!,b=r.line[(i+1)%r.line.length]!,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
    const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(l*l))),qx=a.x+dx*t,qz=a.z+dz*t,d=Math.hypot(p.x-qx,p.z-qz);
    // Left of travel is (dz, −dx).
    if(d<best.d)best={along:r.at[i]!+t*l,left:(p.x-qx)*dz/l-(p.z-qz)*dx/l,d};
  }
  return {along:best.along,left:best.left};
}

/** The point `left` metres left of the centreline, `along` metres round. */
export function pointAt(r:RingLanes,along:number,left:number):Vec2&{dir:Vec2}{
  const s=((along%r.length)+r.length)%r.length;
  let i=0;while(i<r.line.length-1&&r.at[i+1]!<=s)i++;
  const a=r.line[i]!,b=r.line[(i+1)%r.line.length]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1,t=(s-r.at[i]!)/l;
  const dir={x:(b.x-a.x)/l,z:(b.z-a.z)/l};
  return {x:a.x+(b.x-a.x)*t+dir.z*left,z:a.z+(b.z-a.z)*t-dir.x*left,dir};
}

/** The lanes where the ring is `along` metres round. */
export function stretchAt(r:RingLanes,along:number):{count:number;width:number}{
  const s=((along%r.length)+r.length)%r.length;
  let i=0;while(i<r.line.length-1&&r.at[i+1]!<=s)i++;
  return r.stretch[i]!;
}

/** A lane's middle, metres left of the centreline (outward), `along` metres round (where the ring has fewer lanes,
 * the inner ones are one). */
export function laneOffset(r:RingLanes,lane:number,along:number):number{
  const {count,width}=stretchAt(r,along);
  return ((count+1)/2-Math.min(lane,count))*width;
}

/** The lane a point is in (1: the left, outside; 0 off the ring's carriageway). */
export function laneAt(r:RingLanes,p:Vec2):number{
  const {along,left}=project(r,p),{count,width}=stretchAt(r,along);
  if(Math.abs(left)>count*width/2+.3)return 0;
  return Math.max(1,Math.min(count,Math.round((count+1)/2-left/width)));
}

export type RingTurn='left'|'ahead'|'right';

/**
 * The lanes to approach and go on to the ring in (see the rules above), for exit `exit` (1: the first) of `exits`,
 * going `turn`. `marked`: the lanes the map's arrows give for that way, where it gives them (they decide).
 */
export function lanesFor(lanes:number,exit:number,exits:number,turn:RingTurn,marked?:readonly number[]):number[]{
  if(marked?.length)return [...marked];
  if(lanes<2)return [1];
  if(exit<=1)return [1];
  if(lanes>=3&&exit===3&&exits>=5)return [lanes-1,lanes];
  // (From the third exit on, the right lane, whichever way the exit points: all the way round to a road beside the
  // way in reads as a left turn by its direction.)
  if(exit>=3)return [lanes];
  if(turn==='left')return [1];
  if(turn==='ahead')return [Math.min(2,lanes)];
  return [lanes];
}

/** The lane to be in `passed` exits round, for exit `exit` entered in `lane`: out one lane per exit at the end. */
export const laneAfter=(lane:number,exit:number,passed:number)=>Math.max(1,Math.min(lane,exit-passed));

/** Which way a movement through the ring goes, from the way in to the way out (as the route planner says it). */
export function turnOf(inDir:Vec2,outDir:Vec2):RingTurn{
  const right=outDir.x*-inDir.z+outDir.z*inDir.x,fwd=outDir.x*inDir.x+outDir.z*inDir.z,angle=Math.atan2(right,fwd);
  return Math.abs(angle)<.6?'ahead':angle>0||Math.abs(angle)>2.8?'right':'left';
}

export interface WayRound{points:Vec2[];
  /** The exit taken (1: the first), of how many, which way, and the lane on to the ring. */
  exit:number;exits:number;turn:RingTurn;lane:number;
  /** Distance along `points` where each move out a lane begins. */
  shifts:number[]}

/** The least way round from an exit to the car's own for a move out between them (metres). */
const MOVE_ROOM=20;
/** How far a car's middle keeps from the island's edge going round (metres: half a car's width and a margin). */
export const ISLAND_CLEAR=.9+.45;
/**
 * The ways on to the ring tried (metres): straight on `delay` past where the way in meets it, then into the lane over
 * `ease`, `inset` nearer the island at first (easing back out to the lane's middle over INSET_EASE). And the ways
 * off: lined up with the way out over its last `ease`, `inset` nearer the island on the way to it. The first is the
 * usual; the first that fits (`fits`) is taken. Where a way in or out meets the ring at a sharp corner (its kerb
 * square to the ring's), turning on or off from the lane's middle cut over the kerb at the corner, and keeping clear
 * of the corner put the car on the splitter island's bollard. (No inset is more than INSET_MOST: the car stays in its
 * lane.)
 */
const ONTO=[{delay:0,ease:10,inset:0},{delay:1.5,ease:8,inset:0},{delay:3,ease:8,inset:0},{delay:0,ease:14,inset:0},{delay:4.5,ease:7,inset:0},
  {delay:2,ease:12,inset:0},{delay:6,ease:6,inset:0},{delay:0,ease:10,inset:.7},{delay:0,ease:10,inset:1.3},{delay:2,ease:10,inset:1.3},
  {delay:3,ease:8,inset:1.3},{delay:0,ease:14,inset:1.3}];
const OFF=[{ease:5,inset:0},{ease:8,inset:0},{ease:11,inset:0},{ease:3.5,inset:0},{ease:14,inset:0},{ease:5,inset:.7},{ease:8,inset:.7},
  {ease:5,inset:1.3},{ease:8,inset:1.3},{ease:11,inset:1.3}];
/** An inset eases in and out over this far round (metres). */
const INSET_EASE=12;
/** The most an inset moves the car from its lane's middle (metres): with a lane 3 m wide or more, still in it. */
const INSET_MOST=1.3;

/**
 * The way round from `a` (where the way in meets the ring) to `b` (where the way out leaves it), going `inDir` at a
 * and `outDir` at b: on to the ring in its lane (`pick` chooses among the lanes allowed), round in it, out a lane at a
 * time past the exits before, and off. Points about every 1.5 m. Never nearer the island than ISLAND_CLEAR.
 * `fits`, where given: how badly a way on or off fits what is around it: `hard`, how far it goes wrong (the car off the
 * carriageway or near its edge, or on a splitter island's bollard); `soft`, how far short of smooth it is. Where the
 * usual way does not fit, the best of ONTO and OFF is taken.
 */
export function aroundRing(r:RingLanes,a:Vec2,b:Vec2,inDir:Vec2,outDir:Vec2,pick:(allowed:number[])=>number=l=>l[0]!,marked?:readonly number[],off?:Vec2,
  fits?:(points:readonly Vec2[])=>{hard:number;soft:number}):WayRound{
  const pa=project(r,a),pb=project(r,b);
  let span=ahead(r,pa.along,pb.along);
  // Back the way it came (a U-turn): all the way round.
  if(span<6)span+=r.length;
  // The exits on the way (not the one it came in by, nor its own: where `b` is a point on the way out past the ring,
  // `off` is where that way leaves it).
  const own=off?Math.min(span,ahead(r,pa.along,project(r,off).along)):span;
  const between=r.exits.map(e=>ahead(r,pa.along,e)).filter(d=>d>4&&d<(own>6?own:span)-4).sort((x,y)=>x-y);
  const exits=r.exits.filter(e=>{const d=ahead(r,pa.along,e);return d>4&&d<r.length-4}).length+(span>r.length-4?1:0);
  const exit=between.length+1,turn=span>r.length-4?'right':turnOf(inDir,outDir);
  const lane=pick(lanesFor(r.lanes,exit,Math.max(exit,exits),turn,marked));
  // Each move out starts a few metres past the exit it follows. (On three lanes or more, not past one with its own
  // exit within MOVE_ROOM of it: no room to change lane and line up with the way out, and the car clipped the corner
  // between the two. It leaves from the lane it is in. On two lanes that is the lane beside the island, and leaving
  // from there clips the splitter island at the way out.)
  const moves=off&&r.lanes>=3?between.filter(d=>own-d>=MOVE_ROOM):between;
  const laneAtS=(s:number)=>laneAfter(lane,exit,moves.filter(d=>s>d+3).length);
  const step=1.5,n=Math.max(6,Math.ceil(span/step));
  const raw:number[]=[];
  for(let k=0;k<=n;k++)raw.push(laneOffset(r,laneAtS(span*k/n),pa.along+span*k/n));
  // Lane changes eased over about 15 m.
  const w=Math.max(1,Math.round(7.5/(span/n)));
  const smooth=raw.map((_,k)=>{let s=0,c=0;for(let j=Math.max(0,k-w);j<=Math.min(n,k+w);j++){s+=raw[j]!;c++}return s/c});
  const ease=(t:number)=>t<=0?0:t>=1?1:t*t*(3-2*t);
  /** The lane's line round, `inset` metres nearer the island at each point (none past what keeps the car in its
   * lane), kept ISLAND_CLEAR from the island's edge (where the map's ring bends in, its lanes laid from its centreline
   * came nearer), the push spread a little either way so it bends smoothly. */
  const lineRound=(inset:(s:number)=>number)=>{
    const round=smooth.map((o,k)=>{const s=span*k/n,w=stretchAt(r,pa.along+s).width;return pointAt(r,pa.along+s,o-Math.min(inset(s),INSET_MOST,w/2-.2))});
    const short=round.map(p=>Math.max(0,ISLAND_CLEAR-islandRoom(r,p)));
    const push=short.map((_,k)=>{let m=0;for(let j=Math.max(0,k-6);j<=Math.min(n,k+6);j++)m=Math.max(m,short[j]!-Math.abs(j-k)*step/4);return m});
    return round.map((p,k)=>push[k]?{x:p.x+p.dir.z*push[k]!,z:p.z-p.dir.x*push[k]!}:{x:p.x,z:p.z});
  };
  // On and off: carrying straight on from the way in, turning into the lane (ONTO); and lining up with the way out
  // (OFF), not sliding along the ring outside its edge, over the kerb at the corner.
  const build=(onto:typeof ONTO[number],offway:typeof OFF[number])=>{
    const edge=Math.min(onto.ease,span/3),delay=Math.min(onto.delay,span/4),offEdge=Math.min(offway.ease,offway===OFF[0]?span/4:span/3);
    const lanePts=lineRound(s=>Math.max(onto.inset*(1-ease((s-delay-edge)/INSET_EASE)),offway.inset*ease((s-(span-offEdge-INSET_EASE))/INSET_EASE)));
    const points:Vec2[]=[];
    for(let k=0;k<=n;k++){
      const s=span*k/n,p=lanePts[k]!;
      let x=p.x,z=p.z;
      const on=ease((s-delay)/edge),off=ease((span-s)/offEdge);
      x=a.x+inDir.x*s+(x-a.x-inDir.x*s)*on;z=a.z+inDir.z*s+(z-a.z-inDir.z*s)*on;
      x=b.x-outDir.x*(span-s)+(x-b.x+outDir.x*(span-s))*off;z=b.z-outDir.z*(span-s)+(z-b.z+outDir.z*(span-s))*off;
      points.push({x,z});
    }
    points[0]={x:a.x,z:a.z};points[n]={x:b.x,z:b.z};
    return points;
  };
  let onto=ONTO[0]!,offway=OFF[0]!,points=build(onto,offway);
  if(fits){
    // (Each half judged on its own: the way on by the first half, the way off by the second. Going wrong counts double
    // falling short of smooth.)
    const half=Math.floor(n/2),bad=(pts:Vec2[],first:boolean)=>{const f=fits(first?pts.slice(0,half+1):pts.slice(half));return 2*f.hard+f.soft};
    let best=bad(points,true);
    for(const o of ONTO.slice(1)){if(!best)break;const c=bad(build(o,offway),true);if(c<best){best=c;onto=o}}
    points=build(onto,offway);best=bad(points,false);
    for(const o of OFF.slice(1)){if(!best)break;const c=bad(build(onto,o),false);if(c<best){best=c;offway=o}}
    points=build(onto,offway);
  }
  // (Where the move out starts: the easing begins half its length before the lane changes.)
  const shifts=moves.filter((d,i)=>laneAfter(lane,exit,i+1)<laneAfter(lane,exit,i)).map(d=>Math.max(0,d+3-7.5));
  return {points,exit,exits:Math.max(exit,exits),turn,lane,shifts};
}

/** Where a way that goes round the ring signals left to leave it: `from`, 3 m past the exit before its own, to `to`,
 * where it leaves (indices into `path`). None for a way that leaves by the first exit (signalled on the approach). */
export function leaveSignal(r:RingLanes,path:readonly Vec2[],first:number,last:number):{from:number;to:number}|null{
  // (How far round each point is from the first, by the ring's centreline: a lane nearer the island is shorter.)
  const at=[project(r,path[first]!).along],round=[0];
  for(let i=first+1;i<=last;i++){
    const s=project(r,path[i]!).along,d=ahead(r,at.at(-1)!,s);
    at.push(s);round.push(round.at(-1)!+(d>r.length/2?0:d));
  }
  // (Its own exit: the last one it has reached by where it comes off the carriageway, a few metres past it.)
  const span=round.at(-1)!,passed=r.exits.map(e=>ahead(r,at[0]!,e)).filter(d=>d>4&&d<=span+6).sort((x,y)=>x-y);
  const before=passed.at(-2);
  if(before===undefined)return null;
  const k=round.findIndex(d=>d>=before+3);
  return k<0?null:{from:first+k,to:last};
}

/** On the ring's carriageway (with `margin` metres more at each side). */
export function onRing(r:RingLanes,p:Vec2,margin=0):boolean{
  const {along,left}=project(r,p),{count,width}=stretchAt(r,along);
  return Math.abs(left)<=count*width/2+margin;
}

/**
 * The lane a car is in on a road, counted from the left kerb, going the way it faces: its lane, and how many lanes its
 * way has (a one-way road all of them, a two-way road half). Null where it is not along the road.
 */
export function laneOnRoad(road:{centreline:readonly Vec2[];oneway:boolean;lanes:{count:number;width:number}},p:Vec2,heading:number,
  sample:(x:number,z:number)=>{lateral:number;direction:Vec2;distance:number}):{lane:number;lanes:number}|null{
  const s=sample(p.x,p.z),fx=Math.sin(heading),fz=-Math.cos(heading),along=s.direction.x*fx+s.direction.z*fz;
  if(Math.abs(along)<.7)return null;
  const {count,width}=road.lanes,lanes=road.oneway?count:Math.floor(count/2);
  if(lanes<1)return null;
  // Metres left of the centreline, going this way; the left kerb is half the road's width out.
  const left=-s.lateral*Math.sign(along);
  return {lane:Math.max(1,Math.min(lanes,Math.floor((count*width/2-left)/width)+1)),lanes};
}

/** The approach lanes that lead to the ring lanes `ring` (of `ringLanes`), from a way in of `lanes` lanes: the same
 * lane counted from the left, and the right-hand lane for the ring's right-hand lane. */
export function approachLanesFor(ring:readonly number[],ringLanes:number,lanes:number):number[]{
  const out=new Set<number>();
  for(const l of ring){out.add(Math.min(l,lanes));if(l===ringLanes)out.add(lanes)}
  return [...out].sort((a,b)=>a-b);
}
