import type {Location,Vec2} from '../contracts';
import type {KerbFootprint} from '../world/townscape';
import {pointAtAlong,roadHalfWidth,sampleRoad,surfaceAt} from '../world/roadGeometry';

/** At lights the way is along the middle of the car's lane from this far before the line to this far beyond (metres). It stands with its
 * middle this far before the line, and this near the middle of its lane there and at the line is near enough. */
const LANE_BEFORE=8,LANE_AFTER=1,STANDS=4.7,IN_LANE=.3;
/** Moved over within this many metres for a metre across (its square root for more or less): no bend to brake for. */
const LANE_EASE=22;
/** Where something stands in the way of moving over that gently: within this much of it, one after another, at least this far (metres);
 * last, in the lane only from just behind where it stands. */
const SOONER=[.7,.5,.35,.35],LANE_EASE_LEAST=5,LANE_LATE=5;
/** Room kept to a parked vehicle (metres); a post's or a bollard's own is in its size already (FURNITURE_ROOM), and it is no longer than this. */
const LANE_ROOM=.5,A_POST=1.2;
/** The car's corners, ahead of its middle and to the side (metres). */
const CORNERS=[[1.4,.85],[1.4,-.85],[-1.4,.85],[-1.4,-.85]] as const;
/** Where the way turns by more than this from the point before to the one after (radians) the car cuts the corner: it has this much road on
 * the inside of its middle there (metres), or as much as the way itself has, to within a little. */
const SHARP=.5,INSIDE=1.1,LESS=.05;
/** The turn into a road, or out of it, is taken wider or tighter for it only where the car already points along the road: all of it
 * within the first of these (radians), none from the second. */
const POINTS_ALONG=.35,POINTS_ACROSS=1.2;
/** What the car does next is looked for this far beyond the line (metres): turning right by more than this (radians), it is in the
 * right-hand one of two lanes. */
const NEXT=35,NEXT_RIGHT=.45;

/** On a road of two lanes or more its way the car waits at the lights in a lane, not across the line between two (the owner, 25 December
 * 2026). Coming out of a turn into such a road, or changing lanes along it, it was still moving over at the line; now the way is in the
 * lane by then. Nowhere else does the way change, nor where something stands beside it there. */
export function inLaneAtLights(place:Location,path:Vec2[],beside:ReadonlyArray<Vec2&Partial<KerbFootprint>>=[]):Vec2[]{
  const roads=new Map(place.roads.map(r=>[r.id,r])),s=[0],n=path.length-1;
  for(let i=1;i<=n;i++)s.push(s[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  const turned=(a:Vec2,b:Vec2)=>Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z);
  const way=(i:number):Vec2=>{const a=path[Math.max(0,i-1)]!,b=path[Math.min(n,i+1)]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;return {x:(b.x-a.x)/l,z:(b.z-a.z)/l}};
  // (How far to the left the middle of its lane is from the way: `left` at each of its points near the line, `first` and `last` where it is in its lane
  // from and to; `into` and `out`: within how many metres it moves over before and back after.)
  const lines:Array<{at:number;left:(i:number)=>number;point:(at:number)=>number;from:number;first:number;last:number;dir:Vec2;into:number;out:number;tried:{into:number;out:number};off:boolean}>=[];
  const over=(by:number)=>Math.max(8,LANE_EASE*Math.sqrt(Math.abs(by)));

  for(const group of place.signals)for(const stop of group.stops){
    const road=roads.get(stop.roadId),lanes=!road?0:road.oneway?road.lanes.count:Math.floor(road.lanes.count/2);
    if(!road||lanes<2)continue;
    const p=pointAtAlong(road,stop.along),dir={x:p.direction.x*stop.dir,z:p.direction.z*stop.dir},half=roadHalfWidth(road),width=road.lanes.width;
    const length=road.centreline.reduce((l,q,i,c)=>i?l+Math.hypot(q.x-c[i-1]!.x,q.z-c[i-1]!.z):0,0);
    // (Left of the road's line at the point beside it; before the road begins or after it ends, of its line drawn on from there.)
    const leftOf=(q:Vec2)=>{
      const r=sampleRoad(road,q.x,q.z);
      if(r.along>.01&&r.along<length-.01)return -r.lateral*stop.dir;
      const e=pointAtAlong(road,r.along>.01?length:0);
      return ((q.x-e.x)*e.direction.z-(q.z-e.z)*e.direction.x)*stop.dir;
    };
    // (No sooner in its lane than there is one, but where it stands.)
    const from=Math.max(LANE_LATE,Math.min(LANE_BEFORE,stop.dir>0?stop.along:length-stop.along));
    const on=(q:Vec2)=>(q.x-p.x)*dir.x+(q.z-p.z)*dir.z;
    for(let i=1;i<=n;i++){
      const a=path[i-1]!,b=path[i]!,u=on(a),v=on(b);
      if(u>=0||v<0||Math.hypot(a.x-p.x,a.z-p.z)>half+12)continue;
      const t=-u/(v-u),q={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t},left=(q.x-p.x)*dir.z-(q.z-p.z)*dir.x;
      if(Math.abs(left)>half||Math.abs(turned(dir,way(i)))>POINTS_ALONG)continue;
      const at=s[i-1]!+(s[i]!-s[i-1]!)*t;
      let k=i;while(k<n&&s[k]!<at+NEXT)k++;
      // (0: the middle of the left-hand lane; 1: of the next.)
      const lane=(half-left)/width-.5,between=Math.floor(lane),part=lane-between;
      const mine=Math.max(0,Math.min(lanes-1,part<.3?between:part>.7||turned(way(i),way(k))>NEXT_RIGHT?between+1:between)),middle=half-(mine+.5)*width;
      const point=(at:number)=>{let j=1;while(j<n&&s[j]!<at)j++;const a=path[j-1]!,b=path[j]!,t=Math.max(0,Math.min(1,(at-s[j-1]!)/(s[j]!-s[j-1]!||1)));return middle-leftOf({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t})};
      if(Math.abs(left-middle)<IN_LANE&&Math.abs(point(at-STANDS))<IN_LANE)continue;
      const first=point(at-from),last=point(at+LANE_AFTER);
      lines.push({at,left:j=>middle-leftOf(path[j]!),point,from,first,last,dir,into:over(first),out:over(last),tried:{into:0,out:0},off:false});
    }
  }
  lines.sort((a,b)=>a.at-b.at);
  if(!lines.length)return path;
  const smooth=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)};
  const moved=()=>path.map((p,i)=>{
    const here=s[i]!,set=lines.filter(l=>!l.off),next=set.findIndex(l=>l.at+LANE_AFTER>=here),b=set[next],a=set[next<0?set.length-1:next-1],d=way(i);
    const along=(l:typeof b)=>l?1-smooth((Math.abs(turned(l.dir,d))-POINTS_ALONG)/(POINTS_ACROSS-POINTS_ALONG)):0;
    const from=a?here-a.at-LANE_AFTER:Infinity,to=b?b.at-b.from-here:Infinity;
    // (Two lines close together: over from the one lane's middle to the other's between them.)
    const close=a&&b&&to>0&&from+to<a.out+b.into,t=close?smooth(from/Math.max(.1,from+to)):0;
    const left=b&&to<=0?b.left(i)*along(b):(a?a.last*along(a)*(close?1-t:1-smooth(from/a.out)):0)+(b?b.first*along(b)*(close?t:1-smooth(to/b.into)):0);
    return left?{x:p.x+d.z*left,z:p.z-d.x*left}:p;
  });
  // (Not where it would come nearer to something standing beside the way than the way itself does, and too near.)
  const room=(q:Vec2,d:Vec2)=>Math.min(...beside.filter(c=>Math.hypot(c.x-q.x,c.z-q.z)<7).map(c=>{
    const x=c.x-q.x,z=c.z-q.z,h=c.heading??Math.atan2(d.x,-d.z),fx=Math.sin(h),fz=-Math.cos(h),hl=c.halfLength??2.2,hw=c.halfWidth??.9;
    if(Math.abs(x*d.x+z*d.z)>hl*Math.abs(fx*d.x+fz*d.z)+hw*Math.abs(fx*d.z-fz*d.x)+3)return Infinity;
    return Math.abs(x*d.z-z*d.x)-hl*Math.abs(fx*d.z-fz*d.x)-hw*Math.abs(fx*d.x+fz*d.z)-.9-(hl<A_POST?0:LANE_ROOM);
  }),Infinity);
  // (Nor off the road with a corner of the car where the way itself has it on the road: where the road narrows beyond the line.)
  const off=(q:Vec2,d:Vec2)=>CORNERS.filter(([f,r])=>surfaceAt(place,q.x+d.x*f-d.z*r,q.z+d.z*f+d.x*r)?.kind!=='carriageway').length;
  // (Nor nearer the kerb on the inside of a sharp turn, cut by the car: a hairpin past the line, Tolworth 1.)
  const inside=(q:Vec2,d:Vec2,side:number)=>{let m=.1;while(m<INSIDE+.01&&surfaceAt(place,q.x-d.z*side*m,q.z+d.x*side*m)?.kind==='carriageway')m+=.1;return m};
  for(let again=true;again;){
    again=false;
    const out=moved(),pointing=(i:number):Vec2=>{const a=out[Math.max(0,i-1)]!,b=out[Math.min(n,i+1)]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;return {x:(b.x-a.x)/l,z:(b.z-a.z)/l}};
    for(const l of lines){
      if(l.off)continue;
      const wrong=(from:number,to:number)=>path.some((p,i)=>{
        const at=s[i]!-l.at,q=out[i]!,d=way(i);
        if(at<from||at>to||q===p)return false;
        // (Neither as the way points there nor as it does once moved: by the first alone Loughborough 1's Nottingham Road was given up.)
        const points=pointing(i),now=Math.max(room(q,d),room(q,points));
        if(now<0&&now<room(p,d)-.05||Math.min(off(q,d),off(q,points))>off(p,d))return true;
        const turn=turned(pointing(Math.max(0,i-1)),pointing(Math.min(n,i+1))),side=Math.sign(turn);
        return Math.abs(turn)>SHARP&&inside(q,points,side)<inside(p,d,side)-LESS;
      });
      const sooner=(by:number,k:number|undefined)=>{l.off||=!k;return Math.max(LANE_EASE_LEAST,over(by)*(k??1))};
      const before=wrong(-l.from-l.into,0),after=wrong(0,LANE_AFTER+l.out);
      if(before){if(l.tried.into===SOONER.length-1){l.from=LANE_LATE;l.first=l.point(l.at-l.from)}l.into=sooner(l.first,SOONER[l.tried.into++])}
      if(after)l.out=sooner(l.last,SOONER[l.tried.out++]);
      again||=before||after;
    }
    if(!again)return out;
  }
  return path;
}
