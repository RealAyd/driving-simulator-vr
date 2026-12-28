import type {Location,Road,Vec2} from '../contracts';
import {insidePolygon,nearRoad,roadsNear,onRoad,onOtherCarriageway,pointAtAlong,roadHalfWidth,sampleRoad,waysIn} from './roadGeometry';
import {layoutRoundabouts} from './roundaboutLayout';
import {dividerOf,lanesOn} from './roadLanes';
import {meetsRing,roundaboutRings,type Ring} from './roundabouts';
import {Boxes,type Box} from './spots';
import {all,type Steps} from './steps';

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
  /** It goes over the main road here, to come out on another just beyond (`main2`): the line is before the first. */
  crosses?:true;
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
  /** How much further out than `edge` the paint is, at the same steps: past the end of the road's own line on the map, where the main road's edge
   * runs on beyond it. (Where traffic stands is as `edge` has it.) */
  ahead?:readonly number[];
  /** Where the line begins and ends (left offsets from the centreline): the lane coming out, and on round the corners'
   * curves to the kerb. */
  span:readonly [number,number];
  /** The rest of the mouth, where traffic turns in: the main road's edge goes on across it as one thin broken line (diagram 1009A), as
   * `edge` and `span` have the lane coming out. Absent where there is none: a one-way road, a narrow one or one without a name, a roundabout. */
  across?:{edge?:readonly number[];ahead?:readonly number[];span:readonly [number,number]};
}

/** A side road that comes out on another near where the map cuts that one: its end is this near the other's middle, and at least this far from the
 * cut (metres; nearer, the two are taken to meet at the cut itself). */
const JOINED=.5,BY_CUT=1.5;
/** How far from straight on the main road may bend at a junction it is split at, and how far off it a side road comes in. */
const STRAIGHT=40*Math.PI/180,ASIDE=35*Math.PI/180;
/** Service roads and car park aisles: a road that runs on into one at a corner does not give way to it. */
const service=(r:Road)=>!r.name&&/^(service|track|living|pedestrian|footway)/.test(r.id);
/** A road's end at a junction, and the way the road leaves it (radians). */
interface Arm{road:Road;atEnd:boolean;out:number}
const apart=(a:number,b:number)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));

/** Which road ends meet at each point (roads the map splits at a junction); `any`: of whatever level, as where a street comes
 * down off a bridge. */
function armsAt(location:Location,any=false):(road:Road,atEnd:boolean)=>Arm[]{
  const at=new Map<string,Arm[]>(),key=(r:Road,p:Vec2)=>`${Math.round(p.x*4)}|${Math.round(p.z*4)}|${any?0:r.level}`;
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
  const {a,b,bend}=best as {a:Arm;b:Arm;bend:number},same=!!a.road.name&&a.road.name===b.road.name,name=own.road.name;
  // (The two halves of a road round a traffic island, where they come together again: the only traffic that comes here is
  // out of the road this one runs on into, and it goes off down the other half. There is nobody to give way to.)
  const comes=others.filter(o=>!o.road.oneway||o.atEnd);
  if(!signed&&own.road.oneway&&own.atEnd&&comes.length===1&&!comes[0]!.road.oneway&&Math.PI-apart(comes[0]!.out,own.out)<Math.PI/4)return null;
  if(!service(own.road)&&(service(a.road)||service(b.road)))return null;
  if(!signed){
    const over=others.find(o=>o!==a&&o!==b&&Math.PI-apart(o.out,own.out)<STRAIGHT);
    if(over&&!(same&&(!name||over.road.name!==name)))return null;
    // (Its own name goes on round the corner: unless the two others are plainly the main road, as wide as each other, wider
    // than this one and straight on. Worksop, Sandy Lane.)
    const main=bend<STRAIGHT/2&&Math.abs(roadHalfWidth(a.road)-roadHalfWidth(b.road))<.05&&roadHalfWidth(own.road)<roadHalfWidth(a.road)-.1;
    if(!same&&name&&!main&&(a.road.name===name||b.road.name===name))return null;
  }
  return roadHalfWidth(a.road)>=roadHalfWidth(b.road)?[a.road,b.road]:[b.road,a.road];
}

/** Two roads running within about 35 degrees of each other (as a cosine). */
const ALONGSIDE=.82;
/** The line is followed at this many places across the lane, and no further back than this (metres). */
const EDGE_STEPS=24,ACROSS_STEPS=8,EDGE_BACK=25;
/** And no further out than this past the road's own end (metres). */
const EDGE_AHEAD=8;
/** Where the main road's edge is, all across a mouth's lane, for a side road that comes in at a slant or on a bend: a
 * line straight across would lie partly out in the main road. Nothing where it is straight across (within `ROUGHLY`). */
const ROUGHLY=.15;
function edgeOf(location:Location,road:Road,atEnd:boolean,len:number,back:number,skew:number,mains:readonly Road[],clear:number,ring:readonly Vec2[]|null,turningIn=false):{edge?:number[];ahead?:number[];span:[number,number]}{
  const dir=atEnd?1:-1,half=roadHalfWidth(road),lane=mouthLane({road,dir}),[from,to]=turningIn?[-half,lane[0]]:lane,far=Math.min(len-1,EDGE_BACK);
  if(!mains.length)return {span:[from,to]};
  // (How far a place is from a main road, less than nothing across it from the side this road comes in on: a
  // roundabout's island, or a slanting road's far side.)
  const near=pointAtAlong(road,atEnd?Math.max(0,len-back-1):Math.min(len,back+1)),sides=mains.map(m=>sampleRoad(m,near.x,near.z));
  const wanted=(x:number,z:number)=>{
    const by=mains.map((m,i)=>{
      const s=sampleRoad(m,x,z),beyond=!ring&&s.lateral*sides[i]!.lateral<0&&Math.abs(s.lateral)>s.distance-.01&&Math.abs(s.along-sides[i]!.along)<EDGE_BACK;
      return roadHalfWidth(m)+clear-(beyond?-s.distance:s.distance);
    });
    return ring&&insidePolygon({x,z},ring)?2*(roadHalfWidth(mains[0]!)+clear)-Math.max(...by):Math.max(...by);
  };
  const at=(b:number,left:number)=>{const p=pointAtAlong(road,atEnd?len-b:b);return {x:p.x+p.direction.z*dir*left,z:p.z-p.direction.x*dir*left}};
  const backAt=(left:number)=>{
    let b=0;
    while(b<far){
      const p=at(b,left),want=wanted(p.x,p.z);
      // (Back by as much as is still wanting: never too far, as going back a metre clears a metre at most.)
      if(want<=.01)break;
      b+=Math.max(.05,want);
    }
    return Math.min(b,far);
  };
  // Past the road's own end, straight on, to where the main road's edge is there (0: it is not that near).
  const aheadAt=(left:number)=>{
    const p=at(0,left),q=pointAtAlong(road,atEnd?len:0).direction;
    let f=0;
    while(f<EDGE_AHEAD){
      const room=-wanted(p.x+q.x*dir*f,p.z+q.z*dir*f);
      if(room<=.02)return f;
      f+=Math.max(.05,room);
    }
    return 0;
  };
  // On to the kerb round each corner's curve.
  const on=(edge:number,way:1|-1)=>{
    let d=0;
    // (To the last 5 cm.)
    for(const step of [.2,.05])for(;d<CORNER_REACH;d+=step){
      const left=edge+way*(d+step),b=backAt(left);
      if(b>=far)break;
      const p=at(b,left);
      if(!onRoad(location,p.x,p.z))break;
    }
    return d>CORNER_REACH-.3?0:d;
  };
  const span:[number,number]=[road.oneway||turningIn?from-on(from,-1):from,turningIn?to:to+on(to,1)],out:number[]=[],ahead:number[]=[];
  // (Fewer places will do where nobody stops at it.)
  const steps=turningIn?ACROSS_STEPS:EDGE_STEPS;
  let within=0;
  for(let k=0;k<=steps;k++){
    // (A little in from the kerbs, as far as the marks go.)
    const left=span[0]+.1+(span[1]-span[0]-.2)*k/steps,b=backAt(left);
    if(b>=far)within++;
    out.push(b-back);ahead.push(b===0?aheadAt(left):0);
  }
  // (It runs on as part of the main road, a lane of its own: no line.)
  if(within>steps/2)return {edge:[],span};
  return skew===0&&out.every(b=>Math.abs(b)<ROUGHLY)?{span}:{edge:out,...(ahead.some(f=>f>.05)?{ahead}:{}),span};
}
/** The furthest a line goes on round a corner's curve to the kerb (metres). */
const CORNER_REACH=6;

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

/** A road's short last piece with the piece it runs straight on from (nothing else joining there): as one road, the way the
 * short one runs; the other piece, whether it is its end that joins, and its length. */
function withRest(piece:Road,atEnd:boolean,armsOf:(road:Road,atEnd:boolean)=>Arm[]):{road:Road;on:Road;onEnd:boolean;rest:number}|null{
  const behind=armsOf(piece,!atEnd),own=behind.find(a=>a.road===piece&&a.atEnd!==atEnd),other=behind.find(a=>a!==own);
  if(behind.length!==2||!own||!other||other.road===piece||other.road.name!==piece.name||Math.PI-apart(other.out,own.out)>STRAIGHT/2)return null;
  // (Away from the junction along the short piece, then on along the other from the end that joins it.)
  const c=other.road.centreline,on=other.atEnd?c:[...c].reverse(),to=atEnd?piece.centreline:[...piece.centreline].reverse(),line=[...on,...to.slice(1)];
  return {road:{...piece,centreline:atEnd?line:line.reverse()},on:other.road,onEnd:other.atEnd,rest:roadLength(other.road)};
}

/** A road's lights are this near its end at the most (metres) where they are the junction's, and no line is painted there. */
const LIGHTS_NEAR=25;
/** Whether traffic coming to a road's end stops at lights that near it on a piece further back: the map cuts a road up wherever something about
 * it changes, a few metres from the junction too. (Uxbridge 1, Cowley Mill Road: in pieces of 9 and 5 m, the light on the third.)
 * On to a roundabout, a crossing's own lights do not say who goes there (Aylesbury 1, Bicester Road). */
function lightsFurther(location:Location,piece:Road,atEnd:boolean,armsOf:(road:Road,atEnd:boolean)=>Arm[],toRing:boolean):boolean{
  let far=roadLength(piece),on=piece,end=atEnd;
  while(far<LIGHTS_NEAR){
    const next=withRest(on,end,armsOf);
    if(!next||next.on===piece)return false;
    on=next.on;end=next.onEnd;
    if(location.signals.some(g=>!(toRing&&g.kind==='crossing')&&g.stops.some(s=>s.dir===(end?1:-1)&&(s.mapped??[s]).some(p=>p.roadId===on.id&&far+(end?next.rest-p.along:p.along)<LIGHTS_NEAR))))return true;
    far+=next.rest;
  }
  return false;
}

/** Pieces of the main road that begin within this of a mouth (metres) have an edge its line follows too. */
const NEXT_PIECE=12;
/** How steeply a line goes back or out from one place to the next across the lane, at the most; more than this and it is broken there. */
const breaks=({edge,span}:{edge?:readonly number[]|undefined;span:readonly [number,number]})=>edge?.length?Math.max(...edge.slice(1).map((b,i)=>Math.abs(b-edge[i]!)))*(edge.length-1)/(span[1]-span[0]):0,BROKEN=2.5;
/** The main road with the pieces it goes on as by one name, where one ends close by the mouth: past the end of a piece of a few metres its line
 * found no edge, and ran out into the road (Tolworth, Hollyfield Road). */
function withNext(mains:readonly Road[],at:Vec2,armsOf:(road:Road,atEnd:boolean)=>Arm[]):Road[]{
  const all=[...mains];
  for(const m of all)if(m.name)for(const atEnd of [false,true]){
    const e=atEnd?m.centreline.at(-1)!:m.centreline[0]!;
    if(Math.hypot(e.x-at.x,e.z-at.z)<NEXT_PIECE)for(const a of armsOf(m,atEnd))if(a.road.name===m.name&&!all.includes(a.road))all.push(a.road);
  }
  return all;
}

/** Each place's, kept while its roads, lights, junctions and crossings are the same lists. */
const known=new WeakMap<Location,{of:readonly unknown[];mouths:readonly JunctionMouth[]}>();

/** Where every side road of a place meets another. (Kept: the paint, the signs, the traffic, the parked cars and the way a set is
 * driven all ask, and it takes a moment to work out.) */
export const junctionMouths=(location:Location):readonly JunctionMouth[]=>all(mouthSteps(location));
export function* mouthSteps(location:Location):Steps<readonly JunctionMouth[]>{
  const of=[location.roads,location.signals,location.junctions,location.crossings,location.giveWay],was=known.get(location);
  if(was?.of.every((list,i)=>list===of[i]))return was.mouths;
  const mouths=yield* findMouths(location);
  known.set(location,{of,mouths});
  return mouths;
}

function* findMouths(location:Location):Steps<JunctionMouth[]>{
  const out:JunctionMouth[]=[];
  const rings=roundaboutRings(location),armsOf=armsAt(location),joined=armsAt(location,true);
  for(const piece of location.roads){
    yield;
    const own=roadLength(piece);
    if(own<.5)continue;
    for(const atEnd of [false,true]){
      // One-way roads are only marked where traffic leaves them.
      if(piece.oneway&&!atEnd)continue;
      // (A scenario has it as the main road, or has a car wait at it: decision/giveWay.ts.)
      const told=location.giveWay?.find(g=>g.road===piece.id&&g.atEnd===atEnd);
      if(told&&!told.to.length)continue;
      // (A road's last few metres, mapped as a piece of its own: looked at with the piece it goes on from.)
      const whole=own<12?withRest(piece,atEnd,joined):null;
      if(own<5&&!whole)continue;
      const road=whole?.road??piece,len=whole?own+whole.rest:own;
      const end=atEnd?road.centreline.at(-1)!:road.centreline[0]!;
      if(location.junctions.some(j=>Math.hypot(j.position.x-end.x,j.position.z-end.z)<=j.radius+4))continue;
      // On to a roundabout (the map often splits its ring where each road meets it: the piece nearest, end or not).
      const ring=rings.find(g=>!g.roads.has(piece)&&meetsRing(g,end));
      // (Lights just before a roundabout for people crossing this road there, with room for a car after them, and none for those going round:
      // it is given way to all the same. Loughborough, the Forest Road roundabout. Lights right at a way on, as at an interchange, say who
      // goes: so do those of a roundabout with lights of its own further round. Bristol, Siston Hill.)
      // (Straight to the ring's edge, not along a road that comes in at a slant.)
      const toRing=(ring:Ring,p:Vec2)=>Math.min(...[...ring.roads].map(r=>sampleRoad(r,p.x,p.z).distance-roadHalfWidth(r)));
      const forCrossing=(g:Location['signals'][number],ring:Ring)=>!location.signals.some(o=>o.stops.some(s=>[...ring.roads].some(r=>r.id===s.roadId)))&&g.stops.some(s=>s.roadId===piece.id&&s.dir===(atEnd?1:-1)
        &&location.crossings.some(c=>c.roadId===piece.id&&!!g.crossings?.includes(c.id)&&(c.along-s.along)*s.dir>0&&(c.along-s.along)*s.dir<OWN_CROSSING
          &&toRing(ring,pointAtAlong(piece,c.along))-c.width/2>A_CAR));
      if(location.signals.some(g=>!(ring&&forCrossing(g,ring))&&g.stops.some(s=>(s.mapped??[s]).some(p=>p.roadId===piece.id&&Math.abs(p.along-(atEnd?own:0))<25||whole&&p.roadId===whole.on.id&&own+Math.abs(p.along-(whole.onEnd?whole.rest:0))<25))))continue;
      if(lightsFurther(location,piece,atEnd,joined,!!ring))continue;
      // The road it meets, at its side (not its end: that is the same street carrying on, or a bend).
      let main:Road|null=null,mainHalf=0;
      for(const o of roadsNear(location.roads,end.x,end.z)){
        if(o===piece||o===whole?.on||o.level!==road.level||!nearRoad(o,end.x,end.z,roadHalfWidth(o)+1.5))continue;
        const s=sampleRoad(o,end.x,end.z),half=roadHalfWidth(o);
        if(s.distance>half+1.5||s.along<3||s.along>roadLength(o)-3)continue;
        if(!main||s.distance<sampleRoad(main,end.x,end.z).distance){main=o;mainHalf=half}
      }
      if(ring)for(const o of ring.roads){
        const s=sampleRoad(o,end.x,end.z);
        if(s.distance<roadHalfWidth(o)+1.5&&(!main||!ring.roads.has(main)||s.distance<sampleRoad(main,end.x,end.z).distance)){main=o;mainHalf=roadHalfWidth(o)}
      }
      const mapped=atEnd?piece.ends?.end:piece.ends?.start;
      // (Or a road the map splits here. Not where lights run the junction: they say who goes.)
      let main2:Road|undefined,byCut=false;
      if(!main&&!ring&&!rings.some(g=>g.roads.has(piece))&&!location.signals.some(g=>g.kind==='junction'&&Math.hypot(g.position.x-end.x,g.position.z-end.z)<25)){
        const arms=armsOf(piece,atEnd),arm=arms.find(a=>a.road===piece&&a.atEnd===atEnd);
        const through=arm&&splitMain(arms,arm,!!mapped);
        if(through){[main,main2]=through;mainHalf=roadHalfWidth(main)}
        else if(told){
          [main,main2]=told.to.map(id=>location.roads.find(r=>r.id===id)!) as [Road,Road?];
          mainHalf=roadHalfWidth(main);
        }
      }
      // (Or one it comes out on just by where the map cuts that one: Goodmayes, Holly Lane. Not a turning head of the same street, nor at lights.)
      // (Nor the way out of a roundabout, whose traffic goes on: Folkestone, Bouverie Road West.)
      if(!main&&!ring&&!(piece.oneway&&rings.some(g=>meetsRing(g,piece.centreline[0]!))))for(const o of roadsNear(location.roads,end.x,end.z)){
        if(o===piece||o===whole?.on||o.level!==road.level||o.name===piece.name||!nearRoad(o,end.x,end.z,JOINED))continue;
        const s=sampleRoad(o,end.x,end.z),from=Math.min(s.along,roadLength(o)-s.along);
        // (Nor one narrower than this: a main road running into a link, not a side road. Birmingham Kingstanding, Queslett Road.)
        if(roadHalfWidth(piece)>roadHalfWidth(o)+2)continue;
        // (Nor a roundabout cut off by the edge of the map, of which only a stump goes on. Eastbourne, Seaside Roundabout.)
        if(o.oneway&&/\broundabout\b/i.test(o.name??''))continue;
        if(s.distance>=JOINED||from<BY_CUT||from>=3||location.signals.some(g=>g.stops.some(q=>q.roadId===o.id&&Math.abs(q.along-s.along)<20)))continue;
        // (And that one goes on past the cut: where it only starts there, the two are one street round a corner. Bletchley, Jemima Way.)
        if(joined(o,s.along>from).every(a=>a.road===o||a.road===piece))continue;
        // (And the piece it goes on as there, the straightest: its edge and its traffic run on along that one.)
        const cut=joined(o,s.along>from),own=cut.find(a=>a.road===o)!,on=cut.filter(a=>a.road!==o&&a.road!==piece).sort((a,b)=>apart(b.out,own.out)-apart(a.out,own.out))[0]!;
        if(!main||s.distance<sampleRoad(main,end.x,end.z).distance){main=o;main2=on.road;mainHalf=roadHalfWidth(o);byCut=true}
      }
      if(!main)continue;
      if(!mapped&&!told&&!rings.some(g=>[...g.roads].some(r=>nearRoad(r,end.x,end.z,SLIP_END*2)&&sampleRoad(r,end.x,end.z).distance<SLIP_END*2))&&carriesOn(piece,atEnd,main,armsOf))continue;
      if(!mapped&&!told&&!ring&&besideOwn(piece,main,end,armsOf))continue;
      if(!mapped&&!told&&(runByLights(location,piece,atEnd,own,main,main2,ring?.roads.has(main)?ring:undefined)||main2&&offRing(piece,atEnd,rings,armsOf)))continue;
      if(own<12&&!whole&&!told)continue;
      let back=mainHalf+.5,skew=0;
      if(ring&&ring.roads.has(main)){
        // The line where each side of the way in leaves the ring's carriageway (its outer edge, wherever the road meets
        // it), and straight between.
        const dir=atEnd?1:-1,ringHalf=mainHalf;
        const backAt=(left:number)=>{
          for(let b=0;b<Math.min(len-(told?1:6),ring.reach+20);b+=.25){
            const p=pointAtAlong(road,atEnd?len-b:b),t={x:p.direction.x*dir,z:p.direction.z*dir},q={x:p.x+t.z*left,z:p.z-t.x*left};
            if([...ring.roads].every(r=>sampleRoad(r,q.x,q.z).distance>ringHalf+.3))return b;
          }
          return null;
        };
        const [from,to]=mouthLane({road,dir});
        const a=from+.3,c=to-.3,ba=backAt(a),bc=backAt(c);
        if(ba===null||bc===null)continue;
        skew=(bc-ba)/(c-a);back=ba-skew*a;
      }
      // The near half of a dual carriageway, say, crossed with no room for a car between it and the road it comes out on: the line is
      // before that one, not alone out in the middle of the road.
      const over=ring?.roads.has(main)?null:crossedBefore(location,road,atEnd,atEnd?len-back:back,[main,main2,piece,whole?.on]);
      if(over){back=(atEnd?len-over.along:over.along)+roadHalfWidth(over.road)+.5;main2=main;main=over.road}
      // (On the last piece, where it is long enough for the line; otherwise on the one before.)
      const short=own<12&&back<own-1;
      if(back>len-(short||told?1:6)||whole&&!short&&whole.on.oneway!==piece.oneway)continue;
      // (Where a roundabout's own ring closes, however small it is, nobody on it gives way: a line was drawn across the circle beside the island,
      // and the car stood at it. Cardiff, the Morrisons roundabout.)
      const onRing=!!ring&&ring.roads.has(main),{edge,ahead,span}:ReturnType<typeof edgeOf>=piece.oneway&&!onRing&&(!mapped&&rings.some(g=>g.roads.has(piece))||goesRound(piece,location))?{edge:[],span:mouthLane({road,dir:piece.oneway?1:atEnd?1:-1})}
        :edgeOf(location,road,atEnd,len,back,skew,onRing?[...ring.roads]:[main,...main2?[main2]:[]].filter(m=>m!==piece&&m!==whole?.on),onRing?.3:.5,onRing?ring.line:null);
      const on=whole&&!short?whole:null,end2=on?on.onEnd:atEnd;
      // (`road` runs the way of the last piece, that piece at its junction end; the one before may run the other way.)
      const lineAlong=on?(end2?on.rest+own-back:back-own):atEnd?own-back:back;
      // (Past the end of a piece of the main road a few metres long the line found no edge, and ran out into the road.)
      const mains=[main,...main2?[main2]:[]],next=!onRing&&breaks({edge,span})>BROKEN&&edge!.some(b=>b<.3-back)
        ?edgeOf(location,road,atEnd,len,back,skew,withNext(mains,end,joined).filter(m=>m!==piece&&m!==whole?.on),.5,null):null,line=next&&breaks(next)<breaks({edge,span})/2?next:{edge,ahead,span};
      const across=onRing||line.edge?.length===0||!hasMiddle(piece)?null:edgeOf(location,road,atEnd,len,back,skew,(line===next?withNext(mains,end,joined):mains).filter(m=>m!==piece&&m!==whole?.on),.5,null,true);
      const mouth:JunctionMouth={id:`mouth-${piece.id}-${atEnd?'end':'start'}`,road:on?on.on:piece,atEnd:end2,dir:end2?1:-1,lineAlong,main,
        ...(main2?{main2}:{}),...(over?{crosses:true as const}:{}),...(short?{short}:{}),kind:mapped??'give-way',signed:!!mapped,skew,...(line.edge?{edge:line.edge}:{}),...(line.ahead?{ahead:line.ahead}:{}),span:line.span,...(across&&across.edge?.length!==0&&breaks(across)<BROKEN?{across}:{})};
      // (No line across the way of those it gives way to, going by either way: they wait for nobody. Stirling, Park Avenue. Its traffic gives way all the same.)
      // (Nor on a lane one car wide for both ways, where it is a scrap by the kerb: Penzance, Abbey Slip.)
      if(byCut&&(!piece.oneway&&piece.lanes.count<2||crossesMain(mouth))){mouth.edge=[];delete mouth.across}
      out.push(mouth);
    }
  }
  return oneGivesWay(out,armsOf,new Set(location.giveWay?.filter(g=>g.to.length).map(g=>`mouth-${g.road}-${g.atEnd?'end':'start'}`)));
}

/** Whether a side road has a line down its middle where it comes to its give way line: a street with two ways and room for a line of 2.75 m
 * on each (Traffic Signs Manual, chapter 3, 3.2.3), not a car park's way out or a track. */
export const hasMiddle=(road:Road)=>!road.oneway&&!service(road)&&road.lanes.count>1&&roadHalfWidth(road)-Math.abs(dividerOf(road))>=2.75;

/** A crossing is this near past the stop line of its own lights (metres). */
const OWN_CROSSING=12;
/** Room for a car to wait at the line, clear of the crossing behind it (metres). */
const A_CAR=4.8;
/** Room for a car to stand between a road it has crossed and its line (metres). */
const STANDS=6;
/** The roads by where a line could be that is just past one of them (each asked about at every line of a town). */
const stood=new WeakMap<readonly Road[],{count:number;by:Boxes<Box&{road:Road}>}>();
function standingBy(roads:readonly Road[]):Boxes<Box&{road:Road}>{
  let k=stood.get(roads);
  if(k?.count!==roads.length)stood.set(roads,k={count:roads.length,by:new Boxes(roads.map(road=>{
    const xs=road.centreline.map(p=>p.x),zs=road.centreline.map(p=>p.z),m=roadHalfWidth(road)+STANDS+2;
    return {road,x0:Math.min(...xs)-m,x1:Math.max(...xs)+m,z0:Math.min(...zs)-m,z1:Math.max(...zs)+m};
  }))});
  return k!.by;
}
/** The first road that another goes over just before its line, with no room to stand after it: and how far along it is crossed. */
export function crossedBefore(location:Location,road:Road,atEnd:boolean,line:number,not:readonly (Road|undefined)[]):{road:Road;along:number}|null{
  const dir=atEnd?1:-1,long=roadLength(road),at=pointAtAlong(road,line);
  let first:{road:Road;along:number}|null=null;
  for(const {road:o} of standingBy(location.roads).at(at)){
    if(o===road||not.includes(o)||o.level!==road.level||!nearRoad(o,at.x,at.z,roadHalfWidth(o)+STANDS+2))continue;
    const half=roadHalfWidth(o);
    for(let b=0;b<half+STANDS&&line-dir*b>0&&line-dir*b<long;b+=.5){
      const a=pointAtAlong(road,line-dir*b),n=pointAtAlong(road,line-dir*(b+.5)),s=sampleRoad(o,a.x,a.z),t=sampleRoad(o,n.x,n.z);
      // (Its other side from one step to the next, square enough across it, and not where either only begins or ends.)
      if(s.lateral*t.lateral>0||s.distance>.6||Math.abs(s.direction.x*a.direction.x+s.direction.z*a.direction.z)>ALONGSIDE||s.along<1||s.along>roadLength(o)-1)continue;
      const along=line-dir*(b+.25);
      if(!first||(first.along-along)*dir>0)first={road:o,along};
      break;
    }
  }
  return first;
}

/** Whether a one-way road only goes on ahead at its end, nobody joining it there, and what lies beside it is the other carriageway of the same
 * street, its traffic coming the other way: there is nobody to give way to (Belvedere, Woolwich Road; Paisley, Pegasus Avenue). */
const besideOwn=(piece:Road,main:Road,end:Vec2,armsOf:(road:Road,atEnd:boolean)=>Arm[])=>{
  if(!piece.oneway||!main.oneway)return false;
  const arms=armsOf(piece,true),own=arms.find(a=>a.road===piece&&a.atEnd),others=arms.filter(a=>a!==own);
  if(!own||others.some(a=>a.road===main||a.atEnd||!a.road.oneway))return false;
  const ahead=others.filter(a=>Math.PI-apart(a.out,own.out)<ASIDE);
  if(!ahead.length||main.name!==piece.name&&!ahead.some(a=>a.road.name===main.name))return false;
  const d=sampleRoad(main,end.x,end.z).direction,way=own.out+Math.PI;
  return d.x*Math.sin(way)-d.z*Math.cos(way)<OTHER_WAY;
};
/** Two carriageways of a street: they run within about 35 degrees of right against each other (as a cosine). */
const OTHER_WAY=-.82;
/** The street itself, going straight on past the end of a slip road that joins it (its end a few metres from a cut in the street on the
 * map): it is the slip road that gives way. Middlesbrough, Cargo Fleet Lane; Scarborough, Seamer Road. */
const SLIP_END=12;
const carriesOn=(piece:Road,atEnd:boolean,main:Road,armsOf:(road:Road,atEnd:boolean)=>Arm[])=>{
  if(!main.oneway||!piece.name||main.name===piece.name)return false;
  const end=atEnd?piece.centreline.at(-1)!:piece.centreline[0]!,arms=armsOf(piece,atEnd),own=arms.find(a=>a.road===piece&&a.atEnd===atEnd);
  const on=own&&arms.find(a=>a!==own&&a.road.name===piece.name&&Math.PI-apart(a.out,own.out)<STRAIGHT);
  if(!on||arms.some(a=>a.road===main))return false;
  const last=[false,true].find(e=>{const p=e?main.centreline.at(-1)!:main.centreline[0]!;return Math.hypot(p.x-end.x,p.z-end.z)<SLIP_END});
  // (It ends there, and is not one that goes across: nothing but the street at its end.)
  return last!==undefined&&armsOf(main,last).every(a=>a.road===main||a.road.name===piece.name);
};
/** The lights this road was let on by hold the junction it comes to: they say who goes. That is so where the road it meets has a
 * stop of the same set, or two others that come to the same place have (a crossing's lights on the way to a roundabout do not).
 * Metres back from its end, how near its end the others' are, and how far back the other traffic's lights where it is a link of one lane
 * (further, it joins them on its own), and how far back the lights of a way across. */
const LIT=45,SAME_PLACE=25,LIT_LINK=33,LIT_ACROSS=60;
const runByLights=(location:Location,piece:Road,atEnd:boolean,own:number,main:Road,main2:Road|undefined,ring:Ring|undefined)=>location.signals.some(g=>{
  if(g.kind!=='junction')return false;
  // (On it, or on the short piece before it.)
  const from=g.stops.find(s=>s.roadId===piece.id&&s.dir===(atEnd?1:-1)&&(atEnd?own-s.along:s.along)<LIT_ACROSS)??(own<LIT?g.stops.find(s=>{
    const r=s.roadId!==piece.id&&location.roads.find(r=>r.id===s.roadId);if(!r||r.name!==piece.name||r.oneway!==piece.oneway)return false;
    const p=s.dir>0?r.centreline.at(-1)!:r.centreline[0]!,q=atEnd?piece.centreline[0]!:piece.centreline.at(-1)!;
    return Math.hypot(p.x-q.x,p.z-q.z)<.5&&own+(s.dir>0?roadLength(r)-s.along:s.along)<LIT;
  }):undefined);
  if(!from)return false;
  const near=from.roadId===piece.id&&(atEnd?own-from.along:from.along)<LIT;
  if(near&&g.stops.some(s=>s.roadId===main.id||s.roadId===main2?.id))return true;
  const end=atEnd?piece.centreline.at(-1)!:piece.centreline[0]!,ends=(r:Road)=>[r.centreline[0]!,r.centreline.at(-1)!];
  // Every other way in to where it ends has just been let on by the same lights too: two streams, one at a time. (Gillingham,
  // Sovereign Boulevard; Leeds, Thorpe Park.)
  const coming=location.roads.filter(r=>r!==piece&&r.level===piece.level&&nearRoad(r,end.x,end.z,1.5)).flatMap(r=>([1,-1] as const).flatMap(dir=>{
    if(r.oneway&&dir<0)return [];
    const s=sampleRoad(r,end.x,end.z),to=Math.max(0,Math.min(roadLength(r),s.along-dir*10));
    if(s.distance>1.5||Math.abs(to-s.along)<1)return [];
    const p=pointAtAlong(r,to),d=Math.hypot(end.x-p.x,end.z-p.z)||1;return [{x:(end.x-p.x)/d,z:(end.z-p.z)/d}];
  }));
  const lit=(c:Vec2)=>g.stops.some(s=>{
    const r=location.roads.find(r=>r.id===s.roadId);if(!r||r===piece||s===from)return false;
    const p=pointAtAlong(r,s.along),x=end.x-p.x,z=end.z-p.z,d=Math.hypot(x,z),far=piece.lanes.count>1?LIT:LIT_LINK;
    return d<far&&(x*p.direction.x+z*p.direction.z)*s.dir>.5*d&&x*c.x+z*c.z>.7*d;
  });
  if((near||from.roadId!==piece.id)&&coming.length&&coming.every(lit))return true;
  // Or it is a way across inside the junction, past other roads of it since its lights. (Rugby, Lawford Road.)
  const others=location.roads.filter(r=>r!==piece&&g.stops.some(s=>s.roadId===r.id));
  const start=from.roadId===piece.id?from.along:atEnd?0:own,over=(atEnd?own-start:start)-3;
  for(let d=3;d<over;d+=.5){
    const p=pointAtAlong(piece,start+d*(atEnd?1:-1));
    if(others.some(r=>r.name!==piece.name&&r.level===piece.level&&nearRoad(r,p.x,p.z,.6)&&sampleRoad(r,p.x,p.z).distance<.4))return true;
  }
  return near&&others.filter(r=>ring?ring.roads.has(r)||ends(r).some(p=>meetsRing(ring,p)):ends(r).some(p=>Math.hypot(p.x-end.x,p.z-end.z)<SAME_PLACE)).length>1;
});
/** A roundabout's way out where it comes together again with the way in, beyond the island between them: its traffic goes on. (The
 * map may have either as a two-way street: Lee-on-the-Solent, Stubbington Lane.) */
const BY_RING=60;
const offRing=(piece:Road,atEnd:boolean,rings:readonly {roads:ReadonlySet<Road>}[],armsOf:(road:Road,atEnd:boolean)=>Arm[])=>roadLength(piece)<BY_RING
  &&rings.some(g=>{
    const on=(road:Road,end:boolean)=>!g.roads.has(road)&&armsOf(road,end).some(a=>g.roads.has(a.road));
    return on(piece,!atEnd)&&armsOf(piece,atEnd).some(a=>a.road!==piece&&!(a.road.oneway&&a.atEnd)&&roadLength(a.road)<BY_RING&&on(a.road,!a.atEnd));
  });

/** Where roads meet in a Y, each could be taken for the side road of the other two, and each had a line for the other's traffic.
 * One gives way: the one a scenario waits on (`told`), the one with a sign, or whose main road is most plainly one (the same name on both sides, then the wider, then
 * the straighter). */
function oneGivesWay(mouths:JunctionMouth[],armsOf:(road:Road,atEnd:boolean)=>Arm[],told:ReadonlySet<string>):JunctionMouth[]{
  const end=(m:JunctionMouth)=>m.atEnd?m.road.centreline.at(-1)!:m.road.centreline[0]!,split=mouths.filter(m=>m.main2&&m.edge?.length!==0);
  const plain=(m:JunctionMouth)=>{
    const arms=armsOf(m.road,m.atEnd),out=(r:Road)=>arms.find(a=>a.road===r)?.out??0;
    return [+told.has(m.id),+m.signed,+(!!m.main.name&&m.main.name===m.main2!.name),Math.min(roadHalfWidth(m.main),roadHalfWidth(m.main2!))-roadHalfWidth(m.road),apart(out(m.main),out(m.main2!))];
  };
  const gone=new Set<JunctionMouth>();
  const ranked=split.map(m=>({m,p:plain(m)})).sort((a,b)=>{const i=a.p.findIndex((v,k)=>Math.abs(v-b.p[k]!)>.02);return i<0?0:b.p[i]!-a.p[i]!});
  ranked.forEach(({m},i)=>{
    if(gone.has(m))return;
    for(const {m:o} of ranked.slice(i+1))if((o.road===m.main||o.road===m.main2)&&(m.road===o.main||m.road===o.main2)&&Math.hypot(end(o).x-end(m).x,end(o).z-end(m).z)<.5)gone.add(o);
  });
  return mouths.filter(m=>!gone.has(m));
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
  const [from,to]=m.span,k=Math.max(0,Math.min(1,(left-from-.1)/(to-from-.2)))*(m.edge.length-1),i=Math.min(m.edge.length-2,Math.floor(k));
  return m.edge[i]!+(m.edge[i+1]!-m.edge[i]!)*(k-i);
}

/** A point on the line itself (`row` metres back from it), `left` metres left of the centreline: as `mouthPoint`, along
 * the edge of the road it gives way to. */
export function mouthLinePoint(m:JunctionMouth,row:number,left:number):Vec2&{dir:Vec2}{
  return mouthPoint(m,row+mouthLineBack(m,left),left);
}

/** Whether two mouths' lines are one line to a driver: the map brings two pieces of road to the same place, one over the other. Painted
 * once, and marked once. (Traffic keeps both: each is the end of its own piece.) */
export function sameLine(a:JunctionMouth,b:JunctionMouth,ends=lineEnds):boolean{
  if(a.road.level!==b.road.level)return false;
  const p=ends(a),q=ends(b);
  return p.every((e,i)=>Math.hypot(e.x-q[i]!.x,e.z-q[i]!.z)<ONE_LINE&&e.dir.x*q[i]!.dir.x+e.dir.z*q[i]!.dir.z>.9);
}
const ONE_LINE=1.5;
/** The two ends of a mouth's line. (From kerb to kerb: one that only begins at the same place is a line of its own.) */
export const lineEnds=(m:JunctionMouth)=>mouthLane(m).map(left=>mouthLinePoint(m,0,left));
/** Half a car across, and how far along each piece of the main road its traffic is followed past a mouth (metres). */
const CAR_HALF=.9,GOES_BY=25;
/** Whether a mouth's line lies in the way of a car on the main road, in its lane, going by either way over where the map cuts that one. */
function crossesMain(m:JunctionMouth):boolean{
  if(m.edge&&!m.edge.length)return false;
  const at=mouthPoint(m,0,0),way=(r:Road)=>{
    const long=roadLength(r),s=sampleRoad(r,at.x,at.z).along,out:Vec2[]=[];
    for(const lane of r.oneway?[0]:[-.5,.5])for(let d=Math.max(0,s-GOES_BY);d<=Math.min(long,s+GOES_BY);d+=.5){const p=pointAtAlong(r,d),o=lane*roadHalfWidth(r);out.push({x:p.x+p.direction.z*o,z:p.z-p.direction.x*o})}
    return out;
  };
  const cars=[m.main,...m.main2?[m.main2]:[]].flatMap(way);
  return [...mouthLine(m,0,1,0,40),...m.across?mouthLine({...m,edge:m.across.edge??[],span:m.across.span} as JunctionMouth,0,1,0):[]].flat().some(q=>cars.some(c=>Math.hypot(c.x-q.x,c.z-q.z)<CAR_HALF));
}
/** Where a painted line turns too sharply it goes straight on instead, over this far (metres). */
const STRAIGHT_ON=5;
/** How far along a list of even steps (0 to 1): the value there. */
const along=(list:readonly number[]|undefined,t:number)=>{
  if(!list?.length)return 0;
  const k=t*(list.length-1),i=Math.min(list.length-2,Math.floor(k));return list[i]!+(list[i+1]!-list[i]!)*(k-i);
};

/** The line as it is painted, `row` metres back from the main road's edge, from one side of the lane to the other:
 * marks `mark` metres long with `gap` between them (none: one line all the way). `painted`: as it is
 * drawn, on past the road's own end (`ahead`) and past places where it turns sharply (degrees at most), measured along a side road that bends just
 * before its end (Brentwood, Crescent Road: a spike out of the line). */
export function mouthLine(m:JunctionMouth,row:number,mark:number,gap:number,painted?:number):Array<[Vec2,Vec2]>{
  const [from,to]=m.span,a=from+.1,b=to-.1,n=m.edge?.length?EDGE_STEPS:1,line:Vec2[]=[];
  for(let k=0;k<=n;k++){
    const q=mouthLinePoint(m,0,a+(b-a)*k/n),f=painted&&n>1?along(m.ahead,k/n):0,p={x:q.x+q.dir.x*f,z:q.z+q.dir.z*f},last=line.at(-1);
    // (Points no closer than most of a metre: enough to follow a roundabout's edge.)
    if(!last||k===n||Math.hypot(p.x-last.x,p.z-last.z)>.8)line.push(p);
  }
  // (No straight piece longer than what is there already, or than STRAIGHT_ON: a line turning at the end of a long run is not cut off across the road.)
  const most=painted?Math.max(STRAIGHT_ON,...line.slice(1).map((p,i)=>Math.hypot(p.x-line[i]!.x,p.z-line[i]!.z))):0;
  while(painted&&line.length>2){
    const turns=line.map((p,i)=>{
      const u=line[i-1],v=line[i+1];if(!u||!v||Math.hypot(v.x-u.x,v.z-u.z)>most)return 1;
      const ax=p.x-u.x,az=p.z-u.z,bx=v.x-p.x,bz=v.z-p.z;return (ax*bx+az*bz)/(Math.hypot(ax,az)*Math.hypot(bx,bz)||1);
    }),least=Math.min(...turns);
    if(least>Math.cos(painted*Math.PI/180))break;
    line.splice(turns.indexOf(least),1);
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

/** Whether a place is on the way to a mouth's line: in the lane coming out, behind the line but not far. */
export function behindLine(m:JunctionMouth,p:Vec2):boolean{
  const s=sampleRoad(m.road,p.x,p.z),q=pointAtAlong(m.road,s.along),t={x:q.direction.x*m.dir,z:q.direction.z*m.dir},left=(p.x-q.x)*t.z-(p.z-q.z)*t.x,[from,to]=mouthLane(m);
  if(left<from||left>to)return false;
  const back=(m.lineAlong-s.along)*m.dir-mouthLineBack(m,left);
  return back>.7&&back<10;
}

/** The middles of the lanes coming out, as left offsets from the centreline (each has its own triangle). */
export function mouthLanes(m:JunctionMouth):number[]{
  const [from,to]=mouthLane(m),n=Math.max(1,Math.round((to-from)/m.road.lanes.width));
  return Array.from({length:n},(_,k)=>from+(to-from)*(k+.5)/n);
}

/** Where the line runs across, as left offsets from the centreline: the lane coming out (all of a one-way road). */
export function mouthLane(m:Pick<JunctionMouth,'road'|'dir'>):[number,number]{
  const half=roadHalfWidth(m.road);
  return m.road.oneway?[-half,half]:[dividerOf(m.road)*m.dir,half];
}

/** A triangle comes this much nearer its line at most, where there is no room for it further back (metres). */
const TRIANGLE_NEARER=4;
/** The triangles before the line, one in each lane (its point, then its base), where the road has room for them: not out
 * on a road it crosses or starts from, nor over a crossing just before the line. */
export function mouthTriangles(location:Location,m:JunctionMouth):Array<[Vec2&{dir:Vec2},Vec2,Vec2]>{
  const end=m.road.centreline.at(-1)!,long=sampleRoad(m.road,end.x,end.z).along;
  return mouthLanes(m).flatMap(lane=>{
    const back=mouthLineBack(m,lane);
    // (Nearer the line where its usual place is out on another road, as the way out beside a short way in: each lane has its own.)
    for(let nearer=0;nearer<=TRIANGLE_NEARER;nearer+=.5){
      const from=9.75+back-nearer,tip=m.lineAlong-m.dir*from,base=m.lineAlong-m.dir*(from-3.75);
      if(tip<-2||tip>long+2||location.crossings.some(c=>c.roadId===m.road.id&&([tip,base].some(at=>Math.abs(at-c.along)<c.width/2+c.giveWayOffset+.5)||(tip-c.along)*(base-c.along)<0))||[from,from-1.75,from-3.75].some(b=>{
        const p=mouthPoint(m,b,lane);
        return roadsNear(location.roads,p.x,p.z).some(o=>{
          if(o===m.road||o.level!==m.road.level||!nearRoad(o,p.x,p.z,roadHalfWidth(o)))return false;
          const s=sampleRoad(o,p.x,p.z);
          return s.distance<roadHalfWidth(o)&&Math.abs(s.direction.x*p.dir.x+s.direction.z*p.dir.z)<ALONGSIDE;
        });
      }))continue;
      return [[mouthPoint(m,from,lane),mouthPoint(m,from-3.75,lane-.7),mouthPoint(m,from-3.75,lane+.7)] as [Vec2&{dir:Vec2},Vec2,Vec2]];
    }
    return [];
  });
}

/** A crossing's zigzags end this far before a give way or stop line (metres). */
const ZIGZAG_CLEAR=1;
/** On each side of a crossing: eight marks, each this long (metres), as on a real one (Traffic Signs Manual, chapter 6). They start this
 * far beyond the middle of its line, which is at most so far from the crossing's. */
const ZIGZAGS=8,ZIGZAG=2,PAST_LINE=.3,LINE_AT=12;
/** A side road opens at a kerb where there is still road this far beyond the line along it (metres). */
const BY_KERB=1.2;
type Crossing=Location['crossings'][number];
/** How many zigzags a crossing has on each side, where nothing comes first: a zebra (the number it is mapped with is only what its own piece
 * of road had room for), and one with lights of its own, always have them. None where a junction's lights stop the traffic. */
export const zigzagsOf=(location:Location,crossing:Crossing):number=>
  crossing.zigzagMarks>0||location.signals.some(g=>g.kind==='crossing'&&g.crossings.includes(crossing.id))?Math.max(ZIGZAGS,crossing.zigzagMarks):0;

/** A piece of road on the way along a street: from `from` to `to` metres of that way, which is at `start` on the piece where it begins and
 * goes on along it (`way` 1) or back. */
interface Stretch{road:Road;from:number;to:number;start:number;way:1|-1}
/** A street followed from a point of a road, on along it (`side` 1) or back (-1), for `reach` metres: on to the next piece where the map
 * cuts it and that one carries straight on, with as many lanes. */
function followed(location:Location,road:Road,along:number,side:1|-1,reach:number):Stretch[]{
  const out:Stretch[]=[],long=(r:Road)=>{const end=r.centreline.at(-1)!;return sampleRoad(r,end.x,end.z).along};
  for(let at=along,way=side,from=0;;){
    const total=long(road),to=from+(way>0?total-at:at),here=road;
    out.push({road,from,to,start:at,way});
    if(to>=reach)return out;
    const end=way>0?road.centreline.at(-1)!:road.centreline[0]!,d=pointAtAlong(road,way>0?total:0).direction;
    let next:{road:Road;way:1|-1}|null=null,most=.9;
    for(const o of location.roads)if(!out.some(s=>s.road===o)&&o.level===here.level&&o.oneway===here.oneway&&o.lanes.count===here.lanes.count)for(const w of [1,-1] as const){
      const p=w>0?o.centreline[0]!:o.centreline.at(-1)!;
      if((o.oneway&&w!==way)||Math.hypot(p.x-end.x,p.z-end.z)>.5)continue;
      const q=pointAtAlong(o,w>0?0:long(o)).direction,straight=(q.x*d.x+q.z*d.z)*w*way+(o.name===here.name?.05:0);
      if(straight>most){most=straight;next={road:o,way:w}}
    }
    if(!next)return out;
    ({road,way}=next);at=way>0?0:long(road);from=to;
  }
}
/** The zigzags on one side of a crossing (`side`: +1 on along its road), from just beyond its line: along both kerbs and the middle (a
 * one-way road's lane lines: none where it has one lane), round the road's bends. `line`: the line of its lights they start beside
 * (`<set>-<stop>`). `over(n)`: the road under the first `n` of them and the crossing itself, piece by piece (metres along each). */
export function zigzagsAt(location:Location,crossing:Crossing,side:1|-1,mouths:readonly JunctionMouth[]):{marks:Array<{mark:number;a:Vec2;b:Vec2}>;line?:string;over:(n:number)=>Array<{road:string;from:number;to:number}>}{
  const count=zigzagsOf(location,crossing),marks:Array<{mark:number;a:Vec2;b:Vec2}>=[];
  if(!count)return {marks,over:()=>[]};
  const way=followed(location,location.roads.find(r=>r.id===crossing.roadId)!,crossing.along,side,LINE_AT+PAST_LINE+count*ZIGZAG),ids=way.map(w=>w.road.id);
  // (Its lights' line, wherever that was put: signalLines.ts.)
  const lights=location.signals.flatMap(g=>g.crossings.includes(crossing.id)?g.stops.flatMap((s,i)=>s.line?way.filter(w=>w.road.id===s.roadId).map(w=>({id:`${g.id}-${i}`,at:w.from+(s.along-w.start)*w.way})):[]):[]);
  const line=lights.filter(l=>l.at>0&&l.at<LINE_AT).sort((a,b)=>a.at-b.at)[0],from=(line?.at??crossing.width/2+crossing.giveWayOffset)+PAST_LINE;
  const at=(d:number)=>{const w=way.find(w=>d<=w.to)??way.at(-1)!;return {...w,along:w.start+w.way*(d-w.from)}};
  // (None in the middle where a roundabout's splitter island is painted.)
  const splitters=layoutRoundabouts(location).splitters;
  const split=({road,along}:{road:Road;along:number})=>splitters.some(p=>p.road===road&&along>Math.min(p.noseAlong,p.tailAlong)-1&&along<Math.max(p.noseAlong,p.tailAlong)+1);
  // (On a road with two lanes or more one way, between those too, as the lane line there is bare: where every piece has the same lanes.)
  const between=(road:Road)=>([1,-1] as const).flatMap(d=>Array.from({length:Math.max(0,lanesOn(road,d)-1)},(_,k)=>-d*(roadHalfWidth(road)-(k+1)*road.lanes.width)));
  const laned=way.every(w=>between(w.road).length===between(way[0]!.road).length);
  const rows=(road:Road)=>{const half=roadHalfWidth(road),inner=road.oneway?Array.from({length:road.lanes.count-1},(_,k)=>-half+(k+1)*road.lanes.width):[-dividerOf(road),...laned?between(road):[]];return [-half+.35,...inner.sort((a,b)=>a-b),half-.35]};
  const last=rows(way[0]!.road).length-1;
  // (Left to right going on along the crossing's own road: a piece the map has the other way round is taken from its other side.)
  const point=({road,along,way:w}:ReturnType<typeof at>,row:number,off:number):Vec2=>{
    const p=pointAtAlong(road,along),turned=side!==w,lateral=turned?rows(road)[last-row]!-off:rows(road)[row]!+off;
    return {x:p.x-p.direction.z*lateral,z:p.z+p.direction.x*lateral};
  };
  for(let m=0;m<count;m++){
    const d=from+m*ZIGZAG,ends=[at(d),at(d+ZIGZAG)] as const,middle=at(d+ZIGZAG/2);
    // (Ended before the line where this road gives way, and where it ends.)
    if(d+ZIGZAG>way.at(-1)!.to||ends.some(e=>mouths.some(o=>o.road===e.road&&e.along*o.dir>o.lineAlong*o.dir-Math.max(0,...o.edge??[])-ZIGZAG_CLEAR)))break;
    // Interrupted at a kerb where a side road opens there, and in the middle only where one does on both sides (a side road's own end lies
    // over the whole of this road: all the lines stopped for it. Tottenham, White Hart Lane).
    const open=[[0,-BY_KERB],[last,BY_KERB]].map(([row,out])=>{const p=point(middle,row!,out!);return onOtherCarriageway(location,p.x,p.z,ids,.3)});
    for(let row=0;row<=last;row++){
      const inside=row>0&&row<last,w=inside?.15:.25;
      if(inside&&split(middle))continue;
      const a=point(ends[0],row,m%2?w:-w),b=point(ends[1],row,m%2?-w:w);
      if(!(row===0?open[0]:row===last?open[1]:open[0]&&open[1]))marks.push({mark:m,a,b});
    }
  }
  const over=(n:number)=>n?way.filter(w=>w.from<from+n*ZIGZAG).map(w=>{const e=w.start+w.way*(Math.min(w.to,from+n*ZIGZAG+.5)-w.from);return {road:w.road.id,from:Math.min(w.start,e),to:Math.max(w.start,e)}}):[];
  return {marks,...line?{line:line.id}:{},over};
}
/** Its marks alone. */
export const zigzagMarks=(location:Location,crossing:Crossing,side:1|-1,mouths:readonly JunctionMouth[]):Array<{mark:number;a:Vec2;b:Vec2}>=>zigzagsAt(location,crossing,side,mouths).marks;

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
      if(!nearRoad(road,p.x,p.z,40))continue;
      const s=sampleRoad(road,p.x,p.z);
      if(s.distance<40&&(!best||s.distance<best.s.distance))best={road,s};
    }
    if(!best)continue;
    const len=roadLength(best.road);
    if(len<40||best.s.along<15||best.s.along>len-15)continue;
    if(out.some(f=>f.road===best!.road&&Math.abs(f.along-best!.s.along)<60))continue;
    const {road,s:{along}}=best,length=Math.min(30,len-30);
    out.push({id:`school-${b.id}`,road,along,side:best.s.lateral>=0?1:-1,length,...(b.name?{name:b.name}:{})});
  }
  return out;
}

/** Where traffic going each way along a road stops: at the end it gives way at, at lights, crossings and mini-roundabouts. By road id. */
export function linesAlong(location:Location):Map<string,Array<{along:number;dir:1|-1}>>{
  const lines=new Map<string,Array<{along:number;dir:1|-1}>>(),line=(road:string,along:number,dir:1|-1)=>{(lines.get(road)??lines.set(road,[]).get(road)!).push({along,dir})};
  for(const m of junctionMouths(location))line(m.road.id,m.lineAlong,m.dir);
  for(const g of location.signals)for(const q of g.stops)line(q.roadId,q.along,q.dir);
  for(const x of location.crossings)for(const dir of [1,-1] as const)line(x.roadId,x.along-dir*x.width/2,dir);
  for(const j of location.junctions)for(const w of waysIn(location,j)){const at=sampleRoad(w.road,w.x,w.z);line(w.road.id,at.along,at.direction.x*w.direction.x+at.direction.z*w.direction.z>0?1:-1)}
  return lines;
}
