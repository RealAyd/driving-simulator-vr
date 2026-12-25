import type {Location,Vec2} from '../contracts';
import {roundMinis} from '../world/miniRoundabout';
import {roadHalfWidth,sampleRoad,surfaceAt} from '../world/roadGeometry';
import {dividerOf,laneMiddle,lanesOn} from '../world/roadLanes';
import {drivingView} from '../world/roundabouts';
import {nearBuildings} from '../world/townscape';

/** Going by a car parked at the kerb, a cyclist's middle is no further than this over the middle of a road with traffic both ways
 * (metres): a door's width clear of the car, not on the other side of the road. */
const OVER_MIDDLE=.5;

/** Someone on foot comes no nearer a wall than this (metres). */
const WALL=.35;

/**
 * A scenario's road users with the ways they go in this place, from the paths given them: cars round a mini-roundabout's
 * disc, not over it, where theirs was planned through the middle, and in one lane of a road of several; people only in the open, where theirs, straight across
 * a narrow street, begins or ends inside a shop.
 */
export function ownWays<T extends {body:string;path:Vec2[]}>(place:Location,users:readonly T[]):T[]{
  const minis=drivingView(place).junctions;
  let near:ReturnType<typeof nearBuildings>|null=null;
  return users.map(u=>u.body==='car'?{...u,path:roundMinis(inOneLane(place,u.path),minis)}
    :u.body==='cyclist'?{...u,path:onOwnSide(place,u.path)}
    :u.body==='pedestrian'?{...u,path:inTheOpen(u.path,p=>(near??=nearBuildings(place.buildings))(p,WALL))}:u);
}

/** Half a car across, and the room it leaves to a line beside it (metres); and how much it may move over for each metre driven. */
const HALF=.9,LINE=.05,EASE=1/12;
/** Two lanes this near to being as far off as each other (metres): it keeps to the one it was going to. */
const TIE=.5;
/** A car's path in one lane where the road has several its way, or the line between the two ways is not in the middle: over to the
 * nearest lane where it was across a line (planned in the middle of the road, before the map's lanes were known). */
export function inOneLane(place:Location,path:readonly Vec2[]):Vec2[]{
  const n=path.length,along=[0],unit=path.map((_,i)=>{const a=path[Math.max(0,i-1)]!,b=path[Math.min(n-1,i+1)]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;return {x:(b.x-a.x)/l,z:(b.z-a.z)/l}});
  for(let i=1;i<n;i++)along.push(along[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  // (How far to the left each point must move; none where it is in a lane, or turning.)
  // (Along the very line between two lanes: to the one lane all along it. To the nearest at each point it went from one to the other
  // and back, 3 m to the side, every few metres: Garretts Green 3, East Meadway, and 56 others.)
  let last:{road:string;dir:1|-1;lane:number}|null=null;
  const by=path.map((p,i)=>{
    const id=surfaceAt(place,p.x,p.z)?.roadId,road=place.roads.find(r=>r.id===id),u=unit[i]!;
    if(!road||road.lanes.count<(road.oneway?2:3))return 0;
    const s=sampleRoad(road,p.x,p.z),same=s.direction.x*u.x+s.direction.z*u.z,dir=same>0?1:-1,lanes=lanesOn(road,dir);
    if(Math.abs(same)<.95||lanes<1)return 0;
    const left=-s.lateral*dir,w=road.lanes.width,off=Array.from({length:lanes},(_,k)=>laneMiddle(road,dir,k+1)-left),close=off.reduce((a,b)=>Math.abs(b)<Math.abs(a)?b:a),
      kept=last?.road===road.id&&last.dir===dir?off[last.lane]:undefined,near=kept!==undefined&&Math.abs(kept)<Math.abs(close)+TIE?kept:close;
    const over=!road.oneway&&left-HALF<dividerOf(road)*dir,kerb=left+HALF>roadHalfWidth(road);
    if(!(lanes>1&&Math.abs(near)>w/2-HALF-LINE||over)||kerb)return 0;
    last={road:road.id,dir,lane:off.indexOf(near)};
    return near;
  });
  if(!by.some(Boolean))return [...path];
  // (Eased in before and out after.)
  const move=by.map((v,i)=>{
    let left=Math.max(0,v),right=Math.min(0,v);
    for(let j=i;j>=0&&along[i]!-along[j]!<60;j--){const d=(along[i]!-along[j]!)*EASE;left=Math.max(left,by[j]!-d);right=Math.min(right,by[j]!+d)}
    for(let j=i;j<n&&along[j]!-along[i]!<60;j++){const d=(along[j]!-along[i]!)*EASE;left=Math.max(left,by[j]!-d);right=Math.min(right,by[j]!+d)}
    return left+right;
  });
  // (No further than its wheels stay on the road, where they were on it: round the bend on to a roundabout it was moved on over the island,
  // 16 m of it at Chelmsford 1.)
  const on=(i:number,m:number)=>surfaceAt(place,path[i]!.x+unit[i]!.z*m,path[i]!.z-unit[i]!.x*m)?.kind==='carriageway';
  const most=move.map((m,i)=>{
    const side=Math.sign(m);if(!m||!on(i,side*HALF))return Infinity;
    let k=Math.abs(m);while(k>0&&!on(i,side*(k+HALF)))k=Math.max(0,k-.1);
    return k<Math.abs(m)?k:Infinity;
  });
  if(most.some(k=>k<Infinity))move.forEach((m,i)=>{
    let k=Math.abs(m);for(let j=0;j<n;j++)if(most[j]!<Infinity)k=Math.min(k,most[j]!+Math.abs(along[i]!-along[j]!)*EASE);
    move[i]=Math.sign(m)*k;
  });
  return path.map((p,i)=>move[i]?{x:p.x+unit[i]!.z*move[i]!,z:p.z-unit[i]!.x*move[i]!}:{x:p.x,z:p.z});
}

/** A cyclist's path brought back towards its own side of the road where it is further over the middle than it need be. */
export function onOwnSide(place:Location,path:readonly Vec2[]):Vec2[]{
  return path.map((p,i)=>{
    const a=path[Math.max(0,i-1)]!,b=path[Math.min(path.length-1,i+1)]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1,ux=(b.x-a.x)/l,uz=(b.z-a.z)/l;
    const id=surfaceAt(place,p.x,p.z)?.roadId,road=place.roads.find(r=>r.id===id);
    if(!road||road.oneway||road.lanes.count!==2)return p;
    const s=sampleRoad(road,p.x,p.z),same=s.direction.x*ux+s.direction.z*uz,over=Math.sign(same)*s.lateral;
    // (Along the road, not turning on or off it.)
    if(Math.abs(same)<.95||over<=OVER_MIDDLE)return p;
    const back=(over-OVER_MIDDLE)*Math.sign(same);
    return {x:p.x+s.direction.z*back,z:p.z-s.direction.x*back};
  });
}

/** The longest part of a path that no wall is in the way of. */
export function inTheOpen(path:readonly Vec2[],walled:(p:Vec2)=>boolean):Vec2[]{
  const points=path.flatMap((q,i)=>{
    const p=path[i-1];
    if(!p)return [q];
    const n=Math.max(1,Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.2));
    return Array.from({length:n},(_,k)=>k===n-1?q:{x:p.x+(q.x-p.x)*(k+1)/n,z:p.z+(q.z-p.z)*(k+1)/n});
  }),open=points.map(p=>!walled(p));
  let best=[0,-1] as [number,number];
  for(let i=0;i<open.length;i++){
    if(!open[i])continue;
    const from=i;while(open[i+1])i++;
    if(i-from>best[1]-best[0])best=[from,i];
  }
  // (None to speak of, or nothing in the way: as it was given.)
  if(best[1]-best[0]<10||best[1]-best[0]===points.length-1)return [...path];
  return points.slice(best[0],best[1]+1).filter((p,i,all)=>!i||i===all.length-1||path.includes(p));
}
