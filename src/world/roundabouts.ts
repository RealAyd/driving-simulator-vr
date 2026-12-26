import type {Location,Road,Vec2} from '../contracts';
import {areaOf,insidePolygon,roadsChanged} from './roadGeometry';
import {makeRingLanes,setRingLanes} from './roundaboutLanes';
import {joinsJunction} from './miniRoundabout';
import {toLine} from './roadParts';
import {kerbsAsIn} from './kerbCorners';
import {layIslands} from './roundaboutIslands';
import {cutPassingRoads} from './passingRoads';
import {ROUNDABOUT_WAYS,STREET_WAYS,isWay} from './mapRoundabouts';

/**
 * Roundabouts bigger than a mini: the map draws them as a ring of one-way roads round an island (OpenStreetMap's
 * junction=roundabout ways), with no lanes given, so they came out one narrow lane wide and were driven as ordinary
 * roads ("At the junction, turn left" at each piece of the ring). Here they are found (a loop of one-way roads, round,
 * under 800 m: a big interchange's ring is 600 m round), widened to a circulating width, and given to the route planner, the traffic and the assisted steering
 * as a junction, like a mini-roundabout: one decision with numbered exits ("At the roundabout, take the second
 * exit"), driven clockwise round the island.
 */
export interface Ring{position:Vec2;
  /** Mean distance of the ring's centreline from its middle (metres). */
  radius:number;
  /** The farthest the ring's centreline goes from its middle: roads ending within it join the roundabout. */
  reach:number;
  /** Its centreline in order round it (a closed loop, the first point not repeated). */
  line:Vec2[];
  roads:Set<Road>}

/** Whether a road ending at `p` meets the ring: at its line, not only within its reach (a long one has other roads' ends
 * beside it and inside it). */
export const meetsRing=(ring:Ring,p:Vec2)=>Math.hypot(p.x-ring.position.x,p.z-ring.position.z)<ring.reach+4&&toLine(p,ring.line)<4;

const length=(r:Road)=>r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i]!.x,p.z-r.centreline[i]!.z),0);
const found=new WeakMap<Location,Ring[]>();
/** A ring round more building than this is a one-way system round a block: square metres, and the share of its island. */
const BLOCK={area:120,share:.08};

/** Two ends this near (metres) follow on: the same point on the map, or either side of a short piece our roads leave out. */
const SAME=3.5;
/** The longest ring (metres round). */
const LONGEST=800;
/**
 * The shortest loop from each of these one-way roads back to it, each road starting where the one before ends (none within
 * LONGEST: left out), the shortest first. (A step between two ends counts double, so a piece shorter than SAME is
 * driven, not stepped over: left out it would be a road of its own on the ring.)
 */
function shortestLoops(oneway:readonly Road[]):Array<{roads:Road[];length:number}>{
  const cell=(x:number,z:number)=>`${x},${z}`,starts=new Map<string,Road[]>();
  for(const r of oneway){const p=r.centreline[0]!,k=cell(Math.floor(p.x/SAME),Math.floor(p.z/SAME));(starts.get(k)??starts.set(k,[]).get(k)!).push(r)}
  const long=new Map(oneway.map(r=>[r,length(r)])),next=new Map(oneway.map(r=>{
    const e=r.centreline.at(-1)!,out:Array<{road:Road;step:number}>=[];
    for(const i of [-1,0,1])for(const j of [-1,0,1])for(const to of starts.get(cell(Math.floor(e.x/SAME)+i,Math.floor(e.z/SAME)+j))??[]){
      const b=to.centreline[0]!,d=Math.hypot(e.x-b.x,e.z-b.z);
      if(d<SAME)out.push({road:to,step:2*d});
    }
    return [r,out];
  }));
  const loopFrom=(first:Road):{roads:Road[];length:number}|null=>{
    const best=new Map<Road,{length:number;from:Road|null}>([[first,{length:long.get(first)!,from:null}]]),open=new Set([first]);
    let back:{at:Road;length:number}|null=null;
    while(open.size){
      let at=first,least=Infinity;
      for(const r of open){const l=best.get(r)!.length;if(l<least){at=r;least=l}}
      if(least>=(back?.length??LONGEST))break;
      open.delete(at);
      for(const {road,step} of next.get(at)!){
        if(road===first&&least+step<(back?.length??LONGEST))back={at,length:least+step};
        const total=least+step+long.get(road)!;
        if(total<(best.get(road)?.length??Infinity)){best.set(road,{length:total,from:at});open.add(road)}
      }
    }
    if(!back)return null;
    const roads:Road[]=[];
    for(let r:Road|null=back.at;r;r=best.get(r)!.from)roads.unshift(r);
    return {roads,length:back.length};
  };
  return oneway.map(loopFrom).filter(l=>l!==null).sort((p,q)=>p.length-q.length);
}

/** The location's roundabout rings (worked out once per location). */
export function roundaboutRings(location:Location):Ring[]{
  const known=found.get(location);
  if(known)return known;
  const oneway=location.roads.filter(r=>r.oneway&&r.centreline.length>=2&&!isWay(r.id,STREET_WAYS)),named=oneway.filter(r=>isWay(r.id,ROUNDABOUT_WAYS));
  // From each piece the shortest way on that comes back to it: a ring from any of its own pieces. (The first loop that
  // came, as it was, often went out along an exit of the same name and back by the way in: a shape that is not round.)
  // Those the map names first, by their own pieces only.
  const rings:Ring[]=[],used=new Set<Road>();
  for(const [loops,tagged] of [[shortestLoops(named),true],[shortestLoops(oneway),false]] as const)for(const {roads:chain} of loops){
    if(chain.some(r=>used.has(r)))continue;
    const total=chain.reduce((n,r)=>n+length(r),0);
    // (Or most of the way round it is called one: the Green Man in Wanstead, the Hardwick in King's Lynn, long and square.)
    const mapped=tagged||chain.reduce((n,r)=>n+(/roundabout/i.test(r.name??'')?length(r):0),0)>total/2;
    if(total<20||total>LONGEST)continue;
    // The middle and radius weighted by length (the map's points bunch on the bends).
    const points=chain.flatMap(r=>r.centreline),segments=chain.flatMap(r=>r.centreline.slice(1).map((p,i)=>{
      const q=r.centreline[i]!;return {x:(p.x+q.x)/2,z:(p.z+q.z)/2,w:Math.hypot(p.x-q.x,p.z-q.z)}}));
    const c={x:segments.reduce((n,s)=>n+s.x*s.w,0)/total,z:segments.reduce((n,s)=>n+s.z*s.w,0)/total};
    const d=points.map(p=>Math.hypot(p.x-c.x,p.z-c.z));
    const radius=segments.reduce((n,s)=>n+Math.hypot(s.x-c.x,s.z-c.z)*s.w,0)/total;
    // Round (a one-way loop round a block is not a roundabout): every point near the mean distance.
    if(!mapped&&(radius<4||Math.max(...d.map(x=>Math.abs(x-radius)))>radius*.35))continue;
    // Nor one round buildings the map has (a one-way system round a block, a church in the middle of the street); a hut
    // or a substation on a roundabout's island is none.
    const inside=within(points),built=mapped?0:location.buildings.reduce((n,b)=>n+(b.source!=='approximate'&&b.footprint.some(inside)?areaOf(b.footprint):0),0);
    if(!mapped&&built>Math.min(BLOCK.area,BLOCK.share*areaOf(points)))continue;
    for(const r of chain)used.add(r);
    const line=points.filter((p,i)=>{const q=points[(i+1)%points.length]!;return Math.hypot(p.x-q.x,p.z-q.z)>.05});
    rings.push({position:c,radius,reach:Math.max(...d),line,roads:new Set(chain)});
  }
  // (In the order of the place's roads, those named as roundabouts first: what is numbered by it stays as it was.)
  const order=new Map(location.roads.map((r,i)=>[r,i+(/roundabout|circus|gyratory/i.test(r.name??'')?0:location.roads.length)]));
  const first=(g:Ring)=>Math.min(...[...g.roads].map(r=>order.get(r)!));
  rings.sort((p,q)=>first(p)-first(q));
  found.set(location,rings);
  return rings;
}

/** Whether a point is inside a ring (asked of every corner of every building: the box round the ring first). */
const within=(ring:readonly Vec2[])=>{
  const xs=ring.map(p=>p.x),zs=ring.map(p=>p.z),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  return (p:Vec2)=>p.x>=x0&&p.x<=x1&&p.z>=z0&&p.z<=z1&&insidePolygon(p,ring);
};
/**
 * Rings made ready to build and drive (call once per location, before it is built):
 * - closed, where the map's shortest pieces are not among our roads;
 * - widened to a circulating width (about 6 m: two lanes' worth, as a single-lane roundabout's carriageway is built
 *   wide enough for a lorry), where the map gave one narrow lane;
 * - their islands cleared of houses: those the area builder estimated along streets with no mapped buildings (it took the
 *   ring for a street, so it lined the island with them), and a small building of no known use, taken for a home. A hut
 *   the map has there stays;
 * - no pavement round the island (the map gives every road one each side): nobody walks there, and nothing that
 *   stands on pavements (people, bins, lamp columns) is put there;
 * - the main road that passes under or over an interchange's roundabout taken out where it does (passingRoads.ts).
 */
export function prepareRoundabouts(location:Location):void{
  const rings=roundaboutRings(location);
  for(const ring of rings){
    // (Across the gap a piece left out leaves.)
    const pieces=[...ring.roads];
    pieces.forEach((r,i)=>{const e=r.centreline.at(-1)!,b=pieces[(i+1)%pieces.length]!.centreline[0]!;if(pieces.length>1&&Math.hypot(e.x-b.x,e.z-b.z)>.05)r.centreline.push({x:b.x,z:b.z})});
  }
  for(const ring of rings)for(const r of ring.roads)
    if(r.lanes.count*r.lanes.width<6)r.lanes={count:2,width:Math.max(3,Math.min(4.5,r.lanes.width))};
  for(const ring of rings)for(const r of ring.roads){
    // (The island's side of the road: the right, going round clockwise.)
    const k=Math.floor((r.centreline.length-1)/2),a=r.centreline[k]!,b=r.centreline[k+1]!;
    const side=(ring.position.x-a.x)*-(b.z-a.z)+(ring.position.z-a.z)*(b.x-a.x)>0?'right':'left';
    const profile=r.pavementProfile?.length?r.pavementProfile:[0,length(r)].map(along=>({along,left:r.pavementWidth,right:r.pavementWidth}));
    r.pavementProfile=profile.map(p=>({...p,[side]:0}));
  }
  const islands=rings.map(g=>within([...g.roads].flatMap(r=>r.centreline)));
  location.buildings=location.buildings.filter(b=>b.source!=='approximate'&&b.use!=='residential'||!islands.some(inside=>b.footprint.some(inside)));
  cutPassingRoads(location,rings);
  layIslands(location,rings);
  roadsChanged(location);
}

const views=new WeakMap<Location['roads'],Location>();

/** The two halves of a roundabout's arm are no longer than this, nor further apart where they meet the ring (metres). */
const HALF_ARM=80,ARM_WIDE=60;
/**
 * The way in to a roundabout and the way out beside it, drawn as roads of their own from where the arm splits round its island, that
 * the map does not say are one way: which way each is driven (1 along its line, -1 against it), the island kept on the right.
 * (Driven both ways, traffic met head on in each, and turned round the island's nose back on to the ring: Worksop, Spinella Road.)
 */
export function halfArms(location:Location):Map<Road,1|-1>{
  const ways=new Map<Road,1|-1>(),two=location.roads.filter(r=>!r.oneway&&r.centreline.length>=2&&length(r)<HALF_ARM);
  const same=(p:Vec2,q:Vec2)=>Math.hypot(p.x-q.x,p.z-q.z)<.5,ends=(r:Road)=>[r.centreline[0]!,r.centreline.at(-1)!] as const;
  for(const ring of roundaboutRings(location)){
    // Those that meet the ring at one end only: the end there, and the other.
    const arms=two.flatMap(road=>{const [a,b]=ends(road),on=meetsRing(ring,a);return on===meetsRing(ring,b)?[]:[on?{road,at:a,tip:b,out:1 as const}:{road,at:b,tip:a,out:-1 as const}]});
    for(const [i,a] of arms.entries())for(const b of arms.slice(i+1)){
      const wide=Math.hypot(a.at.x-b.at.x,a.at.z-b.at.z);
      if(!same(a.tip,b.tip)||wide<1||wide>ARM_WIDE||a.road.level!==b.road.level)continue;
      // One road goes on from the split, both ways: not two streets that happen to meet there.
      const on=location.roads.filter(r=>r!==a.road&&r!==b.road&&r.level===a.road.level&&ends(r).some(p=>same(p,a.tip)));
      if(on.length!==1||on[0]!.oneway)continue;
      // The way in is the one on the left, coming to the ring.
      const x=ring.position.x-a.tip.x,z=ring.position.z-a.tip.z,left=(p:Vec2)=>p.x*z-p.z*x,[into,out]=left(a.at)>left(b.at)?[a,b]:[b,a];
      ways.set(into.road,into.out===1?-1:1);ways.set(out.road,out.out);
    }
  }
  return ways;
}

/**
 * The place as the route planner, the traffic and the assisted steering drive it: each ring is one junction (like a
 * mini-roundabout, with numbered exits, gone round clockwise on the ring's centreline: the "disc" is the island, sized
 * so that the way round, 2.4 m clear of it, is the centreline), and its pieces are not roads of their own.
 * The same object every time for a place (so it can key caches); the place itself, with no rings.
 */
export function drivingView(location:Location):Location{
  const rings=roundaboutRings(location);
  if(!rings.length)return location;
  const known=views.get(location.roads);
  if(known)return known;
  const roads=location.roads.filter(r=>!rings.some(g=>g.roads.has(r)));
  const view:Location={...location,roads,
    junctions:[...location.junctions,...rings.map((g,i)=>{
      const ring={id:`ring-${i}`,kind:'mini-roundabout' as const,position:g.position,radius:g.reach+1,
        discDiameter:Math.max(1,2*(g.radius-2.4)),entries:[],outline:[...g.roads].flatMap(r=>r.centreline)};
      // Its lanes, and where each way out leaves it (a road starting at it, or a two-way road ending there).
      const near=(p:Vec2)=>joinsJunction(ring,p);
      const outs=roads.flatMap(r=>[...(near(r.centreline[0]!)?[r.centreline[0]!]:[]),...(!r.oneway&&near(r.centreline.at(-1)!)?[r.centreline.at(-1)!]:[])]);
      setRingLanes(ring,makeRingLanes([...g.roads],outs));
      return ring;
    })]};
  kerbsAsIn(view,location);
  views.set(location.roads,view);
  return view;
}
