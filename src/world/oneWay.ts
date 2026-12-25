import type {Location,Road,Vec2} from '../contracts';
import {nearRoad,pointAtAlong,roadHalfWidth,roadsNear,sampleRoad} from './roadGeometry';
import {roadLength} from './roadParts';
import {meeting,straightOn} from './roadRun';
import {meetsRing,roundaboutRings} from './roundabouts';

/**
 * Where a one-way street begins and where it ends: "one way" is signed at the one, "no entry" at the other, facing whoever would
 * drive in there. Only where the map is sure: a street or a slip road of its own, at least LONG metres of it on over the map's cuts,
 * that comes to a road somebody could turn into it from. Not a roundabout, nor the ways in and out of one beside each other, nor
 * the halves of a dual carriageway (keep left stands there), nor a car park's lanes or a corner cut off within a junction.
 */
export interface OneWayEnd{road:Road;
  /** The end its traffic comes out at (no entry), else the one it goes in at. */
  out:boolean}
const LONG=40,LINK=70;
/** Its other half runs the other way no further off than this (metres), or this where they have different names. */
const BESIDE=30,NAMED=12,OPPOSITE=-.8;

export function oneWayEnds(location:Location):OneWayEnd[]{
  const oneWays=location.roads.filter(r=>r.oneway),rings=roundaboutRings(location),round=new Set(rings.flatMap(g=>[...g.roads])),ends:OneWayEnd[]=[];
  if(!oneWays.length)return ends;
  /** Whether the other half of a two-way road runs beside it at a place. */
  const halved=(road:Road,p:Vec2,d:Vec2)=>oneWays.some(o=>{
    if(o===road||round.has(o)||!nearRoad(o,p.x,p.z,BESIDE))return false;
    const s=sampleRoad(o,p.x,p.z),far=o.name&&road.name&&o.name!==road.name?NAMED:BESIDE;
    return s.distance<far&&s.direction.x*d.x+s.direction.z*d.z<OPPOSITE;
  });
  for(const road of oneWays){
    if(round.has(road)||/^(service|track|parking|driving-test-centre)/.test(road.id))continue;
    const length=roadLength(road);
    for(const out of [true,false]){
      const end=pointAtAlong(road,out?length:0),d=end.direction;
      // (It goes on: another one-way piece takes its traffic, or brings it, whichever way that bends where nothing else meets it.)
      const others=meeting(location,road,out),goesOn=(o:{road:Road;atEnd:boolean})=>o.road.oneway&&o.atEnd!==out;
      const on=straightOn(location,road,out);
      if(on&&goesOn(on)||others.length===1&&goesOn(others[0]!))continue;
      // Somebody can come to it: on a two-way road, or on one-way ones both to and past it.
      const crossing=roadsNear(location.roads,end.x,end.z).filter(o=>o!==road&&!others.some(q=>q.road===o)&&sampleRoad(o,end.x,end.z).distance<roadHalfWidth(o)+1);
      const mini=location.junctions.some(j=>Math.hypot(j.position.x-end.x,j.position.z-end.z)<=j.radius+2);
      if(!mini&&!crossing.length&&!others.some(o=>!o.road.oneway||o.atEnd))continue;
      if(rings.some(g=>meetsRing(g,end)))continue;
      // How much of it there is, back over the map's cuts, and whether its other half is beside it there.
      let far=length,r=road,twin=[0,.25,.5,1].some(k=>{const p=pointAtAlong(road,out?length-k*Math.min(length,40):k*Math.min(length,40));return halved(road,p,p.direction)});
      for(let k=0;k<6&&far<LINK&&!twin;k++){
        const next=straightOn(location,r,!out);
        if(!next||!next.road.oneway||next.atEnd!==out||round.has(next.road))break;
        r=next.road;far+=roadLength(r);
        const p=pointAtAlong(r,roadLength(r)/2);twin=halved(r,p,p.direction);
      }
      if(twin||far<(/-link/.test(road.id)||!road.name?LINK:LONG))continue;
      // (Two of them side by side the same way are one road: its own lanes parted by an island.)
      if(oneWays.some(o=>o!==road&&!others.some(q=>q.road===o)&&nearRoad(o,end.x,end.z,9)&&(s=>s.distance<9&&s.direction.x*d.x+s.direction.z*d.z>.95&&s.along>5&&s.along<roadLength(o)-5)(sampleRoad(o,end.x,end.z))))continue;
      ends.push({road,out});
    }
  }
  return ends;
}
