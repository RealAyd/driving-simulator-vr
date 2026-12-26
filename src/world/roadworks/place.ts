import type {Location,Road,Vec2} from '../../contracts';
import {pointAtAlong,roadHalfWidth,roadsNear,sampleRoad,surfaceAt} from '../roadGeometry';
import {roadLength} from '../roadParts';
import {straightOn} from '../roadRun';
import type {StreetLayout} from '../streetscape';
import {WAIT,layWorks,noSignAt,sOf,worksEnd,worksOf,worksPoint,type Works,type WrittenWorks} from './works';

/** Where roadworks may stand: what is wrong with a place (nothing: it is a good one), and one good place of a road's. */

/** Clear road before and after the works (metres): to pull out and back in, and for those who wait. The road may be mapped on as another
 * piece from this near. */
export const ROOM=36,PIECE_ROOM=24;
/** Nothing parked this near them, before and after (metres): whoever waits there is passed. */
const PARKED_NEAR={before:28,after:32};
/** Bends no more than this over the works and the room to see them by (radians), from this far before to as far after (metres). */
const STRAIGHT=.2,SEEN=25;
/** Half the road's width (metres): a bus passes on what is left, and two cars do not. */
const HALF_LEAST=2.9,HALF_MOST=4.3;
const LENGTH={least:30,most:90};
/** Nobody turns in or out of a road, stops for a bus or crosses this near the works (metres; a bus stop, its bus standing). */
const STOP_NEAR=30,ACROSS=9;
/** The works' lengths on a drive of one's own (metres): plain, and with lights. */
export const LENGTHS={plain:[38,30],lights:[60,44]} as const;

export interface Standing{
  /** Cars parked at the kerb. */
  parked:readonly Vec2[];
  /** The mouths of drives. */
  drives?:readonly Vec2[];
}
/** What stands on the streets as laid out. */
export function standingOn(layout:StreetLayout|null):Required<Standing>{
  const mid=(a:Vec2,b:Vec2)=>({x:(a.x+b.x)/2,z:(a.z+b.z)/2});
  return {parked:(layout?.cars??[]).filter(c=>c.id.startsWith('kerb-car')),drives:(layout?.pads??[]).flatMap(p=>p.kind==='drive'?[mid(p.corners[0]!,p.corners[1]!)]:[])};
}

/** What is wrong with a place for roadworks, in words for whoever writes a set; none: a good place. */
export function worksProblems(place:Location,w:Pick<Works,'road'|'from'|'dir'|'length'>,{parked,drives=[]}:Standing):string[]{
  const {road}=w,out:string[]=[],half=roadHalfWidth(road),long=roadLength(road),a=Math.min(w.from,worksEnd(w)),b=Math.max(w.from,worksEnd(w));
  if(road.oneway||road.lanes.count!==2)out.push('the road is not a plain two-way road with a lane each way');
  if(half<HALF_LEAST)out.push(`the road is ${(half*2).toFixed(1)} m wide: no room to pass (${HALF_LEAST*2} m at least)`);
  if(half>HALF_MOST)out.push(`the road is ${(half*2).toFixed(1)} m wide: two could pass side by side (${HALF_MOST*2} m at most)`);
  if(road.level!==0)out.push('the road is on a bridge or in a tunnel');
  if((road.speedLimitMph??30)>40)out.push(`the limit is ${road.speedLimitMph} mph: these signs are for 40 and under`);
  if(w.length<LENGTH.least||w.length>LENGTH.most)out.push(`${w.length} m long: from ${LENGTH.least} to ${LENGTH.most}`);
  // (Where the road only ends on the map, and goes straight on as another piece, that piece counts as it.)
  const on=[false,true].map(atEnd=>straightOn(place,road,atEnd)?.road??null),room=(k:0|1)=>on[k]?PIECE_ROOM:ROOM;
  if(a<room(0)||b>long-room(1))out.push(`only ${Math.max(0,Math.round(a))} m of the road at one end of them and ${Math.max(0,Math.round(long-b))} m at the other: ${ROOM} each way, clear of the road's ends`);
  if(out.length)return out;
  const at=(s:number)=>pointAtAlong(road,s),turn=(p:Vec2,q:Vec2)=>Math.abs(Math.atan2(p.x*q.z-p.z*q.x,p.x*q.x+p.z*q.z)),ways:Vec2[]=[];
  for(let s=a-SEEN;s<=b+SEEN;s+=4)ways.push(at(s).direction);
  const bend=Math.max(...ways.map(p=>Math.max(turn(ways[0]!,p),turn(ways.at(-1)!,p))));
  if(bend>STRAIGHT)out.push(`the road bends ${Math.round(bend*180/Math.PI)} degrees there`);
  const along=(p:Vec2,reach:number)=>{const s=sampleRoad(road,p.x,p.z);return s.distance<=reach&&s.along>a-ROOM&&s.along<b+ROOM?s:null};
  // Another road at its side or over it, an island, or no road under one of the lanes.
  const others=new Set<Road>();
  for(let s=a-ROOM;s<=b+ROOM;s+=2){
    const p=at(s);
    for(const r of roadsNear(place.roads,p.x,p.z))if(r!==road&&!on.includes(r)&&r.level===road.level&&!others.has(r)&&sampleRoad(r,p.x,p.z).distance<half+roadHalfWidth(r))others.add(r);
    if([-half+.5,-half/2,0,half/2,half-.5].some(v=>surfaceAt(place,p.x-p.direction.z*v,p.z+p.direction.x*v)?.kind!=='carriageway')){out.push('something stands in the road there, as an island');break}
  }
  if(others.size)out.push(`a junction is too near (${[...others].map(r=>r.name??r.id).join(', ')})`);
  if(place.junctions.some(j=>along(j.position,j.radius+4)))out.push('a roundabout is too near');
  if(place.crossings.some(c=>c.roadId===road.id&&c.along>a-ROOM&&c.along<b+ROOM))out.push('a crossing is too near');
  if(place.signals.some(g=>g.stops.some(q=>q.roadId===road.id&&q.along>a-ROOM&&q.along<b+ROOM)))out.push('traffic lights are too near');
  if(place.furniture.some(f=>f.kind==='bus-stop'&&(s=>s&&s.along>a-STOP_NEAR&&s.along<b+STOP_NEAR)(along(f.position,half+ACROSS))))out.push('a bus stop is too near');
  const first=w.dir>0?PARKED_NEAR.before:PARKED_NEAR.after,last=w.dir>0?PARKED_NEAR.after:PARKED_NEAR.before;
  if(parked.some(p=>(s=>s&&s.along>a-first&&s.along<b+last)(along(p,half+.5))))out.push('cars are parked there');
  if(drives.some(p=>(s=>s&&s.along>a-1&&s.along<b+1&&-s.lateral*w.dir>0)(along(p,half+4.5))))out.push('a drive comes out into them');
  return out;
}

/** Whether a car parked there would be in the way of these works: no parking there while they last. */
export const inWayOf=(works:readonly Works[])=>(p:Vec2)=>works.some(w=>{
  const q=sampleRoad(w.road,p.x,p.z),s=sOf(w,q.along);
  return q.distance<roadHalfWidth(w.road)+.5&&s>-PARKED_NEAR.before&&s<w.length+PARKED_NEAR.after;
});

export interface Placed{works:Works|null;written:WrittenWorks;problems:string[]}
/**
 * For the makers of sets: roadworks on a stretch of road, tried at `at` and, where that will not do, at each metre up to `slide`
 * either side of it, the nearest good place first. `written` goes into the set's `works` as it is; none good: `works` is null, and
 * `problems` says why `at` itself will not do.
 */
export function placeOnStretch(place:Location,at:WrittenWorks,standing:Standing,slide=0):Placed{
  const first=worksOf(place,at);
  if(!first)return {works:null,written:at,problems:['no road runs that way there']};
  const wrong=worksProblems(place,first,standing);
  for(let k=0;k<=slide;k++)for(const by of k?[-k,k]:[0]){
    const w=by?{...first,from:first.from+by}:first;
    if(by?worksProblems(place,w,standing).length:wrong.length)continue;
    const p=worksPoint(w,0,roadHalfWidth(w.road)/2),r=(n:number)=>Math.round(n*10)/10;
    const written:WrittenWorks={x:r(p.x),z:r(p.z),headingDeg:r((Math.atan2(p.dir.x,-p.dir.z)*180/Math.PI+360)%360),length:at.length,...(at.lights?{lights:true as const}:{})};
    return {works:worksOf(place,written),written,problems:[]};
  }
  return {works:null,written:at,problems:wrong};
}

/** A piece of a drive's way: along a road from one place to another. */
export interface Leg{road:Road;dir:1|-1;from:number;to:number}
/** Of the drives that may have roadworks, this many have them; never nearer the start than this, or, by its way, further on than this; off its way, no further from the start than this (metres). */
export const CHANCE=1/3,FROM_START=150,BY=1600,NEAR_BY=600;
/** A drive's own directions are left this much room (metres): said 70 m before the junction. */
const BEFORE_TURN=85,TRY_EVERY=6;

/**
 * Roadworks for a free drive or a mock test, on its way (`legs`, from the start): one in three has them, at a random good place, on
 * the learner's side. `turns`: how far along the way the drive is examined at a junction (metres). `anywhere`: with no good place on
 * the way, on a street near by (a free drive goes where it likes).
 */
export function pickWorks(place:Location,way:{legs:readonly Leg[];turns?:readonly number[];anywhere?:boolean},standing:Standing,random:()=>number,clear?:(x:number,z:number)=>boolean,always:boolean|'lights'=false):Works|null{
  if(random()>=CHANCE&&!always)return null;
  const wanted=random()<.5||always==='lights',first=way.legs[0],start=first&&pointAtAlong(first.road,first.from),turns=way.turns??[];
  if(!start)return null;
  type Spot=Pick<Works,'road'|'from'|'dir'|'length'>;
  const goodOn=(leg:Leg,length:number,so:number|null):Spot[]=>{
    const long=Math.abs(leg.to-leg.from),out:Spot[]=[];
    for(let s=PIECE_ROOM;s<=long-length-PIECE_ROOM;s+=TRY_EVERY){
      const w={road:leg.road,from:leg.from+s*leg.dir,dir:leg.dir,length},p=pointAtAlong(leg.road,w.from),far=Math.hypot(p.x-start.x,p.z-start.z);
      if(far<FROM_START+WAIT.closed||so===null&&far>NEAR_BY)continue;
      if(so!==null&&(so+s-WAIT.closed<FROM_START||so+s>BY||turns.some(t=>t>so+s-ROOM&&t<so+s+length+BEFORE_TURN)))continue;
      if(!worksProblems(place,w,standing).length)out.push(w);
    }
    return out;
  };
  for(const on of way.anywhere?['way','near']:['way'])for(const lights of [wanted,!wanted])for(const length of LENGTHS[lights?'lights':'plain']){
    let so=0;
    const good=on==='way'?way.legs.flatMap(l=>{const at=so;so+=Math.abs(l.to-l.from);return goodOn(l,length,at)})
      :place.roads.flatMap(road=>{const l=roadLength(road);return [...goodOn({road,dir:1,from:0,to:l},length,null),...goodOn({road,dir:-1,from:l,to:0},length,null)]});
    const w=good[Math.floor(random()*good.length)];
    if(w)return layWorks('roadworks',w.road,w.from,w.dir,w.length,lights,noSignAt(place,clear));
  }
  return null;
}
/** The same numbers each time for the same drive. */
export function seededRandom(seed:number):()=>number{
  let a=seed>>>0;
  return ()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),a|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296};
}
