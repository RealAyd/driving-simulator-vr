// The cars parked just past a junction where a drive among everyday traffic went wrong: with room for one beside them, whoever comes round them holds up the
// road into it. A centre has dozens parked like that (Leicester Wigston 3: 65 along its way) and next to none matters, so no set is refused for having them:
// only a drive tells. judge.mjs names them in the fault; build.mjs takes them away and drives the same set once more.
import {cumOf,project} from '../draft/lib.mjs';

/** So far past the junction at the most, so far ahead of where the car stood and so little behind it, and so near its way (metres). */
const PAST=60,AHEAD=60,BEHIND=5,BESIDE=5;
/** Beside it there is room for two that meet from this on (metres, from its side to the far kerb). */
const ROOM=5.2;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

/** `place`, `kerb`: loadScene's; `G`: src/world/roadGeometry.ts; `path`: the car's way; `spot`: where it stood. Each: {x,z,road}, as kerbClear.json has places. */
export function parkedPast(place,kerb,G,path,spot){
  const cum=cumOf(path),here=project(path,cum,spot).s,out=[];
  for(const k of kerb){
    const on=project(path,cum,k);if(on.d>BESIDE||on.s<here-BEHIND||on.s>here+AHEAD)continue;
    let road=null,off=Infinity;for(const r of G.roadsNear(place.roads,k.x,k.z)){const d=G.sampleRoad(r,k.x,k.z).distance;if(d<off){off=d;road=r}}
    if(!road||road.oneway||G.roadHalfWidth(road)+off-k.halfWidth>=ROOM)continue;
    // (A junction: where another road touches this one, on the car's way before the parked car.)
    const joins=place.roads.filter(r=>r!==road).flatMap(r=>[r.centreline[0],r.centreline.at(-1)]).concat([road.centreline[0],road.centreline.at(-1)].filter(p=>place.roads.some(r=>r!==road&&r.centreline.some(q=>gap(p,q)<1)))).filter(p=>gap(p,k)<PAST&&G.sampleRoad(road,p.x,p.z).distance<1);
    if(joins.some(p=>{const q=project(path,cum,p);return q.d<8&&on.s>q.s&&on.s-q.s<PAST}))out.push({x:Math.round(k.x*10)/10,z:Math.round(k.z*10)/10,road:road.name??'a road without a name'});
  }
  return out;
}
/** Where a fault of a drive with traffic was, by its words. */
export const spotOf=text=>{const m=/\((-?[\d.]+), (-?[\d.]+)\)/.exec(text);return m?{x:+m[1],z:+m[2]}:null};
export const sayParked=l=>`${l.length===1?'a car':`${l.length} cars`} parked just past a junction on ${l[0].road}, with room for one beside`;
