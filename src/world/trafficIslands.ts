import type {Location,Road,Vec2} from '../contracts';
import {insidePolygon,pavementWidthAt,pointAtAlong,reservationAt,roadHalfWidth} from './roadGeometry';
import {placeOf} from './kerbCorners';
import {ringIslands} from './roundaboutIslands';
import {roundaboutRings} from './roundabouts';
import {rounds,type Way} from './slivers';
import {triangulate} from './polygons';
import {Boxes,type Box} from './spots';

/**
 * Traffic islands: ground with roads close on every side (before a roundabout, between a slip road and the road it leaves, down
 * the middle of a dual carriageway). Each road round one laid its own pavement or its own half of a central reservation on it, as
 * wide as if it were alone, so that grass, slabs and kerb lay in one another at one height (Folkestone, Castle Hill Avenue). An
 * island is one thing: grass with a kerb round it, or paved all over where it is small.
 */
export interface TrafficIsland{
  road:Road;
  /** The ground between the middles of the roads round it: pieces with no inside corners. */
  pieces:Vec2[][];
  /** What is on top. */
  part:'grass'|'pavement';
}

/** The longest way round one (metres) and in how many pieces; how wide one is at most from kerb to kerb, between one-way roads
 * and between any; the largest between any (square metres). */
const ROUND=1500,PIECES=300,WIDEST=20,WIDEST_ANY=12,LARGEST_ANY=130;
/** Roads all round it are taken for one-way when this much of them is. */
const ONEWAY=.7;
/** One smaller than this (square metres), or narrower than this on the whole (metres), is paved. */
const PAVED={under:45,narrow:1.6} as const;
/** Its width is measured this often (metres). */
const EVERY=4;
/** The halves of a road end no further apart than this at the edge of the area (metres). */
const EDGE=30;
const service=(r:Road)=>!r.name&&/^(service|track|living|pedestrian|footway|driveway)/.test(r.id);
/** What is no traffic island's top. */
const OTHER=new Set(['parking','water']);

/** Ground with roads all round it: whether it is a traffic island, and what is on top. */
interface Ground{line:Vec2[];ways:Way[];ring:boolean;island:boolean;part:'grass'|'pavement'}
const known=new WeakMap<readonly Road[],{count:number;all:Ground[]}>();
/** What is laid at a place, for its roads and its roundabouts' islands as they are; the pieces also by square. */
interface Laid{roads:readonly Road[];count:number;rings:number;all:TrafficIsland[];cells:Map<number,Array<{island:TrafficIsland;ring:Vec2[]}>>}
const laid=new WeakMap<Location,Laid>(),CELL=25;

/** Every traffic island at a location, worked out once for its roads. */
export const trafficIslands=(location:Location):readonly TrafficIsland[]=>lay(location).all;
/** The traffic island a place is on, between the middles of the roads round it (a carriageway there comes first: `surfaceAt`). */
export function trafficIslandAt(location:Location,x:number,z:number):TrafficIsland|null{
  const own=placeOf(location),near=lay(own).cells.get(Math.floor(x/CELL)*65537+Math.floor(z/CELL));
  if(!near)return null;
  const p={x,z},island=near.find(t=>insidePolygon(p,t.ring))?.island;
  if(!island||levelStrips(own).some(s=>Math.abs(x-s.at.x)<LEVEL.reach&&Math.abs(z-s.at.z)<LEVEL.reach&&s.rings.some(r=>insidePolygon(p,r))))return null;
  return island;
}
function lay(location:Location):Laid{
  const was=laid.get(location),rings=ringIslands(location);
  if(was&&was.roads===location.roads&&was.count===location.roads.length&&was.rings===rings.length)return was;
  const k:Laid={roads:location.roads,count:location.roads.length,rings:rings.length,all:[],cells:new Map()};
  laid.set(location,k);
  for(const {line,ways,ring,island,part} of grounds(location)){
    // (A roundabout's own island is laid with it: roadGround.ts.)
    if(!island||ring&&rings.some(i=>insidePolygon(i.ring.position,line)))continue;
    const t=triangulate(line);
    if(t.length!==(line.length-2)*3)continue;
    const pieces:Vec2[][]=[];
    for(let i=0;i<t.length;i+=3)pieces.push([line[t[i]!]!,line[t[i+1]!]!,line[t[i+2]!]!]);
    const one:TrafficIsland={road:ways.find(w=>w.road.lanes.count)!.road,pieces,part};
    k.all.push(one);
    for(const ring of pieces){
      const xs=ring.map(p=>p.x),zs=ring.map(p=>p.z);
      for(let i=Math.floor(Math.min(...xs)/CELL);i<=Math.floor(Math.max(...xs)/CELL);i++)for(let j=Math.floor(Math.min(...zs)/CELL);j<=Math.floor(Math.max(...zs)/CELL);j++){
        const c=i*65537+j,list=k.cells.get(c);if(list)list.push({island:one,ring});else k.cells.set(c,[{island:one,ring}]);
      }
    }
  }
  return k;
}

/** A strip between two carriageways narrower than this each side of its middle is level with the road where people cross (metres),
 * all of it and a little on to the other carriageway, in pieces this long; no strip reaches further from its crossing than `reach`. */
const LEVEL={narrow:.6,over:.3,piece:2,reach:12} as const;
export interface LevelStrip{road:Road;at:Vec2;rings:Vec2[][]}
const strips=new WeakMap<Location,{roads:readonly Road[];all:LevelStrip[]}>();
/** Where people cross a narrow strip between two carriageways: it stood through the zebras (Newton Abbot, the station). */
export function levelStrips(location:Location):readonly LevelStrip[]{
  const was=strips.get(location);
  if(was?.roads===location.roads)return was.all;
  const all=location.crossings.flatMap(c=>{
    const road=location.roads.find(r=>r.id===c.roadId);
    if(!road?.pavementProfile?.some(p=>p.reservation))return [];
    const long=road.centreline.reduce((n,p,i,l)=>i?n+Math.hypot(p.x-l[i-1]!.x,p.z-l[i-1]!.z):0,0),half=roadHalfWidth(road),reach=c.width/2+c.giveWayOffset;
    const from=Math.max(0,c.along-reach),to=Math.min(long,c.along+reach),n=Math.ceil((to-from)/LEVEL.piece),rings:Vec2[][]=[];
    const at=(t:number,off:number)=>{const p=pointAtAlong(road,t);return {x:p.x-p.direction.z*off,z:p.z+p.direction.x*off}};
    for(let k=0;k<n;k++){
      const a=from+(to-from)*k/n,b=from+(to-from)*(k+1)/n,m=(a+b)/2;
      if(reservationAt(road,m)>=LEVEL.narrow||pavementWidthAt(road,m,1)>0)continue;
      rings.push([at(a,half),at(b,half),at(b,half+reservationAt(road,b)*2+LEVEL.over),at(a,half+reservationAt(road,a)*2+LEVEL.over)]);
    }
    return rings.length?[{road,at:at(c.along,half),rings}]:[];
  });
  strips.set(location,{roads:location.roads,all});
  return all;
}

/** The pieces of one-way roads with ground on their right that is no traffic island, but a place of its own (houses, a car park,
 * a field): by road, which of its pieces (the first is 0). Their right is no central reservation (dualCarriageway.ts). */
export function besidePlaces(location:Location):Map<Road,Set<number>>{
  const out=new Map<Road,Set<number>>();
  for(const {ways,ring,island} of grounds(location)){
    if(ring||island)continue;
    // (The ground is on the left going round, so on the right of a road driven the other way.)
    for(const w of ways)if(!w.forward&&w.road.oneway)(out.get(w.road)??out.set(w.road,new Set()).get(w.road)!).add(w.index);
  }
  return out;
}

function grounds(location:Location):readonly Ground[]{
  const k=known.get(location.roads);
  if(k?.count===location.roads.length)return k.all;
  const all:Ground[]=[];
  known.set(location.roads,{count:location.roads.length,all});
  const round=new Set(roundaboutRings(location).flatMap(g=>[...g.roads]));
  let built:Boxes<Box&{footprint:readonly Vec2[]}>|null=null;
  for(const {line,ways,length,ring,middle} of rounds([...location.roads,...edges(location.roads)],ROUND,PIECES)){
    // (The middle of a crossroads of two dual carriageways is road: slivers.ts.)
    if(middle&&!ways.some(w=>round.has(w.road)))continue;
    // (No side road that only goes in and comes out.)
    if(new Set(ways.map(w=>w.start)).size<ways.length)continue;
    const x0=Math.min(...line.map(p=>p.x)),x1=Math.max(...line.map(p=>p.x)),z0=Math.min(...line.map(p=>p.z)),z1=Math.max(...line.map(p=>p.z));
    const free=Math.abs(line.reduce((n,p,i)=>{const q=line[(i+1)%line.length]!;return n+p.x*q.z-q.x*p.z},0))/2-ways.reduce((n,w)=>n+w.length*roadHalfWidth(w.road),0);
    const oneway=ways.reduce((n,w)=>n+(w.road.oneway?w.length:0),0)>=length*ONEWAY,within=(p:Vec2)=>p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1&&insidePolygon(p,line);
    // (No lanes of a car park.)
    const island=!ways.some(w=>service(w.road)||!(w.road.pavementWidth>0))&&(oneway||free<=LARGEST_ANY)&&widest(ways)<=(oneway?WIDEST:WIDEST_ANY)
      &&!(built??=new Boxes(location.buildings.map(b=>({footprint:b.footprint,...boxOf(b.footprint)})))).over({x0,x1,z0,z1}).some(b=>b.footprint.some(within))&&!location.areas.some(a=>OTHER.has(a.kind)&&a.polygon.filter(within).length>=a.polygon.length/2);
    all.push({line,ways,ring,island,part:free<PAVED.under||free/(length/2)<PAVED.narrow?'pavement':'grass'});
  }
  return all;
}

const boxOf=(ring:readonly Vec2[]):Box=>{
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(const p of ring){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}
  return {x0,x1,z0,z1};
};

/** A dual carriageway goes on past the edge of the area: its halves joined there by a line, to go round what lies between. */
function edges(roads:readonly Road[]):Road[]{
  const key=(p:Vec2)=>`${Math.round(p.x*50)}|${Math.round(p.z*50)}`,met=new Map<string,number>();
  for(const r of roads)for(const p of r.centreline)met.set(key(p),(met.get(key(p))??0)+1);
  const out:Road[]=[],oneway=roads.filter(r=>r.oneway&&r.centreline.length>1);
  const from=oneway.filter(r=>met.get(key(r.centreline[0]!))===1),to=oneway.filter(r=>met.get(key(r.centreline.at(-1)!))===1);
  // (The other half: the nearest way in to the end of a way out, which has no way out nearer, going the other way.)
  const way=(p:Vec2,q:Vec2)=>{const l=Math.hypot(q.x-p.x,q.z-p.z)||1;return {x:(q.x-p.x)/l,z:(q.z-p.z)/l}},nearest=(p:Vec2,list:readonly Road[],end:0|-1)=>list.map(r=>({r,d:Math.hypot(r.centreline.at(end)!.x-p.x,r.centreline.at(end)!.z-p.z)})).sort((m,n)=>m.d-n.d)[0];
  for(const a of to){
    const p=a.centreline.at(-1)!,near=nearest(p,from.filter(b=>b!==a),0);
    if(!near||near.d<1||near.d>EDGE)continue;
    const q=near.r.centreline[0]!,u=way(a.centreline.at(-2)!,p),v=way(q,near.r.centreline[1]!);
    if(nearest(q,to.filter(b=>b!==near.r),-1)?.r===a&&u.x*v.x+u.z*v.z<-.7)out.push({...a,id:`${a.id}-edge`,centreline:[p,q],lanes:{...a.lanes,count:0}});
  }
  return out;
}

/** The widest it is from kerb to kerb (metres): across the largest circle in it, looked for half way over from anywhere along
 * the roads round it. */
function widest(ways:readonly Way[]):number{
  let most=0;
  for(const w of ways){
    const ux=(w.to.x-w.from.x)/w.length,uz=(w.to.z-w.from.z)/w.length,n=Math.max(1,Math.round(w.length/EVERY));
    // (The ground is on the left going round: `rounds` keeps it there.)
    for(let k=0;k<n;k++){
      const t=w.length*(k+.5)/n,p={x:w.from.x+ux*t,z:w.from.z+uz*t},dx=uz,dz=-ux;
      let near=Infinity;
      for(const o of ways){
        if(o===w)continue;
        const ex=o.to.x-o.from.x,ez=o.to.z-o.from.z,det=ex*dz-ez*dx;
        if(Math.abs(det)<1e-9)continue;
        const rx=o.from.x-p.x,rz=o.from.z-p.z,far=(ex*rz-ez*rx)/det,s=(dx*rz-dz*rx)/det;
        if(far>.01&&s>=0&&s<=1)near=Math.min(near,far);
      }
      if(near===Infinity||near<=most)continue;
      const c={x:p.x+dx*near/2,z:p.z+dz*near/2};
      let r=Infinity;
      for(const o of ways){
        const ox=(o.to.x-o.from.x)/o.length,oz=(o.to.z-o.from.z)/o.length,q=Math.max(0,Math.min(o.length,(c.x-o.from.x)*ox+(c.z-o.from.z)*oz));
        r=Math.min(r,Math.hypot(c.x-o.from.x-ox*q,c.z-o.from.z-oz*q)-roadHalfWidth(o.road));
        if(r*2<=most)break;
      }
      most=Math.max(most,r*2);
    }
  }
  return most;
}
