import type {Location,Road,Vec2} from '../contracts';
import {clipToSquare,convexPieces} from './polygons';
import {carParksOn,layoutRoundabouts,type Island} from './roundaboutLayout';
import {closedEnds,stubEnds,openMouths} from './roadEnds';
import {filledSlivers,kerbCorners,taperedKerbs,type KerbCorner} from './kerbCorners';
import type {KerbTaper} from './kerbTapers';
import {crossingEnds,type CrossingEnd} from './crossingEnds';
import {levelStrips,trafficIslands,type TrafficIsland} from './trafficIslands';
import {insidePolygon,nearRoad,pavementWidthAt,reservationAt,roadHalfWidth,roundMini,sampleRoad} from './roadGeometry';

/**
 * What the roads are made of on the ground, as flat pieces and kerb faces (pure data; buildWorld.ts makes the meshes).
 * It is laid from the same shapes `surfaceAt` (roadGeometry.ts) answers from, so what is drawn is what the car drives on:
 *
 * - The carriageway is each piece of centreline as wide as its road, and where two pieces meet at an angle the wedge
 *   between their square ends, round the outside of the bend. A road that ends at another's side ends square: it does
 *   not reach over that road to its far kerb.
 * - Pavements, their kerbs and central reservations run beside it, and stop exactly where any carriageway begins, their
 *   own road's round a bend included. A street closed off at its end (roadEnds.ts) ends round, pavement and all.
 * - Where two pavements meet at a corner the kerb goes round in a curve (kerbCorners.ts, as `surfaceAt` has it), and where a
 *   wide road goes on as a narrower one it runs in to it (kerbTapers.ts).
 * - A crossing's end that would be on bare grass is paved, level with the road (crossingEnds.ts).
 * - A traffic island is one piece, whatever roads go round it (trafficIslands.ts).
 */
export type GroundPart='tarmac'|'pavement'|'kerb'|'grass';
/** A flat piece with no inside corners, facing up (its corners in order, x to z). */
export interface GroundPatch{part:GroundPart;ring:Vec2[];y:number}
/** An upright kerb face from `a` to `b`, seen from the side `out` points to. */
export interface KerbFace{a:Vec2;b:Vec2;out:Vec2;y0:number;y1:number}
export interface GroundPieces{patches:GroundPatch[];kerbs:KerbFace[]}

/** Pieces no longer than this (metres): the ground's shape and the pavement's changes of width are followed. */
const PIECE=8,PIECE_VARYING=4;
/** Pieces overlapping by less than this are only touching (metres). */
const TOUCH=.03;
/** Where the kerb is asked for: this far on to the pavement (metres). */
const BEHIND=.05;
/** The kerb round a central reservation is this wide seen from above, and one narrower than this is all paved (metres). */
const RESERVATION={kerb:.15,grass:.6,overlap:.12} as const;
/** The kerb round a traffic island's grass lies this far above it (metres), and an island is laid in squares this big. */
const ABOVE=.004,SQUARE=8;
/** A scrap no bigger than this (square metres) with road all round, looked for this far out from its edges, is road (its ends, narrower than
 * NARROW, may touch the next scrap); LEVEL: paving level with the road; and a kerb with road again THIN behind it is none (metres). */
const LEVEL=.006,LOOSE=.3,AROUND=.05,THIN=.12,NARROW=.25;
const CELL=16;
/** A road runs on as others, all of them this near straight ahead (radians). */
const ONWARD=1;

/** A piece of carriageway: no inside corners, corners in order (x to z). */
interface Tarmac{ring:Vec2[];x0:number;x1:number;z0:number;z1:number;asked:number;road?:Road|undefined;grass?:boolean}
/** A straight piece of a road's centreline. */
interface Piece{road:Road;a:Vec2;b:Vec2;ux:number;uz:number;length:number;along:number;half:number}
/** A road leaving a point: which way (unit), along or against its own direction, and how far straight on. */
interface Arm{road:Road;ux:number;uz:number;dir:1|-1;along:number;straight:number;angle:number;half:number;end:boolean}
/** A bend's outside, or a corner's curve: at a point where pieces of road meet. */
interface Joint{at:Vec2;tarmac:Vec2[];parts:GroundPatch[];kerbs:KerbFace[];island?:boolean;/** Cut to what is free there already. */whole?:boolean}

/** An island whose edge doubles back, seen from its middle, over more than this share of it is not fanned out from there. */
const ISLAND_FOLD=.02;
const cross=(a:Vec2,b:Vec2,p:Vec2)=>(b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x);
const area=(ring:readonly Vec2[])=>{let s=0;for(let i=0;i<ring.length;i++){const a=ring[i]!,b=ring[(i+1)%ring.length]!;s+=a.x*b.z-b.x*a.z}return s/2};
/** An island in pieces with no inside corners: from its middle, where the middle sees all of its edge; a long, bent one in
 * triangles. */
function islandPieces(outline:readonly Vec2[],centre:Vec2):Vec2[][]{
  const turn=Math.sign(area(outline))||1,next=(i:number)=>outline[(i+1)%outline.length]!;
  const wedges=outline.map((p,i)=>cross(centre,p,next(i))*turn/2),back=wedges.reduce((n,a)=>n+Math.max(0,-a),0);
  return back<ISLAND_FOLD*Math.abs(area(outline))?outline.map((p,i)=>(wedges[i]!>0)===turn>0?[centre,p,next(i)]:[centre,next(i),p]):convexPieces(outline);
}
/** The part of `ring` on one side of the line a→b (`inside`: the side a piece lies on whose edge it is). */
function cut(ring:readonly Vec2[],a:Vec2,b:Vec2,inside:boolean):Vec2[]{
  const out:Vec2[]=[],k=inside?1:-1;
  for(let i=0;i<ring.length;i++){
    const p=ring[i]!,q=ring[(i+1)%ring.length]!,dp=cross(a,b,p)*k,dq=cross(a,b,q)*k;
    if(dp>=0)out.push(p);
    if(dp>0&&dq<0||dp<0&&dq>0){const t=dp/(dp-dq);out.push({x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t})}
  }
  return out;
}
/** What two pieces have in common. */
const common=(ring:Vec2[],of:readonly Vec2[])=>of.reduce<Vec2[]>((r,p,i)=>r.length>2?cut(r,p,of[(i+1)%of.length]!,true):r,ring);
/** Whether a place is in any of the pieces. */
const within=(p:Vec2,of:readonly Tarmac[])=>of.some(t=>t.ring.every((a,i)=>cross(a,t.ring[(i+1)%t.ring.length]!,p)>=0));
/** Whether a piece is no wider than a crack between two others. */
const hair=(ring:readonly Vec2[])=>area(ring)<TOUCH/4*ring.reduce((n,p,i)=>{const q=ring[(i+1)%ring.length]!;return n+Math.hypot(q.x-p.x,q.z-p.z)},0);
/** Pieces of ground cut into squares, each with its middle: small enough to follow a hill, and to be drawn by where they are. */
function inSquares(pieces:readonly Vec2[][]):Array<{at:Vec2;rings:Vec2[][]}>{
  const squares=new Map<string,{at:Vec2;rings:Vec2[][]}>();
  for(const ring of pieces){
    const xs=ring.map(p=>p.x),zs=ring.map(p=>p.z);
    for(let i=Math.floor(Math.min(...xs)/SQUARE);i*SQUARE<Math.max(...xs);i++)for(let j=Math.floor(Math.min(...zs)/SQUARE);j*SQUARE<Math.max(...zs);j++){
      const part=clipToSquare(ring,i*SQUARE,j*SQUARE,SQUARE),k=`${i},${j}`;
      if(part.length>2&&area(part)>.002)(squares.get(k)??squares.set(k,{at:{x:(i+.5)*SQUARE,z:(j+.5)*SQUARE},rings:[]}).get(k)!).rings.push(part);
    }
  }
  return [...squares.values()];
}
const NONE:Array<Tarmac&{through:ReadonlySet<Road>}>=[];
/** A piece (no inside corners) without what the others cover. */
function without(ring:Vec2[],covers:readonly Tarmac[]):Vec2[][]{
  let left=[ring];
  for(const t of covers){
    const next:Vec2[][]=[];
    for(const r of left){
      if(apart(t.ring,r)||apart(r,t.ring)){next.push(r);continue}
      let rest=r;
      for(let i=0;i<t.ring.length&&rest.length>2;i++){
        const a=t.ring[i]!,b=t.ring[(i+1)%t.ring.length]!,off=cut(rest,a,b,false);
        if(off.length>2&&area(off)>.002&&!hair(off))next.push(off);
        rest=cut(rest,a,b,true);
      }
    }
    left=next;
    if(!left.length)break;
  }
  return left;
}
/** Whether two pieces only touch: an edge of `a` has all of `b` beyond it. */
function apart(a:readonly Vec2[],b:readonly Vec2[]):boolean{
  for(let i=0;i<a.length;i++){
    const p=a[i]!,q=a[(i+1)%a.length]!,l=Math.hypot(q.x-p.x,q.z-p.z);
    if(l>1e-6&&b.every(v=>cross(p,q,v)<TOUCH*l))return true;
  }
  return false;
}

/** The road's ground at a location, worked out once: `of(road, here)` gives the pieces whose middle is `here`. */
export class RoadGround{
  private readonly cells=new Map<number,Tarmac[]>();
  /** The pieces of the traffic islands, between the middles of the roads round them. */
  private readonly between=new Map<number,Tarmac[]>();
  private readonly pieces=new Map<Road,Piece[]>();
  /** Each joint is laid with one of the roads that meet there. */
  private readonly joints=new Map<Road,Joint[]>();
  private asked=0;
  /** The paving on islands' grass where crossings come on to it, as high as the grass. */
  private paving:readonly Tarmac[]=[];
  /** The roundabouts' islands, in pieces: a road that comes to one, and its pavement, stop at its kerb. */
  private readonly islands:Array<{x0:number;x1:number;z0:number;z1:number;through:ReadonlySet<Road>;pieces:Array<Tarmac&{through:ReadonlySet<Road>}>}>=[];

  constructor(private readonly location:Location){
    const box=(ring:readonly Vec2[])=>{const xs=ring.map(p=>p.x),zs=ring.map(p=>p.z);return {x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}};
    for(const {outline,centre,through} of layoutRoundabouts(location).islands)
      this.islands.push({...box(outline),through,pieces:islandPieces(outline,centre).filter(ring=>area(ring)>1e-4).map(ring=>({ring,...box(ring),asked:0,through}))});
    const nodes=new Map<string,{at:Vec2;arms:Arm[]}>();
    const node=(p:Vec2)=>{const k=`${Math.round(p.x*50)}|${Math.round(p.z*50)}`;return nodes.get(k)??nodes.set(k,{at:p,arms:[]}).get(k)!};
    for(const road of location.roads){
      const half=roadHalfWidth(road),list:Piece[]=[],line=road.centreline;
      let along=0;
      for(let i=1;i<line.length;i++){
        const a=line[i-1]!,b=line[i]!,length=Math.hypot(b.x-a.x,b.z-a.z);
        if(length<.01)continue;
        const ux=(b.x-a.x)/length,uz=(b.z-a.z)/length;
        list.push({road,a,b,ux,uz,length,along,half});
        this.lay([{x:a.x+uz*half,z:a.z-ux*half},{x:b.x+uz*half,z:b.z-ux*half},{x:b.x-uz*half,z:b.z+ux*half},{x:a.x-uz*half,z:a.z+ux*half}],road);
        along+=length;
      }
      this.pieces.set(road,list);
      list.forEach((p,i)=>{
        node(p.a).arms.push({road,ux:p.ux,uz:p.uz,dir:1,along:p.along,straight:p.length,angle:Math.atan2(p.uz,p.ux),half,end:i===0});
        node(p.b).arms.push({road,ux:-p.ux,uz:-p.uz,dir:-1,along:p.along+p.length,straight:p.length,angle:Math.atan2(-p.uz,-p.ux),half,end:i===list.length-1});
      });
    }
    for(const c of kerbCorners(location)){const j=this.corner(c),list=this.joints.get(c.road);if(list)list.push(j);else this.joints.set(c.road,[j])}
    const tapers=taperedKerbs(location);
    for(const t of tapers)this.put(t.road,this.taper(t));
    // (Level with the road where people cross: laid as road, so nothing raised is left there.)
    for(const {road,at,rings} of levelStrips(location)){
      for(const ring of rings)this.lay(ring,road);
      this.put(road,{at,tarmac:[],parts:rings.map(ring=>({part:'tarmac' as const,y:road.surfaceHeight,ring})),kerbs:[]});
    }
    const ends=crossingEnds(location);
    this.paving=[...new Set(ends.filter(e=>e.raised).flatMap(e=>e.rings))].map(ring=>({ring,...box(ring),asked:0}));
    for(const i of trafficIslands(location))this.trafficIsland(i);
    for(const {at,ring,road} of filledSlivers(location)){
      this.lay(ring);
      const j:Joint={at,tarmac:ring,parts:[],kerbs:[]},list=this.joints.get(road);if(list)list.push(j);else this.joints.set(road,[j]);
    }
    // Mini-roundabouts are drawn as discs (buildWorld.ts): pavements stop at them.
    for(const j of location.junctions)this.lay(Array.from({length:48},(_,k)=>({x:j.position.x+Math.cos(k*Math.PI/24)*j.radius,z:j.position.z+Math.sin(k*Math.PI/24)*j.radius})));
    const closed=new Map([...closedEnds(location),...stubEnds(location)].map(e=>[e.end,e.road])),mouths=new Map(openMouths(location).map(e=>[e.end,e.road]));
    for(const {at,arms:all} of nodes.values()){
      // A street closed off at its end: the tarmac, its kerb and the pavement go round in half a circle.
      const only=all.length===1?all[0]!:null;
      if(only&&(closed.get(at)===only.road||mouths.get(at)===only.road)){
        const joint=closed.has(at)?this.bend(at,only,only,Math.PI):this.mouth(at,only),list=this.joints.get(only.road);
        if(list)list.push(joint);else this.joints.set(only.road,[joint]);
      }
      if(all.length<2||this.inJunction(at))continue;
      // (Not a stub: a last bit of road that stops before it is as long as it is wide.)
      const stub=(a:Arm)=>a.straight<a.half&&(p=>node(p).arms.length<2)({x:at.x+a.ux*a.straight,z:at.z+a.uz*a.straight});
      const whole=all.filter(a=>!stub(a)),arms=whole.length>1?whole:all;
      arms.sort((p,q)=>p.angle-q.angle);
      const joints:Joint[]=[],gap=(a:Arm,b:Arm)=>((b.angle-a.angle)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)||2*Math.PI;
      // Round the outside of a bend as wide as the second widest road there, or as the widest where it runs on as a
      // narrower one (which it comes in to round a curve; ending at another road's side, it ends square).
      const wide=arms.reduce((p,q)=>q.half>p.half?q:p),next=Math.max(...arms.filter(a=>a!==wide).map(a=>a.half));
      const on=wide.end&&arms.every(a=>a===wide||Math.abs(gap(wide,a)-Math.PI)<ONWARD);
      // (Where the kerb runs in from its corners instead, as wide as the others; the other side of it round all the same.)
      const run=on?tapers.filter(t=>t.wide===wide.road&&Math.hypot(t.at.x-at.x,t.at.z-at.z)<.05).map(t=>t.side):[];
      const round=arms.filter(a=>a.half>=(on&&!run.length?wide.half:next)-.01);
      if(run.length&&!(run.includes(1)&&run.includes(-1)))joints.push(this.bend(at,wide,wide,Math.PI,run.includes(1)?[0,.5]:[.5,1]));
      round.forEach((a,i)=>{const b=round[(i+1)%round.length]!,turn=gap(a,b)-Math.PI;if(turn>0)joints.push(this.bend(at,a,b,turn))});
      if(wide.end&&!on&&wide.half>next+.1)joints.push(this.step(at,wide));
      const owner=arms[0]!.road,list=this.joints.get(owner);
      if(list)list.push(...joints);else this.joints.set(owner,joints);
    }
    // (The ways between two ends once, not from both.)
    const paved=new Set<Vec2[]>();
    for(const e of ends){this.crossingEnd({...e,rings:e.rings.filter(r=>!paved.has(r))});for(const r of e.rings)paved.add(r)}
  }

  /** The paving at a crossing's end, level with the road: what no road takes of it, cut through raised grass, a kerb down both sides. */
  private crossingEnd({road,rings:whole}:CrossingEnd):void{
    const y=road.surfaceHeight,top=y+road.kerbHeight;
    for(const ring of whole){
      const rings=this.clear(ring,{islands:true,between:true});
      for(const r of rings)this.lay(r);
      for(const s of inSquares(rings))this.put(road,{at:s.at,tarmac:[],parts:s.rings.map(ring=>({part:'pavement' as const,y:y+LEVEL,ring})),kerbs:[],whole:true});
    }
    // (All round it, where the grass beside it is raised: where a piece goes on into the next, or into a road, no kerb is left.)
    for(const ring of whole){
      const at={x:ring.reduce((n,p)=>n+p.x,0)/ring.length,z:ring.reduce((n,p)=>n+p.z,0)/ring.length};
      ring.forEach((p,i)=>{
        const q=ring[(i+1)%ring.length]!,l=Math.hypot(q.x-p.x,q.z-p.z),n=Math.max(1,Math.round(l/.25)),to=(t:number):Vec2=>({x:p.x+(q.x-p.x)*t/n,z:p.z+(q.z-p.z)*t/n});
        if(l>.02)for(let k=0;k<n;k++){
          const f=face(to(k),to(k+1),at,y,top),m=to(k+.5);
          if(this.raised({x:m.x-f.out.x*BEHIND,z:m.z-f.out.z*BEHIND}))this.put(road,{at:m,tarmac:[],parts:[],kerbs:[f]});
        }
      });
    }
  }
  /** Whether a central reservation is there: grass a kerb higher than the road (not a traffic island, whose paving is as high). */
  private raised(p:Vec2):boolean{
    return !within(p,this.over(p.x-TOUCH*2,p.x+TOUCH*2,p.z-TOUCH*2,p.z+TOUCH*2,this.between))&&this.location.roads.some(r=>{
      if(!r.pavementProfile?.some(q=>q.reservation)||!nearRoad(r,p.x,p.z,20))return false;
      const s=sampleRoad(r,p.x,p.z),off=s.distance-roadHalfWidth(r);
      return s.lateral>0&&off>0&&off<=reservationAt(r,s.along);
    });
  }

  /** A roundabout's island, without what a road through its middle covers: its top (`high` above the road) and its kerb. A car park of its
   * own is left free, with a kerb round that. */
  island({outline,centre,y,through}:Island,high:number):GroundPieces{
    const patches:GroundPatch[]=[],kerbs:KerbFace[]=[],turn=Math.sign(area(outline))||1,next=(i:number)=>outline[(i+1)%outline.length]!;
    const parks=carParksOn(this.location,outline),free=parks.flatMap(p=>convexPieces(p)).map(r=>{const ring=area(r)<0?[...r].reverse():r,xs=ring.map(p=>p.x),zs=ring.map(p=>p.z);
      return {ring,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),asked:0}});
    for(const ring of islandPieces(outline,centre))
      if(area(ring)>1e-4)for(const whole of this.clear(ring,{only:through}))for(const r of free.length?without(whole,free):[whole])patches.push(...this.slabs(r,y+high));
    for(const park of parks)park.forEach((p,i)=>{
      const q=park[(i+1)%park.length]!,l=Math.hypot(q.x-p.x,q.z-p.z),n=Math.max(1,Math.ceil(l/PIECE)),turn=Math.sign(area(park))||1;
      if(l<1e-3)return;
      for(let k=0;k<n;k++){
        const at=(t:number)=>({x:p.x+(q.x-p.x)*t/n,z:p.z+(q.z-p.z)*t/n}),a=at(k),b=at(k+1);
        // (Grass outside the car park, the face seen from in it.)
        if([a,b].every(v=>insidePolygon(v,outline)))kerbs.push(face(a,b,{x:a.x+(q.z-p.z)*turn,z:a.z-(q.x-p.x)*turn},y,y+high));
      }
    });
    outline.forEach((p,i)=>{
      const q=next(i);
      if(Math.hypot(q.x-p.x,q.z-p.z)<1e-3)return;
      // (Its middle side: left of the way round, seen from above with z down, where the outline turns that way.)
      const k=face(p,q,{x:p.x-(q.z-p.z)*turn,z:p.z+(q.x-p.x)*turn},y,y+high),out={x:-k.out.x,z:-k.out.z};
      for(const [a,b] of this.kerb(p,q,out,through))kerbs.push({...k,out,a,b});
    });
    return {patches,kerbs};
  }

  /** The pavement round a mini-roundabout, from one road's to the next: not over a traffic island that comes up to it. */
  round(junction:Location['junctions'][number]):GroundPieces{
    const patches:GroundPatch[]=[],kerbs:KerbFace[]=[],around=roundMini(this.location,junction),y=0;
    if(!around)return {patches,kerbs};
    const c=junction.position,at=(k:number,r:number)=>({x:c.x+Math.cos(k*Math.PI/24)*r,z:c.z+Math.sin(k*Math.PI/24)*r}),top=around.height,wide=around.width;
    for(let k=0;k<48;k++){
      for(const ring of this.clear([at(k,junction.radius),at(k,junction.radius+wide),at(k+1,junction.radius+wide),at(k+1,junction.radius)],{between:true}))patches.push({part:'pavement',ring,y:top});
      const f=face(at(k,junction.radius),at(k+1,junction.radius),c,y,top);
      for(const [a,b] of this.kerb(f.a,f.b,f.out))kerbs.push({...f,a,b});
    }
    return {patches,kerbs};
  }

  private put(road:Road,joint:Joint):void{const list=this.joints.get(road);if(list)list.push(joint);else this.joints.set(road,[joint])}

  /** The kerb run in from a wide road to a narrower one: the road out to it, and the pavement round it. */
  private taper({at,road,tarmac,pavement,kerbs}:KerbTaper):Joint{
    const y=road.surfaceHeight,top=y+road.kerbHeight;
    for(const ring of tarmac)this.lay(ring,road);
    return {at,tarmac:[],parts:[...tarmac.map(ring=>({part:'tarmac' as const,y,ring})),...pavement.map(ring=>({part:'pavement' as const,y:top,ring}))],kerbs:kerbs.map(k=>face(k.a,k.b,k.from,y,top))};
  }

  /** The top of a traffic island: what the roads round it leave of it, paved where crossings come on to its grass. */
  private trafficIsland({road,pieces,part}:TrafficIsland):void{
    const top=road.surfaceHeight+road.kerbHeight;
    for(const ring of pieces)this.lay(ring,undefined,this.between,part==='grass');
    for(const {at,rings} of inSquares(pieces))
      this.put(road,{at,tarmac:[],parts:rings.flatMap(ring=>part==='grass'?this.slabs(ring,top):[{part,y:top,ring}]),kerbs:[],island:true});
  }
  /** A piece of an island's grass, with the paving that lies in it. */
  private slabs(ring:Vec2[],y:number):GroundPatch[]{
    const here=this.paving.filter(p=>!apart(p.ring,ring)&&!apart(ring,p.ring));
    if(!here.length)return [{part:'grass',ring,y}];
    // (Each paving takes its own of what those before it left.)
    const paved=here.flatMap((p,i)=>without(common(ring,p.ring),here.slice(0,i))).filter(r=>r.length>2&&area(r)>.002);
    return [...without(ring,here).map(ring=>({part:'grass' as const,ring,y})),...paved.map(ring=>({part:'pavement' as const,ring,y}))];
  }

  private near(j:Location['junctions'][number],p:Vec2):boolean{return Math.hypot(p.x-j.position.x,p.z-j.position.z)<j.radius}
  private inJunction(p:Vec2):boolean{return this.location.junctions.some(j=>this.near(j,p))}

  private lay(ring:Vec2[],road?:Road,cells=this.cells,grass=false):void{
    let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
    for(const p of ring){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}
    const t:Tarmac={ring,x0,x1,z0,z1,asked:0,road,grass};
    for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++){
      const k=i*65537+j,list=cells.get(k);
      if(list)list.push(t);else cells.set(k,[t]);
    }
  }

  /** The pieces of carriageway that may lie over a box. */
  private over(x0:number,x1:number,z0:number,z1:number,cells=this.cells):Tarmac[]{
    const out:Tarmac[]=[],asked=++this.asked;
    for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++)
      for(const t of cells.get(i*65537+j)??[])
        if(t.asked!==asked){t.asked=asked;if(t.x0<x1-TOUCH&&t.x1>x0+TOUCH&&t.z0<z1-TOUCH&&t.z1>z0+TOUCH)out.push(t)}
    return out;
  }

  /** A piece of pavement without what any carriageway covers (`only` these roads'), nor, with `islands`, a roundabout's island, nor,
   * with `between`, a traffic island. */
  private clear(ring:Vec2[],{only,islands,between}:{only?:ReadonlySet<Road>;islands?:boolean;between?:boolean}={}):Vec2[][]{
    let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
    for(const p of ring){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}
    const over=this.over(x0,x1,z0,z1);
    return without(ring,[...only?over.filter(t=>t.road&&only.has(t.road)):over,...islands?this.islandsBy(ring):[],...between?this.over(x0,x1,z0,z1,this.between):[]]);
  }
  /** The kerb round a traffic island's grass, seen from above: a strip along the top of a kerb face. */
  private edging({a,b,out,y1}:KerbFace):GroundPatch[]{
    if(!this.between.has(Math.floor((a.x+b.x)/2/CELL)*65537+Math.floor((a.z+b.z)/2/CELL)))return [];
    const m={x:(a.x+b.x)/2-out.x*.3,z:(a.z+b.z)/2-out.z*.3};
    if(!this.over(m.x-TOUCH*2,m.x+TOUCH*2,m.z-TOUCH*2,m.z+TOUCH*2,this.between).some(t=>t.grass&&t.ring.every((p,i)=>cross(p,t.ring[(i+1)%t.ring.length]!,m)>=0)))return [];
    const w=RESERVATION.kerb,ring=[a,b,{x:b.x-out.x*w,z:b.z-out.z*w},{x:a.x-out.x*w,z:a.z-out.z*w}];
    return this.clear(area(ring)<0?ring.reverse():ring,{islands:true}).map(r=>({part:'kerb',ring:r,y:y1+ABOVE}));
  }
  /** The pieces of island that may lie under a piece of ground. */
  private islandsBy(ring:readonly Vec2[]):Array<Tarmac&{through:ReadonlySet<Road>}>{
    if(!this.islands.length)return NONE;
    let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
    for(const p of ring){if(p.x<x0)x0=p.x;if(p.x>x1)x1=p.x;if(p.z<z0)z0=p.z;if(p.z>z1)z1=p.z}
    const by=(t:{x0:number;x1:number;z0:number;z1:number})=>x1>t.x0+TOUCH&&x0<t.x1-TOUCH&&z1>t.z0+TOUCH&&z0<t.z1-TOUCH;
    let out=NONE;
    for(const i of this.islands)if(by(i)){const near=i.pieces.filter(by);if(near.length)out=out.length?[...out,...near]:near}
    return out;
  }
  /** A road's tarmac as far as the kerb of the island it comes to (all of it, where it goes through). `joint`: laid where
   * roads meet, any of them. */
  private toKerb(ring:Vec2[],road:Road,joint=false):Vec2[][]{
    const by=this.notThrough(ring,road,joint);
    return by.length?without(ring,by):[ring];
  }
  /** The pieces of the islands there that a road (or, `joint`, any road) does not go through. */
  private notThrough(ring:readonly Vec2[],road:Road,joint=false):readonly Tarmac[]{return this.islandsBy(ring).filter(t=>joint?!t.through.size:!t.through.has(road))}

  /** The parts of the edge a→b (pavement on the side away from `out`) with no carriageway behind them, nor any of `islands`. */
  private kerb(a:Vec2,b:Vec2,out:Vec2,only?:ReadonlySet<Road>,islands:readonly Tarmac[]=NONE):Array<[Vec2,Vec2]>{
    const p={x:a.x-out.x*BEHIND,z:a.z-out.z*BEHIND},q={x:b.x-out.x*BEHIND,z:b.z-out.z*BEHIND},l=Math.hypot(b.x-a.x,b.z-a.z);
    let runs:Array<[number,number]>=[[0,1]];
    for(const t of [...this.over(Math.min(p.x,q.x)-TOUCH*2,Math.max(p.x,q.x)+TOUCH*2,Math.min(p.z,q.z)-TOUCH*2,Math.max(p.z,q.z)+TOUCH*2),...islands]){
      if(only&&!(t.road&&only.has(t.road)))continue;
      let from=0,to=1;
      for(let i=0;i<t.ring.length&&from<to;i++){
        const c=t.ring[i]!,d=t.ring[(i+1)%t.ring.length]!,dp=cross(c,d,p),dq=cross(c,d,q);
        if(dp<=0&&dq<=0)from=to;
        else if(dp<0)from=Math.max(from,dp/(dp-dq));
        else if(dq<0)to=Math.min(to,dp/(dp-dq));
      }
      if(from<to)runs=runs.flatMap(([s,e])=>([[s,Math.min(e,from)],[Math.max(s,to),e]] as Array<[number,number]>).filter(r=>r[1]>r[0]));
    }
    const at=(t:number)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
    return runs.filter(([s,e])=>(e-s)*l>.02).map(([s,e])=>[at(s),at(e)]);
  }

  /** What lies beside a road there: bands outwards from its edge (metres across), or nothing. */
  private beside(road:Road,along:number,side:number):Array<{part:GroundPart;to:number}>{
    const w=pavementWidthAt(road,along,side);
    if(w>0)return [{part:'pavement',to:w}];
    const r=side>0?reservationAt(road,along):0;
    if(r<=.05)return [];
    return r<RESERVATION.grass?[{part:'kerb',to:r+RESERVATION.overlap}]:[{part:'kerb',to:RESERVATION.kerb},{part:'grass',to:r}];
  }

  /** The outside of a bend: the wedge between two pieces' square ends (`turn` radians), its pavement and kerb. `only`: that
   * part of the way round. */
  private bend(at:Vec2,a:Arm,b:Arm,turn:number,only:readonly [number,number]=[0,1]):Joint{
    const joint:Joint={at,tarmac:[],parts:[],kerbs:[]},y=a.road.surfaceHeight,top=y+a.road.kerbHeight;
    const ba=this.beside(a.road,a.along,a.dir),bb=this.beside(b.road,b.along,-b.dir),same=ba.length===bb.length&&ba.every((p,i)=>p.part===bb[i]!.part);
    const widest=Math.max(a.half,b.half)+Math.max(ba.at(-1)?.to??0,bb.at(-1)?.to??0);
    if(turn*widest<.004)return joint;
    const n=Math.max(1,Math.ceil(turn*(only[1]-only[0])/.3)),from=a.angle+Math.PI/2,way=(k:number)=>only[0]+(only[1]-only[0])*k/n;
    const point=(k:number,off:(t:number)=>number)=>{const t=way(k),g=from+turn*t,r=a.half+(b.half-a.half)*t+off(t);return {x:at.x+Math.cos(g)*r,z:at.z+Math.sin(g)*r}};
    const edge=Array.from({length:n+1},(_,k)=>point(k,()=>0));
    joint.tarmac=[at,...edge];
    this.lay(joint.tarmac,a.road);
    for(let k=0;k<n;k++){
      // (From one road's pavement to the other's; where only one has it, or a central reservation meets it, each has
      // its own as far as half way, or all the way where the other has nothing.)
      const [from,to]=same?[ba,bb]:way(k+.5)<.5&&ba.length||!bb.length?[ba,ba]:[bb,bb];
      from.forEach((band,i)=>{
        const inner=i?(t:number)=>from[i-1]!.to+(to[i-1]!.to-from[i-1]!.to)*t:()=>0,outer=(t:number)=>band.to+(to[i]!.to-band.to)*t;
        joint.parts.push({part:band.part,y:top,ring:[point(k,inner),point(k,outer),point(k+1,outer),point(k+1,inner)]});
      });
      if(from.length)joint.kerbs.push(face(edge[k]!,edge[k+1]!,at,y,top));
    }
    return joint;
  }

  /** Where a road opens on to a yard: each pavement ends in a rounded corner, its kerb round it. */
  private mouth(at:Vec2,a:Arm):Joint{
    const y=a.road.surfaceHeight,top=y+a.road.kerbHeight,joint:Joint={at,tarmac:[],parts:[],kerbs:[]};
    for(const side of [-1,1] as const){
      const w=pavementWidthAt(a.road,a.along,side*a.dir);
      if(w<.3)continue;
      // (`side` of the way back along the road; out past the end is -u.)
      const p=(across:number,on:number):Vec2=>({x:at.x-a.uz*side*across-a.ux*on,z:at.z+a.ux*side*across-a.uz*on}),centre=p(a.half+w,0),n=4;
      const arc=Array.from({length:n+1},(_,k)=>{const g=k/n*Math.PI/2;return p(a.half+w-Math.cos(g)*w,Math.sin(g)*w)});
      for(let k=0;k<n;k++){
        const ring=[centre,arc[k]!,arc[k+1]!];
        joint.parts.push({part:'pavement',y:top,ring:area(ring)<0?ring.reverse():ring});
        const f=face(arc[k]!,arc[k+1]!,centre,y,top);
        joint.kerbs.push({...f,out:{x:-f.out.x,z:-f.out.z}});
      }
      // (And along its back, where the yard comes up beside it.)
      const back=face(centre,arc[n]!,p(a.half,w/2),y,top);joint.kerbs.push({...back,out:{x:-back.out.x,z:-back.out.z}});
    }
    return joint;
  }

  /** The curve of the kerb at a corner (kerbCorners.ts): the road out to it, from the roads' middles, and its kerb. */
  private corner({at,centre,radius,pave,arc,middle,road}:KerbCorner):Joint{
    const y=road.surfaceHeight,top=y+road.kerbHeight,joint:Joint={at,tarmac:[],parts:[],kerbs:[]};
    const piece=(a:Vec2,b:Vec2,c:Vec2)=>{
      const k=cross(a,b,c);
      if(Math.abs(k)<1e-3)return;
      const ring=k>0?[a,b,c]:[a,c,b];
      this.lay(ring,road);joint.parts.push({part:'tarmac',y,ring});
    };
    // (A strip between the curve and the middles, whichever is behind going next.)
    for(let i=0,j=0;i<arc.length-1||j<middle.length-1;){
      if(j===middle.length-1||i<arc.length-1&&(i+1)*(middle.length-1)<=(j+1)*(arc.length-1)){piece(middle[j]!,arc[i]!,arc[i+1]!);i++}
      else{piece(middle[j]!,middle[j+1]!,arc[i]!);j++}
    }
    const back=(p:Vec2):Vec2=>({x:centre.x+(p.x-centre.x)*(1-pave/radius),z:centre.z+(p.z-centre.z)*(1-pave/radius)});
    for(let k=0;k<arc.length-1;k++){
      const a=arc[k]!,b=arc[k+1]!,f=face(a,b,centre,y,top),ring=[a,b,back(b),back(a)];
      joint.kerbs.push({...f,out:{x:-f.out.x,z:-f.out.z}});
      joint.parts.push({part:'pavement',y:top,ring:area(ring)>0?ring:ring.reverse()});
    }
    return joint;
  }

  /** A wide road ending at narrower ones: the kerb across the part of its end that meets their pavement. */
  private step(at:Vec2,a:Arm):Joint{
    const y=a.road.surfaceHeight,joint:Joint={at,tarmac:[],parts:[],kerbs:[]},ends=[-a.half,a.half].map(h=>({x:at.x-a.uz*h,z:at.z+a.ux*h})),inside={x:at.x+a.ux,z:at.z+a.uz};
    const n=Math.ceil(2*a.half/.25);
    for(let k=0;k<n;k++){
      const p=(t:number)=>({x:ends[0]!.x+(ends[1]!.x-ends[0]!.x)*t/n,z:ends[0]!.z+(ends[1]!.z-ends[0]!.z)*t/n}),m=p(k+.5);
      if(this.paved({x:m.x-a.ux*BEHIND,z:m.z-a.uz*BEHIND},a.road))joint.kerbs.push(face(p(k),p(k+1),inside,y,y+a.road.kerbHeight));
    }
    return joint;
  }

  /** Whether another road's pavement is laid there. */
  private paved(p:Vec2,except:Road):boolean{
    for(const road of this.location.roads){
      if(road===except||!nearRoad(road,p.x,p.z,20))continue;
      for(const s of this.pieces.get(road)??[]){
        const t=(p.x-s.a.x)*s.ux+(p.z-s.a.z)*s.uz;
        if(t<0||t>s.length)continue;
        const off=(p.z-s.a.z)*s.ux-(p.x-s.a.x)*s.uz,d=Math.abs(off);
        if(d>s.half&&d<=s.half+pavementWidthAt(road,s.along+t,Math.sign(off)))return true;
      }
    }
    return false;
  }

  /** Whether a place is on a carriageway. */
  private bare(x:number,z:number):boolean{return this.over(x-.001-TOUCH,x+.001+TOUCH,z-.001-TOUCH,z+.001+TOUCH).some(t=>t.ring.every((a,i)=>cross(a,t.ring[(i+1)%t.ring.length]!,{x,z})>=0))}
  /** Whether a scrap cut off a pavement (or a verge) has road on every side: it is no island, and lies in the road. */
  private loose(ring:readonly Vec2[]):boolean{
    if(area(ring)>LOOSE)return false;
    const edges=ring.map((a,i)=>{const b=ring[(i+1)%ring.length]!;return {a,b,l:Math.hypot(b.x-a.x,b.z-a.z)}}).filter(e=>e.l>.01),long=edges.filter(e=>e.l>=NARROW);
    // (Not its narrow ends: a thin strip in pieces, or the tip of a pavement drawn out along a road.)
    return (long.length?long:edges).every(({a,b,l})=>{
      const o={x:(b.z-a.z)/l*AROUND,z:-(b.x-a.x)/l*AROUND};
      return [.02,.25,.5,.75,.98].every(t=>this.bare(a.x+(b.x-a.x)*t+o.x,a.z+(b.z-a.z)*t+o.z));
    });
  }
  /** Whether what a kerb stands before is thinner than THIN all along, with road behind it again; or is only the tip of such a strip,
   * with road on both sides of it. */
  private thin({a,b,out}:KerbFace):boolean{
    const x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z)||1,road=(t:number,back:number)=>this.bare(a.x+x*t-out.x*back,a.z+z*t-out.z*back);
    return [.1,.5,.9].every(t=>road(t,THIN))||l<NARROW&&road(-AROUND/l,AROUND)&&road(1+AROUND/l,AROUND);
  }

  /** The squares of this size that a road's pieces are in, from and to: also those of an island or a corner laid with it, which may reach
   * further than the road itself. */
  squares(road:Road,size:number):{i0:number;i1:number;j0:number;j1:number}{
    const m=roadHalfWidth(road)+Math.max(road.pavementWidth,...(road.pavementProfile??[]).flatMap(p=>[p.left,p.right]))+1,k=(v:number)=>Math.floor(v/size);
    const xs=road.centreline.map(p=>p.x),zs=road.centreline.map(p=>p.z);
    const out={i0:k(Math.min(...xs)-m),i1:k(Math.max(...xs)+m),j0:k(Math.min(...zs)-m),j1:k(Math.max(...zs)+m)};
    for(const {at} of this.joints.get(road)??[]){
      const i=k(at.x),j=k(at.z);
      out.i0=Math.min(out.i0,i);out.i1=Math.max(out.i1,i);out.j0=Math.min(out.j0,j);out.j1=Math.max(out.j1,j);
    }
    return out;
  }

  of(road:Road,here:((x:number,z:number)=>boolean)|null=null,longest=Infinity):GroundPieces{
    const patches:GroundPatch[]=[],kerbs:KerbFace[]=[],y=road.surfaceHeight,top=y+road.kerbHeight;
    const lay=(part:GroundPart,ring:Vec2[])=>{for(const r of this.clear(ring,{islands:true,between:true}))patches.push(this.loose(r)?{part:'tarmac',ring:r,y}:{part,ring:r,y:top})};
    const most=Math.min(longest,road.pavementProfile?.length?PIECE_VARYING:PIECE);
    for(const s of this.pieces.get(road)??[]){
      const n=Math.ceil(s.length/most);
      const at=(t:number,off:number):Vec2=>({x:s.a.x+s.ux*t-s.uz*off,z:s.a.z+s.uz*t+s.ux*off});
      for(let k=0;k<n;k++){
        const t0=s.length*k/n,t1=s.length*(k+1)/n,mid=at((t0+t1)/2,0);
        if(here&&!here(mid.x,mid.z))continue;
        if(!this.location.junctions.some(j=>[t0,t1].every(t=>{const p=at(t,0);return Math.hypot(p.x-j.position.x,p.z-j.position.z)<j.radius-.5-s.half*.5})))
          for(const ring of this.toKerb([at(t0,-s.half),at(t1,-s.half),at(t1,s.half),at(t0,s.half)],road))patches.push({part:'tarmac',y,ring});
        for(const side of [-1,1]){
          const b0=this.beside(road,s.along+t0,side),b1=this.beside(road,s.along+t1,side);
          // (Where it begins or ends within the piece: drawn in to nothing.)
          const more=b0.length>=b1.length?b0:b1;
          if(!more.length)continue;
          let i0=0,i1=0;
          more.forEach((band,i)=>{
            const o0=b0[i]?.to??i0,o1=b1[i]?.to??i1,ring=[at(t0,side*(s.half+i0)),at(t1,side*(s.half+i1)),at(t1,side*(s.half+o1)),at(t0,side*(s.half+o0))];
            lay(band.part,side>0?ring:ring.reverse());
            i0=o0;i1=o1;
          });
          const out={x:s.uz*side,z:-s.ux*side};
          const e0=at(t0,side*s.half),e1=at(t1,side*s.half);
          for(const [a,b] of this.kerb(e0,e1,out,undefined,this.notThrough([e0,e1],road))){const k={a,b,out,y0:y,y1:top};if(!this.thin(k))kerbs.push(k)}
        }
      }
    }
    for(const j of this.joints.get(road)??[]){
      if(here&&!here(j.at.x,j.at.z))continue;
      if(j.tarmac.length)for(const ring of this.toKerb(j.tarmac,road,true))patches.push({part:'tarmac',ring,y});
      for(const p of j.parts)if(p.part==='tarmac')for(const ring of this.toKerb(p.ring,road,true))patches.push({...p,ring});else if(j.whole)patches.push(p);else for(const ring of this.clear(p.ring,{islands:true,between:!j.island}))patches.push(this.loose(ring)?{part:'tarmac',ring,y}:{...p,ring});
      for(const k of j.kerbs)for(const [a,b] of this.kerb(k.a,k.b,k.out,undefined,this.notThrough([k.a,k.b],road,true)))if(!this.thin({...k,a,b}))kerbs.push({...k,a,b});
    }
    for(const k of kerbs)patches.push(...this.edging(k));
    return {patches,kerbs};
  }
}

/** A kerb face seen from the side `from` is on. */
function face(a:Vec2,b:Vec2,from:Vec2,y0:number,y1:number):KerbFace{
  const l=Math.hypot(b.x-a.x,b.z-a.z)||1,n={x:(b.z-a.z)/l,z:-(b.x-a.x)/l},k=(from.x-a.x)*n.x+(from.z-a.z)*n.z>0?1:-1;
  return {a,b,out:{x:n.x*k,z:n.z*k},y0,y1};
}
