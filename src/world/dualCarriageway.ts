import type {Location,Vec2} from '../contracts';
import {insidePolygon,pavementWidthAt,pointAtAlong,roadHalfWidth,sampleRoad} from './roadGeometry';
import {roundaboutRings} from './roundabouts';

/** How far apart (centreline to centreline, metres) the two halves of a dual carriageway can be. */
const MEDIAN_REACH=25;
const STEP=6;

/**
 * Dual carriageways: the map draws each half as a one-way road, each given pavements both sides, so the two inner
 * pavements met in the middle as a pale paved strip down the road (the owner's report, Basildon, Cranes Farm Road: "a
 * sky blue cast dividing the route"). A real one has a central reservation there (grass, a kerbed island), not a
 * footway: where a one-way road has the other half (one-way the other way) close on its right, it has no pavement on
 * that side, and the profile says how far it is to the middle of the gap (buildWorld draws it raised, with a kerb).
 * Not a roundabout's ring, one-way all round: its two sides run opposite ways too, and got raised strips across the
 * island, their grass and kerbs fighting with the island's own (dark jagged patches: Oban, Argyll Square).
 * Call once per location, before it is built.
 */
export function centralReservations(location:Location):void{
  const ring=new Set(roundaboutRings(location).flatMap(g=>[...g.roads]));
  const oneway=location.roads.filter(r=>r.oneway&&!ring.has(r)&&r.centreline.length>=2);
  const length=(r:typeof oneway[number])=>r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i]!.x,p.z-r.centreline[i]!.z),0);
  for(const road of oneway){
    if(road.pavementWidth<=0)continue;
    const L=length(road),half=roadHalfWidth(road);
    const profile:Array<{along:number;left:number;right:number;reservation?:number}>=[];
    let any=false;
    for(let along=0;;along=Math.min(L,along+STEP)){
      const p=pointAtAlong(road,along);
      let gap=Infinity;
      for(const o of oneway){
        if(o===road)continue;
        const s=sampleRoad(o,p.x,p.z);
        // The other way, on this one's right (both keep left, so each has the other on its right).
        if(s.distance<MEDIAN_REACH&&s.distance>half&&s.lateral>0&&p.direction.x*s.direction.x+p.direction.z*s.direction.z<-.7)gap=Math.min(gap,s.distance-half-roadHalfWidth(o));
      }
      const median=gap<Infinity;
      any||=median;
      profile.push({along,left:pavementWidthAt(road,along,-1),right:median?0:pavementWidthAt(road,along,1),...(median?{reservation:Math.max(0,gap/2)}:{})});
      if(along>=L)break;
    }
    if(any)road.pavementProfile=profile;
  }
}

/** Whether a point is on a roundabout's island, or between the two halves of a dual carriageway (once `centralReservations` has
 * found those): no garden is there, nor a garden's fence. */
export function inTheMiddle(location:Location):(p:Vec2)=>boolean{
  const boxed=(line:readonly Vec2[],m:number)=>({x0:Math.min(...line.map(p=>p.x))-m,x1:Math.max(...line.map(p=>p.x))+m,z0:Math.min(...line.map(p=>p.z))-m,z1:Math.max(...line.map(p=>p.z))+m});
  const rings=roundaboutRings(location).map(({line})=>({line,...boxed(line,0)})),halves=location.roads.filter(r=>r.pavementProfile?.some(f=>f.reservation)).map(road=>({road,half:roadHalfWidth(road),...boxed(road.centreline,MEDIAN_REACH)}));
  const near=(p:Vec2,b:ReturnType<typeof boxed>)=>p.x>b.x0&&p.x<b.x1&&p.z>b.z0&&p.z<b.z1;
  return p=>rings.some(r=>near(p,r)&&insidePolygon(p,r.line))||halves.some(h=>{
    if(!near(p,h))return false;
    const s=sampleRoad(h.road,p.x,p.z),f=h.road.pavementProfile!.reduce((a,b)=>Math.abs(b.along-s.along)<Math.abs(a.along-s.along)?b:a);
    // (Beside it, not beyond its end.)
    return !!f.reservation&&s.lateral>h.half&&s.lateral<h.half+f.reservation+.1&&s.distance<=Math.abs(s.lateral)+.05;
  });
}
