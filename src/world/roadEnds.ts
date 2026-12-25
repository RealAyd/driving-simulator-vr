import type {Block,Location,Road,Vec2} from '../contracts';
import {roadHalfWidth,sampleRoad} from './roadGeometry';
import {passingRoads} from './passingRoads';

/** The blocks that close a road's end inside the area start with this (an edge barrier: drawn as a hedge, and
 * touching one does not end a drive). */
export const ROAD_END_ID='edge-barrier-end-';
/** The generator's hedge across each road at the edge of the area. */
const EDGE=/^edge-barrier-(?!hedge)/;
/** Another road this near a road's end (metres from its centreline) joins it: a junction, not an end. */
const JOINED=7;
/** How far back from the end the hedge stands (metres). */
const BACK=1;
/** An edge barrier this near the end already closes it; the drive's start is kept this clear (metres). */
const BARRIER_NEAR=8,START_CLEAR=25;

/** A road's ends that nothing joins: the end and the direction back along the road from it. */
export function openRoadEnds(location:Location):Array<{road:Road;end:Vec2;back:Vec2}>{
  const out:Array<{road:Road;end:Vec2;back:Vec2}>=[];
  for(const road of location.roads){
    const line=road.centreline;
    if(line.length<2)continue;
    for(const [end,next] of [[line[0]!,line[1]!],[line.at(-1)!,line.at(-2)!]] as const){
      if(location.junctions.some(j=>Math.hypot(j.position.x-end.x,j.position.z-end.z)<j.radius+1.5))continue;
      // (Joined, or its tarmac running into another road's: no hedge across what looks like a junction.)
      // (Roads at different levels, a bridge and the road under it, meet only end to end.)
      if(location.roads.some(o=>o!==road&&o.centreline.length>=2&&(o.level===road.level?sampleRoad(o,end.x,end.z).distance<Math.max(JOINED,roadHalfWidth(o)+o.pavementWidth+1.5)
        :[o.centreline[0]!,o.centreline.at(-1)!].some(e=>Math.hypot(e.x-end.x,e.z-end.z)<3))))continue;
      const dx=next.x-end.x,dz=next.z-end.z,l=Math.hypot(dx,dz)||1;
      out.push({road,end,back:{x:dx/l,z:dz/l}});
    }
  }
  return out;
}

/**
 * Roads that just end inside the area are closed off with a hedge across the end, as roads are at the area's edge
 * (the generator's edge barriers): a cul-de-sac, or a street the map carries on as a road that is not driven (a
 * service road, a private road), whose tarmac otherwise stops in the grass (the owner's report, Brentwood: Cromwell
 * Road past The Badgers, Victoria Road short of Warley Hill, Kings Road at the station). Not at the drive's start.
 * Call once per location, before it is built.
 */
export function closeRoadEnds(location:Location):void{
  if(location.blocks.some(b=>b.id.startsWith(ROAD_END_ID)))return;
  const barriers=location.blocks.filter(b=>EDGE.test(b.id));
  const start=location.spawn.position,added:Block[]=[];
  for(const {road,end,back} of openRoadEnds(location)){
    if(road.level!==0||passingRoads(location).has(road.id))continue;
    if(barriers.some(b=>Math.hypot(b.position.x-end.x,b.position.z-end.z)<BARRIER_NEAR))continue;
    if(Math.hypot(start.x-end.x,start.z-end.z)<START_CLEAR)continue;
    const r2=(v:number)=>Math.round(v*100)/100;
    added.push({id:`${ROAD_END_ID}${added.length}`,kind:'wall',position:{x:r2(end.x+back.x*BACK),z:r2(end.z+back.z*BACK)},
      headingDeg:r2((Math.atan2(back.x,-back.z)*180/Math.PI+360)%360),
      size:{width:r2(2*roadHalfWidth(road)+2*road.pavementWidth+1),depth:.5,height:1.1},occludes:true,shape:'box',colour:'#d62828'});
  }
  location.blocks.push(...added);
}

/**
 * No hedge across a road that leaves the map, in a scene a route is driven in: the car keeps to its way, and the route's
 * own road users and the traffic come in and go out by those roads. (In free drive the hedge is where the learner turns
 * round.) Call once per location, before it is built.
 */
export function openRoadsOut(location:Location):void{location.blocks=location.blocks.filter(b=>!EDGE.test(b.id))}
