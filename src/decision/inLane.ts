import {forwardFromHeading,rightFromHeading,type Location,type Road,type Vec2} from '../contracts';
import {nearRoad,roadHalfWidth,roadsNear,sampleRoad,surfaceAt} from '../world/roadGeometry';
import {dividerOf} from '../world/roadLanes';
import {linesAlong} from '../world/junctionControls';
import {layoutRoundabouts} from '../world/roundaboutLayout';
import {Spots} from '../world/spots';
import type {KerbFootprint} from '../world/townscape';

/** Half the learner's car across, and half its length (metres). */
export const HALF=.875;
const LONG=2.05;
/** Room kept beside it (metres): to a kerb, and to one at a corner; to the middle line or a hatched island; to a post on the
 * road; to an island's bollard (.3, and what the front corner loses coming off a roundabout, still turning: 18 of the 19 passed
 * nearer were there); to something parked (what kerbClear.test.ts takes to be out of its way, and a little more). */
export const KERB=.25;
const CORNER=.1,LINE=.1,POST=.34,BOLLARD=.46,PARKED=.5;
const BOLLARD_RADIUS=.17;
/** Moved across by at most this much for each metre driven: no swerve, and no bend to brake for. */
const EASE=1/12;
/** Where that is too gentle to get from one thing to keep clear of to the next, up to this many times as steep, this near there (metres). */
const STEEP=3,STEEP_NEAR=8;
/** Looked at again once moved, this many times at most, for the kerbs, bollards and posts: moved over, the car also points another way. */
const LOOKS=3;
/** Past a vehicle parked on its left the car may be out over the middle line as far as leaves PASS between the two, from ALONGSIDE
 * before to as far after, eased by at most PASS_EASE for each metre driven (as routePath.ts plans it; metres). */
const PASS=.65,ALONGSIDE=4,PASS_EASE=1/16;
/** Half the length of the smallest vehicle (metres): anything shorter is a post or a bollard on the road (streetFurniture, plan.ts). */
export const VEHICLE=1.2;
/** Into another road at more than this (radians) within TURN metres, the car crosses lines and lanes as it must; the ground
 * between the two is at most ACROSS wide. */
const TURNING=.5,TURN=6,ACROSS=30;
/** A left turn of less than this (radians) crosses no line. */
const GENTLE=.9;
/** Up to where it stands at a line it is still on its own side, though it turns from there: this far back from the line to this far
 * (metres, to its middle). */
const STANDS=1.5,STRAIGHT=14;
/** Along its road and not yet turning out of it: within 11 degrees (cosine), a little more than it waits at (stopLines.ts). */
const STILL=.98;
/** The furthest over a corner is looked for room (metres). */
const OVER=2;
/** The way is looked at this often at least (metres): planned, a straight road has a point every 8 or 9 m, and a bollard, a kerb's
 * corner or a street a little narrower for a stretch lay between two. A point put in is kept only where the way bends by more than FLAT there. */
const CLOSE=1.5,FLAT=.01;
/** A keep-left bollard is passed on its left by whoever goes along its road, either way: within this of its direction (cosine). */
const PASSED=.7;

/** The road driven along at a point: how far right of its middle the car is, and its direction, as driven. */
interface On{road:Road;way:1|-1;off:number;across:number;/** How far right of its middle the line between the two ways is. */middle:number;along:number;dir:Vec2;same:number;
  /** Whether the whole car is well within this road there, away from any roundabout: nothing else need be looked for under it. */
  within:boolean}

/**
 * The way with the whole car in its lane: off the kerb, the middle line, a hatched island and its bollard, wherever a route's
 * own `shifts`, or a road mapped as one line where it was two, take its line too far over (the owner, 25 December 2026:
 * "Learner Car on the divider line"). Past something parked it still goes out as far as it needs, and into another road it
 * turns as planned. Where it fits as it is, nothing moves.
 */
export function inLane(place:Location,path:Vec2[],parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>=[]):Vec2[]{
  if(path.length<3)return path;
  // (`from`: where each point of the way as it came is among the closer ones.)
  const close:Vec2[]=[path[0]!],from=[0];
  for(let i=1;i<path.length;i++){
    const a=path[i-1]!,b=path[i]!,k=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/CLOSE-1e-6));
    for(let j=1;j<k;j++)close.push({x:a.x+(b.x-a.x)*j/k,z:a.z+(b.z-a.z)*j/k});
    close.push(b);from.push(close.length-1);
  }
  let way=close;const seen:Seen=new Map();
  for(let k=0;k<LOOKS;k++){const next=kept(place,way,parked,seen,k>0);if(next===way)break;way=next}
  if(way===close)return path;
  const out=[way[0]!];
  const between=(a:number,b:number):void=>{
    const p=way[a]!,q=way[b]!,l=Math.hypot(q.x-p.x,q.z-p.z)||1;let far=FLAT,at=0;
    for(let i=a+1;i<b;i++){const d=Math.abs((way[i]!.x-p.x)*(q.z-p.z)-(way[i]!.z-p.z)*(q.x-p.x))/l;if(d>far){far=d;at=i}}
    if(at){between(a,at);between(at,b)}else out.push(q);
  };
  for(let i=1;i<from.length;i++)between(from[i-1]!,from[i]!);
  return out;
}

/** What stands on the road and what is parked, by where it is: near each point of the way only those near it are looked at. Kept for
 * the lists it is made from: a way is looked over several times with the same ones. */
interface Post extends Vec2{radius:number;travel?:Vec2}
interface Stood{posts:Spots<Post>;/** No post further off than this has anything to do with the car at a place (metres). */reach:number;vehicles:Spots<Vec2&Partial<KerbFootprint>>|null}
const stood=new WeakMap<object,WeakMap<object,Stood>>();
/** Nor any vehicle further off than this (metres; `kept` looks at those 10 along and 5 across). */
const VEHICLES=12;
function standing(bollards:ReturnType<typeof layoutRoundabouts>['bollards'],parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>):Stood{
  const by=stood.get(bollards)??stood.set(bollards,new WeakMap()).get(bollards)!,had=by.get(parked);
  if(had)return had;
  const small=(c:Partial<KerbFootprint>)=>(c.halfLength??VEHICLE)<VEHICLE;
  // (A bollard has a post of its own among what is on the road: that is the bollard, with the side it is passed on.)
  const itself=(c:Vec2)=>bollards.some(b=>Math.hypot(b.at.x-c.x,b.at.z-c.z)<.5);
  const vehicles=parked.filter(c=>!small(c)),posts:Post[]=[...bollards.map(b=>({...b.at,radius:BOLLARD_RADIUS,travel:b.travel})),
    ...parked.filter(c=>small(c)&&!itself(c)).map(c=>({x:c.x,z:c.z,radius:Math.max(c.halfWidth??0,c.halfLength??0)}))];
  const reach=posts.reduce((n,b)=>Math.max(n,b.radius),0)+LONG+Math.max(BOLLARD,POST)+2.6,all={posts:new Spots(reach,posts),reach,vehicles:vehicles.length?new Spots(VEHICLES,vehicles):null};
  by.set(parked,all);
  return all;
}

/** What is beside each point looked at (the same again while it and its direction are): the road, and how far the kerbs have the car move. */
type Seen=Map<Vec2,{f:Vec2;on:On|null;least:number;most:number}>;

/** The way kept in its lane at each of its points (the same way where it fits as it is). */
function kept(place:Location,path:Vec2[],parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>,seen:Seen,again:boolean):Vec2[]{
  const n=path.length;
  const cum=[0];for(let i=1;i<n;i++)cum.push(cum[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  const ahead=path.map((_,i)=>{const a=path[Math.max(0,i-1)]!,b=path[Math.min(n-1,i+1)]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;return {x:(b.x-a.x)/l,z:(b.z-a.z)/l}});
  const {splitters,bollards,islands}=layoutRoundabouts(place);
  // (Not one crossed or turned out of.)
  const known=path.map((p,i)=>{const k=seen.get(p),f=ahead[i]!;return k&&k.f.x===f.x&&k.f.z===f.z?k:null});
  const roads=path.map((p,i)=>{
    if(known[i])return known[i].on;
    const f=ahead[i]!;let on:On|null=null;
    for(const road of roadsNear(place.roads,p.x,p.z)){
      // (Its box, a hair wider: most roads near by are nowhere under the car.)
      if(!nearRoad(road,p.x,p.z,roadHalfWidth(road)+.601))continue;
      const s=sampleRoad(road,p.x,p.z),same=s.direction.x*f.x+s.direction.z*f.z,k=same>0?1:-1;
      if(s.distance>roadHalfWidth(road)+.6||Math.abs(same)<.94||(on&&on.off<=s.distance))continue;
      const within=s.distance+HALF+LONG*(Math.sqrt(Math.max(0,1-same*same))+.1)<roadHalfWidth(road)&&!islands.some(l=>Math.hypot(l.centre.x-p.x,l.centre.z-p.z)<60);
      on={road,way:k,off:s.distance,across:k*s.lateral,middle:-k*dividerOf(road),along:s.along,dir:{x:s.direction.x*k,z:s.direction.z*k},same:Math.abs(same),within};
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
  // (Joining a road by a gentle left, or leaving one, as by a slip road, the car is on the left all the way: Loughborough 2, Meadow Lane.)
  const across=(by:number,way:1|-1)=>!!by&&!(way*by<0&&Math.abs(by)<GENTLE);
  const turning=(i:number)=>across(turned(i,-1),-1)||(by=>across(by,1)&&!(by>0&&roads[i]!.same>=STILL))(turned(i,1));
  const {posts,reach,vehicles}=standing(bollards,parked);
  // How far to the right the car must move at each point at least, and may at most (metres; negative: to the left).
  // (`line`: for the middle line, which gives way to all the rest.)
  const least=new Array<number>(n).fill(-Infinity),most=new Array<number>(n).fill(Infinity),line=new Array<number>(n).fill(Infinity),out=new Array<number>(n).fill(-Infinity),beside=new Array<number>(n).fill(-Infinity),hatched=new Array<boolean>(n).fill(false);
  path.forEach((p,i)=>{
    const f=ahead[i]!,r={x:-f.z,z:f.x},on=roads[i]??null;
    if(known[i]){least[i]=known[i].least;most[i]=known[i].most}
    else{
      // Over a pavement, as at a corner cut short, or a roundabout's island: as little to one side as has the whole car off it.
      const kind=(u:number,v:number)=>surfaceAt(place,p.x+f.x*u+r.x*v,p.z+f.z*u+r.z*v)?.kind;
      const fits=(v:number)=>kind(0,v)==='carriageway'&&[-LONG*.8,0,LONG*.8].every(u=>[-HALF,0,HALF].every(w=>{const k=kind(u,v+w);return k!=='pavement'&&k!=='island'}));
      // (As far to either side: towards the middle of its road.)
      const sides=on&&on.across>0?[-1,1]:[1,-1];
      if(!on?.within&&!fits(0)&&(kind(0,0)||on))for(let k=1;k<=OVER*10;k++){
        const side=sides.find(q=>fits(q*k/10));
        if(!side)continue;
        if(side>0)least[i]=k/10+CORNER;else most[i]=-k/10-CORNER;
        break;
      }
      if(on){
        const {road,across}=on,half=roadHalfWidth(road);
        // (A kerb only where the carriageway ends there: not where another road joins or runs beside.)
        const kerb=(side:1|-1,room:number)=>kind(0,side*(room+.3))!=='carriageway';
        const left=half+across,right=half-across;
        if(left<HALF+KERB+2&&kerb(-1,left))least[i]=Math.max(least[i]!,HALF+KERB-left);
        if(right<HALF+KERB+2&&kerb(1,right))most[i]=Math.min(most[i]!,right-HALF-KERB);
      }
      seen.set(p,{f,on,least:least[i]!,most:most[i]!});
    }
    posts.near(p,reach,b=>{
      const dx=b.x-p.x,dz=b.z-p.z,along=dx*f.x+dz*f.z,across=dx*r.x+dz*r.z,room=b.travel?BOLLARD:POST;
      if(Math.abs(along)>LONG+b.radius+room||Math.abs(across)>2.5)return false;
      // (On the wrong side of a keep-left bollard, or through it: round the right side of it, not further over.)
      if(across>0||(b.travel&&Math.abs(b.travel.x*f.x+b.travel.z*f.z)>PASSED))most[i]=Math.min(most[i]!,across-b.radius-room-HALF);
      else least[i]=Math.max(least[i]!,across+b.radius+room+HALF);
      return false;
    });
    if(!on||again)return;
    const {road,across}=on;
    if(road.oneway||road.lanes.count<2)return;
    const island=splitters.find(s=>s.road===road&&(on.along-s.noseAlong)*(on.along-s.tailAlong)<=0);
    hatched[i]=!!island;
    if(island||beforeLine(on)||!turning(i))line[i]=on.middle-across-(island?island.width/2*(1-(on.along-island.noseAlong)/(island.tailAlong-island.noseAlong)):0)-HALF-LINE;
  });
  const wanted=path.map((_,i)=>least[i]!>1e-3||most[i]!<-1e-3||line[i]!<-1e-3);
  if(!wanted.some(Boolean))return path;
  // Something parked: kept clear of on both sides, and out over the middle line for it only as far as it needs.
  if(vehicles)path.forEach((p,i)=>{
    let near=false;
    for(let k=i;k>=0&&cum[i]!-cum[k]!<30&&!near;k--)near=wanted[k]!;
    for(let k=i;k<n&&cum[k]!-cum[i]!<30&&!near;k++)near=wanted[k]!;
    if(!near)return;
    const f=ahead[i]!,r={x:-f.z,z:f.x};let left=Infinity,right=Infinity;
    vehicles.near(p,VEHICLES,c=>{
      const dx=c.x-p.x,dz=c.z-p.z,along=dx*f.x+dz*f.z,across=dx*r.x+dz*r.z;
      if(Math.abs(along)>LONG+8||Math.abs(across)>5)return false;
      const h=c.heading===undefined?f:forwardFromHeading(c.heading),s=c.heading===undefined?r:rightFromHeading(c.heading),hw=c.halfWidth??.9,hl=c.halfLength??2.2;
      const wide=hl*Math.abs(h.x*r.x+h.z*r.z)+hw*Math.abs(s.x*r.x+s.z*r.z),long=hl*Math.abs(h.x*f.x+h.z*f.z)+hw*Math.abs(s.x*f.x+s.z*f.z),gap=Math.abs(across)-wide-HALF;
      if(Math.abs(along)<long+LONG){if(across<0){left=Math.min(left,gap);beside[i]=Math.max(beside[i]!,PASS-gap)}else right=Math.min(right,gap)}
      return false;
    });
    if(left<Infinity)least[i]=Math.max(least[i]!,Math.min(0,PARKED-left));
    if(right<Infinity)most[i]=Math.min(most[i]!,Math.max(0,right-PARKED));
  });
  // (As far over the road as when alongside, from a little before to a little after: not as measured from further off, turned away.)
  beside.forEach((b,j)=>{
    if(b===-Infinity)return;
    for(const way of [-1,1])for(let i=way<0?j:j+1;i>=0&&i<n&&Math.abs(cum[i]!-cum[j]!)<=ALONGSIDE;i+=way){
      const a=roads[i],o=roads[j];out[i]=Math.max(out[i]!,b-(a&&o&&a.road===o.road?a.across-o.across:0));
    }
  });
  // As little as fits every point (no room for both sides: the middle of what there is), eased in before and out after. Where
  // the way itself moves across its road it may be held back by as much: the car then stays where it is.
  for(let i=0;i<n;i++)if(least[i]!>most[i]!)least[i]=most[i]=(least[i]!+most[i]!)/2;
  const own=path.map((_,i)=>{const a=roads[i-1],b=roads[i];return a&&b&&a.road===b.road?b.across-a.across:0});
  const steep=new Array<number>(n).fill(1),step=(i:number)=>{const ease=i?(cum[i]!-cum[i-1]!)*EASE*steep[i]!:0;return {up:Math.max(0,-own[i]!)+ease,down:Math.max(0,own[i]!)+ease}};
  const outer=(i:number,j:number,by:number)=>{out[i]=Math.max(out[i]!,out[j]!-by+(cum[Math.max(i,j)]!-cum[Math.min(i,j)]!)*(EASE-PASS_EASE))};
  for(let i=1;i<n;i++)outer(i,i-1,step(i).down);
  for(let i=n-2;i>=0;i--)outer(i,i+1,step(i+1).up);
  path.forEach((_,i)=>{if(!hatched[i])line[i]=Math.max(line[i]!,out[i]!)});
  const spread=(least:number[],mosts:number[][])=>{
    for(let i=1;i<n;i++){const s=step(i);least[i]=Math.max(least[i]!,least[i-1]!-s.down);for(const m of mosts)m[i]=Math.min(m[i]!,m[i-1]!+s.up)}
    for(let i=n-2;i>=0;i--){const s=step(i+1);least[i]=Math.max(least[i]!,least[i+1]!-s.up);for(const m of mosts)m[i]=Math.min(m[i]!,m[i+1]!+s.down)}
  };
  const need=[...least],may=[...most];
  spread(least,[most]);
  for(let k=2;k<=STEEP&&least.some((a,i)=>a>most[i]!+.01);k++){
    const tight=least.flatMap((a,i)=>a>most[i]!+.01?[cum[i]!]:[]);let t=0;
    for(let i=0;i<n;i++){while(t<tight.length-1&&tight[t]!<cum[i]!-STEEP_NEAR)t++;if(Math.abs(tight[t]!-cum[i]!)<=STEEP_NEAR)steep[i]=k}
    for(let i=0;i<n;i++){least[i]=need[i]!;most[i]=may[i]!}
    spread(least,[most]);
  }
  spread([...least],[line]);
  return path.map((p,i)=>{
    const a=least[i]!,b=most[i]!,over=a>b?(a+b)/2:Math.max(a,Math.min(b,line[i]!,0));
    return Math.abs(over)<1e-3?p:{x:p.x-ahead[i]!.z*over,z:p.z+ahead[i]!.x*over};
  });
}
