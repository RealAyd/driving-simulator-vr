import {motorwayOf} from '../motorway/layout';
import {islandAt} from './roundaboutIslands';
import {trafficIslandAt} from './trafficIslands';
import type {Location,Road,Vec2} from '../contracts';
import {atCorner} from './kerbCorners';
import {laneWay} from './lanes/way';

export interface RoadSample{
  roadId:string;
  /** Distance along the centreline from its first point, metres. */
  along:number;
  /** Signed lateral offset: positive to the right of the travel direction. */
  lateral:number;
  /** Unit direction of the centreline segment. */
  direction:Vec2;
  /** Straight-line distance to the centreline (beyond the ends, to the end point). */
  distance:number;
}

/**
 * Where a car keeps across a road (metres left of the centreline, along the direction of travel): the middle of the
 * left lane, but never so far left that a car `halfWidth` wide is over the kerb (a single-track road: about its
 * middle). One-way: the middle.
 */
export function keepLeftOffset(road:Road,halfWidth=.9):number{
  if(road.oneway)return 0;
  return Math.max(0,Math.min(road.lanes.width/2,roadHalfWidth(road)-halfWidth-.15));
}

export function roadHalfWidth(road:Road):number{
  return road.lanes.count*road.lanes.width/2;
}

/** Pavement width at `along` on one side (−1 left, +1 right of travel): the profile where there is one. */
export function pavementWidthAt(road:Road,along:number,side:number):number{
  const p=road.pavementProfile;
  if(!p||p.length===0)return road.pavementWidth;
  const w=(i:number)=>side<0?p[i]!.left:p[i]!.right;
  if(along<=p[0]!.along)return w(0);
  for(let i=1;i<p.length;i++)if(along<=p[i]!.along){
    const t=(along-p[i-1]!.along)/(p[i]!.along-p[i-1]!.along||1);
    return w(i-1)+(w(i)-w(i-1))*t;
  }
  return w(p.length-1);
}

/** Half the central reservation's width on a one-way road's right (metres; 0 where it has none: dualCarriageway.ts). */
export function reservationAt(road:Road,along:number):number{
  const p=road.pavementProfile;
  if(!p?.length)return 0;
  if(along<=p[0]!.along)return p[0]!.reservation??0;
  for(let i=1;i<p.length;i++)if(along<=p[i]!.along){
    const a=p[i-1]!.reservation??0,b=p[i]!.reservation??0;
    return a+(b-a)*(along-p[i-1]!.along)/(p[i]!.along-p[i-1]!.along||1);
  }
  return p.at(-1)!.reservation??0;
}

/** Projects a point onto a road centreline (closest segment). */
export function sampleRoad(road:Road,x:number,z:number):RoadSample{
  // (The nearest so far as plain numbers, one result object at the end: asked many times every simulation step.)
  let best=-1,bestDistance=Infinity,bestT=0,bestLateral=0,bestUx=0,bestUz=0;
  const line=road.centreline;
  for(let i=0;i<line.length-1;i++){
    const a=line[i]!,b=line[i+1]!;
    // (A piece whose box is further than the nearest so far has no nearer point; a hair for rounding.)
    const far=bestDistance+1e-6;
    if(x-a.x>far&&x-b.x>far||a.x-x>far&&b.x-x>far||z-a.z>far&&z-b.z>far||a.z-z>far&&b.z-z>far)continue;
    const dx=b.x-a.x,dz=b.z-a.z;
    const length=Math.hypot(dx,dz);
    if(length===0)continue;
    const ux=dx/length,uz=dz/length;
    const t=Math.max(0,Math.min(length,(x-a.x)*ux+(z-a.z)*uz));
    const px=a.x+ux*t,pz=a.z+uz*t;
    const distance=Math.hypot(x-px,z-pz);
    if(distance<bestDistance){
      best=i;bestDistance=distance;bestT=t;bestUx=ux;bestUz=uz;
      // Right of travel direction (ux,uz) is (-uz,ux) in this convention.
      bestLateral=(x-px)*(-uz)+(z-pz)*ux;
    }
  }
  if(best<0)throw new Error(`Road ${road.id} has no non-zero segments`);
  let along=0;
  for(let i=0;i<best;i++){const a=line[i]!,b=line[i+1]!;along+=Math.hypot(b.x-a.x,b.z-a.z)}
  return {roadId:road.id,along:along+bestT,lateral:bestLateral,direction:{x:bestUx,z:bestUz},distance:bestDistance};
}

/** Point and travel direction at a distance along a road centreline (before its start or past its end: straight on from there). */
export function pointAtAlong(road:Road,along:number):{x:number;z:number;direction:Vec2;/** Which piece of the road. */piece:number}{
  let remaining=along;
  const line=road.centreline;
  // (The last piece with a length: the map has a few points twice, and a piece between them points nowhere.)
  let last=line.length-2;
  while(last>0&&line[last]!.x===line[last+1]!.x&&line[last]!.z===line[last+1]!.z)last--;
  for(let i=0;i<=last;i++){
    const a=line[i]!,b=line[i+1]!;
    const length=Math.hypot(b.x-a.x,b.z-a.z);
    if(length>0&&remaining<=length||i===last){
      const ux=(b.x-a.x)/length,uz=(b.z-a.z)/length;
      return {x:a.x+ux*remaining,z:a.z+uz*remaining,direction:{x:ux,z:uz},piece:i};
    }
    remaining-=length;
  }
  throw new Error(`Road ${road.id} has no segments`);
}

/** The parts of a line where `ok` holds, looked at every half metre; none shorter than that. */
export function partsOf(a:Vec2,b:Vec2,ok:(p:Vec2)=>boolean):Array<[Vec2,Vec2]>{
  const l=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(l/.5)),at=(k:number):Vec2=>({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n}),clear=Array.from({length:n+1},(_,k)=>ok(at(k)));
  if(clear.every(Boolean))return [[a,b]];
  const out:Array<[Vec2,Vec2]>=[];
  let from=-1;
  for(let k=0;k<=n+1;k++){
    if(clear[k]){if(from<0)from=k;continue}
    if(from>=0&&(k-1-from)*l/n>=.5)out.push([at(from),at(k-1)]);
    from=-1;
  }
  return out;
}
/** The parts of a wall that stand clear of the carriageways, `half` its thickness. */
export function offRoad(location:Location,a:Vec2,b:Vec2,half:number):Array<[Vec2,Vec2]>{
  const l=Math.hypot(b.x-a.x,b.z-a.z),u={x:(b.x-a.x)/l,z:(b.z-a.z)/l};
  return partsOf(a,b,p=>[-half,half].every(d=>!onRoad(location,p.x-u.z*d,p.z+u.x*d)));
}
/** The parts of a wall that do not cut across a pavement (one along it, at its edge, is let be). */
export function offFootway(location:Location,a:Vec2,b:Vec2):Array<[Vec2,Vec2]>{
  const l=Math.hypot(b.x-a.x,b.z-a.z),u={x:(b.x-a.x)/l,z:(b.z-a.z)/l};
  return partsOf(a,b,p=>{
    const on=surfaceAt(location,p.x,p.z),road=on?.kind==='pavement'&&location.roads.find(r=>r.id===on.roadId);
    if(!road)return true;
    const {direction:d}=sampleRoad(road,p.x,p.z);
    return Math.abs(d.x*u.x+d.z*u.z)>Math.SQRT1_2;
  });
}

/** ('island': the raised grass in the middle of a roundabout, or on a traffic island.) */
export type SurfaceKind='carriageway'|'pavement'|'island';

/** How high a roundabout's island stands above the road (metres). */
export const ISLAND_KERB=.12;

/** Each road's bounding box and the furthest its pavement reaches from the centreline (computed once per road). */
const bounds=new WeakMap<Road,{x0:number;x1:number;z0:number;z1:number;reach:number}>();
function boundsOf(road:Road){
  let b=bounds.get(road);
  if(!b){
    const xs=road.centreline.map(p=>p.x),zs=road.centreline.map(p=>p.z);
    const widest=Math.max(road.pavementWidth,...(road.pavementProfile??[]).flatMap(p=>[p.left,p.right]));
    b={x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),reach:roadHalfWidth(road)+widest};
    bounds.set(road,b);
  }
  return b;
}
/** A place's roads, or what stands by them, are not what they were: what was worked out from them (kept by the list of them, or by
 * each) is let go, and worked out again when next asked for. */
export function roadsChanged(location:Location):void{
  for(const r of location.roads)bounds.delete(r);
  location.roads=[...location.roads];
}
/** Whether (x, z) could be within `reach` of the road (its box, widened): false rules it out without sampling. */
export const nearRoad=(road:Road,x:number,z:number,reach:number)=>{
  const b=boundsOf(road);
  return x>=b.x0-reach&&x<=b.x1+reach&&z>=b.z0-reach&&z<=b.z1+reach;
};

/**
 * The roads that could be within reach of a point: those whose widened box covers its 25 m cell, in the area's order
 * (so answers are the same as trying every road; a town has hundreds and this is asked many times a frame). Each road
 * is in every cell its box comes within its reach plus 2 m of. Worked out once per list of roads.
 */
const grids=new WeakMap<readonly Road[],{count:number;cells:Map<number,Road[]>}>(),closer:typeof grids=new WeakMap();
const GRID=25,NONE:readonly Road[]=[];
const cellOf=(i:number,j:number)=>i*65537+j;
/** The roads by cell, each in every cell the boxes `of` gives for it come within its reach plus 2 m of. */
function byCell(known:typeof grids,roads:readonly Road[],of:(road:Road)=>Iterable<{x0:number;x1:number;z0:number;z1:number}>):Map<number,Road[]>{
  let g=known.get(roads);
  if(!g||g.count!==roads.length){
    g={count:roads.length,cells:new Map()};
    for(const road of roads){
      const m=boundsOf(road).reach+2;
      for(const b of of(road))for(let cx=Math.floor((b.x0-m)/GRID);cx<=Math.floor((b.x1+m)/GRID);cx++)for(let cz=Math.floor((b.z0-m)/GRID);cz<=Math.floor((b.z1+m)/GRID);cz++){
        const k=cellOf(cx,cz),list=g.cells.get(k);
        if(!list)g.cells.set(k,[road]);else if(list.at(-1)!==road)list.push(road);
      }
    }
    known.set(roads,g);
  }
  return g.cells;
}
export function roadsNear(roads:readonly Road[],x:number,z:number):readonly Road[]{
  return byCell(grids,roads,road=>[boundsOf(road)]).get(cellOf(Math.floor(x/GRID),Math.floor(z/GRID)))??NONE;
}
/** Those of them that come within their reach plus 2 m of the point, and few others: by each piece of a road, not the box round
 * all of it (a long road across a town has most of the town in its box). */
function roadsAt(roads:readonly Road[],x:number,z:number):readonly Road[]{
  return byCell(closer,roads,function*({centreline:c}){
    for(let i=1;i<c.length;i++){const a=c[i-1]!,b=c[i]!;yield {x0:Math.min(a.x,b.x),x1:Math.max(a.x,b.x),z0:Math.min(a.z,b.z),z1:Math.max(a.z,b.z)}}
  }).get(cellOf(Math.floor(x/GRID),Math.floor(z/GRID)))??NONE;
}

/** A road that may be in reach of a square, and the pieces of it any point there can be nearest to (which, and how far along each starts). */
interface Close{road:Road;pieces:Piece[]}
/** A piece of a road: where it begins, how long it is and which way it goes, and how far along the road it begins. */
interface Piece{x:number;z:number;length:number;ux:number;uz:number;start:number}
/** The same by small squares, worked out for a square when it is first asked about: behind the houses there is mostly none. */
interface Square{roads:readonly Close[];/** Those of them whose carriageway comes into it. */on:readonly Close[];/** The mini-roundabouts it is on or by. */junctions:Location['junctions']}
const squares=new WeakMap<readonly Road[],{count:number;junctions:Location['junctions'];cells:Map<number,Square>}>();
const FINE=6.25,BESIDE_MINI=3,EMPTY:Square={roads:[],on:[],junctions:[]};
/** The square last asked for: the next place asked about is mostly in it too. */
let lately:{roads:readonly Road[];count:number;junctions:Location['junctions'];key:number;square:Square}|null=null;
function closeTo({roads,junctions}:Location,x:number,z:number):Square{
  const key=cellOf(Math.floor(x/FINE),Math.floor(z/FINE));
  if(lately&&lately.key===key&&lately.roads===roads&&lately.junctions===junctions&&lately.count===roads.length)return lately.square;
  const square=squareAt(roads,junctions,x,z);
  lately={roads,count:roads.length,junctions,key,square};
  return square;
}
function squareAt(roads:readonly Road[],junctions:Location['junctions'],x:number,z:number):Square{
  let g=squares.get(roads);
  if(!g||g.count!==roads.length||g.junctions!==junctions)squares.set(roads,g={count:roads.length,junctions,cells:new Map()});
  const i=Math.floor(x/FINE),j=Math.floor(z/FINE),k=cellOf(i,j);
  let square=g.cells.get(k);
  if(!square){
    // (Half the square's diagonal, and a hair for rounding.)
    const cx=(i+.5)*FINE,cz=(j+.5)*FINE,corner=FINE*Math.SQRT1_2+1e-6,found:Close[]=[],on:Close[]=[];
    for(const road of roadsAt(roads,cx,cz)){
      const c=road.centreline,away:number[]=[],at:number[]=[];
      let nearest=Infinity,along=0;
      for(let n=0;n<c.length-1;n++){
        const a=c[n]!,b=c[n+1]!,dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
        at.push(along);
        if(length===0){away.push(Infinity);continue}
        const t=Math.max(0,Math.min(1,((cx-a.x)*dx+(cz-a.z)*dz)/(length*length))),d=Math.hypot(cx-a.x-dx*t,cz-a.z-dz*t);
        away.push(d);if(d<nearest)nearest=d;
        along+=length;
      }
      if(nearest>boundsOf(road).reach+2+corner)continue;
      const pieces=away.flatMap((d,n)=>d<=nearest+corner*2?[n]:[]);
      const close={road,pieces:pieces.map((n):Piece=>{
        const a=c[n]!,b=c[n+1]!,dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
        return {x:a.x,z:a.z,length,ux:dx/length,uz:dz/length,start:at[n]!};
      })};
      found.push(close);if(nearest<=roadHalfWidth(road)+corner)on.push(close);
    }
    const minis=junctions.filter(({position:p,radius})=>Math.hypot(cx-p.x,cz-p.z)<=radius+BESIDE_MINI+corner);
    g.cells.set(k,square=found.length||minis.length?{roads:found,on,junctions:minis}:EMPTY);
  }
  return square;
}
/** `sampleRoad` for a point of the square: how far it is, how far along, and on which side (one answer, written over by the next). */
const met={distance:0,along:0,lateral:0};
function sampleClose({pieces}:Close,x:number,z:number):typeof met{
  met.distance=Infinity;
  for(const p of pieces){
    const {ux,uz}=p,t=Math.max(0,Math.min(p.length,(x-p.x)*ux+(z-p.z)*uz)),px=p.x+ux*t,pz=p.z+uz*t,distance=Math.hypot(x-px,z-pz);
    if(distance<met.distance){met.distance=distance;met.along=p.start+t;met.lateral=(x-px)*(-uz)+(z-pz)*ux}
  }
  return met;
}

const minis=new WeakMap<object,{width:number;height:number}|null>();
/** The pavement round a mini-roundabout: as wide as the narrowest of its roads' (null where one has none), and its height. */
export function roundMini(location:Location,junction:Location['junctions'][number]):{width:number;height:number}|null{
  // (By its list of ways in, which grows as a scene's waits find one the map leaves out.)
  let known=minis.get(junction.entries);
  if(known===undefined){
    const roads=location.roads.filter(r=>junction.entries.includes(r.id)||[r.centreline[0]!,r.centreline.at(-1)!].some(e=>Math.hypot(e.x-junction.position.x,e.z-junction.position.z)<junction.radius));
    const width=Math.min(3,...roads.map(r=>r.pavementWidth));
    known=roads.length&&width>0?{width,height:roads[0]!.surfaceHeight+roads[0]!.kerbHeight}:null;
    minis.set(junction.entries,known);
  }
  return known;
}

/** Whether a point is within `margin` of a mini-roundabout's edge (most are far off: a square first). */
const within=({position:p,radius}:Location['junctions'][number],x:number,z:number,margin:number)=>{
  const r=radius+margin,dx=x-p.x,dz=z-p.z;
  return dx<=r&&dx>=-r&&dz<=r&&dz>=-r&&Math.hypot(dx,dz)<=r;
};

/**
 * Surface height comes only from authored road data, never from scene
 * meshes, so the vehicle cannot snap onto roofs or decorative objects.
 */
export function surfaceAt(location:Location,x:number,z:number):{height:number;kind:SurfaceKind;roadId:string}|null{
  if(location.motorway&&motorwayOf(location)!.under(x,z))return {height:0,kind:'carriageway',roadId:location.motorway.ref};
  let result:{height:number;kind:SurfaceKind;roadId:string}|null=null;
  // (A country lane's passing places.)
  const lane=laneWay(location);
  if(lane?.widened(x,z))return {height:0,kind:'carriageway',roadId:location.lane!.way[0]!.roadId};
  const by=closeTo(location,x,z);
  for(const junction of by.junctions)
    if(within(junction,x,z,0))
      return {height:0,kind:'carriageway',roadId:junction.id};
  // (A road that only comes to the roundabout stops at the island's kerb, however wide its square end; one through its
  // middle is road there.)
  const island=islandAt(location,x,z);
  if(island){
    const over=[...island.through].find(r=>nearRoad(r,x,z,roadHalfWidth(r))&&sampleRoad(r,x,z).distance<=roadHalfWidth(r)),road=over??[...island.ring.roads][0]!;
    return {height:road.surfaceHeight+(over?0:ISLAND_KERB),kind:over?'carriageway':'island',roadId:road.id};
  }
  for(const near of by.roads){
    const {road}=near,{distance:offset,along,lateral}=sampleClose(near,x,z),half=roadHalfWidth(road);
    if(offset<=half)return {height:road.surfaceHeight,kind:'carriageway',roadId:road.id};
    if(result||offset>boundsOf(road).reach)continue;
    // A widened pavement stops short of other carriageways (as drawn in buildWorld).
    const width=pavementWidthAt(road,along,Math.sign(lateral)||1);
    if(offset<=half+width&&(offset<=half+road.pavementWidth||!onOtherCarriageway(location,x,z,road.id,.4)))
      result={height:road.surfaceHeight+road.kerbHeight,kind:'pavement',roadId:road.id};
  }
  // Beside the roads: round a corner's curve.
  const corner=atCorner(location,x,z);
  if(corner?.kind==='carriageway')return {height:corner.road.surfaceHeight,kind:'carriageway',roadId:corner.road.id};
  // A traffic island: paved, or grass, whatever the roads round it have on their sides.
  const between=trafficIslandAt(location,x,z);
  if(between)return {height:between.road.surfaceHeight+between.road.kerbHeight,kind:between.part==='grass'?'island':'pavement',roadId:result?.roadId??between.road.id};
  if(corner&&!result)return {height:corner.road.surfaceHeight+corner.road.kerbHeight,kind:'pavement',roadId:corner.road.id};
  // The pavement round a mini-roundabout, from one road's to the next.
  if(!result)for(const junction of by.junctions)
    if(within(junction,x,z,BESIDE_MINI)){
      const round=roundMini(location,junction);
      if(round&&Math.hypot(x-junction.position.x,z-junction.position.z)<=junction.radius+round.width)return {height:round.height,kind:'pavement',roadId:junction.id};
    }
  return result;
}

/** Whether a place is on a carriageway: `surfaceAt` there is one, asked without all it finds out about the pavements. */
export function onRoad(location:Location,x:number,z:number):boolean{
  if(laneWay(location)?.widened(x,z))return true;
  const by=closeTo(location,x,z);
  for(const junction of by.junctions)if(within(junction,x,z,0))return true;
  const island=islandAt(location,x,z);
  if(island)return [...island.through].some(r=>nearRoad(r,x,z,roadHalfWidth(r))&&sampleRoad(r,x,z).distance<=roadHalfWidth(r));
  for(const near of by.on)if(sampleClose(near,x,z).distance<=roadHalfWidth(near.road))return true;
  return atCorner(location,x,z)?.kind==='carriageway';
}

/** Whether there is no carriageway within `room` metres (looked for all round, corners' curves too). */
export const clearOfRoad=(location:Location,p:Vec2,room:number)=>!onRoad(location,p.x,p.z)
  &&Array.from({length:16},(_,k)=>k*Math.PI/8).every(a=>!onRoad(location,p.x+Math.cos(a)*room,p.z+Math.sin(a)*room));

/** Where something mapped on a pavement stands: as mapped, or the nearest place within a metre on it that is `room` metres clear of the
 * road, where the kerb comes nearer than that (round a corner's curve). */
export function backFromKerb(location:Location,p:Vec2,room=.3):Vec2{
  if(surfaceAt(location,p.x,p.z)?.kind!=='pavement'||clearOfRoad(location,p,room))return p;
  for(let r=.1;r<1.05;r+=.1)for(let k=0;k<16;k++){
    const q={x:p.x+Math.cos(k*Math.PI/8)*r,z:p.z+Math.sin(k*Math.PI/8)*r};
    if(surfaceAt(location,q.x,q.z)?.kind==='pavement'&&clearOfRoad(location,q,room))return q;
  }
  return p;
}

/** True when (x, z) is on any junction, or the carriageway of any road but `except` (its id, or several). */
export function onOtherCarriageway(location:Location,x:number,z:number,except:string|readonly string[],margin=0):boolean{
  const by=margin<=2?closeTo(location,x,z):null,other=typeof except==='string'?(r:Road)=>r.id!==except:(r:Road)=>!except.includes(r.id);
  for(const junction of by?.junctions??location.junctions)
    if(within(junction,x,z,margin))return true;
  if(by)return by.roads.some(near=>other(near.road)&&sampleClose(near,x,z).distance<=roadHalfWidth(near.road)+margin);
  // (Further than the squares look: the roads whose box is that near, by the larger squares the margin comes into.)
  const over=(road:Road)=>other(road)&&nearRoad(road,x,z,roadHalfWidth(road)+margin)&&sampleRoad(road,x,z).distance<=roadHalfWidth(road)+margin;
  return margin<=GRID?[[-1,-1],[-1,1],[1,-1],[1,1]].some(([a,b])=>roadsNear(location.roads,x+a!*margin,z+b!*margin).some(over)):location.roads.some(over);
}

/**
 * Where traffic comes in at a mini-roundabout: the point of each road leading to it that is on its edge, and the direction driven
 * there. A road may be drawn towards the roundabout or away from it, and one that leaves and comes back has two ways in. None for
 * a road too short to reach the edge (between two roundabouts a few metres apart).
 */
export function waysIn(location:Location,junction:Location['junctions'][number]):Array<{road:Road;x:number;z:number;direction:Vec2}>{
  const c=junction.position,out=(p:Vec2)=>Math.hypot(p.x-c.x,p.z-c.z);
  return junction.entries.flatMap(id=>{
    const road=location.roads.find(r=>r.id===id);
    if(!road)return [];
    const length=road.centreline.reduce((s,p,i,l)=>i?s+Math.hypot(p.x-l[i-1]!.x,p.z-l[i-1]!.z):0,0);
    const from=(end:Vec2,back:(d:number)=>number,way:1|-1)=>{
      if(out(end)>junction.radius+2)return [];
      for(let d=0;d<=length;d+=.1){
        const p=pointAtAlong(road,back(d)),direction={x:p.direction.x*way,z:p.direction.z*way};
        // (Not the far end of a road a few metres long, driven away from the roundabout.)
        if(out(p)>=junction.radius-.01)return (c.x-p.x)*direction.x+(c.z-p.z)*direction.z>0?[{road,x:p.x,z:p.z,direction}]:[];
      }
      return [];
    };
    return [...from(road.centreline.at(-1)!,d=>length-d,1),...(road.oneway?[]:from(road.centreline[0]!,d=>d,-1))];
  });
}

/** The area of a polygon (square metres). */
export const areaOf=(ring:readonly Vec2[])=>Math.abs(ring.reduce((s,a,i)=>{const b=ring[(i+1)%ring.length]!;return s+a.x*b.z-b.x*a.z},0))/2;

/** Point in polygon (ray casting). */
export function insidePolygon(p:Vec2,ring:readonly Vec2[]):boolean{
  let hit=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[i]!,b=ring[j]!;
    if((a.z>p.z)!==(b.z>p.z)&&p.x<a.x+(p.z-a.z)*(b.x-a.x)/(b.z-a.z))hit=!hit;
  }
  return hit;
}
