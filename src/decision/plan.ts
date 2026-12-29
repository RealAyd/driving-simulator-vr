import type {Block,Location,Vec2} from '../contracts';
import {RoadNetwork,type Route} from '../test/route';
import {planLanes,routeLanePath,type Told} from '../test/routePath';
import {pointAtAlong,sampleRoad,surfaceAt} from '../world/roadGeometry';
import {junctionMouths} from '../world/junctionControls';
import type {LinesOf,Move} from '../world/roadLanes';
import {drivable} from '../test/drivable';
import {drivingView} from '../world/roundabouts';
import {joinsJunction} from '../world/miniRoundabout';
import {ahead as round,leaveSignal,onRing,pointAt,project,ringLanes,stretchAt,type RingLanes} from '../world/roundaboutLanes';
import {CAR_MODELS,PANEL_VAN,parkedSize} from '../assets/carSpecs';
import type {KerbFootprint} from '../world/townscape';
import {commitFor} from './commit';
import {inLaneAtLines} from './atLine';
import {apartAtHalves} from './halves';
import {holdsLane} from './holdsLane';
import {inLane,VEHICLE} from './inLane';
import {leftsFromLane} from './leftTurn';
import {roundBuses} from './roundBus';
import {squareTurns} from './squareTurn';
import {smoothed} from './smoothWay';
import {Way} from './stopLines';
import {wayTurns,type WayTurn} from './ownTurns';
import {all as inOneGo,type Steps} from '../world/steps';
import {shifted,toKerb} from './shifts';
import type {DecisionRoute} from './route';

/** The roads a route drives, in order: planned through its points, as a mock test route is. */
function*routeLegsSteps(place:Location,route:DecisionRoute):Steps<Route|null>{
  const net=new RoadNetwork(place,true),start=net.locate(route.start.x,route.start.z,route.start.headingDeg*Math.PI/180);
  // (Searched as far as a long route needs: a test route runs to several kilometres.)
  yield;
  return start&&(yield*net.planThroughSteps(start,route.through,20,PLAN_REACH));
}
const routeLegs=(place:Location,route:DecisionRoute)=>inOneGo(routeLegsSteps(place,route));

type Planned=ReturnType<typeof routeLegs>;

type Gate=ReturnType<typeof planLanes>['gates'][number]&{road:Location['roads'][number];dir:1|-1;x:number;z:number};
/** Every line and turn on a route: where, which way the car goes on from it, and the lane it should be in (tools/centres/lanes.mjs). */
export function laneGates(place:Location,route:DecisionRoute,planned:Planned=routeLegs(place,route)):Gate[]{
  const had=planned&&gatesOf.get(planned);if(had)return had;
  const legs=planned?.legs??[],gates=planLanes(legs,drivingView(place).junctions,linesOf(place),inOneGo(toldOn(place,route,planned))).gates.map(g=>{
    const leg=legs[g.leg]!,start=legs.slice(0,g.leg).reduce((n,l)=>n+Math.abs(l.to-l.from),0),p=pointAtAlong(leg.road,leg.from+(g.s-start)*leg.dir);
    return {...g,road:leg.road,dir:leg.dir,x:p.x,z:p.z};
  });
  if(planned)gatesOf.set(planned,gates);
  return gates;
}
/** (The same each time the way is laid past other parked cars: by the plan, which is one route's on one place.) */
const gatesOf=new WeakMap<Route,Gate[]>();

const gated=new WeakMap<DecisionRoute,ReturnType<typeof laneGates>>();
/** The lane the car takes at the line a scenario is about: the outside one on either side, or one between; null where the road
 * has one lane, or no line is near. */
export function laneTaken(place:Location,route:DecisionRoute,c:DecisionRoute['challenges'][number]):'left'|'right'|'middle'|null{
  const gates=gated.get(route)??gated.set(route,laneGates(place,route)).get(route)!,at=c.place[c.stages.at(-1)!.id]!.pause.at;
  const far=(a:Vec2,b:Vec2)=>Math.hypot(a.x-b.x,a.z-b.z);
  const g=gates.filter(q=>q.line&&far(q,at)<TOLD_AT_LINE&&far(q,c.endAt)<far(at,c.endAt)).sort((a,b)=>far(a,at)-far(b,at))[0];
  return !g||g.lanes<2?null:g.lane===1?'left':g.lane===g.lanes?'right':'middle';
}

/** The lane the car drives on a decision route: planned through the route's points on the place's roads (its
 * roundabouts prepared), as a mock test route is. Null when the points cannot be reached in that order. */
export function decisionPath(place:Location,route:DecisionRoute,parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>=[]):Vec2[]|null{
  return inOneGo(decisionPathSteps(place,route,parked));
}
/** The same with places to pause: seconds of work on a slow phone, done while the loading screen is up. */
export function*decisionPathSteps(place:Location,route:DecisionRoute,parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>=[]):Steps<Vec2[]|null>{
  const planned=yield*routeLegsSteps(place,route);
  if(!planned)return null;
  yield;
  // (Round what is parked. An island's posts are inLane's: steered a metre clear of each, the car was over the middle line.)
  const own=routeParking(route),all=[...parked,...own],vehicles=[...parked.filter(c=>(c.halfLength??VEHICLE)>=VEHICLE),...own];
  const past=function*(some:ReadonlyArray<Vec2&Partial<KerbFootprint>>):Steps<Vec2[]>{
    const told=yield*toldOn(place,route,planned);yield;
    const lane=routeLanePath(planned.legs,some,drivingView(place).junctions,(x,z)=>surfaceAt(place,x,z)?.kind==='carriageway',linesOf(place),told);yield;
    const beside=some===vehicles?all:all.filter(c=>some.includes(c)||!vehicles.includes(c));
    const kept=inLane(place,shifted(lane,toKerb(place,route,lane,beside)),beside);yield;
    const way=squareTurns(place,kept,route,beside);yield;
    const atLines=inLaneAtLines(place,way,laneGates(place,route,planned),beside);yield;
    const driven=drivable(place,atLines,beside);yield;
    const smooth=smoothed(place,driven,route,beside);yield;
    return apartAtHalves(place,roundBuses(smooth,route),beside);
  };
  // (Last of all, that nothing but the way there is another: a longer way is sampled elsewhere, and turns far on came out otherwise.)
  const way=yield*leftsFromLane(place,route,yield*holdsLane(place,route,yield*past(vehicles),vehicles,past),all);
  plannedOf.set(way,planned);
  return way;
}
const plannedOf=new WeakMap<readonly Vec2[],Route>();
/** The turns the car makes at junctions on a way that decisionPath made, and where its signal can be on for each. */
export const turnsOn=(place:Location,path:readonly Vec2[],rings:readonly RingWay[]=ringWays(place,path)):WayTurn[]=>{const planned=plannedOf.get(path);return planned?wayTurns(place,path,planned,rings):[]};

/** Which way the learner is told to go at a line or a roundabout: what its scenario's title says, which is what is marked. */
function toldAt(route:DecisionRoute):Told{
  const said=route.challenges.flatMap(c=>{const m=commitFor(c.title,c.turn,2);return m?c.stages.map(st=>({at:c.place[st.id]!.pause.at,past:c.endAt,way:m.direction,ring:m.kind==='roundabout'})):[]});
  const far=(a:Vec2,b:Vec2)=>Math.hypot(a.x-b.x,a.z-b.z);
  // (Asked on the way in, and over on the way out: not the same junction from another road.)
  return (at,out)=>{let near=out?TOLD_NEAR:TOLD_AT_LINE,way:Move|undefined;for(const q of said){const d=far(q.at,at);if(d<near&&(out?q.ring&&d<far(q.at,out)&&far(q.past,out)<far(q.past,at):far(q.past,at)<far(q.past,q.at))){near=d;way=q.way}}return way};
}
const tolds=new WeakMap<Location['roads'],Map<DecisionRoute,Told>>();
/** The same, and at a roundabout nobody says anything about, as the car signals there: right in the right-hand lane, else in the left
 * (read off its way planned without; Yeovil 1, Western Avenue: it signalled right in the left-hand lane). */
function*toldOn(place:Location,route:DecisionRoute,planned:Planned):Steps<Told>{
  const kept=tolds.get(place.roads)??tolds.set(place.roads,new Map()).get(place.roads)!,had=kept.get(route);
  if(had)return had;
  const said=toldAt(route),legs=planned?.legs??[],path=legs.length?routeLanePath(legs,[],drivingView(place).junctions,undefined,linesOf(place),said):[],way=new Way(path);
  yield;
  const rings=path.length>2?ringWays(place,path).map(w=>({on:way.at(w.on),off:way.at(w.off),way:(w.approach??'ahead') as Move})):[];
  const far=(a:Vec2,b:Vec2)=>Math.hypot(a.x-b.x,a.z-b.z);
  const told:Told=(at,out)=>said(at,out)??(out&&rings.filter(w=>far(w.on,at)<RING_NEAR&&far(w.off,out)<RING_NEAR).sort((a,b)=>far(a.on,at)+far(a.off,out)-far(b.on,at)-far(b.off,out))[0]?.way);
  kept.set(route,told);
  return told;
}
/** A roundabout's way in and out by the car's way are this near those by its roads (metres). */
const RING_NEAR=16;
/** A scenario's question is asked this near the roundabout it is about, and this near its line (metres). */
const TOLD_NEAR=110,TOLD_AT_LINE=45;

const lined=new WeakMap<Location['roads'],LinesOf>();
/** Where the place's roads have a line across them, by the way driven: lights, crossings, give way and stop lines. */
export function linesOf(place:Location):LinesOf{
  const had=lined.get(place.roads);
  if(had)return had;
  const at=new Map<string,number[]>(),put=(id:string,dir:number,along:number)=>{const k=`${id}|${dir}`;(at.get(k)??at.set(k,[]).get(k)!).push(along)};
  for(const g of place.signals)for(const s of g.stops)put(s.roadId,s.dir,s.along);
  for(const c of place.crossings)if(c.line!==false)for(const dir of [1,-1])put(c.roadId,dir,c.along-dir*(c.width/2+c.giveWayOffset));
  for(const m of junctionMouths(place))if(!m.edge||m.edge.length)put(m.road.id,m.dir,m.lineAlong);
  const none:number[]=[],of:LinesOf=(road,dir)=>at.get(`${road.id}|${dir}`)??none;
  lined.set(place.roads,of);
  return of;
}

/** The car's way round a roundabout bigger than a mini on its path (path metres). */
export interface RingWay{
  /** Where it crosses on to the ring's carriageway, and where it is off the ring. */
  on:number;off:number;
  /** From where it signals left to leave: just past the exit before its own, or once it is on the ring where none is before
   * it. Absent where it has signalled left on the way in. */
  left?:number;
  /** Its exit (1: the first), and the signal on the way in: right for an exit past twelve o'clock, left for a first exit to
   * the left, none going ahead (Highway Code 186). */
  exit:number;approach:'left'|'right'|null;
  /** From where that signal is given. */
  signal:number;
  /** The place on the ring where whoever comes round from the right would be, a little before the car's way in. */
  from:Vec2;
}
/** The signal on the way in is given this far before the roundabout (metres), or after the last turn before it (radians). */
const RING_SIGNAL=45,LAST_TURN=.7;
/** An exit this far past straight ahead, both by where it is on the ring and by the way it leads, is past twelve o'clock; one
 * this far short of it, by the way it leads, is to the left (radians). */
const PAST_TWELVE=.6,TO_THE_LEFT=.6;
/** An exit nearer round the ring than this is the way in's own other side, not one it passes (metres). */
const BESIDE_IN=3;
/** How far back round the ring `from` is (metres, and no more than this share of it). */
const ROUND_BACK=18,ROUND_SHARE=.3;
/** This far outside a ring's middle line on every side nothing is on it, the widest too (metres). */
const RING_CLEAR=40;
export function ringWays(place:Location,path:readonly Vec2[]):RingWay[]{
  const view=drivingView(place),junctions=view.junctions.flatMap(j=>{
    const ring=ringLanes(j);if(!ring)return [];
    // (Never where it is nowhere near the ring: a road far off in line with a piece of it counted as on it, for a few metres, and the car
    // signalled left there to leave a roundabout two kilometres away. Hendon 1, Grahame Park Way; Grantham Somerby 3, Springfield Road.)
    const xs=ring.line.map(p=>p.x),zs=ring.line.map(p=>p.z),x0=Math.min(...xs)-RING_CLEAR,x1=Math.max(...xs)+RING_CLEAR,z0=Math.min(...zs)-RING_CLEAR,z1=Math.max(...zs)+RING_CLEAR;
    return [{ring,at:j.position,junction:j,near:(p:Vec2)=>p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1}];
  }),out:RingWay[]=[];
  if(!junctions.length)return out;
  const s=[0];
  for(let i=1;i<path.length;i++)s.push(s[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a)),way=(a:Vec2,b:Vec2)=>Math.atan2(b.x-a.x,-(b.z-a.z));
  /** The first point no less than so far along. */
  const from=(d:number)=>{let a=0,b=s.length-1;while(a<b){const m=(a+b)>>1;if(s[m]!>=d)b=m;else a=m+1}return a};
  /** The way it is going at `d` metres along, over a car's length. */
  const point=(d:number)=>{const k=Math.max(1,Math.min(path.length-1,from(Math.min(d,s.at(-1)!)))),t=Math.max(0,Math.min(1,(d-s[k-1]!)/(s[k]!-s[k-1]!||1))),a=path[k-1]!,b=path[k]!;return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}};
  const heading=(d:number)=>way(point(Math.max(0,d-4)),point(d+4));
  for(let i=0;i<path.length;i++){
    const found=junctions.find(x=>x.near(path[i]!)&&onRing(x.ring,path[i]!,.5)),r=found?.ring;
    if(!r)continue;
    let k=i;while(k+1<path.length&&onRing(r,path[k+1]!,.5))k++;
    if(k-i>2){
      // (Where the path crosses the carriageway's outer edge, between the last point outside it and the first on it.)
      const outside=(p:Vec2)=>{const q=project(r,p),w=stretchAt(r,q.along);return q.left-w.count*w.width/2};
      let j=i;while(j>0&&s[i]!-s[j]!<8&&outside(path[j]!)<0)j--;
      const a=outside(path[j]!),b=j<path.length-1?outside(path[j+1]!):a;
      const on=a>0&&b<a?s[j]!+(s[j+1]!-s[j]!)*Math.min(1,a/(a-b)):s[i]!,off=s[k]!;
      const first=project(r,path[i]!).along,span=round(r,first,project(r,path[k]!).along);
      // Its own exit: the road out it is on past the ring (the next way out, or the last, can be a few metres from it).
      const past10=point(off+10),outs=view.roads.flatMap(o=>[...joinsJunction(found!.junction,o.centreline[0]!)?[{o,p:o.centreline[0]!}]:[],...!o.oneway&&joinsJunction(found!.junction,o.centreline.at(-1)!)?[{o,p:o.centreline.at(-1)!}]:[]])
        .map(({o,p})=>({d:round(r,first,project(r,p).along),far:sampleRoad(o,past10.x,past10.z).distance}));
      const mine=outs.reduce<{d:number;far:number}|null>((b,o)=>!b||o.far<b.far?o:b,null),own=mine&&mine.far<4&&Math.min(Math.abs(mine.d-span),r.length-Math.abs(mine.d-span))<20?(mine.d<4&&span>r.length/2?r.length:mine.d):span;
      const before=r.exits.map(e=>round(r,first,e)).filter(d=>d>BESIDE_IN&&d<own-1).sort((x,y)=>x-y),exit=before.length+1;
      const leave=before.length?leaveSignal(r,path,i,k,before.at(-1)!):null;
      // How far past straight ahead: where it leaves the ring, seen from the middle (0: straight across from the way in), and the
      // way the road out goes against the way in.
      const comes=point(on-7),goes=point(off+7),c=found!.at,turned=((way(c,goes)-way(c,comes))%(2*Math.PI)+2*Math.PI)%(2*Math.PI),past=turned<.35?Math.PI:turned-Math.PI;
      const leads=wrap(heading(off+18)-heading(on-18)),back=Math.abs(leads)>2.6;
      const approach=past>PAST_TWELVE&&(leads>PAST_TWELVE||back)?'right':exit===1&&leads<-TO_THE_LEFT?'left':null;
      let start=on;
      while(start>1&&on-start<RING_SIGNAL&&Math.abs(wrap(heading(start-1)-heading(on-10)))<LAST_TURN)start--;
      const last=out.at(-1),{x,z}=pointAt(r,first-Math.min(ROUND_BACK,r.length*ROUND_SHARE),0);
      out.push({on,off,...leave?{left:Math.min(s[leave.from]!,off-1)}:exit===1&&!approach?{left:Math.min(on+3,off)}:{},exit,approach,signal:Math.min(on,Math.max(start,last?last.off:0)),from:{x,z}});
    }
    i=k;
  }
  return out;
}

/** Where a path comes to a roundabout or a mini-roundabout (`on`: metres along it), and the way whoever comes from the right there
 * would: from the car's way in back round it, then along the next road on to it. */
export interface RightWay{on:number;way:Vec2[]}
/** Every so many metres of that way, and how far along the road. */
const RIGHT_STEP=2,RIGHT_ROAD=16;
/** A road this near the car's way before it, 8 m from the roundabout, is the one the car comes by (metres). */
const OWN_ROAD=4.5;
/** The point so far along a line, or its end. */
const along=(way:readonly Vec2[],d:number):Vec2=>{let left=d;for(let k=1;k<way.length;k++){const a=way[k-1]!,b=way[k]!,l=Math.hypot(b.x-a.x,b.z-a.z);if(l>=left&&l>0)return {x:a.x+(b.x-a.x)*left/l,z:a.z+(b.z-a.z)*left/l};left-=l}const {x,z}=way.at(-1)!;return {x,z}};
export function rightWays(place:Location,path:readonly Vec2[]):RightWay[]{
  const view=drivingView(place),out:RightWay[]=[],s=[0],turn=(a:number)=>(a%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
  for(let i=1;i<path.length;i++)s.push(s[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  for(const j of view.junctions){
    const c=j.position,ring=ringLanes(j),angle=(p:Vec2)=>Math.atan2(p.x-c.x,-(p.z-c.z)),on=(p:Vec2)=>ring?onRing(ring,p,.5):Math.hypot(p.x-c.x,p.z-c.z)<j.radius;
    const ins=view.roads.flatMap(o=>[...!o.oneway&&joinsJunction(j,o.centreline[0]!)?[o.centreline]:[],...joinsJunction(j,o.centreline.at(-1)!)?[[...o.centreline].reverse()]:[]]);
    for(let i=1;i<path.length;i++){
      if(!on(path[i]!)||on(path[i-1]!))continue;
      // (Traffic goes round clockwise: from the car's way in, against it.)
      // (Not the road the car comes by.)
      const at=path[i]!,own=(way:readonly Vec2[])=>{const q=along(way,8);return path.some((v,k)=>k<i&&s[i]!-s[k]!<30&&Math.hypot(v.x-q.x,v.z-q.z)<OWN_ROAD)};
      const back=(p:Vec2)=>turn(angle(at)-angle(p)),road=ins.map(way=>({way,back:back(way[0]!)})).filter(x=>!own(x.way)).sort((a,b)=>a.back-b.back)[0];
      if(!road)continue;
      const far=Math.min(j.radius,Math.hypot(at.x-c.x,at.z-c.z)),n=Math.max(1,Math.round(road.back*far/RIGHT_STEP)),way:Vec2[]=[];
      for(let k=1;k<n;k++){const a=angle(at)-road.back*k/n;way.push({x:c.x+Math.sin(a)*far,z:c.z-Math.cos(a)*far})}
      const long=road.way.slice(1).reduce((t,p,k)=>t+Math.hypot(p.x-road.way[k]!.x,p.z-road.way[k]!.z),0);
      for(let d=0;d<=Math.min(RIGHT_ROAD,long);d+=RIGHT_STEP)way.push(along(road.way,d));
      out.push({on:s[i]!,way});
    }
  }
  return out.sort((a,b)=>a.on-b.on);
}

/** The road a route starts on (a test centre's way out, or the estate road it is on) and the rest of that road by name,
 * end to end: background traffic keeps off it (on a dead-end estate road, a car meeting the learner's face to face has
 * nowhere to go). */
export function startRoads(place:Location,route:DecisionRoute):ReadonlySet<string>{
  const near=(r:Location['roads'][number])=>Math.min(...r.centreline.map(q=>Math.hypot(q.x-route.start.x,q.z-route.start.z)));
  const first=place.roads.reduce((a,b)=>near(b)<near(a)?b:a);
  const out=new Set([first.id]);
  if(!first.name)return out;
  const ends=(r:Location['roads'][number])=>[r.centreline[0]!,r.centreline.at(-1)!];
  for(let grew=true;grew;){
    grew=false;
    for(const r of place.roads)if(!out.has(r.id)&&r.name===first.name&&ends(r).some(e=>place.roads.some(o=>out.has(o.id)&&ends(o).some(f=>Math.hypot(e.x-f.x,e.z-f.z)<1))))
      {out.add(r.id);grew=true}
  }
  return out;
}

/** The car model a route's parked car is drawn with. */
const ROUTE_CAR='batch-b-saloon';

/** The vehicles a route parks (route.parked) as the location's blocks: drawn and solid as the map's own are. */
export function routeBlocks(route:DecisionRoute):Block[]{
  return (route.parked??[]).map((v,i)=>{
    const size=v.kind==='van'?{width:PANEL_VAN.width,depth:PANEL_VAN.length,height:PANEL_VAN.height}:(s=>({width:s.width,depth:s.length,height:s.height}))(parkedSize(CAR_MODELS[ROUTE_CAR]));
    return {id:`route-parked-${i}`,kind:'parked-vehicle' as const,vehicleModel:v.kind==='van'?PANEL_VAN.id:ROUTE_CAR,position:{x:v.x,z:v.z},headingDeg:v.headingDeg,size,occludes:true,shape:'box' as const,
      ...(v.colour?{colour:v.colour}:{})};
  });
}

/** A route's parked vehicles as kerb footprints: the car's way, and traffic, pass them as they do cars at the kerb. */
export function routeParking(route:DecisionRoute):KerbFootprint[]{
  return routeBlocks(route).map(b=>({x:b.position.x,z:b.position.z,heading:b.headingDeg*Math.PI/180,halfWidth:b.size.width/2,halfLength:b.size.depth/2}));
}

/** How far the way is searched for (metres driven). */
export const PLAN_REACH=12000;

/** The junctions the car gives way at as it drives through (mini-roundabouts and roundabouts), as discs: a
 * roundabout's reaches the outer edge of its circulating carriageway, and has its lanes with it (`ring`). */
export function junctionDiscs(place:Location):Array<{x:number;z:number;radius:number;ring?:RingLanes}>{
  return drivingView(place).junctions.map(j=>{
    const ring=ringLanes(j);
    const outer=ring?Math.max(...ring.line.map((p,i)=>Math.hypot(p.x-j.position.x,p.z-j.position.z)+ring.stretch[i]!.count*ring.stretch[i]!.width/2)):j.radius;
    return {x:j.position.x,z:j.position.z,radius:outer,...(ring?{ring}:{})};
  });
}

/** The small fixed things on the road itself (the posts and bollards of a traffic island), which the car must keep clear of. Those on
 * the pavement are out of its way as long as it keeps to the road. */
export function streetFurniture(place:Location,colliders:ReadonlyArray<Block>):Array<Vec2&{heading:number;halfWidth:number;halfLength:number}>{
  return colliders.filter(c=>c.kind==='wall'&&Math.max(c.size.width,c.size.depth)<FURNITURE_SIZE&&surfaceAt(place,c.position.x,c.position.z)?.kind==='carriageway')
    .map(c=>({x:c.position.x,z:c.position.z,heading:c.headingDeg*Math.PI/180,halfWidth:c.size.width/2,halfLength:c.size.depth/2}));
}
/** Smaller than this (metres, its longer side) is street furniture rather than a wall. */
const FURNITURE_SIZE=1.2;

/** Looked at this far before the pause (metres along the way): on the approach, short of the junction itself. */
const APPROACH_BACK=25;

/** Lanes in the car's direction on the approach to a point on its way: the road under the way APPROACH_BACK metres
 * before it (a one-way road's lanes all go the car's way; a two-way road's are split each way). */
export function approachLanes(place:Location,path:ReadonlyArray<Vec2>,at:Vec2):number{
  if(path.length<2||!place.roads.length)return 1;
  let near=0,best=Infinity;
  path.forEach((p,i)=>{const d=Math.hypot(p.x-at.x,p.z-at.z);if(d<best){best=d;near=i}});
  let i=near,back=0;
  while(i>0&&back<APPROACH_BACK){back+=Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z);i--}
  const q=path[i]!;
  const dist=(r:Location['roads'][number])=>{
    let m=Infinity;
    for(let k=1;k<r.centreline.length;k++){
      const a=r.centreline[k-1]!,b=r.centreline[k]!,dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1;
      const t=Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.z-a.z)*dz)/l2));
      m=Math.min(m,Math.hypot(a.x+dx*t-q.x,a.z+dz*t-q.z));
    }
    return m;
  };
  const road=place.roads.reduce((a,b)=>dist(b)<dist(a)?b:a);
  return road.oneway?road.lanes.count:Math.max(1,Math.floor(road.lanes.count/2));
}
