import type {Location,Road,SignalGroup,SignalStop,Vec2} from '../contracts';
import {nearRoad,pointAtAlong,roadsNear,sampleRoad,roadsChanged} from './roadGeometry';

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
  for(const group of location.signals){
    const {joins,mains}=group.kind==='junction'?junctionsOf(location,group,roads):{joins:[],mains:[]};
    group.stops=lined(location,{...group,stops:eachWay(location,group,roads,mains,joins)},roads,byId,mains,joins);
  }
  // Two sets side by side, with a crossing in both: the way in belongs to the one whose line comes first.
  const all=location.signals.flatMap(group=>group.stops.map(stop=>({group,stop,at:{road:roads.get(stop.roadId)!,along:stop.along,dir:stop.dir} as Spot})));
  for(const [i,s] of all.entries()){
    const first=all.find((o,k)=>{if(o.group===s.group)return false;const by=ahead(o.at,s.at);return by!==null&&by<SAME&&(by>.01||Math.abs(by)<=.01&&k<i)});
    if(first)s.group.stops=s.group.stops.filter(q=>q!==s.stop);
  }
  location.signals=location.signals.filter(g=>g.stops.length>0);
  roadsChanged(location);
}

/** Two stops at one place are for the two ways along a road (metres); a junction is looked for this far from a stop, or this far where
 * people cross at it; and of two junctions the stop is for the one nearer by this much. Two ways' stops
 * this close are one set of lights; a junction of the set is looked for this far ahead; and with less than
 * this from the middle of one road to the middle of the next, a car has no room to wait between them; a slip road is no longer than that,
 * and its other end this near the junction whose corner it cuts; the two halves of one road come together within this; and stopped less
 * than this past the middle of a junction, a car still stands in it. */
const ONE_PLACE=1.5,JUNCTION=30,OUT=32,NEARER=3,BESIDE=12,AHEAD=35,NO_ROOM=20,SLIP=90,CORNER=60,HALVES=12,STANDS=10;
/** Where the map has no crossing at the lights, people cross between the two lines, this far apart (metres). */
const BETWEEN=7;
/** The ends of roads where another road meets them, or three or more ends come together. */
const known=new WeakMap<Location['roads'],Vec2[]>();
function meetings(location:Location):Vec2[]{
  let out=known.get(location.roads);
  if(out)return out;
  const key=(p:Vec2)=>`${Math.round(p.x*2)}|${Math.round(p.z*2)}`,meet=new Map<string,Road[]>(),ends=location.roads.flatMap(road=>[road.centreline[0]!,road.centreline.at(-1)!].map(p=>({road,p})));
  for(const {road,p} of ends){const k=key(p),at=meet.get(k);if(at)at.push(road);else meet.set(k,[road])}
  // (One road parting into its two carriageways is no junction.)
  const parts=(at:readonly Road[])=>at.length===3&&at.filter(r=>r.oneway).length===2&&at.every(r=>r.name===at[0]!.name);
  out=ends.filter(({road,p})=>{const at=meet.get(key(p))!;return at.length>2&&!parts(at)||roadsNear(location.roads,p.x,p.z).some(o=>{
    if(o===road||o.level!==road.level)return false;
    const s=sampleRoad(o,p.x,p.z);return s.distance<.5&&s.along>3&&s.along<length(o)-3;
  })}).map(e=>e.p);
  known.set(location.roads,out);
  return out;
}
const apart=(p:Vec2,q:Vec2)=>Math.hypot(p.x-q.x,p.z-q.z);
/** The junctions a set of lights is for: where its roads meet one another. */
function junctionsOf(location:Location,group:SignalGroup,roads:ReadonlyMap<string,Road>):{joins:Vec2[];mains:Vec2[]}{
  const own=[...new Set(group.stops.flatMap(s=>roads.get(s.roadId)??[]))],off=apart;
  const joins=own.flatMap(a=>[a.centreline[0]!,a.centreline.at(-1)!].filter(e=>own.some(b=>b!==a&&b.level===a.level&&nearRoad(b,e.x,e.z,2)&&sampleRoad(b,e.x,e.z).distance<2)));
  // Those where nothing meets the street but slip roads (one way, no longer than `SLIP`, cutting the corner of another of these places,
  // and not on across it) are not where anybody waits: neither the junction a stop is for, nor the one its traffic has come out of.
  const slip=(j:Vec2)=>{
    const arms=location.roads.filter(w=>nearRoad(w,j.x,j.z,1)&&sampleRoad(w,j.x,j.z).distance<1).flatMap(w=>{
      const s=sampleRoad(w,j.x,j.z).along,long=length(w);
      return [...(s>3?[-1]:[]),...(s<long-3?[1]:[])].map(way=>{const p=pointAtAlong(w,Math.max(0,Math.min(long,s+way*10))),d=off(p,j)||1;return {w,x:(p.x-j.x)/d,z:(p.z-j.z)/d}});
    });
    const straight=(a:{x:number;z:number},b:{x:number;z:number})=>a.x*b.x+a.z*b.z<-.8,side=arms.filter(a=>a.w.oneway&&!arms.some(b=>b!==a&&b.w.oneway&&straight(a,b)));
    // (It joins the street nearly in line: it goes on only where another one-way road takes it on. And the street runs straight
    // on past it. Grantham, Barrowby Road; King's Lynn, Scania Way.)
    const street=arms.filter(a=>!side.includes(a));
    if(!side.length||street.length!==2||street[0]!.x*street[1]!.x+street[0]!.z*street[1]!.z>-.6)return false;
    return side.every(({w})=>{
      const first=w.centreline[0]!,last=w.centreline.at(-1)!,from=off(first,j)>off(last,j),e=from?first:last;
      if(length(w)>=SLIP||off(e,j)<=3||!joins.some(o=>off(o,j)>3&&off(o,e)<CORNER))return false;
      // (Nor one half of a road that comes in and goes out on two: its other half joins the same street. Sale, School Road; Bromley, Tweedy Road.)
      return !location.roads.some(o=>{
        if(o===w||!o.oneway||o.level!==w.level||length(o)>=SLIP)return false;
        const near=from?o.centreline.at(-1)!:o.centreline[0]!,far=from?o.centreline[0]!:o.centreline.at(-1)!;
        return off(near,e)<HALVES&&off(far,j)>3&&joins.some(q=>off(q,far)<1)&&street.some(a=>nearRoad(a.w,far.x,far.z,2)&&sampleRoad(a.w,far.x,far.z).distance<2);
      });
    });
  };
  const once=joins.filter((j,i)=>joins.findIndex(o=>off(o,j)<1)===i);
  return {joins:once,mains:once.filter(j=>!slip(j))};
}
/** Whether whoever stops there still stands in a junction of the set, where the lights before it let them on: nobody stops there. (People
 * cross while those are red. Sheffield, Middlewood Road; Grantham, Manthorpe Road.) */
function stillIn(s:Pick<SignalStop,'roadId'|'along'|'dir'>,joins:readonly Vec2[],stops:readonly SignalStop[],roads:ReadonlyMap<string,Road>):boolean{
  const road=roads.get(s.roadId)!,{at,dir}=place({road,along:s.along,dir:s.dir}),behind=(p:Vec2,far:number)=>{const x=at.x-p.x,z=at.z-p.z,d=Math.hypot(x,z);return d>.5&&d<far&&x*dir.x+z*dir.z>.8*d};
  const from=joins.find(j=>behind(j,STANDS)&&nearRoad(road,j.x,j.z,2)&&sampleRoad(road,j.x,j.z).distance<2);
  return !!from&&stops.some(o=>{
    const w=o!==s&&roads.get(o.roadId);if(!w)return false;
    const q=place({road:w,along:o.along,dir:o.dir});
    return along(q.dir,dir)>.7&&behind(q.at,STANDS+AHEAD)&&(from.x-q.at.x)*dir.x+(from.z-q.at.z)*dir.z>0&&Math.abs((q.at.x-at.x)*dir.z-(q.at.z-at.z)*dir.x)<8;
  });
}
/**
 * The map often marks the lights at a point of a road without saying for which way. At a junction that put a light on the traffic
 * leaving it too, its back to the learner before the learner's own: none is there on a road. And on a street away from any
 * junction it sometimes says one way only: people cross there, and the other way has its lights too.
 */
function eachWay(location:Location,group:SignalGroup,roads:ReadonlyMap<string,Road>,mains:readonly Vec2[],joins:readonly Vec2[]):SignalStop[]{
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
  const off=apart;
  const leaving=(s:SignalStop)=>{
    // (Or with only the one going out on the map, where people cross: the one coming in is put there, `lined`.)
    if(!two(s)||!crossed(s)&&!group.stops.some(o=>o.roadId===s.roadId&&o.dir!==s.dir&&Math.abs(o.along-s.along)<BESIDE))return false;
    const {at,dir}=place({road:roads.get(s.roadId)!,along:s.along,dir:s.dir}),join=mains.reduce<Vec2|null>((a,b)=>a&&off(a,at)<=off(b,at)?a:b,null),near=join?off(join,at):Infinity;
    // (Not where another of the set's junctions is ahead: a slip road can end just behind the line of the main one.
    // Llanelli, Goodmayes. One street cut in two on the map is no junction.)
    if(mains.some(j=>{const d=off(j,at);return d<AHEAD&&meet.some(m=>off(m,j)<1)&&(j.x-at.x)*dir.x+(j.z-at.z)*dir.z>.3*d}))return false;
    return near<(crossed(s)?OUT:JUNCTION)&&(join!.x-at.x)*dir.x+(join!.z-at.z)*dir.z<-.3*near;
  };
  // Between the two halves of a dual carriageway, or two streets side by side, there is no room to wait: who gets there was let on by
  // the lights before. (Not where those are missing, and the road runs straight on to here.)
  const between=(s:SignalStop)=>{
    if(!two(s)||crossed(s))return false;
    const road=roads.get(s.roadId)!,{dir}=place({road,along:s.along,dir:s.dir});
    const on=mains.flatMap(p=>{if(!nearRoad(road,p.x,p.z,2))return [];const q=sampleRoad(road,p.x,p.z);return q.distance<2?[{p,on:(q.along-s.along)*s.dir}]:[]}).sort((a,b)=>a.on-b.on);
    const last=on.filter(j=>j.on<=0).at(-1),next=on.find(j=>j.on>0);
    if(!last||!next||next.on-last.on>=NO_ROOM)return false;
    const behind=(p:Vec2)=>{const x=last.p.x-p.x,z=last.p.z-p.z,d=Math.hypot(x,z);return d>1&&(x*dir.x+z*dir.z)>.75*d};
    if(group.stops.some(o=>{const w=o!==s&&roads.get(o.roadId);if(!w)return false;const q=place({road:w,along:o.along,dir:o.dir});return along(q.dir,dir)>.6&&behind(q.at)&&off(q.at,last.p)<AHEAD+10}))return true;
    return !roadsNear(location.roads,last.p.x,last.p.z).some(w=>{
      const q=sampleRoad(w,last.p.x,last.p.z);if(q.distance>1||w.level!==road.level)return false;
      return ([1,-1] as const).some(way=>{const to=q.along-way*12;return !(w.oneway&&way<0)&&to>0&&to<length(w)&&behind(pointAtAlong(w,to))});
    });
  };
  if(group.kind==='junction')return group.stops.filter(s=>{
    if(leaving(s)||between(s)||two(s)&&stillIn(s,joins,group.stops,roads))return false;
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

function lined(location:Location,group:SignalGroup,roads:ReadonlyMap<string,Road>,crossings:ReadonlyMap<string,Location['crossings'][number]>,mains:readonly Vec2[],joins:readonly Vec2[]):SignalStop[]{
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
      const main=mains.reduce<Vec2|null>((a,b)=>a&&off(a)<=off(b)?a:b,null),to=main&&off(main)<OUT?main:ends.reduce<Vec2>((a,b)=>off(b)<off(a)?b:a,ends[0]??group.position);
      const going=(q:Vec2)=>along(p.dir,{x:q.x-p.at.x,z:q.z-p.at.z});
      if(group.kind==='junction'&&going(to)<=0&&!mains.some(q=>off(q)<AHEAD&&going(q)>.3*off(q)))continue;
      if(stillIn({roadId:line.road.id,along:line.along,dir:line.dir},joins,group.stops,roads))continue;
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
