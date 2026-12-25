import type {Location,Road,Vec2} from '../contracts';
import {insidePolygon,nearRoad,onOtherCarriageway,pointAtAlong,roadHalfWidth,sampleRoad} from './roadGeometry';
import {layoutRoundabouts} from './roundaboutLayout';
import {roundaboutRings} from './roundabouts';

/**
 * Where a side road meets another road (a T-junction or crossroads mouth) and how traffic coming out is
 * controlled: a STOP sign where the map has one (a solid stop line and STOP on the road), a give way sign where
 * the map has one, and otherwise give way lines (the usual UK marking: double broken lines across the lane, a
 * triangle before them). Not at mini-roundabouts or traffic lights (they have their own). Pure data: the road
 * markings (buildWorld.ts), the signs (signage.ts) and the marking of the drive (mockTest.ts) use it.
 */
export interface JunctionMouth{
  id:string;
  road:Road;
  /** The mouth is at the road's end (true) or its start. */
  atEnd:boolean;
  /** Direction of travel along the road towards the junction. */
  dir:1|-1;
  /** Where the line is across the road (metres along it). */
  lineAlong:number;
  main:Road;
  /** The main road's other piece, where the map splits it at this junction (a new speed limit, a new name). */
  main2?:Road;
  /** The road's last piece is too short for the triangle before the line (and for traffic to stop on). */
  short?:true;
  kind:'give-way'|'stop';
  /** A sign is mapped (STOP, or GIVE WAY): drawn beside the line. */
  signed:boolean;
  /** How the line slants across the road (metres further back per metre left of the centreline; `lineAlong` is where
   * it crosses the centreline): 0, straight across, except on to a roundabout, where it follows the ring's edge
   * (diagram 1003), which roads usually meet at a slant. */
  skew:number;
  /** Where the line really runs: along the edge of the road it gives way to, metres further back than `lineAlong`, at
   * even steps from one side of the lane to the other. Absent: straight across, at `lineAlong`. Empty: no line is
   * painted (it joins the main road alongside, as a lane of its own, or goes on round a roundabout). */
  edge?:readonly number[];
}

/** How far from straight on the main road may bend at a junction it is split at, and how far off it a side road comes in. */
const STRAIGHT=40*Math.PI/180,ASIDE=35*Math.PI/180;
/** Service roads and car park aisles: a road that runs on into one at a corner does not give way to it. */
const service=(r:Road)=>!r.name&&/^(service|track|living|pedestrian|footway)/.test(r.id);
/** A road's end at a junction, and the way the road leaves it (radians). */
interface Arm{road:Road;atEnd:boolean;out:number}
const apart=(a:number,b:number)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));

/** Which road ends meet at each point (roads the map splits at a junction). */
function armsAt(location:Location):(road:Road,atEnd:boolean)=>Arm[]{
  const at=new Map<string,Arm[]>(),key=(r:Road,p:Vec2)=>`${Math.round(p.x*4)}|${Math.round(p.z*4)}|${r.level}`;
  for(const road of location.roads)for(const atEnd of [false,true]){
    const c=atEnd?[...road.centreline].reverse():road.centreline,p=c[0]!,q=c.find(v=>Math.hypot(v.x-p.x,v.z-p.z)>6)??c.at(-1)!;
    const k=key(road,p);if(!at.has(k))at.set(k,[]);
    at.get(k)!.push({road,atEnd,out:Math.atan2(q.x-p.x,-(q.z-p.z))});
  }
  return (road,atEnd)=>at.get(key(road,atEnd?road.centreline.at(-1)!:road.centreline[0]!))??[];
}

/**
 * The main road a side road comes out on to where the map splits that road at the junction: the two other roads there
 * that run on, one into the other, with this one coming in from the side. At a crossroads, only where the names (or a
 * sign the map has at this end) say which road goes through; at a corner where this road's own name goes on round it,
 * only where a sign does.
 */
function splitMain(arms:readonly Arm[],own:Arm,signed:boolean):[Road,Road]|null{
  const others=arms.filter(a=>a!==own);
  let best:{a:Arm;b:Arm;bend:number}|null=null;
  others.forEach((a,i)=>others.slice(i+1).forEach(b=>{
    const bend=Math.PI-apart(a.out,b.out);
    if(a.road===b.road||bend>STRAIGHT||apart(own.out,a.out)<ASIDE||apart(own.out,b.out)<ASIDE)return;
    if(!best||bend<best.bend)best={a,b,bend};
  }));
  if(!best)return null;
  const {a,b}=best as {a:Arm;b:Arm},same=!!a.road.name&&a.road.name===b.road.name,name=own.road.name;
  if(!service(own.road)&&(service(a.road)||service(b.road)))return null;
  if(!signed){
    const over=others.find(o=>o!==a&&o!==b&&Math.PI-apart(o.out,own.out)<STRAIGHT);
    if(over&&!(same&&(!name||over.road.name!==name)))return null;
    if(!same&&name&&(a.road.name===name||b.road.name===name))return null;
  }
  return roadHalfWidth(a.road)>=roadHalfWidth(b.road)?[a.road,b.road]:[b.road,a.road];
}

/** Two roads running within about 35 degrees of each other (as a cosine). */
const ALONGSIDE=.82;
/** The line is followed at this many places across the lane, and no further back than this (metres). */
const EDGE_STEPS=24,EDGE_BACK=25;
/** Where the main road's edge is, all across a mouth's lane, for a side road that comes in at a slant or on a bend: a
 * line straight across would lie partly out in the main road. Nothing where it is straight across (within `ROUGHLY`). */
const ROUGHLY=.15;
function edgeOf(road:Road,atEnd:boolean,len:number,back:number,mains:readonly Road[],clear:number,ring:readonly Vec2[]|null):number[]|undefined{
  const dir=atEnd?1:-1,half=roadHalfWidth(road),[from,to]=road.oneway?[-half,half]:[0,half],far=Math.min(len-1,EDGE_BACK),out:number[]=[];
  // (How far a place is from a main road, less than nothing across it from the side this road comes in on: a
  // roundabout's island, or a slanting road's far side.)
  if(!mains.length)return undefined;
  const near=pointAtAlong(road,atEnd?Math.max(0,len-back-1):Math.min(len,back+1)),sides=mains.map(m=>sampleRoad(m,near.x,near.z));
  const wanted=(x:number,z:number)=>{
    const by=mains.map((m,i)=>{
      const s=sampleRoad(m,x,z),beyond=!ring&&s.lateral*sides[i]!.lateral<0&&Math.abs(s.lateral)>s.distance-.01&&Math.abs(s.along-sides[i]!.along)<EDGE_BACK;
      return roadHalfWidth(m)+clear-(beyond?-s.distance:s.distance);
    });
    return ring&&insidePolygon({x,z},ring)?2*(roadHalfWidth(mains[0]!)+clear)-Math.max(...by):Math.max(...by);
  };
  let within=0;
  for(let k=0;k<=EDGE_STEPS;k++){
    // (A little in from the kerbs, as far as the marks go.)
    const left=from+.1+(to-from-.2)*k/EDGE_STEPS;
    let b=0;
    while(b<far){
      const p=pointAtAlong(road,atEnd?len-b:b),x=p.x+p.direction.z*dir*left,z=p.z-p.direction.x*dir*left;
      // (Back by as much as is still wanting: never too far, as going back a metre clears a metre at most.)
      const want=wanted(x,z);
      if(want<=.01)break;
      b+=Math.max(.05,want);
    }
    if(b>=far)within++;
    out.push(Math.min(b,far)-back);
  }
  // (It runs on as part of the main road, a lane of its own: no line.)
  if(within>EDGE_STEPS/2)return [];
  return out.every(b=>Math.abs(b)<ROUGHLY)?undefined:out;
}

/** Whether a one-way road is a piece of a roundabout: round to its own start again, keeping right (the island's side) at
 * each point, in a ring. For the few `roundaboutRings` does not find; traffic going round one is not told to give way. */
function goesRound(road:Road,location:Location):boolean{
  const line:Vec2[]=[...road.centreline],start=line[0]!,used=new Set([road]);
  while(Math.hypot(line.at(-1)!.x-start.x,line.at(-1)!.z-start.z)>.1){
    const e=line.at(-1)!,u=line.at(-2)!,a=Math.atan2(e.z-u.z,e.x-u.x);
    let next:Road|null=null,most=-Infinity;
    for(const r of location.roads){
      const p=r.centreline[0]!,q=r.centreline[1]!;
      if(!r.oneway||used.has(r)||Math.hypot(p.x-e.x,p.z-e.z)>.1)continue;
      const b=Math.atan2(q.z-p.z,q.x-p.x)-a,turn=Math.atan2(Math.sin(b),Math.cos(b));
      if(turn>most){most=turn;next=r}
    }
    if(!next||used.size>=20)return false;
    used.add(next);line.push(...next.centreline.slice(1));
  }
  const c={x:line.reduce((n,p)=>n+p.x,0)/line.length,z:line.reduce((n,p)=>n+p.z,0)/line.length},d=line.map(p=>Math.hypot(p.x-c.x,p.z-c.z)),mean=d.reduce((n,x)=>n+x,0)/d.length;
  return mean>8&&mean<50&&d.every(x=>Math.abs(x-mean)<mean*.35);
}

const roadLength=(r:Road)=>r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i]!.x,p.z-r.centreline[i]!.z),0);

export function junctionMouths(location:Location):JunctionMouth[]{
  const out:JunctionMouth[]=[];
  const rings=roundaboutRings(location).map(g=>({...g,line:[...g.roads].flatMap(r=>r.centreline)})),armsOf=armsAt(location);
  for(const road of location.roads){
    const len=roadLength(road);
    if(len<5)continue;
    for(const atEnd of [false,true]){
      // One-way roads are only marked where traffic leaves them.
      if(road.oneway&&!atEnd)continue;
      const end=atEnd?road.centreline.at(-1)!:road.centreline[0]!;
      if(location.junctions.some(j=>Math.hypot(j.position.x-end.x,j.position.z-end.z)<=j.radius+4))continue;
      if(location.signals.some(g=>g.stops.some(s=>s.roadId===road.id&&Math.abs(s.along-(atEnd?len:0))<25)))continue;
      // The road it meets, at its side (not its end: that is the same street carrying on, or a bend).
      let main:Road|null=null,mainHalf=0;
      for(const o of location.roads){
        if(o===road||o.level!==road.level||!nearRoad(o,end.x,end.z,roadHalfWidth(o)+1.5))continue;
        const s=sampleRoad(o,end.x,end.z),half=roadHalfWidth(o);
        if(s.distance>half+1.5||s.along<3||s.along>roadLength(o)-3)continue;
        if(!main||s.distance<sampleRoad(main,end.x,end.z).distance){main=o;mainHalf=half}
      }
      // On to a roundabout (the map often splits its ring where each road meets it: the piece nearest, end or not).
      const ring=rings.find(g=>!g.roads.has(road)&&Math.hypot(end.x-g.position.x,end.z-g.position.z)<g.reach+4);
      if(ring)for(const o of ring.roads){
        const s=sampleRoad(o,end.x,end.z);
        if(s.distance<roadHalfWidth(o)+1.5&&(!main||!ring.roads.has(main)||s.distance<sampleRoad(main,end.x,end.z).distance)){main=o;mainHalf=roadHalfWidth(o)}
      }
      const mapped=atEnd?road.ends?.end:road.ends?.start;
      // (Or a road the map splits here. Not where lights run the junction: they say who goes.)
      let main2:Road|undefined;
      if(!main&&!ring&&!rings.some(g=>g.roads.has(road))&&!location.signals.some(g=>g.kind==='junction'&&Math.hypot(g.position.x-end.x,g.position.z-end.z)<25)){
        const arms=armsOf(road,atEnd),own=arms.find(a=>a.road===road&&a.atEnd===atEnd);
        const through=own&&splitMain(arms,own,!!mapped);
        if(through){[main,main2]=through;mainHalf=roadHalfWidth(main)}
      }
      if(!main)continue;
      // (A road's last few metres, mapped as a piece of its own: the line only, where the road runs straight on to it.)
      const short=len<12;
      if(short){
        const behind=armsOf(road,!atEnd),own=behind.find(a=>a.road===road&&a.atEnd!==atEnd);
        if(behind.length!==2||!own||behind.some(a=>a!==own&&(a.road.name!==road.name||Math.PI-apart(a.out,own.out)>STRAIGHT/2)))continue;
      }
      let back=mainHalf+.5,skew=0;
      if(ring&&ring.roads.has(main)){
        // The line where each side of the way in leaves the ring's carriageway (its outer edge, wherever the road meets
        // it), and straight between.
        const dir=atEnd?1:-1,ringHalf=mainHalf;
        const backAt=(left:number)=>{
          for(let b=0;b<Math.min(len-6,ring.reach+20);b+=.25){
            const p=pointAtAlong(road,atEnd?len-b:b),t={x:p.direction.x*dir,z:p.direction.z*dir},q={x:p.x+t.z*left,z:p.z-t.x*left};
            if([...ring.roads].every(r=>sampleRoad(r,q.x,q.z).distance>ringHalf+.3))return b;
          }
          return null;
        };
        const [from,to]=road.oneway?[-roadHalfWidth(road),roadHalfWidth(road)]:[0,roadHalfWidth(road)];
        const a=from+.3,c=to-.3,ba=backAt(a),bc=backAt(c);
        if(ba===null||bc===null)continue;
        skew=(bc-ba)/(c-a);back=ba-skew*a;
      }
      if(back>len-(short?1:6))continue;
      const onRing=!!ring&&ring.roads.has(main),edge=road.oneway&&!onRing&&goesRound(road,location)?[]:edgeOf(road,atEnd,len,back,onRing?[...ring.roads]:[main,...main2?[main2]:[]].filter(m=>m!==road),onRing?.3:.5,onRing?ring.line:null);
      out.push({id:`mouth-${road.id}-${atEnd?'end':'start'}`,road,atEnd,dir:atEnd?1:-1,lineAlong:atEnd?len-back:back,main,
        ...(main2?{main2}:{}),...(short?{short}:{}),kind:mapped??'give-way',signed:!!mapped,skew,...(edge?{edge}:{})});
    }
  }
  return out;
}

/**
 * A point on a mouth's road: `back` metres back from the line (away from the junction), `left` metres left of the
 * centreline for traffic going towards the junction.
 */
export function mouthPoint(m:JunctionMouth,back:number,left:number):Vec2&{dir:Vec2}{
  const p=pointAtAlong(m.road,m.lineAlong-m.dir*back),t={x:p.direction.x*m.dir,z:p.direction.z*m.dir};
  return {x:p.x+t.z*left,z:p.z-t.x*left,dir:t};
}

/** How much further back than `lineAlong` the line is, `left` metres left of the centreline. */
export function mouthLineBack(m:JunctionMouth,left:number):number{
  if(!m.edge?.length)return m.skew*left;
  const [from,to]=mouthLane(m),k=Math.max(0,Math.min(1,(left-from-.1)/(to-from-.2)))*(m.edge.length-1),i=Math.min(m.edge.length-2,Math.floor(k));
  return m.edge[i]!+(m.edge[i+1]!-m.edge[i]!)*(k-i);
}

/** A point on the line itself (`row` metres back from it), `left` metres left of the centreline: as `mouthPoint`, along
 * the edge of the road it gives way to. */
export function mouthLinePoint(m:JunctionMouth,row:number,left:number):Vec2&{dir:Vec2}{
  return mouthPoint(m,row+mouthLineBack(m,left),left);
}

/** The line as it is painted, `row` metres back from the main road's edge, from one side of the lane to the other:
 * marks `mark` metres long with `gap` between them (none: one line all the way). */
export function mouthLine(m:JunctionMouth,row:number,mark:number,gap:number):Array<[Vec2,Vec2]>{
  const [from,to]=mouthLane(m),a=from+.1,b=to-.1,n=m.edge?.length?EDGE_STEPS:1,line:Vec2[]=[];
  for(let k=0;k<=n;k++){
    const p=mouthLinePoint(m,0,a+(b-a)*k/n),last=line.at(-1);
    // (Points no closer than most of a metre: enough to follow a roundabout's edge.)
    if(!last||k===n||Math.hypot(p.x-last.x,p.z-last.z)>.8)line.push(p);
  }
  // (Its rows apart square to the line, not along the road.)
  const moved=line.map((p,i)=>{
    const u=line[Math.max(0,i-1)]!,v=line[Math.min(line.length-1,i+1)]!,l=Math.hypot(v.x-u.x,v.z-u.z)||1;
    return {x:p.x+(v.z-u.z)*row/l,z:p.z-(v.x-u.x)*row/l};
  });
  const out:Array<[Vec2,Vec2]>=[];
  let s=0;
  for(let i=1;i<moved.length;i++){
    const p=moved[i-1]!,q=moved[i]!,l=Math.hypot(q.x-p.x,q.z-p.z),step=mark+gap;
    const point=(d:number)=>({x:p.x+(q.x-p.x)*(d-s)/l,z:p.z+(q.z-p.z)*(d-s)/l});
    if(!gap)out.push([p,q]);
    else for(let k=Math.floor(s/step);k*step<s+l;k++){
      const d0=Math.max(s,k*step),d1=Math.min(s+l,k*step+mark);
      if(d1-d0>.12)out.push([point(d0),point(d1)]);
    }
    s+=l;
  }
  return out;
}

/** The middles of the lanes coming out, as left offsets from the centreline (each has its own triangle). */
export function mouthLanes(m:JunctionMouth):number[]{
  const [from,to]=mouthLane(m),n=Math.max(1,Math.round((to-from)/m.road.lanes.width));
  return Array.from({length:n},(_,k)=>from+(to-from)*(k+.5)/n);
}

/** Where the line runs across, as left offsets from the centreline: the lane coming out (all of a one-way road). */
export function mouthLane(m:JunctionMouth):[number,number]{
  const half=roadHalfWidth(m.road);
  return m.road.oneway?[-half,half]:[0,half];
}

/** The triangles before the line, one in each lane (its point, then its base), where the road has room for them: not out
 * on a road it crosses or starts from. */
export function mouthTriangles(location:Location,m:JunctionMouth):Array<[Vec2&{dir:Vec2},Vec2,Vec2]>{
  const end=m.road.centreline.at(-1)!,long=sampleRoad(m.road,end.x,end.z).along;
  return mouthLanes(m).flatMap(lane=>{
    const back=mouthLineBack(m,lane),tip=m.lineAlong-m.dir*(9.75+back),apex=mouthPoint(m,9.75+back,lane);
    if(tip<-2||tip>long+2||location.roads.some(o=>{
      if(o===m.road||!nearRoad(o,apex.x,apex.z,roadHalfWidth(o)))return false;
      const s=sampleRoad(o,apex.x,apex.z);
      return s.distance<roadHalfWidth(o)&&Math.abs(s.direction.x*apex.dir.x+s.direction.z*apex.dir.z)<ALONGSIDE;
    }))return [];
    return [[apex,mouthPoint(m,6+back,lane-.7),mouthPoint(m,6+back,lane+.7)] as [Vec2&{dir:Vec2},Vec2,Vec2]];
  });
}

/** A zebra's zigzags end this far before a give way or stop line (metres). */
const ZIGZAG_CLEAR=1;
/** The zigzags on one side of a zebra (`side`: +1 on along its road), from just beyond its give way line: along both
 * kerbs and the centre line, round the road's bends. */
export function zigzagMarks(location:Location,crossing:Location['crossings'][number],side:number,mouths:readonly JunctionMouth[]):Array<{name:string;a:Vec2;b:Vec2}>{
  const road=location.roads.find(r=>r.id===crossing.roadId)!,half=roadHalfWidth(road),out:Array<{name:string;a:Vec2;b:Vec2}>=[];
  // (None in the middle where a roundabout's splitter island is painted.)
  const splitters=layoutRoundabouts(location).splitters.filter(p=>p.road===road);
  const split=(along:number)=>splitters.some(p=>along>Math.min(p.noseAlong,p.tailAlong)-1&&along<Math.max(p.noseAlong,p.tailAlong)+1);
  const point=(along:number,lateral:number):Vec2=>{const p=pointAtAlong(road,crossing.along+along);return {x:p.x-p.direction.z*lateral,z:p.z+p.direction.x*lateral}};
  for(let m=0;m<crossing.zigzagMarks;m++){
    const a0=side*(crossing.width/2+crossing.giveWayOffset+.3+m*2),a1=a0+side*2;
    // (Ended before the line where this road gives way.)
    if(mouths.some(o=>o.road===road&&Math.max(a0*o.dir,a1*o.dir)>(o.lineAlong-crossing.along)*o.dir-Math.max(0,...o.edge??[])-ZIGZAG_CLEAR))break;
    for(const line of [-half+.25,0,half-.25]){
      if(line===0&&split(crossing.along+(a0+a1)/2))continue;
      const w=line===0?.15:.25,a=point(a0,line+(m%2?w:-w)),b=point(a1,line+(m%2?-w:w));
      // Interrupted where a side road meets the kerb.
      if(!onOtherCarriageway(location,(a.x+b.x)/2,(a.z+b.z)/2,road.id,.3))out.push({name:`${m}-${line.toFixed(1)}`,a,b});
    }
  }
  return out;
}

/** Outside a school: its stretch of kerb (yellow zig-zags, SCHOOL KEEP CLEAR) and the road it is on. */
export interface SchoolFrontage{id:string;road:Road;along:number;
  /** Which side of the centreline (along the road's direction): +1 right, −1 left. */
  side:1|-1;length:number;name?:string}

/** The road outside each school building (the nearest one passing within 40 m of it). */
export function schoolFrontages(location:Location):SchoolFrontage[]{
  const out:SchoolFrontage[]=[];
  for(const b of location.buildings){
    if(b.use!=='school')continue;
    let best:{road:Road;s:ReturnType<typeof sampleRoad>}|null=null;
    for(const p of b.footprint)for(const road of location.roads){
      const s=sampleRoad(road,p.x,p.z);
      if(s.distance<40&&(!best||s.distance<best.s.distance))best={road,s};
    }
    if(!best)continue;
    const len=roadLength(best.road);
    if(len<40||best.s.along<15||best.s.along>len-15)continue;
    if(out.some(f=>f.road===best!.road&&Math.abs(f.along-best!.s.along)<60))continue;
    out.push({id:`school-${b.id}`,road:best.road,along:best.s.along,side:best.s.lateral>=0?1:-1,length:Math.min(30,len-30),...(b.name?{name:b.name}:{})});
  }
  return out;
}
