import type {Location,Road,Vec2} from '../contracts';
import {junctionMouths,mouthLane,mouthLineBack,mouthLinePoint} from '../world/junctionControls';
import {roadHalfWidth,sampleRoad,waysIn} from '../world/roadGeometry';
import {drivingView} from '../world/roundabouts';

/**
 * The lines on a place's roads where the learner gives way: at side roads (give way and STOP), mini-roundabouts and bigger
 * ones. Each is where it is painted, so that a drive is marked at what the learner sees, and says who must be given way to there.
 */
export interface GiveWayLine{
  id:string;
  kind:'side-road'|'mini'|'roundabout';
  /** A STOP line: the car must stop, whoever comes. */
  stop:boolean;
  road:Road;
  /** The middle of the lane at the line, and the way its traffic goes. */
  at:Vec2;dir:Vec2;
  /** How far past the line a place is, along the road (metres; less than nothing: before it); null away from its lane. */
  past(p:Vec2):number|null;
  /** The roundabout: its middle and how far out it reaches. */
  centre?:Vec2;radius?:number;
  /** The roads whose traffic goes first. */
  mains?:readonly Road[];
}
/** Another vehicle, as the marking sees it. */
export interface Vehicle{x:number;z:number;heading:number;speed:number}

/** Looked for this far beyond the lane on either side (metres). */
const BESIDE=1;
/** The most of a roundabout's middle a line's road may be from (metres beyond its edge). */
const AT_RING=8;

export function giveWayLines(location:Location):GiveWayLine[]{
  const out:GiveWayLine[]=[],rings=drivingView(location).junctions.filter(j=>j.id.startsWith('ring-')&&j.radius>=12);
  for(const m of junctionMouths(location)){
    if(m.edge?.length===0)continue;
    const [from,to]=mouthLane(m),{x,z,dir}=mouthLinePoint(m,0,(from+to)/2);
    const ring=rings.find(j=>Math.hypot(j.position.x-x,j.position.z-z)<j.radius+AT_RING);
    out.push({id:m.id,kind:ring?'roundabout':'side-road',stop:m.kind==='stop',road:m.road,at:{x,z},dir,
      past:p=>{
        const s=sampleRoad(m.road,p.x,p.z),left=-s.lateral*m.dir;
        if(left<from-BESIDE||left>to+BESIDE)return null;
        // (Where it slants or follows the main road's edge: where it is in front of the car.)
        return (s.along-m.lineAlong)*m.dir+mouthLineBack(m,Math.max(from,Math.min(to,left)));
      },
      ...(ring?{centre:ring.position,radius:ring.radius}:{mains:[m.main,...m.main2?[m.main2]:[]]})});
  }
  for(const j of location.junctions)if(j.kind==='mini-roundabout')waysIn(location,j).forEach(({road,x,z,direction:d},i)=>{
    const half=roadHalfWidth(road),mid=road.oneway?0:half/2;
    // (The nearer of its two rows of marks: roadPaint.ts.)
    const line={x:x-d.x*.55,z:z-d.z*.55};
    out.push({id:`${j.id}-${road.id}-${i}`,kind:'mini',stop:false,road,at:{x:line.x+d.z*mid,z:line.z-d.x*mid},dir:d,centre:j.position,radius:j.radius,
      past:p=>{
        const dx=p.x-line.x,dz=p.z-line.z,left=dx*d.z-dz*d.x;
        return left<(road.oneway?-half:0)-BESIDE||left>half+BESIDE?null:dx*d.x+dz*d.z;
      }});
  });
  return out;
}

/** A vehicle this near in time to the car's way would have to brake for it (seconds); slower than this it is waiting (m/s). */
const NEAR=2,MOVING=1.5;
/** Half a car's length (metres). */
const HALF_LENGTH=2.2;

/**
 * Whether the car going over a line now goes in front of someone it must give way to there. `turn`: the way it goes at a side
 * road, where known; turning left, only traffic from the right is in its way.
 */
export function goesInFront(line:GiveWayLine,car:Vehicle,traffic:readonly Vehicle[],turn:'left'|'right'|'ahead'|null):boolean{
  const right={x:-line.dir.z,z:line.dir.x};
  if(line.kind==='side-road'){
    return traffic.some(t=>{
      if(t.speed<MOVING||!line.mains!.some(r=>sampleRoad(r,t.x,t.z).distance<roadHalfWidth(r)+.5))return false;
      const f={x:Math.sin(t.heading),z:-Math.cos(t.heading)},across=f.x*right.x+f.z*right.z,
        // (How far it has to go to the car's way, on roads that meet at a slant too.)
        on=((line.at.x-t.x)*right.x+(line.at.z-t.z)*right.z)/across;
      // (Along the main road, coming to the mouth: from the right it goes left. Not one going on up the side road, nor one
      // whose front is past the lane already: it is gone by the time the car is there.)
      if(Math.abs(across)<.6||on<HALF_LENGTH)return false;
      if(across>0&&(turn==='left'||turn===null))return false;
      // (Nor gone by as the car itself sees it, over the line already turning.)
      const aside={x:Math.cos(car.heading),z:Math.sin(car.heading)},over=f.x*aside.x+f.z*aside.z;
      if(Math.abs(over)>.3&&((car.x-t.x)*aside.x+(car.z-t.z)*aside.z)/over<HALF_LENGTH)return false;
      return (on-HALF_LENGTH)/t.speed<NEAR;
    });
  }
  const c=line.centre!,radius=line.radius!;
  return traffic.some(t=>{
    const out=Math.hypot(t.x-c.x,t.z-c.z),dx=t.x-car.x,dz=t.z-car.z;
    if(line.kind==='roundabout'){
      // Going round it already, from the right: it would be here within NEAR seconds (clockwise, as z is south).
      if(out>radius+1||t.speed<1)return false;
      const arc=(((Math.atan2(line.at.z-c.z,line.at.x-c.x)-Math.atan2(t.z-c.z,t.x-c.x))%(2*Math.PI))+2*Math.PI)%(2*Math.PI)*out;
      return arc>2&&(arc-2*HALF_LENGTH)/t.speed<NEAR;
    }
    if(out<radius+1)return true;
    // Coming on to a mini-roundabout from the right. (Not the car behind the learner's, nor one from the left: it waits.)
    return out<radius+12&&t.speed>1&&((c.x-t.x)*Math.sin(t.heading)-(c.z-t.z)*Math.cos(t.heading))/out>.7&&dx*right.x+dz*right.z>Math.hypot(dx,dz)*.35
      &&Math.cos(t.heading-Math.atan2(line.dir.x,-line.dir.z))<.8;
  });
}
