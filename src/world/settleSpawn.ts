import {laneMiddle,lanesOn} from './roadLanes';
import {degToRad,type Location,type Pose,type Road} from '../contracts';
import {RoadNetwork,type RoadPos} from '../test/route';
import {FreeDriveAssist} from '../test/freeDriveAssist';
import {LEARNER_CAR} from '../vehicle/kinematics';
import {insidePolygon,nearRoad,pointAtAlong,roadHalfWidth,roadsNear,sampleRoad,surfaceAt} from './roadGeometry';
import {roundaboutRings} from './roundabouts';
import {layoutRoundabouts,splitterOutline} from './roundaboutLayout';
import {all,type Steps} from './steps';

/** Places whose start clearStart has set: it stays. */
const settled=new WeakSet<Location>();

/**
 * Streets from map data: the place's start moved to one facing somewhere to go. Before its streets are laid out: the
 * parked cars keep clear of the start, and one left out changes where all those after it stand. (The app and the drive
 * checks both use this, so the checks meet the cars the learner does.)
 */
export const settleSpawn=(l:Location):void=>all(settleSteps(l));
export function* settleSteps(l:Location):Steps{
  if(l.roads.length<20||settled.has(l))return;
  const net=new RoadNetwork(l);
  yield* net.reachSteps();
  const b=net.startNear(l.spawn.position.x,l.spawn.position.z,degToRad(l.spawn.headingDeg));
  const on=net.locate(b.x,b.z,b.heading);
  l.spawn={position:{x:b.x,z:b.z},headingDeg:(b.heading*180/Math.PI+360)%360,roadId:on?.road.id??l.spawn.roadId};
}

/** The learner's car (metres), and the room kept round it. */
const HALF_WIDTH=.9,HALF_LENGTH=2.15,ROOM=.3;
/** Kept clear of other roads' carriageways, crossings and stop lines (metres from the car's ends). */
const JUNCTION=4,CROSSING=3,LIGHTS=12;
/** Starts are looked for this often along the roads, as far as this from the test centre (metres). */
const EVERY=8,NEAR=400;
/** A road at least this wide has the car wholly in its own lane, clear of the kerb (metres, half of it). */
const WIDE=2.6;
/** Driving before the first junction (metres): this much, or failing that less. */
const ROOMS=[60,35,20] as const;
/** And as far as this before the way comes to the end of a road (metres; a free drive's 90 s are 700 or so), or failing that less. */
const WAYS=[900,600,220] as const;

/** Within this far of the middle of its lane (metres). */
const IN_LANE=.7;
/** The left-hand lane's middle, metres left of the road's middle as it is driven (a narrow road with one lane mapped: half of its half). */
const leftLane=(r:Road,dir:1|-1)=>!r.oneway&&r.lanes.count<2?r.lanes.width/4:laneMiddle(r,dir,1);

const lengthOf=(r:Road)=>r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i]!.x,p.z-r.centreline[i]!.z),0);
/** Points of a car's box, `room` wider all round (its ends, middle and between). */
const outline=(p:Pose,wide:number,long:number)=>{
  const fx=Math.sin(p.heading),fz=-Math.cos(p.heading);
  return [-1,-.5,0,.5,1].flatMap(a=>[-1,1].map(s=>({x:p.position.x+fx*a*long-fz*s*wide,z:p.position.z+fz*a*long+fx*s*wide})));
};

/** Whether a car may stand at `pose` to begin a drive: wholly in its lane, not in a junction or a side road's mouth, on a
 * roundabout, a crossing, a painted island or just before traffic lights. */
export function standsClear(l:Location,road:Road,pose:Pose):boolean{
  const {x,z}=pose.position,half=roadHalfWidth(road),{along,lateral,direction}=sampleRoad(road,x,z);
  const dir=direction.x*Math.sin(pose.heading)-direction.z*Math.cos(pose.heading)<0?-1:1;
  // (More lanes than one its way: in the left-hand one, not in the next or on the line between them.)
  if((road.oneway||lanesOn(road,dir)>1)&&Math.abs(-lateral*dir-leftLane(road,dir))>IN_LANE)return false;
  if(!outline(pose,HALF_WIDTH+(half>=WIDE?ROOM:0),HALF_LENGTH).every(p=>surfaceAt(l,p.x,p.z)?.kind==='carriageway'))return false;
  const round=outline(pose,HALF_WIDTH,HALF_LENGTH+JUNCTION);
  for(const other of roadsNear(l.roads,x,z)){
    if(other===road||other.level!==road.level||!nearRoad(other,x,z,roadHalfWidth(other)+HALF_LENGTH+JUNCTION+1))continue;
    const q=sampleRoad(other,x,z);
    // (The street's own next piece, straight on, is no junction.)
    if(Math.abs(q.direction.x*Math.sin(pose.heading)-q.direction.z*Math.cos(pose.heading))>.97&&q.distance<roadHalfWidth(other))continue;
    if(round.some(p=>sampleRoad(other,p.x,p.z).distance<roadHalfWidth(other)))return false;
  }
  if(roundaboutRings(l).some(r=>r.roads.has(road))||l.junctions.some(j=>Math.hypot(j.position.x-x,j.position.z-z)<j.radius+HALF_LENGTH+JUNCTION))return false;
  if(l.crossings.some(c=>c.roadId===road.id&&Math.abs(c.along-along)<c.width/2+c.giveWayOffset+HALF_LENGTH+CROSSING))return false;
  if(l.signals.some(g=>g.stops.some(s=>s.roadId===road.id&&Math.abs(s.along-along)<HALF_LENGTH+LIGHTS)))return false;
  return !layoutRoundabouts(l).splitters.some(s=>{if(s.road!==road)return false;const o=splitterOutline(s);return outline(pose,HALF_WIDTH,HALF_LENGTH).some(p=>insidePolygon(p,o))});
}

/**
 * A test centre's own streets (a free drive, a mock test, a lesson): the start `settleSpawn` finds, unless the car could not
 * begin there (standsClear) or its way on soon ends: then the nearest place to the test centre where it can. Not for a
 * scene built for scenario sets: each has a start of its own, and the parked cars its checks met.
 */
export const clearStart=(l:Location):void=>all(clearSteps(l));
export function* clearSteps(l:Location):Steps{
  const from={...l.spawn.position};
  yield* settleSteps(l);
  if(l.roads.length<20)return;
  settled.add(l);
  const net=new RoadNetwork(l),poseOf=(s:Location['spawn']):Pose=>({position:{x:s.position.x,y:0,z:s.position.z},heading:degToRad(s.headingDeg)});
  /** On from here as the assisted car would drive: no end of the road, and no turn it cannot make. */
  const drivesOn=(p:Pose,at:RoadPos,metres:number)=>{if(net.wayAhead(at,null,metres).ends)return false;const a=new FreeDriveAssist(net,[],LEARNER_CAR);a.update(p,'off');return a.roomToEnd(p)===Infinity};
  const now=poseOf(l.spawn),on=net.locate(now.position.x,now.position.z,now.heading);
  if(on&&standsClear(l,on.road,now)&&drivesOn(now,on,WAYS[0]))return;
  const places:Array<RoadPos&{pose:Pose;away:number;room:number;wide:boolean}>=[];
  for(const road of net.location.roads){
    // (Not a car park's aisle or a service road.)
    if(!road.name&&/^(service|track|living|pedestrian|footway|driveway)/.test(road.id)||!nearRoad(road,from.x,from.z,NEAR))continue;
    yield;
    const L=lengthOf(road),half=roadHalfWidth(road);
    for(let along=EVERY;along<=L-EVERY;along+=EVERY)for(const dir of [1,-1] as const){
      if(road.oneway&&dir<0)continue;
      const p=pointAtAlong(road,along),away=Math.hypot(p.x-from.x,p.z-from.z);
      if(away>NEAR)continue;
      const dx=p.direction.x*dir,dz=p.direction.z*dir,lane=leftLane(road,dir);
      places.push({road,dir,along,away,room:net.roomToJunction({road,dir,along}),wide:half>=WIDE,pose:{position:{x:p.x+dz*lane,y:0,z:p.z-dx*lane},heading:Math.atan2(dx,-dz)}});
    }
  }
  places.sort((a,b)=>a.away-b.away);
  const clear=new Map<Pose,boolean>(),stands=(p:typeof places[number])=>{let c=clear.get(p.pose);if(c===undefined)clear.set(p.pose,c=standsClear(l,p.road,p.pose));return c};
  for(const metres of WAYS)for(const wide of [true,false])for(const room of ROOMS){
    let best:typeof places[number]|undefined;
    for(const p of places)if(p.wide===wide&&p.room>=room){yield;if(stands(p)&&drivesOn(p.pose,p,metres)){best=p;break}}
    if(!best)continue;
    l.spawn={position:{x:best.pose.position.x,z:best.pose.position.z},headingDeg:(best.pose.heading*180/Math.PI+360)%360,roadId:best.road.id};
    return;
  }
}
