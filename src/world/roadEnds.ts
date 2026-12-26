import type {Block,Location,Road,Vec2} from '../contracts';
import {insidePolygon,nearRoad,pavementWidthAt,roadHalfWidth,roadsNear,sampleRoad,surfaceAt} from './roadGeometry';
import type {Strip} from './streetscape';
import {distanceToOutline} from './polygons';
import {passingRoads} from './passingRoads';
import {Boxes} from './spots';
import {all,type Steps} from './steps';

/** The blocks that close a road's end inside the area start with this (an edge barrier: drawn as a hedge, a fence or a wall, and
 * touching one does not end a drive). */
export const ROAD_END_ID='edge-barrier-end-';
/** The generator's hedge across each road at the edge of the area. */
const EDGE=/^edge-barrier-(?!hedge|end-)/;
/** Another road this near a road's end (metres from its centreline) joins it: a junction, not an end. */
const JOINED=7;
/** An edge barrier this near the end already closes it; the drive's start is kept this clear; a route's own ways are
 * this far from an end that is closed, and this far from what closes it (metres). */
const BARRIER_NEAR=8,START_CLEAR=25,WAY_CLEAR=6,WAY_BESIDE=1.6;
/** What stands round an end: how high and how thick (metres). */
const BEHIND={hedge:{height:1.6,thickness:.6},fence:{height:1.7,thickness:.06},wall:{height:1.05,thickness:.22}} as const;
/** It goes this far round either side of straight on (radians), in this many straight pieces. */
const ROUND=1.35,PIECES=6;
/** The hedge at the edge of the area is drawn in pieces this long (metres), each with the streets round it. */
const EDGE_PIECE=24,EDGE_HEIGHT=1.6;
/** Ground a road runs on to: it is left open there; and paving, where only bollards stand. */
const GOES_ON=new Set(['yard','parking','street','access']);

/** A closed end: the kerb and the pavement go round it (roadGround.ts). */
export interface ClosedEnd{road:Road;end:Vec2;back:Vec2}
const closed=new WeakMap<Location,{ends:ClosedEnd[];open:ClosedEnd[];stubs:ClosedEnd[];strips:Strip[]}>();
export const closedEnds=(location:Location):readonly ClosedEnd[]=>closed.get(location)?.ends??[];
/** Ends left open on to a yard or a car park: the pavements stop there in a rounded corner (roadGround.ts). */
export const openMouths=(location:Location):readonly ClosedEnd[]=>closed.get(location)?.open??[];
/** Short ends that stop in the grass a few metres past the road they join: the kerb and the pavement go round them too, with nothing
 * behind (roadGround.ts). */
export const stubEnds=(location:Location):readonly ClosedEnd[]=>closed.get(location)?.stubs??[];
/** The hedges, walls and fences that close roads' ends, and the hedge along the edge of the area: drawn with the streets. */
export function edgeStrips(location:Location):Strip[]{
  const out=[...closed.get(location)?.strips??[]];
  for(const b of location.blocks){
    if(!b.id.startsWith('edge-barrier-')||b.id.startsWith(ROAD_END_ID))continue;
    const h=b.headingDeg*Math.PI/180,wide=b.size.width>=b.size.depth,u=wide?{x:Math.cos(h),z:Math.sin(h)}:{x:Math.sin(h),z:-Math.cos(h)},long=Math.max(b.size.width,b.size.depth);
    const n=Math.max(1,Math.ceil(long/EDGE_PIECE)),at=(k:number)=>{const d=long*(k/n-.5);return {x:b.position.x+u.x*d,z:b.position.z+u.z*d}};
    for(let k=0;k<n;k++)out.push({kind:'hedge',a:at(k),b:at(k+1),height:b.id.startsWith('edge-barrier-hedge')?b.size.height:EDGE_HEIGHT,thickness:Math.max(.6,Math.min(b.size.width,b.size.depth)),y:-.02});
  }
  return out;
}

/** A road's ends that nothing joins: the end and the direction back along the road from it. */
export const openRoadEnds=(location:Location):ClosedEnd[]=>looseEnds(location).filter(e=>!e.joined);
/** Every end no road carries on from, `joined` where another is so near that it joins it. */
function looseEnds(location:Location):Array<ClosedEnd&{joined:boolean}>{
  const out:Array<ClosedEnd&{joined:boolean}>=[];
  const roads=new Boxes(location.roads.filter(o=>o.centreline.length>=2).map(o=>{
    const xs=o.centreline.map(p=>p.x),zs=o.centreline.map(p=>p.z),m=Math.max(JOINED,roadHalfWidth(o)+o.pavementWidth+1.5);
    return {o,joined:m,x0:Math.min(...xs)-m,x1:Math.max(...xs)+m,z0:Math.min(...zs)-m,z1:Math.max(...zs)+m};
  }));
  for(const road of location.roads){
    const line=road.centreline;
    if(line.length<2)continue;
    // (A road that closes on itself, a roundabout's ring, has a join and no end.)
    if(Math.hypot(line[0]!.x-line.at(-1)!.x,line[0]!.z-line.at(-1)!.z)<1.5)continue;
    for(const [end,next] of [[line[0]!,line[1]!],[line.at(-1)!,line.at(-2)!]] as const){
      if(location.junctions.some(j=>Math.hypot(j.position.x-end.x,j.position.z-end.z)<j.radius+1.5))continue;
      // (Joined, or its tarmac running into another road's: no hedge across what looks like a junction.)
      // (Roads at different levels, a bridge and the road under it, meet only end to end.)
      let joined=false;
      for(const {o,joined:near} of roads.at(end)){
        if(o===road)continue;
        if(o.level===road.level?sampleRoad(o,end.x,end.z).distance<near:[o.centreline[0]!,o.centreline.at(-1)!].some(e=>Math.hypot(e.x-end.x,e.z-end.z)<3)){joined=true;break}
      }
      const dx=next.x-end.x,dz=next.z-end.z,l=Math.hypot(dx,dz)||1;
      out.push({road,end,back:{x:dx/l,z:dz/l},joined});
    }
  }
  return out;
}

/** Whether a point is on a block's ground, or within `room` of it. (Its width goes along its right: `edgeStrips`.) */
function onBlock({position,size,headingDeg}:Block,p:Vec2,room:number):boolean{
  const h=headingDeg*Math.PI/180,dx=p.x-position.x,dz=p.z-position.z;
  return Math.abs(dx*Math.cos(h)+dz*Math.sin(h))<size.width/2+room&&Math.abs(dx*Math.sin(h)-dz*Math.cos(h))<size.depth/2+room;
}

/** How far a point is from a way. */
function toWay(p:Vec2,way:readonly Vec2[]):number{
  let best=Infinity;
  way.forEach((q,i)=>{
    const a=way[Math.max(0,i-1)]!,dx=q.x-a.x,dz=q.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
    best=Math.min(best,Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t));
  });
  return best;
}

/**
 * Roads that just end inside the area end as streets do: the kerb and the pavement go round the end (roadGround.ts), and
 * behind it stands a hedge, a fence or a wall, whichever suits the place, or a few bollards where paving goes on: a
 * cul-de-sac, or a street the map carries on as a road that is not driven (a service road, a private road), whose tarmac
 * otherwise stops in the grass (the owner's report, Brentwood: Cromwell Road past The Badgers, Victoria Road short of
 * Warley Hill, Kings Road at the station). Not at the drive's start, nor where one of the `ways` of a route comes (the
 * learner's, a road user's), nor where a yard or a car park goes on; nothing stands in the water (`land` says what is not).
 * Call once per location, before it is built.
 */
export const closeRoadEnds=(...of:Parameters<typeof closeSteps>):void=>all(closeSteps(...of));
export function* closeSteps(location:Location,ways:ReadonlyArray<readonly Vec2[]>=[],land:(p:Vec2)=>boolean=()=>true):Steps{
  if(closed.has(location))return;
  const ends:ClosedEnd[]=[],open:ClosedEnd[]=[],stubs:ClosedEnd[]=[],strips:Strip[]=[],added:Block[]=[];
  closed.set(location,{ends,open,stubs,strips});
  const barriers=location.blocks.filter(b=>EDGE.test(b.id));
  const start=location.spawn.position,passing=passingRoads(location);
  // (Buildings by where they are: only those round an end are looked at.)
  const CELL=40,built=new Map<number,Location['buildings']>(),cell=(x:number,z:number)=>Math.floor(x/CELL)*65537+Math.floor(z/CELL);
  for(const b of location.buildings){const k=cell(b.footprint[0]!.x,b.footprint[0]!.z),list=built.get(k);if(list)list.push(b);else built.set(k,[b])}
  const beside=(p:Vec2)=>[-1,0,1].flatMap(i=>[-1,0,1].flatMap(j=>built.get(cell(p.x+i*CELL,p.z+j*CELL))??[]));
  const areas=location.areas.map(a=>{const xs=a.polygon.map(p=>p.x),zs=a.polygon.map(p=>p.z);return {...a,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}});
  const boxes=ways.map(way=>{const xs=way.map(p=>p.x),zs=way.map(p=>p.z);return {way,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}});
  const r2=(v:number)=>Math.round(v*100)/100;
  yield;
  for(const {road,end,back,joined} of looseEnds(location)){
    yield;
    if(road.level!==0||passing.has(road.id))continue;
    if(barriers.some(b=>Math.hypot(b.position.x-end.x,b.position.z-end.z)<BARRIER_NEAR))continue;
    if(Math.hypot(start.x-end.x,start.z-end.z)<START_CLEAR)continue;
    const atEnd=end===road.centreline.at(-1),length=road.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-road.centreline[i]!.x,p.z-road.centreline[i]!.z),0);
    const half=roadHalfWidth(road),pave=Math.max(...[-1,1].map(s=>pavementWidthAt(road,atEnd?length:0,s)));
    const from=Math.atan2(-back.z,-back.x),at=(turn:number,r:number):Vec2=>({x:end.x+Math.cos(from+turn)*r,z:end.z+Math.sin(from+turn)*r});
    if(joined){
      // (Not one that stops at another road's pavement, nor on ground that goes on, nor where somebody's way goes over it, nor where
      // anything stands. Its pavement is as wide as the car's ground has it.)
      const taken=(p:Vec2)=>roadsNear(location.roads,p.x,p.z).some(o=>o!==road&&sampleRoad(o,p.x,p.z).distance<roadHalfWidth(o)),fan=(...rs:number[])=>[-1.5,-1,-.5,0,.5,1,1.5].flatMap(t=>rs.map(r=>at(t,r)));
      if(taken(end)||fan(half*.5,half).some(taken))continue;
      // (Nor one that faces another road's pavement, or lies side by side with one: they pinched each other.)
      if([-1,-.5,0,.5,1].map(t=>at(t,half+pave)).some(p=>roadsNear(location.roads,p.x,p.z).some(o=>o!==road&&sampleRoad(o,p.x,p.z).distance<roadHalfWidth(o)+o.pavementWidth)))continue;
      const ground=fan(half*.5,half,half+pave*.5,half+pave),round=beside(end);
      const stands=(p:Vec2)=>round.some(b=>insidePolygon(p,b.footprint))||location.blocks.some(b=>onBlock(b,p,.2))||[location.items,location.trees].some(l=>l.some(i=>Math.abs(i.x-p.x)<.7&&Math.hypot(i.x-p.x,i.z-p.z)<.7));
      const on=(p:Vec2)=>areas.some(a=>(GOES_ON.has(a.kind)||a.kind==='paved')&&p.x>=a.x0&&p.x<=a.x1&&p.z>=a.z0&&p.z<=a.z1&&insidePolygon(p,a.polygon));
      const walked=(p:Vec2)=>boxes.some(b=>p.x>b.x0-1&&p.x<b.x1+1&&p.z>b.z0-1&&p.z<b.z1+1&&toWay(p,b.way)<.6);
      if(!ground.some(p=>!land(p)||on(p)||walked(p)||stands(p)))stubs.push({road,end,back});
      continue;
    }
    const reach=half+pave+.35,near=boxes.filter(b=>end.x>b.x0-20&&end.x<b.x1+20&&end.z>b.z0-20&&end.z<b.z1+20).map(b=>b.way);
    if(near.some(w=>toWay(end,w)<WAY_CLEAR))continue;
    const beyond=[-.6,0,.6].map(t=>at(t,reach+1.2)),on=beyond.map(p=>areas.filter(a=>p.x>=a.x0&&p.x<=a.x1&&p.z>=a.z0&&p.z<=a.z1&&insidePolygon(p,a.polygon)).map(a=>a.kind as string));
    if(on.filter(k=>k.some(v=>GOES_ON.has(v))).length>=2){open.push({road,end,back});continue}
    ends.push({road,end,back});
    const round=beside(end),boxed=round.map(({footprint})=>{const xs=footprint.map(p=>p.x),zs=footprint.map(p=>p.z);return {footprint,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}}),
      within=(p:Vec2,m:number)=>boxed.some(b=>p.x>b.x0-m&&p.x<b.x1+m&&p.z>b.z0-m&&p.z<b.z1+m&&(insidePolygon(p,b.footprint)||distanceToOutline(p,b.footprint)<m));
    if(on.filter(k=>k.includes('paved')).length>=2||location.ground==='paved'){
      for(const t of [-1,-.5,0,.5,1]){const p=at(t*1.1,half+.4);if(!within(p,.4)&&land(p))location.items.push({kind:'bollard',x:r2(p.x),z:r2(p.z),facingDeg:0})}
      continue;
    }
    // By the water a wall; beside works a fence; among homes any of the three, elsewhere a hedge.
    const homes=round.filter(b=>b.use==='residential').length;
    const roll=(Math.abs(Math.round(end.x*13+end.z*7)))%10;
    const kind:keyof typeof BEHIND=on.some(k=>k.includes('water')||k.includes('sand'))||beyond.some(p=>!land(p))?'wall':round.length-homes>homes&&round.some(b=>b.use==='utility')?'fence':homes?roll<5?'hedge':roll<8?'fence':'wall':'hedge';
    const {height,thickness}=BEHIND[kind],r=reach+thickness/2;
    for(let k=0;k<PIECES;k++){
      const a=at(ROUND*(2*k/PIECES-1),r),b=at(ROUND*(2*(k+1)/PIECES-1),r),mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
      if([a,mid,b].some(p=>within(p,.1)||!land(p)||surfaceAt(location,p.x,p.z))||near.some(w=>[a,mid,b].some(p=>toWay(p,w)<WAY_BESIDE)))continue;
      strips.push({kind,a,b,height,thickness,y:-.02});
      added.push({id:`${ROAD_END_ID}${added.length}`,kind:kind==='hedge'?'hedge':'wall',position:{x:r2(mid.x),z:r2(mid.z)},headingDeg:r2((Math.atan2(b.x-a.x,-(b.z-a.z))*180/Math.PI+360)%360),
        size:{width:Math.max(.1,thickness),depth:r2(Math.hypot(b.x-a.x,b.z-a.z)),height},occludes:kind!=='wall',shape:'box'});
    }
  }
  location.blocks.push(...added);
}
/** Whether the road the car is on is closed off ahead of it, within `room` metres. */
export function roadEndAhead(location:Location,at:Vec2,heading:number,room:number):boolean{
  return closedEnds(location).some(({road,end})=>{
    const dx=end.x-at.x,dz=end.z-at.z,d=Math.hypot(dx,dz);
    return d<room&&dx*Math.sin(heading)-dz*Math.cos(heading)>d*.7&&sampleRoad(road,at.x,at.z).distance<=roadHalfWidth(road);
  });
}

/**
 * No hedge across a road that leaves the map, in a scene a route is driven in: the car keeps to its way, and the route's
 * own road users and the traffic come in and go out by those roads. (In free drive the hedge is where the learner turns
 * round.) After closeRoadEnds, which knows by the hedges which ends are the map's.
 */
export function openRoadsOut(location:Location):void{location.blocks=location.blocks.filter(b=>!EDGE.test(b.id))}
