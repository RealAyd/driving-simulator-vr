import {forwardFromHeading,rightFromHeading,type Location,type Road,type Vec2} from '../contracts';
import {roadHalfWidth,roadsNear,sampleRoad,surfaceAt} from '../world/roadGeometry';
import {dividerOf} from '../world/roadLanes';
import {linesAlong} from '../world/junctionControls';
import {layoutRoundabouts} from '../world/roundaboutLayout';
import type {KerbFootprint} from '../world/townscape';

/** Half the learner's car across, and half its length (metres). */
export const HALF=.875;
const LONG=2.05;
/** Room kept beside it (metres): to a kerb, and to one at a corner; to the middle line or a hatched island; to an island's
 * bollard or post; to something parked (what kerbClear.test.ts takes to be out of its way, and a little more). */
export const KERB=.25;
const CORNER=.1,LINE=.1,BOLLARD=.3,PARKED=.5;
const BOLLARD_RADIUS=.17;
/** Moved across by at most this much for each metre driven: no swerve, and no bend to brake for. */
const EASE=1/12;
/** Past a vehicle parked on its left the car may be out over the middle line as far as leaves PASS between the two, from ALONGSIDE
 * before to as far after, eased by at most PASS_EASE for each metre driven (as routePath.ts plans it; metres). */
const PASS=.65,ALONGSIDE=4,PASS_EASE=1/16;
/** Half the length of the smallest vehicle (metres): anything shorter is a post or a bollard on the road (streetFurniture, plan.ts). */
export const VEHICLE=1.2;
/** Into another road at more than this (radians) within TURN metres, the car crosses lines and lanes as it must; the ground
 * between the two is at most ACROSS wide. */
const TURNING=.5,TURN=6,ACROSS=30;
/** Up to where it stands at a line it is still on its own side, though it turns from there: this far back from the line to this far
 * (metres, to its middle). */
const STANDS=1.5,STRAIGHT=14;
/** Along its road and not yet turning out of it: within 11 degrees (cosine), a little more than it waits at (stopLines.ts). */
const STILL=.98;
/** The furthest over a corner is looked for room (metres). */
const OVER=2;

/** The road driven along at a point: how far right of its middle the car is, and its direction, as driven. */
interface On{road:Road;way:1|-1;off:number;across:number;/** How far right of its middle the line between the two ways is. */middle:number;along:number;dir:Vec2;same:number}

/**
 * The way with the whole car in its lane: off the kerb, the middle line, a hatched island and its bollard, wherever a route's
 * own `shifts`, or a road mapped as one line where it was two, take its line too far over (the owner, 25 December 2026:
 * "Learner Car on the divider line"). Past something parked it still goes out as far as it needs, and into another road it
 * turns as planned. Where it fits as it is, nothing moves.
 */
export function inLane(place:Location,path:Vec2[],parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>=[]):Vec2[]{
  const n=path.length;
  if(n<3)return path;
  const cum=[0];for(let i=1;i<n;i++)cum.push(cum[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  const ahead=path.map((_,i)=>{const a=path[Math.max(0,i-1)]!,b=path[Math.min(n-1,i+1)]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;return {x:(b.x-a.x)/l,z:(b.z-a.z)/l}});
  // (Not one crossed or turned out of.)
  const roads=path.map((p,i)=>{
    const f=ahead[i]!;let on:On|null=null;
    for(const road of roadsNear(place.roads,p.x,p.z)){
      const s=sampleRoad(road,p.x,p.z),same=s.direction.x*f.x+s.direction.z*f.z,k=same>0?1:-1;
      if(s.distance>roadHalfWidth(road)+.6||Math.abs(same)<.94||(on&&on.off<=s.distance))continue;
      on={road,way:k,off:s.distance,across:k*s.lateral,middle:-k*dividerOf(road),along:s.along,dir:{x:s.direction.x*k,z:s.direction.z*k},same:Math.abs(same)};
    }
    return on;
  });
  const lines=linesAlong(place),beforeLine=(on:On)=>!!lines.get(on.road.id)?.some(l=>l.dir===on.way&&(l.along-on.along)*l.dir>STANDS&&(l.along-on.along)*l.dir<STRAIGHT);
  // (Whether the way leaves this road, or came into it, within TURN: between two roads it is on neither, and round a sharp bend
  // for a moment on none, then on the same one again.)
  const turned=(i:number,way:1|-1)=>{
    const {road,dir:d}=roads[i]!;
    for(let j=i+way,left=Infinity;j>=0&&j<n;j+=way){
      const far=Math.abs(cum[j]!-cum[i]!),o=roads[j],by=o?Math.atan2(d.x*o.dir.z-d.z*o.dir.x,d.x*o.dir.x+d.z*o.dir.z):0;
      if(o&&(o.road===road||Math.abs(by)<=TURNING))left=Infinity;
      else if(o)return by;
      else left=Math.min(left,far);
      if(Math.min(left,far)>TURN||far-left>ACROSS)return 0;
    }
    return 0;
  };
  // (Waiting in the road to turn right out of it, the car is still straight, on its own side.)
  const turning=(i:number)=>!!turned(i,-1)||(by=>!!by&&!(by>0&&roads[i]!.same>=STILL))(turned(i,1));
  const {splitters,bollards}=layoutRoundabouts(place),small=(c:Partial<KerbFootprint>)=>(c.halfLength??VEHICLE)<VEHICLE;
  const posts=[...bollards.map(b=>({...b.at,radius:BOLLARD_RADIUS})),...parked.filter(small).map(c=>({x:c.x,z:c.z,radius:Math.max(c.halfWidth??0,c.halfLength??0)}))],vehicles=parked.filter(c=>!small(c));
  // How far to the right the car must move at each point at least, and may at most (metres; negative: to the left).
  // (`line`: for the middle line, which gives way to all the rest.)
  const least=new Array<number>(n).fill(-Infinity),most=new Array<number>(n).fill(Infinity),line=new Array<number>(n).fill(Infinity),out=new Array<number>(n).fill(-Infinity),hatched=new Array<boolean>(n).fill(false);
  path.forEach((p,i)=>{
    const f=ahead[i]!,r={x:-f.z,z:f.x};
    for(const b of posts){
      const dx=b.x-p.x,dz=b.z-p.z,along=dx*f.x+dz*f.z,across=dx*r.x+dz*r.z;
      if(Math.abs(along)>LONG+.3||Math.abs(across)>2.5)continue;
      if(across>0)most[i]=Math.min(most[i]!,across-b.radius-BOLLARD-HALF);
      else least[i]=Math.max(least[i]!,across+b.radius+BOLLARD+HALF);
    }
    // Over a pavement, as at a corner cut short, or a roundabout's island: as little to one side as has the whole car off it.
    const kind=(u:number,v:number)=>surfaceAt(place,p.x+f.x*u+r.x*v,p.z+f.z*u+r.z*v)?.kind;
    const fits=(v:number)=>kind(0,v)==='carriageway'&&[-LONG*.8,0,LONG*.8].every(u=>[-HALF,0,HALF].every(w=>{const k=kind(u,v+w);return k!=='pavement'&&k!=='island'}));
    if(!fits(0)&&(kind(0,0)||roads[i]))for(let k=1;k<=OVER*10;k++){
      if(fits(k/10)){least[i]=Math.max(least[i]!,k/10+CORNER);break}
      if(fits(-k/10)){most[i]=Math.min(most[i]!,-k/10-CORNER);break}
    }
    const on=roads[i];
    if(!on)return;
    const {road,across}=on,half=roadHalfWidth(road);
    // (A kerb only where the carriageway ends there: not where another road joins or runs beside.)
    const kerb=(side:1|-1,room:number)=>kind(0,side*(room+.3))!=='carriageway';
    const left=half+across,right=half-across;
    if(left<HALF+KERB+2&&kerb(-1,left))least[i]=Math.max(least[i]!,HALF+KERB-left);
    if(right<HALF+KERB+2&&kerb(1,right))most[i]=Math.min(most[i]!,right-HALF-KERB);
    if(road.oneway||road.lanes.count<2)return;
    const island=splitters.find(s=>s.road===road&&(on.along-s.noseAlong)*(on.along-s.tailAlong)<=0);
    hatched[i]=!!island;
    if(island||beforeLine(on)||!turning(i))line[i]=on.middle-across-(island?island.width/2*(1-(on.along-island.noseAlong)/(island.tailAlong-island.noseAlong)):0)-HALF-LINE;
  });
  const wanted=path.map((_,i)=>least[i]!>1e-3||most[i]!<-1e-3||line[i]!<-1e-3);
  if(!wanted.some(Boolean))return path;
  // Something parked: kept clear of on both sides, and out over the middle line for it only as far as it needs.
  if(vehicles.length)path.forEach((p,i)=>{
    let near=false;
    for(let k=i;k>=0&&cum[i]!-cum[k]!<30&&!near;k--)near=wanted[k]!;
    for(let k=i;k<n&&cum[k]!-cum[i]!<30&&!near;k++)near=wanted[k]!;
    if(!near)return;
    const f=ahead[i]!,r={x:-f.z,z:f.x};let left=Infinity,right=Infinity;
    for(const c of vehicles){
      const dx=c.x-p.x,dz=c.z-p.z,along=dx*f.x+dz*f.z,across=dx*r.x+dz*r.z;
      if(Math.abs(along)>ALONGSIDE+LONG+4||Math.abs(across)>5)continue;
      const h=c.heading===undefined?f:forwardFromHeading(c.heading),s=c.heading===undefined?r:rightFromHeading(c.heading),hw=c.halfWidth??.9,hl=c.halfLength??2.2;
      const wide=hl*Math.abs(h.x*r.x+h.z*r.z)+hw*Math.abs(s.x*r.x+s.z*r.z),long=hl*Math.abs(h.x*f.x+h.z*f.z)+hw*Math.abs(s.x*f.x+s.z*f.z),gap=Math.abs(across)-wide-HALF;
      if(Math.abs(along)<long+LONG){if(across<0)left=Math.min(left,gap);else right=Math.min(right,gap)}
      if(across<0&&Math.abs(along)<long+LONG+ALONGSIDE)out[i]=Math.max(out[i]!,PASS-gap);
    }
    if(left<Infinity)least[i]=Math.max(least[i]!,Math.min(0,PARKED-left));
    if(right<Infinity)most[i]=Math.min(most[i]!,Math.max(0,right-PARKED));
  });
  // As little as fits every point (no room for both sides: the middle of what there is), eased in before and out after. Where
  // the way itself moves across its road it may be held back by as much: the car then stays where it is.
  for(let i=0;i<n;i++)if(least[i]!>most[i]!)least[i]=most[i]=(least[i]!+most[i]!)/2;
  const step=path.map((_,i)=>{
    const a=roads[i-1],b=roads[i],own=a&&b&&a.road===b.road?b.across-a.across:0,ease=i?(cum[i]!-cum[i-1]!)*EASE:0;
    return {up:Math.max(0,-own)+ease,down:Math.max(0,own)+ease};
  });
  const outer=(i:number,j:number,own:number)=>{out[i]=Math.max(out[i]!,out[j]!-own+(cum[Math.max(i,j)]!-cum[Math.min(i,j)]!)*(EASE-PASS_EASE))};
  for(let i=1;i<n;i++)outer(i,i-1,step[i]!.down);
  for(let i=n-2;i>=0;i--)outer(i,i+1,step[i+1]!.up);
  path.forEach((_,i)=>{if(!hatched[i])line[i]=Math.max(line[i]!,out[i]!)});
  for(let i=1;i<n;i++){least[i]=Math.max(least[i]!,least[i-1]!-step[i]!.down);for(const m of [most,line])m[i]=Math.min(m[i]!,m[i-1]!+step[i]!.up)}
  for(let i=n-2;i>=0;i--){least[i]=Math.max(least[i]!,least[i+1]!-step[i+1]!.up);for(const m of [most,line])m[i]=Math.min(m[i]!,m[i+1]!+step[i+1]!.down)}
  return path.map((p,i)=>{
    const a=least[i]!,b=most[i]!,over=a>b?(a+b)/2:Math.max(a,Math.min(b,line[i]!,0));
    return Math.abs(over)<1e-3?p:{x:p.x-ahead[i]!.z*over,z:p.z+ahead[i]!.x*over};
  });
}
