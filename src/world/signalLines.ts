import type {Location,Road,SignalGroup,SignalStop,Vec2} from '../contracts';
import {nearRoad,onOtherCarriageway,pointAtAlong,roadHalfWidth,roadsChanged,roadsNear,sampleRoad} from './roadGeometry';

/**
 * One stop line for each way in at traffic lights. The map gives the lights a point each (or none: 10 m back from the junction)
 * and the people's crossing another, so a lane had two lines, or its only stop beyond the crossing, with the cars waiting on it.
 * As on a real road (Traffic Signs Manual, chapter 6) everybody stops at one line, the first a driver comes to, clear of the
 * crossing's studs, and nothing is painted beyond it. The stops themselves are put there: the paint (signalLights.ts), the poles,
 * the traffic, the learner's car and the marking all go by them.
 */

/** The middle of the line is this far before the studs (metres): 1.7 m clear of the paint, on a bend too. */
const BEFORE_STUDS=2;
/** A stop is for a crossing this far beyond it, or this far before it (metres, along the road). */
const BEYOND=12,BEFORE=25;
/** With this much from the crossing to the next line (metres) a car can wait there clear of it: at a crossing with lights of its
 * own, both lines stay. */
const CAR_ROOM=5.5;
/** Stops this close together on one way in are one (metres): along a street, and at a junction (the map often has one each side of
 * its middle). */
const SAME=8,TOGETHER=12;

interface Spot{road:Road;along:number;dir:1|-1}
const length=(r:Road)=>r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i]!.x,p.z-r.centreline[i]!.z),0);
const place=(s:Spot):{at:Vec2;dir:Vec2}=>{const p=pointAtAlong(s.road,s.along);return {at:{x:p.x,z:p.z},dir:{x:p.direction.x*s.dir,z:p.direction.z*s.dir}}};
const along=(a:Vec2,b:Vec2)=>a.x*b.x+a.z*b.z;

/** The road carried on the way traffic came from, at the end of a piece of it: the one that joins there and runs straight on. */
function before(location:Location,s:Spot):Spot|null{
  const end=s.dir>0?s.road.centreline[0]!:s.road.centreline.at(-1)!,here=place({...s,along:s.dir>0?0:length(s.road)}).dir;
  let best:{spot:Spot;straight:number}|null=null;
  for(const road of location.roads){
    if(road===s.road||road.level!==s.road.level)continue;
    for(const dir of [1,-1] as const){
      if(road.oneway&&dir<0)continue;
      const last=dir>0?road.centreline.at(-1)!:road.centreline[0]!;
      if(Math.hypot(last.x-end.x,last.z-end.z)>.5)continue;
      const spot:Spot={road,along:dir>0?length(road):0,dir},straight=along(place(spot).dir,here)+(road.name===s.road.name?.1:0);
      if(straight>.85&&(!best||straight>best.straight))best={spot,straight};
    }
  }
  return best?.spot??null;
}

/** `metres` further back from a spot, on to the piece of road before it where this one is too short (or at its end). */
function back(location:Location,s:Spot,metres:number):Spot{
  let at=s,left=metres;
  for(let k=0;k<4;k++){
    const room=at.dir>0?at.along:length(at.road)-at.along;
    if(left<=room-.5)return {...at,along:at.along-at.dir*left};
    const prev=before(location,at);
    if(!prev)return {...at,along:at.dir>0?Math.min(.5,at.along):Math.max(length(at.road)-.5,at.along)};
    left-=room;at=prev;
  }
  return at;
}

/** How far `to` is ahead of a line going its way (metres), when it is on the same way in; null when it is not. */
function ahead(line:Spot,to:Spot):number|null{
  // (Along one road, however it bends in between: Stoke, Newcastle Road.)
  if(line.road===to.road&&line.dir===to.dir&&Math.abs(to.along-line.along)<=BEFORE)return (to.along-line.along)*line.dir;
  const a=place(line),b=place(to);
  if(along(a.dir,b.dir)<.8)return null;
  const x=b.at.x-a.at.x,z=b.at.z-a.at.z,on=x*a.dir.x+z*a.dir.z,off=Math.abs(x*a.dir.z-z*a.dir.x);
  return off>3+Math.abs(on)*.12||line.road.level!==to.road.level?null:on;
}

/** Puts the stops of a place's lights where their one line is, and leaves the crossings of those sets without lines of their own. Once
 * a place, before it is built (a second time changes nothing). */
export function oneStopLine(location:Location):void{
  const roads=new Map(location.roads.map(r=>[r.id,r])),byId=new Map(location.crossings.map(c=>[c.id,c]));
  for(const group of location.signals)group.stops=lined(location,{...group,stops:eachWay(location,group,roads)},roads,byId);
  // Two sets side by side, with a crossing in both: the way in belongs to the one whose line comes first.
  const all=location.signals.flatMap(group=>group.stops.map(stop=>({group,stop,at:{road:roads.get(stop.roadId)!,along:stop.along,dir:stop.dir} as Spot})));
  for(const [i,s] of all.entries()){
    const first=all.find((o,k)=>{if(o.group===s.group)return false;const by=ahead(o.at,s.at);return by!==null&&by<SAME&&(by>.01||Math.abs(by)<=.01&&k<i)});
    if(first)s.group.stops=s.group.stops.filter(q=>q!==s.stop);
  }
  location.signals=location.signals.filter(g=>g.stops.length>0);
  for(const g of location.signals)if(g.kind==='crossing'&&!g.studs)studded(location,g,roads);
  roadsChanged(location);
}

/** Studs at least this far apart (metres), and this far where there is room; a line belongs to the other way's this far on at most. */
const STUDS=2.4,STUDS_WIDE=3.2,PAIR=18;
/** Lights in mid-road are for people crossing: where the map has no crossing at them, its studs go between the two ways' lines, or
 * beyond the only one. Lines with no room between them (the map had both ways' lights at one point) are drawn back to make it. */
function studded(location:Location,group:SignalGroup,roads:ReadonlyMap<string,Road>):void{
  const spot=(s:SignalStop):Spot=>({road:roads.get(s.roadId)!,along:s.along,dir:s.dir}),out:NonNullable<SignalGroup['studs']>=[],done=new Set<SignalStop>();
  for(const s of group.stops){
    if(done.has(s))continue;
    const here=place(spot(s));
    if(location.crossings.some(c=>{const road=roads.get(c.roadId);if(c.kind!=='signal'||!road)return false;const q=pointAtAlong(road,c.along),x=q.x-here.at.x,z=q.z-here.at.z,on=x*here.dir.x+z*here.dir.z;return on>-3&&on<14&&Math.abs(x*here.dir.z-z*here.dir.x)<roadHalfWidth(roads.get(s.roadId)!)+1}))continue;
    const gap=(o:SignalStop)=>{const q=place(spot(o));if(along(q.dir,here.dir)>-.8)return null;const x=q.at.x-here.at.x,z=q.at.z-here.at.z,on=x*here.dir.x+z*here.dir.z;return Math.abs(x*here.dir.z-z*here.dir.x)<4&&on>-PAIR/2&&on<PAIR?on:null};
    const other=group.stops.filter(o=>!done.has(o)&&gap(o)!==null).sort((a,b)=>Math.abs(gap(a)!)-Math.abs(gap(b)!))[0];
    done.add(s);if(other)done.add(other);
    let between=other?gap(other)!:0;
    if(other&&between<2*BEFORE_STUDS+STUDS){
      const more=(BETWEEN-between)/2;
      for(const q of [s,other]){const to=back(location,spot(q),more);q.mapped??=[{roadId:q.roadId,along:q.along}];q.roadId=to.road.id;q.along=to.along}
      between=BETWEEN;
    }
    // (Forward from the line, on to the next piece of the road where this one ends: that way is back for traffic coming the other way.)
    const line=spot(s),width=other?Math.max(STUDS,Math.min(STUDS_WIDE,between-2*BEFORE_STUDS)):STUDS_WIDE,middle=back(location,{...line,dir:line.dir>0?-1:1},other?between/2:BEFORE_STUDS+width/2);
    out.push({roadId:middle.road.id,along:middle.along,width});
  }
  if(out.length)group.studs=out;
}

/** Zig-zags at lights in mid-road: so many marks of 2 m back from each line (the law has 2 to 18), clear of the cars parked beyond. */
const MARKS=4,MARK=2,FROM_LINE=.3;
/** One mark: which (from the line), its ends, and where along its road it is. */
export interface ZigzagMark{mark:number;a:Vec2;b:Vec2;roadId:string;along:number}
/** The zig-zags on the way to each line at lights in mid-road (none at a junction's): along both kerbs and the middle. They end
 * before a junction. */
export function lightZigzags(location:Location):Array<{id:string;stop:SignalStop;level:number;marks:ZigzagMark[]}>{
  const roads=new Map(location.roads.map(r=>[r.id,r])),meet=meetings(location);
  return location.signals.filter(g=>g.kind==='crossing').flatMap(g=>g.stops.flatMap((stop,i)=>{
    const road=roads.get(stop.roadId);if(!road||!stop.line)return [];
    const marks:ZigzagMark[]=[],from:Spot={road,along:stop.along,dir:stop.dir};
    for(let m=0;m<MARKS;m++){
      const ends=[0,1].map(k=>back(location,from,FROM_LINE+(m+k)*MARK)),[p,q]=ends.map(place) as [ReturnType<typeof place>,ReturnType<typeof place>],half=roadHalfWidth(ends[1]!.road);
      // (No further where another road comes in, or this one ends.)
      if(Math.hypot(p.at.x-q.at.x,p.at.z-q.at.z)<MARK*.8||meet.some(j=>Math.hypot(j.x-q.at.x,j.z-q.at.z)<half+2))break;
      const middles=ends[1]!.road.oneway?Array.from({length:ends[1]!.road.lanes.count-1},(_,k)=>-half+(k+1)*ends[1]!.road.lanes.width):[0];
      for(const line of [-half+.35,...middles,half-.35]){
        const w=(middles.includes(line)?.15:.25)*(m%2?1:-1),to=({at,dir}:typeof p,off:number):Vec2=>({x:at.x-dir.z*off,z:at.z+dir.x*off}),a=to(p,line+w),b=to(q,line-w);
        if(!onOtherCarriageway(location,(a.x+b.x)/2,(a.z+b.z)/2,ends[1]!.road.id,.3)||same(ends[1]!.road,location,(a.x+b.x)/2,(a.z+b.z)/2))marks.push({mark:m,a,b,roadId:ends[1]!.road.id,along:(ends[0]!.road===ends[1]!.road?(ends[0]!.along+ends[1]!.along)/2:ends[1]!.along)});
      }
    }
    return marks.length?[{id:`${g.id}-${i}`,stop,level:road.level,marks}]:[];
  }));
}
/** On the next piece of the same road, that is, not on another. */
const same=(road:Road,location:Location,x:number,z:number)=>!!road.name&&roadsNear(location.roads,x,z).every(o=>o===road||o.name===road.name||sampleRoad(o,x,z).distance>roadHalfWidth(o)+.3);

/** Two stops at one place are for the two ways along a road (metres); a junction is looked for this far from a stop, or this far where
 * people cross at it; and of two junctions the stop is for the one nearer by this much. Two ways' stops
 * this close are one set of lights; a junction of the set is looked for this far ahead. */
const ONE_PLACE=1.5,JUNCTION=30,OUT=20,NEARER=3,BESIDE=12,AHEAD=35;
/** Where the map has no crossing at the lights, people cross between the two lines, this far apart (metres). */
const BETWEEN=7;
/** The ends of roads where another road meets them, or three or more ends come together. */
const known=new WeakMap<Location['roads'],Vec2[]>();
function meetings(location:Location):Vec2[]{
  let out=known.get(location.roads);
  if(out)return out;
  const key=(p:Vec2)=>`${Math.round(p.x*2)}|${Math.round(p.z*2)}`,count=new Map<string,number>(),ends=location.roads.flatMap(road=>[road.centreline[0]!,road.centreline.at(-1)!].map(p=>({road,p})));
  for(const {p} of ends)count.set(key(p),(count.get(key(p))??0)+1);
  // (One road parting into its two carriageways is no junction.)
  const parts=(p:Vec2)=>{const at=ends.filter(e=>key(e.p)===key(p)).map(e=>e.road);return at.length===3&&at.filter(r=>r.oneway).length===2&&at.every(r=>r.name===at[0]!.name)};
  out=ends.filter(({road,p})=>(count.get(key(p))!>2&&!parts(p))||roadsNear(location.roads,p.x,p.z).some(o=>{
    if(o===road||o.level!==road.level)return false;
    const s=sampleRoad(o,p.x,p.z);return s.distance<.5&&s.along>3&&s.along<length(o)-3;
  })).map(e=>e.p);
  known.set(location.roads,out);
  return out;
}
/**
 * The map often marks the lights at a point of a road without saying for which way. At a junction that put a light on the traffic
 * leaving it too, its back to the learner before the learner's own: none is there on a road. And on a street away from any
 * junction it sometimes says one way only: people cross there, and the other way has its lights too.
 */
function eachWay(location:Location,group:SignalGroup,roads:ReadonlyMap<string,Road>):SignalStop[]{
  const meet=meetings(location),crossings=location.crossings.filter(c=>c.kind==='signal');
  const nearest=(s:SignalStop,way:1|-1)=>{
    const {at,dir}=place({road:roads.get(s.roadId)!,along:s.along,dir:s.dir});let least=Infinity;
    for(const p of meet){const x=p.x-at.x,z=p.z-at.z,on=(x*dir.x+z*dir.z)*way,off=Math.abs(x*dir.z-z*dir.x);if(on>0&&off<4+on*.3)least=Math.min(least,Math.hypot(x,z))}
    return least;
  };
  const crossed=(s:SignalStop)=>crossings.some(c=>c.roadId===s.roadId&&Math.abs(c.along-s.along)<9);
  const two=(s:SignalStop)=>!!roads.get(s.roadId)&&!roads.get(s.roadId)!.oneway;
  // Where the roads of the set itself meet. A stop close beyond there going away, with one coming in beside it, is for traffic let go
  // already, though the map has the two at points of their own, each side of the people's crossing.
  const own=[...new Set(group.stops.flatMap(s=>roads.get(s.roadId)??[]))],off=(p:Vec2,q:Vec2)=>Math.hypot(p.x-q.x,p.z-q.z);
  const joins=own.flatMap(a=>[a.centreline[0]!,a.centreline.at(-1)!].filter(e=>own.some(b=>b!==a&&b.level===a.level&&nearRoad(b,e.x,e.z,2)&&sampleRoad(b,e.x,e.z).distance<2)));
  const leaving=(s:SignalStop)=>{
    if(!two(s)||!group.stops.some(o=>o.roadId===s.roadId&&o.dir!==s.dir&&Math.abs(o.along-s.along)<BESIDE))return false;
    const {at,dir}=place({road:roads.get(s.roadId)!,along:s.along,dir:s.dir}),join=joins.reduce<Vec2|null>((a,b)=>a&&off(a,at)<=off(b,at)?a:b,null),near=join?off(join,at):Infinity;
    // (Not where another of the set's junctions is ahead: a slip road can end just behind the line of the main one. Llanelli, Goodmayes.)
    if(joins.some(j=>{const d=off(j,at);return d<AHEAD&&(j.x-at.x)*dir.x+(j.z-at.z)*dir.z>.3*d}))return false;
    return near<(crossed(s)?OUT:JUNCTION)&&(join!.x-at.x)*dir.x+(join!.z-at.z)*dir.z<-.3*near;
  };
  if(group.kind==='junction')return group.stops.filter(s=>{
    if(leaving(s))return false;
    if(!two(s)||!group.stops.some(o=>o.roadId===s.roadId&&o.dir!==s.dir&&Math.abs(o.along-s.along)<ONE_PLACE))return true;
    // (The junction is where the set's lights are: a slip road's end nearer by is not it.)
    const {at,dir}=place({road:roads.get(s.roadId)!,along:s.along,dir:s.dir});
    if((group.position.x-at.x)*dir.x+(group.position.z-at.z)*dir.z>-3)return true;
    const behind=nearest(s,-1);
    // (Nor at a crossing just out of the junction; further on, the crossing's lights are its own.)
    return !(behind<(crossed(s)?OUT:JUNCTION)&&nearest(s,1)>behind+NEARER);
  });
  return group.stops.flatMap(s=>{
    if(!two(s)||crossed(s)||nearest(s,1)<JUNCTION||nearest(s,-1)<JUNCTION||group.stops.some(o=>o.dir!==s.dir&&o.roadId===s.roadId))return [s];
    const here=place({road:roads.get(s.roadId)!,along:s.along,dir:s.dir});
    // (Its other way is mapped at a point of its own, on this road or the next piece of it.)
    if(group.stops.some(o=>{const r=roads.get(o.roadId);if(!r||o===s)return false;const q=place({road:r,along:o.along,dir:o.dir});return along(q.dir,here.dir)<-.8&&Math.hypot(q.at.x-here.at.x,q.at.z-here.at.z)<40}))return [s];
    const other=Math.max(.6,Math.min(length(roads.get(s.roadId)!)-.6,s.along+s.dir*BETWEEN));
    return [s,{roadId:s.roadId,along:other,dir:s.dir>0?-1:1,line:true,mapped:[]} satisfies SignalStop];
  });
}

function lined(location:Location,group:SignalGroup,roads:ReadonlyMap<string,Road>,crossings:ReadonlyMap<string,Location['crossings'][number]>):SignalStop[]{
  const stops=group.stops.flatMap(stop=>{const road=roads.get(stop.roadId);return road?[{stop,at:{road,along:stop.along,dir:stop.dir} as Spot,line:stop.line}]:[]});
  // Where the junction is: the ends of the roads its stops stand near (a big one has several; none: the middle of the set).
  const ends=stops.flatMap(({at})=>{const long=length(at.road),left=at.dir>0?long-at.along:at.along;return left<BEFORE?[place({...at,along:at.dir>0?long:0}).at]:[]});
  for(const id of group.crossings){
    const c=crossings.get(id),road=c&&roads.get(c.roadId);
    if(!c||!road||c.kind!=='signal')continue;
    c.line=false;
    for(const dir of [1,-1] as const){
      if(road.oneway&&dir<0)continue;
      const middle:Spot={road,along:c.along,dir},line=back(location,middle,c.width/2+BEFORE_STUDS),far=c.width+BEFORE_STUDS;
      const near=stops.flatMap(s=>{const by=ahead(line,s.at);return by===null?[]:[{s,by}]});
      const beyond=near.filter(({by})=>by>.01&&by<(group.kind==='crossing'?far+CAR_ROOM:BEFORE));
      for(const {s} of beyond){s.at=line;s.line=true}
      if(beyond.length||near.some(({by})=>by<=.01&&by>-BEYOND))continue;
      // (No stop for it that way. Coming from the junction, none is wanted: its lights have let that traffic go. Going to it, or at a
      // crossing on its own, the traffic has to stop.)
      const p=place(middle),off=(q:Vec2)=>Math.hypot(q.x-p.at.x,q.z-p.at.z);
      const to=ends.reduce<Vec2>((a,b)=>off(b)<off(a)?b:a,ends[0]??group.position);
      if(group.kind==='junction'&&along(p.dir,{x:to.x-p.at.x,z:to.z-p.at.z})<=0)continue;
      stops.push({stop:{roadId:road.id,along:c.along,dir,line:true,mapped:[]},at:line,line:true});
    }
  }
  // The first of those close together on one way in stands for them all.
  const same=group.kind==='crossing'?SAME:TOGETHER,kept=new Map<(typeof stops)[number],Array<{roadId:string;along:number}>>();
  const first=(s:(typeof stops)[number])=>{
    let to=s;
    for(let k=0;k<4;k++){const next=stops.find((o,i)=>{const by=o===to?null:ahead(o.at,to.at);return by!==null&&by<same&&(by>.01||Math.abs(by)<=.01&&i<stops.indexOf(to))});if(!next)break;to=next}
    return to;
  };
  for(const s of stops)if(first(s)===s)kept.set(s,[]);
  for(const s of stops){
    const to=first(s),{roadId,along}=s.stop;
    if(to!==s||s.at.road.id!==roadId||Math.abs(s.at.along-along)>.01)(kept.get(to)??[]).push(...s.stop.mapped??[{roadId,along}]);
    else if(s.stop.mapped)kept.get(to)?.push(...s.stop.mapped);
  }
  return [...kept].map(([s,mapped])=>({roadId:s.at.road.id,along:s.at.along,dir:s.at.dir,line:s.line,...(mapped.length||s.stop.mapped?{mapped}:{})}));
}

/** Whether lights stand at an end of a road: a stop is within reach of there, where the map has it. */
export const lightsAtEnd=(location:Location,road:Road,atEnd:boolean,dir?:1|-1):boolean=>{
  const end=atEnd?length(road):0;
  return location.signals.some(g=>g.stops.some(s=>(dir===undefined||s.dir===dir)&&(s.mapped??[s]).some(p=>p.roadId===road.id&&Math.abs(p.along-end)<25)));
};
