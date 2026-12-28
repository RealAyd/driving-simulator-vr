import {headingFromDirection,type Block,type Location,type Road,type Vec2} from '../contracts';
import {takenAway} from './routeWays';
import type {StreetLayout} from './streetscape';
import {BUS_FLAG,flagHides,nearBuildings,type BusStop} from './townscape';
import {brandSign,TRADE_SIGNS,tradeFromName} from './brandSigns';
import {Spots} from './spots';
import {all,type Steps} from './steps';
import {nearRoad,roadsNear,clearOfRoad,insidePolygon,pavementWidthAt,pointAtAlong,roadHalfWidth,sampleRoad,onRoad,surfaceAt} from './roadGeometry';
import {canopyPlaces} from './fuelStations';
import {junctionMouths,schoolFrontages} from './junctionControls';
import {hideTogether,hides,hidesInALane,lightViews,polesOf,roundViews,type LightView} from './lightView';
import {layoutRoundabouts,standingBollards} from './roundaboutLayout';
import {roadLength,toLine} from './roadParts';
import {planSignalPoles} from './signalLights';
import {TrafficSignals} from './trafficSignals';
import {laneMiddle} from './roadLanes';
import {oneWayEnds} from './oneWay';
import {meeting,onAlong,straightOn} from './roadRun';
import {hiddenFrom,READ,type Reading,type Thing} from './signView';
import {KERB_ROOM,onCrossing,roadWithin} from './zebraBeacons';
import {meetsRing,roundaboutRings} from './roundabouts';

/**
 * Where signs stand: street-name plates at junctions, the mini-roundabout sign
 * at each entry, STOP and GIVE WAY signs where the map has them, speed limit
 * signs where the limit changes, school warning signs, bus stop flags and
 * shelters, and shop names on fascias. Pure
 * data (like streetscape.ts and townscape.ts), so placements and their
 * colliders can be tested; signageMesh.ts draws them.
 *
 * Names come only from the location's data (OpenStreetMap for Brentwood). Sign
 * positions are not mapped: each is placed by rule and recorded as estimated.
 * Nothing here affects scoring.
 */

export type SignFace=
  |{kind:'street-name';text:string}
  |{kind:'mini-roundabout'}
  |{kind:'bus-flag';name:string;indicator:string|null}
  |{kind:'fascia';text:string;background:string;colour:string;weight:string;
    /** A chain's sign: its colours run the whole fascia (others are as wide as their lettering). */
    full?:boolean}
  /** A business's name on a board on its wall (set-back stores, churches, schools). */
  |{kind:'name-board';text:string;background:string;colour:string;weight:string}
  /** A chemist's green cross, projecting from the wall. */
  |{kind:'cross'}
  /** A pub's hanging sign: its name on a dark board. */
  |{kind:'hanging';text:string}
  /** Regulatory and warning signs (TSRGD diagrams 601.1, 602, 670/671, 545). */
  |{kind:'stop'}|{kind:'give-way'}|{kind:'speed-limit';mph:number}|{kind:'school'}
  /** At roundabouts: the warning ahead (diagram 510), keep left at a splitter's nose (610), chevrons on the island (515). */
  |{kind:'roundabout-ahead'}|{kind:'keep-left'}|{kind:'chevrons'}
  /** At a one-way street's two ends (oneWay.ts): no entry (diagram 616) and one-way traffic (652). */
  |{kind:'no-entry'}|{kind:'one-way'};

export interface Post{x:number;z:number;y:number;height:number;radius:number}

export interface SignPanel{
  id:string;
  face:SignFace;
  /** Centre of the panel. */
  x:number;y:number;z:number;
  /** Horizontal direction the front faces (unit vector). */
  normal:Vec2;
  width:number;height:number;
  /** Drawn on both faces (free-standing plates and flags); otherwise a plain back. */
  twoSided:boolean;
  /** Circular sign (drawn as a disc). */
  round:boolean;
  /** Other sign shapes, inscribed in a circle `width` across. */
  shape?:'octagon'|'triangle-up'|'triangle-down';
  /** Largest width the panel may take (fascias are sized to their lettering). */
  maxWidth?:number;
  posts:Post[];
  /** How the position was chosen (documentation and review). */
  placement:string;
  /** Hung from a bracket fixed to the wall at this point (projecting signs). */
  bracket?:{x:number;y:number;z:number};
}

/** A petrol station's canopy over its pumps (position estimated round the mapped station). */
export interface Canopy{
  id:string;x:number;z:number;y:number;
  /** Along the road, and away from it. */
  axis:Vec2;away:Vec2;
  length:number;width:number;height:number;
  /** Fascia round the canopy edge: the chain's or a plain one. */
  text:string;background:string;colour:string;
}

export interface Shelter{
  id:string;
  /** Centre of the shelter's footprint at ground level. */
  x:number;z:number;y:number;
  /** Long axis (along the kerb) and the direction from its open front to its back panel. */
  axis:Vec2;back:Vec2;
  length:number;depth:number;height:number;
}

export interface SignPlan{panels:SignPanel[];shelters:Shelter[];canopies:Canopy[];colliders:Block[]}

const left=(d:Vec2):Vec2=>({x:d.z,z:-d.x});
// A little larger than the usual 0.3 m plate, so the name reads on a phone screen from a car's length or two away.
const PLATE_HEIGHT=.36;
// Raised on posts (lower edge 1.8 m: above a car's roof line and a child's head), so a plate never hides traffic or
// people at a junction, yet low enough to be in a driver's view.
const PLATE_BOTTOM=1.8;
/** How far from the corner a plate stands (metres), the first with room for it: past a car waiting at the line, which it stood right
 * beside, across every picture of it from that side; then nearer the corner; then further on. */
const PLATE_BACK=[4.5,5.5,6.5,3.5,2.5,1.5,.5,0,7.5,8.5];
/** Where across the pavement: at its back (metres in from there), else at the kerb (metres from it); not in people's way. */
const PLATE_OFF=[-.3,.45];
/** For as many places on the way in (2.5 m apart) as this a plate may pass before a light, seen round a corner, and stay where it is. */
const A_MOMENT=3;
/** Where none of those is clear of the lights: a little further in from the kerb or along the street. */
const PLATE_WIDER={back:[...PLATE_BACK,9.5,10.5,11.5,12.5,13.5,14.5],off:[...PLATE_OFF,.8,1.2,-.7]};
/** Mini-roundabout sign (diagram 611.1): 600 mm disc, lower edge 2.1 m above the footway. */
const DISC=.6,DISC_BOTTOM=2.1;
/** STOP (750 mm octagon), GIVE WAY and warning triangles (about 750 mm a side): their circle, and lower edge. */
const OCTAGON=.75,TRIANGLE=.86,SIGN_BOTTOM=2.1;
/** A one-way street's own signs: how far in from its end, and how wide the arrow's board is for its height. */
const ONE_WAY_IN=[2,3,4,5,6,8,10,12],ARROW=.6,UPRIGHT=.72;
/** A keep-left sign (diagram 610) on a splitter's bollard: its disc, lower edge, and the bollard's radius. */
const KEEP_LEFT=.45,KEEP_LEFT_BOTTOM=.75,BOLLARD=.2;
/** Chevrons on a roundabout's island (diagram 515): the board's height and its lower edge above the island. */
const CHEVRON_HEIGHT=.6,CHEVRON_BOTTOM=.5;
/** Its posts stand this far in from the island's kerb (metres): a car round the edge has its corners over it. */
const CHEVRON_ROOM=.65;
/** A sign is this much wider for the drivers who are to read the lights beyond it (metres each side). */
const BESIDE_LIGHT=.15;
/** Right before a light's face: this near (metres), over the height its lamps are at. */
const BEFORE_LIGHT=2.5,LAMPS_FOOT=2.1,LAMPS_TOP=3;
/** From this many of the places on the way in, 2.5 m apart, a sign with nowhere else to stand may hide the lamps. */
const GOES_BY=2;
/** Petrol station canopy: the depth of its edge fascia, and where the pump islands stand (share of its length out
 * from the middle; metres either side of the centre line). */
export const CANOPY_FASCIA=.9,PUMP_ALONG=.32,PUMP_APART=1;

/** A piece of a street with a limit of its own shorter than this (metres) is the map's cut, not a limit: no sign says so. */
const SHORT_LIMIT=50;
/** Straight on along a street from one end of a piece of it, over what has the same limit: how far it goes, and the piece with another
 * limit it runs on into (null: it ends, or is not known). */
function limitRun(location:Location,road:Road,from:boolean):{length:number;next:{road:Road;atEnd:boolean}|null}{
  let r=road,far=!from,length=0;
  for(let k=0;k<8;k++){
    length+=roadLength(r);
    const next=straightOn(location,r,far);
    if(!next||!next.road.speedLimitMph)return {length,next:null};
    if(next.road.speedLimitMph!==road.speedLimitMph)return {length,next};
    if(length>=SHORT_LIMIT)return {length,next:null};
    r=next.road;far=!next.atEnd;
  }
  return {length,next:null};
}

/**
 * The road with a different limit that traffic comes from into `road` at one of its ends, where that change is signed;
 * null where none is. Where the map splits a street at a junction, the street's pieces meet the side road there too:
 * the main road carries on at its own limit, so it gets no sign. A limit changes for the road where its straight-on
 * piece has a different limit; where the road runs straight on at its own limit across a junction, only the lower
 * limit is signed (entering a 20 from a 30 road, as at the mouth of a 20 zone); a road that ends at the junction is
 * signed when any road there has a different limit. A piece under `SHORT_LIMIT` long is none: 30, 40 and 30 again within 24 m said
 * three things at once.
 */
export function limitChangeInto(location:Location,road:Road,atEnd:boolean):Road|null{
  const before=changeInto(location,road,atEnd);
  if(!before)return null;
  const own=limitRun(location,road,atEnd);
  if(own.length<SHORT_LIMIT&&own.next)return null;
  // (Come from such a piece: what counts is the limit before it.)
  const end=meeting(location,road,atEnd).find(o=>o.road===before),was=end&&straightOn(location,road,atEnd)?.road===before?limitRun(location,before,end.atEnd):null;
  if(!was||was.length>=SHORT_LIMIT||!was.next)return before;
  return was.next.road.speedLimitMph===road.speedLimitMph?null:was.next.road;
}
function changeInto(location:Location,road:Road,atEnd:boolean):Road|null{
  const mph=road.speedLimitMph;
  if(!mph)return null;
  const others=meeting(location,road,atEnd);
  const different=others.filter(o=>o.road.speedLimitMph&&o.road.speedLimitMph!==mph);
  if(!different.length)return null;
  const straight=straightOn(location,road,atEnd);
  if(!straight)return different[0]!.road;
  if(straight.road.speedLimitMph&&straight.road.speedLimitMph!==mph)return straight.road;
  const higher=different.find(o=>o.road.speedLimitMph!>mph);
  return higher?higher.road:null;
}

export const layoutSignage=(location:Location,layout:StreetLayout|null):SignPlan=>all(signageSteps(location,layout));
export function* signageSteps(location:Location,layout:StreetLayout|null):Steps<SignPlan>{
  const plan:SignPlan={panels:[],shelters:[],canopies:[],colliders:[]};
  const lamps=layout?.lamps??[],trees=layout?.trees??[],stops=layout?.town?.busStops??[];
  const buildings=location.buildings;
  // (`margin`: 1.2 m at most.)
  const lit=new Spots(4,lamps),trunks=new Spots(4,trees);
  // (The posts put up so far, those of the last few signs added when next asked.)
  const posts=new Spots<Vec2>(4);let posted=0;
  const byPost=(p:Vec2,d:number)=>{for(;posted<plan.panels.length;posted++)for(const q of plan.panels[posted]!.posts)posts.add(q);return posts.near(p,d)};
  const clearOfFurniture=(p:Vec2,margin:number,lampsAt:Spots=lit,stopsAt:readonly Vec2[]=stops)=>
    !lampsAt.near(p,margin)&&!trunks.near(p,margin+.3)&&
    !stopsAt.some(s=>Math.hypot(s.x-p.x,s.z-p.z)<margin+.5)&&
    !byPost(p,margin+.3);
  const onPavement=(p:Vec2)=>surfaceAt(location,p.x,p.z)?.kind==='pavement';
  /** No road within `room` of it on any side: at a bend or a corner the kerb is nearer than the road's width says. */
  const offRoad=(p:Vec2,room:number)=>!roadWithin(location,p,room);
  // Not between the drivers coming to lights and the near one, nor right beside it as they see it (lightView.ts).
  const views:LightView[]=location.signals.length?lightViews(location):[];
  // (Nor, but for a name plate, right before its face, whoever looks: a car waiting in the junction to turn right looks at it from nowhere on its way in. Leeds, York Road.)
  // (`eased`: where a sign has no such place it may pass before the lamps for a moment, 1; or, with no place even so, be before them from one lane, 2.)
  let eased:0|1|2=0;
  const before=(v:LightView,p:Vec2,from:number,to:number)=>{
    const dx=p.x-v.light.x,dz=p.z-v.light.z;
    return Math.hypot(dx,dz)<BEFORE_LIGHT&&-dx*Math.sin(v.stop.heading)+dz*Math.cos(v.stop.heading)>.2&&from<LAMPS_TOP&&to>LAMPS_FOOT;
  };
  const hidesLight=(p:Vec2,normal:Vec2,width:number,from:number,to:number,of=views)=>of.some(v=>Math.hypot(v.light.x-p.x,v.light.z-p.z)<45&&(!eased&&of===views&&before(v,p,from,to)||hides(v,{x:p.x,z:p.z,half:width/2+BESIDE_LIGHT,from,to,normal})>(eased?GOES_BY:0)||eased<2&&hidesInALane(v,{x:p.x,z:p.z,half:width/2,from,to,normal})));
  // What a sign may stand behind, and the signs already placed that it may stand before: of the places with room for it, the first where
  // it is seen all the way by those who come to it and hides none of those (else where the least is hidden).
  const things:Thing[]=[...lamps.map(l=>({x:l.x,z:l.z,half:.09,from:0,to:6})),
    ...trees.flatMap(t=>[{x:t.x,z:t.z,half:.25,from:0,to:t.height*.35},{x:t.x,z:t.z,half:t.radius*.8,from:t.height*.35,to:t.height}]),
    ...(location.signals.length?[...polesOf(location).primaries,...polesOf(location).secondaries].map(p=>({x:p.x,z:p.z,half:.17,from:0,to:3.1})):[])],readings:Reading[]=[];
  // (The ground under each is looked at once: every sign placed is asked about for each one after it.)
  const under=new Map<SignPanel,number>(),panelThing=(p:SignPanel):Thing=>{
    let y=under.get(p);
    if(y===undefined)under.set(p,y=height(p));
    return {x:p.x,z:p.z,half:p.width/2,from:p.y-p.height/2-y,to:p.y+p.height/2-y};
  };
  const crossed=onCrossing(location);
  type Place={c:Vec2;dir:Vec2;eyes:Vec2[];put:()=>void};
  const bestOf=(places:Iterable<Place>,size:number,bottom:number,least=false):boolean=>{
    const signs=plan.panels.filter(p=>p.posts.length&&p.face.kind!=='chevrons'&&p.face.kind!=='bus-flag').map(panelThing);
    let best:{p:Place;hid:number;reading:Reading}|null=null;
    for(const p of places){
      const reading:Reading={x:p.c.x,z:p.c.z,y:bottom+size/2,half:size/2,eyes:p.eyes},own:Thing={...p.c,half:size/2,from:bottom,to:bottom+size};
      const hides=readings.reduce((n,r)=>Math.hypot(r.x-p.c.x,r.z-p.c.z)<READ.to?n+hiddenFrom(r,[own]):n,0),hid=hiddenFrom(reading,things)+hiddenFrom(reading,signs)+hides;
      // (`least`: one that gives way to all the rest, nowhere rather than before one of them.)
      if(least&&hides)continue;
      if(!best||hid<best.hid)best={p,hid,reading};
      if(!hid)break;
    }
    if(!best)return false;
    best.p.put();readings.push(best.reading);
    return true;
  };
  /** Where those who come to a place on a road are before it, in their own lane. */
  const comingTo=(road:Road,along:number,dir:1|-1,travel:Vec2):Vec2[]=>{
    const out:Vec2[]=[];
    for(let d=READ.from;d<=READ.to;d+=READ.every){
      const p=onAlong(location,road,along,dir,-d);
      if(!p||p.dir.x*travel.x+p.dir.z*travel.z<.64)break;
      const l=left(p.dir),half=laneMiddle(p.road,p.way,1);
      out.push({x:p.x+l.x*half,z:p.z+l.z*half});
    }
    return out;
  };
  const nearBuilding=nearBuildings(buildings),clearOfBuildings=(p:Vec2,margin:number)=>!nearBuilding(p,margin);
  const height=(p:Vec2)=>surfaceAt(location,p.x,p.z)?.height??0;
  const post=(p:Vec2,h:number,radius:number):Post=>({x:p.x,z:p.z,y:height(p),height:h,radius});
  const collider=(id:string,p:Vec2,size:number,h:number)=>plan.colliders.push({id,kind:'wall',position:{x:p.x,z:p.z},headingDeg:0,size:{width:size,depth:size,height:h},occludes:false,shape:'box'});

  // ---- Street-name plates: one per street at each junction or side-road mouth, on a pavement corner. ----
  // Free-standing plates on two posts, set along the street they name so traffic on the other road reads them.
  const ends:Array<{road:Location['roads'][number];at:Vec2;into:Vec2;key:string;clearFrom:number}>=[];
  for(const road of location.roads){
    // (A number is not a name: no street has a plate that says C13 or A487.)
    if(!road.name||/^[ABCDMU]\d+(\(M\))?$/.test(road.name))continue;
    const length=roadLength(road);
    for(const start of [true,false]){
      const end=start?road.centreline[0]!:road.centreline.at(-1)!;
      const inner=pointAtAlong(road,start?Math.min(length,8):Math.max(0,length-8));
      const into={x:inner.x-end.x,z:inner.z-end.z};
      const l=Math.hypot(into.x,into.z)||1;into.x/=l;into.z/=l;
      const junction=location.junctions.find(j=>Math.hypot(j.position.x-end.x,j.position.z-end.z)<=j.radius+2);
      if(junction){ends.push({road,at:junction.position,into,key:`${junction.id}:${road.name}`,clearFrom:junction.radius+2.5});continue}
      // A side road's mouth on another, differently named road.
      const main=roadsNear(location.roads,end.x,end.z).find(r=>r.id!==road.id&&r.name!==road.name&&nearRoad(r,end.x,end.z,roadHalfWidth(r)+.5)&&sampleRoad(r,end.x,end.z).distance<=roadHalfWidth(r)+.5);
      if(main)ends.push({road,at:end,into,key:`${main.id}:${road.name}`,clearFrom:roadHalfWidth(main)+pavementWidthAt(main,sampleRoad(main,end.x,end.z).along,1)+.8});
    }
  }
  // (They stay where they are, whatever is moved about them: a lamp, a bus stop or a light that made way for something else counts
  // where it was.)
  const wasLit=new Spots<Vec2>(4,lamps.map(l=>l.first??l)),wereStops=stops.map(s=>s.first??s);
  const wereViews=location.signals.length?lightViews(location,planSignalPoles(new TrafficSignals(location).stops,(x,z)=>onRoad(location,x,z))):[];
  /** Whether a plate, its two posts counted with it, is before a near light for a good part of the way in, in any lane, or before a far one from the line. */
  // (From near the lights as they stand, round a corner too; and from the line, the far ones.)
  const round=views.length?roundViews(location):[],allViews=[...views,...round];
  const plateHides=(of:readonly LightView[],c:Vec2,posts:readonly Vec2[],normal:Vec2,width:number,least?:number)=>hideTogether(of,c,facing=>[
    {...c,half:width/2,from:PLATE_BOTTOM,to:PLATE_BOTTOM+PLATE_HEIGHT,normal},...posts.map(p=>({...p,half:.035,from:0,to:PLATE_BOTTOM+PLATE_HEIGHT,normal:facing}))],least);
  /** How much nearer a place is to another street with a name than to the one a plate names (metres); 0: its own is the nearest. */
  const astray=(c:Vec2,name:string)=>{
    let own=Infinity,other=Infinity;
    for(const r of roadsNear(location.roads,c.x,c.z))if(r.name){const far=sampleRoad(r,c.x,c.z).distance-roadHalfWidth(r);if(r.name===name)own=Math.min(own,far);else other=Math.min(other,far)}
    return Math.max(0,own-other);
  };
  const placed=new Set<string>();
  for(const e of ends){
    yield;
    if(placed.has(e.key))continue;
    const text=e.road.name!;
    const width=Math.min(2.6,Math.max(1.3,text.length*.13+.4));
    const half=roadHalfWidth(e.road);
    /** The first place that is clear of `now` (the lights as they stand, by these views) and, `then`, of the lights as they stood. */
    // (Clear of what stands behind the pavement first, a shop's or a house's door may be there; then wherever there is room.)
    const find=(now:readonly LightView[],then:boolean,among={back:PLATE_BACK,off:PLATE_OFF})=>{
      for(const room of [1.5,.5])for(const back of among.back)for(const side of [-1,1])for(const off of among.off){
        const d=e.clearFrom+width/2+back;
        const s=sampleRoad(e.road,e.at.x+e.into.x*d,e.at.z+e.into.z*d);
        const pw=pavementWidthAt(e.road,s.along,side);
        if(pw<1.2)continue;
        const lateral=half+(off>0?off:pw+off);
        // Right of the road's direction is (-dz, dx).
        const p=pointAtAlong(e.road,s.along);
        const c={x:p.x-p.direction.z*side*lateral,z:p.z+p.direction.x*side*lateral};
        const ends2=[-1,1].map(k=>({x:c.x+e.into.x*k*(width/2-.08),z:c.z+e.into.z*k*(width/2-.08)}));
        if(![c,...ends2].every(p=>onPavement(p)&&offRoad(p,.4)&&clearOfBuildings(p,room)&&clearOfFurniture(p,1,wasLit,wereStops))||
          now===allViews&&astray(c,text)>usual||then&&hidesLight(c,left(e.into),width,PLATE_BOTTOM,PLATE_BOTTOM+PLATE_HEIGHT,wereViews)||now.length&&plateHides(now,c,ends2,left(e.into),width))continue;
        return {c,ends2,d,side};
      }
      return null;
    };
    // (First where it hides no light, as they stand now or stood; then none as they stand now. Where those who come round a corner have it before a light
    // for more than a moment, the nearest place that is clear for them too, on its own street, or a little further off; else as good as there is.)
    // (On its own street, or as near it as with no lights there: at a tight corner another may be nearer.)
    let usual=0;
    let at=find(views,!!views.length)??(views.length?find(views,false):null);
    if(views.length){
      // (Looked for only where it may matter: how near its own street it would be with no lights.)
      const off=at?astray(at.c,text):Infinity;
      if(off>0){const free=find([],false);usual=free?astray(free.c,text)+.01:0}
      const near=at??find([],true);
      if(near&&(off>usual||plateHides(round,near.c,near.ends2,left(e.into),width,A_MOMENT+1)))at=find(allViews,true)??find(allViews,false)??find(allViews,false,PLATE_WIDER)??near;
    }
    if(!at)continue;
    const {c,ends2,d,side}=at,y=height(c);
    plan.panels.push({id:`street-name-${plan.panels.length}`,face:{kind:'street-name',text},x:c.x,y:y+PLATE_BOTTOM+PLATE_HEIGHT/2,z:c.z,
      normal:left(e.into),width,height:PLATE_HEIGHT,twoSided:true,round:false,
      posts:ends2.map(p=>post(p,PLATE_BOTTOM+PLATE_HEIGHT,.035)),
      placement:`estimated: corner of ${text} ${d.toFixed(0)} m from the junction, ${side<0?'left':'right'} side`});
    ends2.forEach((p,k)=>collider(`street-name-${plan.panels.length}-post-${k}`,p,.1,PLATE_BOTTOM+PLATE_HEIGHT));
    placed.add(e.key);
  }

  // ---- Mini-roundabout sign (diagram 611.1) on the left of every entry, facing approaching traffic. ----
  for(const j of location.junctions){
    if(j.kind!=='mini-roundabout')continue;
    for(const roadId of j.entries){
      const road=location.roads.find(r=>r.id===roadId);
      if(!road)continue;
      const length=roadLength(road);
      const atEnd=Math.hypot(road.centreline.at(-1)!.x-j.position.x,road.centreline.at(-1)!.z-j.position.z)<=j.radius+2;
      const half=roadHalfWidth(road);
      const places=function*():Generator<Place>{
        for(let back=j.radius+2;back<=j.radius+14;back+=1)for(const off of [half+.55,half+.8,half+1.2]){
          const along=atEnd?length-back:back,p=pointAtAlong(road,along);
          const travel=atEnd?p.direction:{x:-p.direction.x,z:-p.direction.z};
          const l=left(travel),c={x:p.x+l.x*off,z:p.z+l.z*off};
          if(!onPavement(c)||!offRoad(c,KERB_ROOM)||crossed(c.x,c.z)||!clearOfBuildings(c,.4)||!clearOfFurniture(c,1.2)||hidesLight(c,travel,DISC,DISC_BOTTOM,DISC_BOTTOM+DISC))continue;
          yield {c,dir:travel,eyes:comingTo(road,Math.max(0,Math.min(length,along)),atEnd?1:-1,travel),put(){
            plan.panels.push({id:`mini-roundabout-${j.id}-${road.id}`,face:{kind:'mini-roundabout'},x:c.x,y:height(c)+DISC_BOTTOM+DISC/2,z:c.z,
              normal:{x:-travel.x,z:-travel.z},width:DISC,height:DISC,twoSided:false,round:true,
              posts:[post(c,DISC_BOTTOM+DISC*.9,.04)],placement:`estimated: left of the ${road.name??road.id} entry, ${back.toFixed(0)} m from the junction centre`});
            collider(`mini-roundabout-${j.id}-${road.id}-post`,c,.1,DISC_BOTTOM+DISC);
          }};
        }
      };
      bestOf(places(),DISC,DISC_BOTTOM);
    }
  }

  // ---- Upright signs facing traffic on the left of a road, a little way back from a point on it. ----
  // (`along`: where on the road it is for, and `dir` the way driven there; `back` metres before that, on the street's next piece too
  // where the map cuts it short.)
  const standing=(id:string,face:SignFace,road:Road,along:number,dir:1|-1,
    backs:number[],size:number,shape:'octagon'|'triangle-up'|'triangle-down'|'round'|'upright',why:string,side:1|-1=1,least=false)=>{
    // (GIVE WAY and STOP stand at the line, where the kerb curves: a metre further back they are beside the car waiting there, not before it.)
    const room=face.kind==='give-way'||face.kind==='stop'?.4:KERB_ROOM;
    // (Where there is no such place: on a traffic island, or nearer a corner.)
    const places=function*(corner:number,island:boolean):Generator<Place>{
      for(const back of backs){
        const p=onAlong(location,road,along,dir,-back);
        if(!p||face.kind==='speed-limit'&&p.road.speedLimitMph!==face.mph)continue;
        const half=roadHalfWidth(p.road),l0=left(p.dir),l={x:l0.x*side,z:l0.z*side},street=new Set([road,p.road]);
        for(const off of [half+.55,half+.9,half+1.25]){
          const c={x:p.x+l.x*off,z:p.z+l.z*off};
          if(!onPavement(c)&&!(island&&surfaceAt(location,c.x,c.z)?.kind==='island')||!offRoad(c,room)||crossed(c.x,c.z)||!clearOfBuildings(c,.4)||!clearOfFurniture(c,1)||hidesLight(c,p.dir,size,SIGN_BOTTOM,SIGN_BOTTOM+size))continue;
          // Not on a corner: well back from every other road's kerb, where a turning car could clip the post.
          if(location.roads.some(o=>!street.has(o)&&nearRoad(o,c.x,c.z,roadHalfWidth(o)+corner)&&sampleRoad(o,c.x,c.z).distance<roadHalfWidth(o)+corner))continue;
          yield {c,dir:p.dir,eyes:comingTo(p.road,p.along,p.way,p.dir),put(){
            plan.panels.push({id,face,x:c.x,y:height(c)+SIGN_BOTTOM+size/2,z:c.z,normal:{x:-p.dir.x,z:-p.dir.z},width:shape==='upright'?size*UPRIGHT:size,height:size,
              twoSided:false,round:shape==='round',...(shape==='round'||shape==='upright'?{}:{shape}),
              posts:[post(c,SIGN_BOTTOM+size*.8,.04)],placement:`estimated: ${why}, ${Math.abs(back).toFixed(0)} m ${back<0?'in':'back'}`});
            collider(`${id}-post`,c,.1,SIGN_BOTTOM+size);
          }};
        }
      }
    };
    const put=()=>bestOf(places(2.5,false),size,SIGN_BOTTOM,least)||bestOf(places(1.2,true),size,SIGN_BOTTOM,least);
    const placed=([0,1,2] as const).some(e=>{eased=e;return put()});eased=0;
    return placed;
  };
  // STOP and GIVE WAY signs, beside the line, where the map has one (unsigned give way lines have none).
  yield;
  for(const m of junctionMouths(location)){
    yield;
    if(!m.signed)continue;
    // (On its left; where the corner, a building or a lamp leaves no room there, on its right.)
    for(const side of [1,-1] as const)if(standing(`${m.id}-sign`,{kind:m.kind},m.road,m.lineAlong,m.dir,[1,2,3,4,5,6,8,10,12],m.kind==='stop'?OCTAGON:TRIANGLE,
      m.kind==='stop'?'octagon':'triangle-down',`${m.kind==='stop'?'STOP':'GIVE WAY'} at the ${m.road.name??m.road.id} mouth`,side))break;
  }
  const SPEED_BACK=[4,6,8,10,12,15,18,22,28,35,45,60];
  // Speed limit signs where one road runs on into another with a different mapped limit, facing traffic entering it
  // (both sides of the road on a two-way road, as terminal signs are).
  const said:Array<Vec2&{dir:Vec2;mph:number}>=[];
  for(const road of location.roads){
    yield;
    const mph=road.speedLimitMph;
    if(!mph)continue;
    const length=roadLength(road);
    if(length<15)continue;
    for(const atEnd of [false,true]){
      if(road.oneway&&atEnd)continue;
      const end=atEnd?road.centreline.at(-1)!:road.centreline[0]!;
      const before=limitChangeInto(location,road,atEnd);
      if(!before)continue;
      // (Said once: not again just beyond where another piece of the street, or the road beside it, has it.)
      const p=pointAtAlong(road,atEnd?length:0),dir:Vec2=atEnd?{x:-p.direction.x,z:-p.direction.z}:p.direction;
      if(said.some(q=>q.mph===mph&&q.dir.x*dir.x+q.dir.z*dir.z>.9&&Math.abs((p.x-q.x)*dir.x+(p.z-q.z)*dir.z)<SHORT_LIMIT&&Math.abs((p.x-q.x)*dir.z-(p.z-q.z)*dir.x)<4))continue;
      // (Facing traffic that enters the road, `back` metres in from its end.)
      const into=SPEED_BACK.map(b=>-b),way=atEnd?-1:1;
      const face:SignFace={kind:'speed-limit',mph};
      const why=`${mph} mph from ${before.speedLimitMph} mph on ${road.name??road.id}`;
      const on=standing(`speed-${road.id}-${atEnd?'end':'start'}-l`,face,road,atEnd?length:0,way,into,DISC,'round',why);
      if((!road.oneway&&standing(`speed-${road.id}-${atEnd?'end':'start'}-r`,face,road,atEnd?length:0,way,into,DISC,'round',why,-1))||on)said.push({x:p.x,z:p.z,dir,mph});
    }
  }
  // School warning signs (children going to or from school) on each approach to a school's frontage.
  for(const f of schoolFrontages(location)){
    const length=roadLength(f.road);
    for(const dir of [1,-1] as const){
      if(f.road.oneway&&dir<0)continue;
      const signAt=f.along-dir*(f.length/2+25);
      if(signAt<5||signAt>length-5)continue;
      standing(`${f.id}-warning-${dir}`,{kind:'school'},f.road,signAt,dir,
        [0,3,6,9],TRIANGLE,'triangle-up',`school ahead on ${f.road.name??f.road.id}`);
    }
  }

  // ---- Roundabouts bigger than a mini (roundaboutLayout.ts): a keep-left sign on each splitter's nose, chevrons on
  // the island facing each way in, and the warning sign on the approach. ----
  const rounds=layoutRoundabouts(location),{islands}=rounds;
  for(const b of standingBollards(location,rounds)){
    plan.panels.push({id:`${b.id}-keep-left`,face:{kind:'keep-left'},x:b.at.x,y:b.y+KEEP_LEFT_BOTTOM+KEEP_LEFT/2,z:b.at.z,
      normal:{x:-b.travel.x,z:-b.travel.z},width:KEEP_LEFT,height:KEEP_LEFT,twoSided:false,round:true,
      posts:[{x:b.at.x,z:b.at.z,y:b.y,height:KEEP_LEFT_BOTTOM,radius:BOLLARD}],
      placement:`estimated: the splitter island's nose on ${b.road.name??b.road.id} at the roundabout`});
    collider(b.id,b.at,2*BOLLARD,KEEP_LEFT_BOTTOM+KEEP_LEFT);
  }
  roundaboutRings(location).forEach((ring,i)=>{
    const island=islands.find(x=>x.ring===ring);
    for(const road of location.roads){
      if(ring.roads.has(road))continue;
      const length=roadLength(road);
      for(const atEnd of [true,false]){
        // Ways in: the end that meets the ring, driven towards it.
        if(road.oneway&&!atEnd)continue;
        const end=atEnd?road.centreline.at(-1)!:road.centreline[0]!;
        if(!meetsRing(ring,end))continue;
        const toward=(back:number)=>{const p=pointAtAlong(road,atEnd?length-back:back);return {x:p.x,z:p.z,dir:atEnd?p.direction:{x:-p.direction.x,z:-p.direction.z}}};
        // The warning, far enough back to slow for it (further on faster roads).
        const edge=Math.max(0,roadHalfWidth(road)-toLine(end,ring.line));
        const far=(road.speedLimitMph??30)>40?[110,100,120,90]:[60,70,50,80,45];
        const backs=far.map(b=>b+edge).filter(b=>b<length-5);
        if(backs.length)standing(`roundabout-${i}-${road.id}-${atEnd?'end':'start'}-ahead`,{kind:'roundabout-ahead'},road,atEnd?length:0,atEnd?1:-1,backs,TRIANGLE,'triangle-up',
          `roundabout ahead on ${road.name??road.id}`);
        // Chevrons on the island, where the way in points at it.
        if(!island||island.ring.radius-island.half<3)continue;
        const m=toward(Math.min(length,edge+8));
        let best:Vec2|null=null,bd=Infinity;
        for(const q of island.outline){
          const dx=q.x-m.x,dz=q.z-m.z,along=dx*m.dir.x+dz*m.dir.z,side=Math.abs(dx*m.dir.z-dz*m.dir.x);
          if(along>0&&side+along*.1<bd){bd=side+along*.1;best=q}
        }
        if(!best)continue;
        // In from the edge, as straight as the edge runs there (a long island's middle may be far along it): as far in as its
        // posts want to stand clear of the kerb, and of a road through the middle or a corner's curve that takes the edge.
        const c=island.centre,k=island.outline.indexOf(best),n=island.outline.length,u=island.outline[(k+1)%n]!,v=island.outline[(k+n-1)%n]!,l=Math.hypot(u.x-v.x,u.z-v.z)||1;
        const s=insidePolygon({x:best.x-(u.z-v.z)/l*.3,z:best.z+(u.x-v.x)/l*.3},island.outline)?1:-1,inward={x:-(u.z-v.z)/l*s,z:(u.x-v.x)/l*s};
        const most=Math.hypot(best.x-c.x,best.z-c.z)*.6,width=island.ring.radius>14?2.4:1.6,r={x:-m.dir.z,z:m.dir.x};
        const ends=(at:Vec2)=>[-1,1].map(e=>({x:at.x+r.x*e*(width/2-.15),z:at.z+r.z*e*(width/2-.15)}));
        const at=[1.2,1.8,2.4,3.6,4.8].map(d=>Math.min(d,most)).map(d=>({x:best!.x+inward.x*d,z:best!.z+inward.z*d}))
          .find(p=>[p,...ends(p)].every(q=>insidePolygon(q,island.outline)&&toLine(q,island.outline)>CHEVRON_ROOM&&clearOfRoad(location,q,CHEVRON_ROOM))
            // (Two ways in close by one another: one board for both, not two in one place.)
            &&[p,...ends(p)].every(q=>!plan.panels.some(o=>o.face.kind==='chevrons'&&(Math.hypot(o.x-q.x,o.z-q.z)<.7||o.posts.some(k=>Math.hypot(k.x-q.x,k.z-q.z)<.7)))));
        if(!at)continue;
        const posts=ends(at).map(q=>({...q,y:island.y+.12,height:CHEVRON_BOTTOM+CHEVRON_HEIGHT,radius:.04}));
        plan.panels.push({id:`roundabout-${i}-${road.id}-${atEnd?'end':'start'}-chevrons`,face:{kind:'chevrons'},x:at.x,y:island.y+.12+CHEVRON_BOTTOM+CHEVRON_HEIGHT/2,z:at.z,
          normal:{x:-m.dir.x,z:-m.dir.z},width,height:CHEVRON_HEIGHT,twoSided:false,round:false,posts,
          placement:`estimated: on the island, facing the way in from ${road.name??road.id}`});
        posts.forEach((p,k)=>collider(`roundabout-${i}-${road.id}-${atEnd?'end':'start'}-chevrons-${k}`,p,.1,CHEVRON_BOTTOM+CHEVRON_HEIGHT));
      }
    }
  });

  // ---- One-way streets, last, so that nothing else makes way for them: no entry on both sides where its traffic comes out, facing whoever
  // would turn in, and an arrow on the left where it goes in. ----
  for(const {road,out} of oneWayEnds(location)){
    yield;
    const along=out?roadLength(road):0,way=out?-1:1,into=ONE_WAY_IN.map(b=>-b),name=road.name??road.id;
    if(out)for(const side of [1,-1] as const)standing(`no-entry-${road.id}-${side>0?'l':'r'}`,{kind:'no-entry'},road,along,way,into,DISC,'round',`no entry: the way out of ${name}`,side,true);
    else for(const side of [1,-1] as const)if(standing(`one-way-${road.id}`,{kind:'one-way'},road,along,way,into,ARROW,'upright',`one-way traffic into ${name}`,side,true))break;
  }

  // ---- Bus stops: a flag across the traffic on a tall pole, and a shelter where one is mapped. ----
  // (Its flag hangs over the pavement where over the kerb it would be before a light's lamps, which are as high: Tottenham 1, the A10.)
  for(const s of stops)busStopSigns(plan,s,p=>onPavement(p)&&clearOfBuildings(p,.3),(p,from,to,width)=>hidesLight(p,{x:-s.traffic.x,z:-s.traffic.z},width,from,to),side=>flagHides(views,s,s,side));

  // ---- Businesses (map data only): each named shop's fascia in its chain's or its trade's colours, a name board
  // on the road side of a store set back behind its car park (and of a named church or school), a chemist's green
  // cross and a pub's hanging sign. ----
  const byId=new Map(location.buildings.map(b=>[b.id,b]));
  for(const [i,t] of (layout?.town?.buildings??[]).entries()){
    if(i%50===0)yield;
    const b=byId.get(t.id);
    const name=b?.name;
    if(!b||!name)continue;
    const trade=b.business??(b.use==='shop'?tradeFromName(name)??'shop':null);
    const brand=brandSign(name,b.brand);
    const tradeStyle=trade?TRADE_SIGNS[trade]:null;
    const style={background:brand?.background??(tradeStyle?.background||t.fascia),colour:brand?.colour??tradeStyle?.colour??'#f1ead6',
      weight:brand?.weight??tradeStyle?.weight??'600'};
    const text=brand?.text??name;
    const wall=t.walls.filter(w=>w.shopfront).sort((a,b)=>Math.hypot(b.b.x-b.a.x,b.b.z-b.a.z)-Math.hypot(a.b.x-a.a.x,a.b.z-a.a.z))[0];
    if(wall){
      const len=Math.hypot(wall.b.x-wall.a.x,wall.b.z-wall.a.z);
      const mid={x:(wall.a.x+wall.b.x)/2+wall.out.x*.075,z:(wall.a.z+wall.b.z)/2+wall.out.z*.075};
      const width=Math.min(len-.6,6);
      plan.panels.push({id:`fascia-${t.id}`,face:{kind:'fascia',text,...style,full:!!brand},x:mid.x,y:t.y+3.175,z:mid.z,normal:wall.out,
        width,height:.46,maxWidth:width,twoSided:false,round:false,posts:[],placement:'shop fascia (name from map data)'});
      // Projecting signs at the end of the fascia, square to the street so they are seen along it.
      const along={x:(wall.b.x-wall.a.x)/len,z:(wall.b.z-wall.a.z)/len};
      const end={x:mid.x+along.x*(width/2-.2),z:mid.z+along.z*(width/2-.2)};
      const out=(d:number)=>({x:end.x+wall.out.x*d,z:end.z+wall.out.z*d});
      if(trade==='pharmacy'){
        const c=out(.5);
        plan.panels.push({id:`cross-${t.id}`,face:{kind:'cross'},x:c.x,y:t.y+3.55,z:c.z,normal:along,width:.6,height:.6,twoSided:true,round:false,
          posts:[],placement:'chemist\'s projecting cross (estimated position)',bracket:{x:end.x,y:t.y+3.85,z:end.z}});
      }else if(trade==='pub'){
        const c=out(.62);
        plan.panels.push({id:`hanging-${t.id}`,face:{kind:'hanging',text:name},x:c.x,y:t.y+3.0,z:c.z,normal:along,width:.72,height:.92,twoSided:true,round:false,
          posts:[],placement:'pub sign on a bracket (estimated position)',bracket:{x:end.x,y:t.y+3.55,z:end.z}});
      }
      continue;
    }
    // No shopfront on a road (a store behind its car park; a church; a school): a board high on the wall that
    // faces the nearest road, sized to be read from it.
    if(!['shop','church','school','civic'].includes(b.use))continue;
    const board=nameBoardWall(location,t.walls);
    if(!board)continue;
    const len=Math.hypot(board.b.x-board.a.x,board.b.z-board.a.z);
    const big=b.use==='shop'&&t.ring.length>0&&len>12;
    const width=Math.min(len-1,big?Math.min(10,len*.5):4.5),height=big?1.1:.6;
    if(width<1.5)continue;
    const mid={x:(board.a.x+board.b.x)/2+board.out.x*.08,z:(board.a.z+board.b.z)/2+board.out.z*.08};
    const civicStyle={background:'#f4f2ec',colour:'#1f2a36',weight:'700'};
    const boardStyle=b.use==='shop'?style:civicStyle;
    plan.panels.push({id:`board-${t.id}`,face:{kind:'name-board',text,...boardStyle},x:mid.x,y:t.y+Math.min(t.height-height/2-.3,big?4.6:3.4),z:mid.z,
      normal:board.out,width,height,maxWidth:width,twoSided:false,round:false,posts:[],placement:'name board on the wall facing the road (name from map data)'});
  }

  // ---- Petrol stations: a canopy over the pumps beside the road, with the chain's fascia, and a price board. ----
  const canopy=canopyPlaces(location,buildings);
  for(const [i,f] of location.furniture.entries()){
    if(f.kind!=='fuel-station')continue;
    const brand=brandSign(f.name??'',f.brand);
    const style=brand??{text:f.name??'PETROL',background:TRADE_SIGNS.fuel.background,colour:TRADE_SIGNS.fuel.colour,weight:'800'};
    const H=4.8,at=canopy(f);
    if(at){
      const {axis,toRoad,length:L,width:W}=at,c={x:at.x,z:at.z};
      plan.canopies.push({id:`fuel-${i}`,x:c.x,z:c.z,y:height(c),axis,away:{x:-toRoad.x,z:-toRoad.z},length:L,width:W,height:H,text:style.text,background:style.background,colour:style.colour});
      // Columns (and the pump islands between them) are solid.
      for(const a of [-1,1])for(const k of [-1,1]){
        const p={x:c.x+axis.x*a*L*PUMP_ALONG+toRoad.x*k*PUMP_APART,z:c.z+axis.z*a*L*PUMP_ALONG+toRoad.z*k*PUMP_APART};
        collider(`fuel-${i}-pump-${a}-${k}`,p,.9,1.6);
      }
      // The chain's name on the canopy's edge, facing the road and facing the forecourt.
      for(const side of [1,-1]){
        const n={x:toRoad.x*side,z:toRoad.z*side};
        plan.panels.push({id:`fuel-${i}-canopy-${side}`,face:{kind:'name-board',text:style.text,background:style.background,colour:style.colour,weight:style.weight},
          x:c.x+n.x*(W/2+.02),y:height(c)+H+CANOPY_FASCIA/2,z:c.z+n.z*(W/2+.02),normal:n,width:L*.6,height:CANOPY_FASCIA*.85,maxWidth:L*.6,
          twoSided:false,round:false,posts:[],placement:'petrol station canopy fascia'});
      }
      // The price board by the road, end on to the traffic.
      // (All of it off the road, with half a metre to spare: nearer the canopy where the road is close.)
      const totem=[2,1.5,1,.5].map(out=>({x:c.x+toRoad.x*(W/2+out)+axis.x*(L/2),z:c.z+toRoad.z*(W/2+out)+axis.z*(L/2)}))
        .find(p=>[-1.2,0,1.2].every(u=>[-1,0,1].every(v=>!onRoad(location,p.x+toRoad.x*u+axis.x*v,p.z+toRoad.z*u+axis.z*v))));
      if(totem){
        plan.panels.push({id:`fuel-${i}-totem`,face:{kind:'name-board',text:style.text,background:style.background,colour:style.colour,weight:style.weight},
          x:totem.x,y:height(totem)+3.2,z:totem.z,normal:axis,width:1.4,height:1.2,twoSided:true,round:false,
          posts:[post({x:totem.x-toRoad.x*.4,z:totem.z-toRoad.z*.4},2.6,.07),post({x:totem.x+toRoad.x*.4,z:totem.z+toRoad.z*.4},2.6,.07)],
          placement:'petrol station sign by the road (estimated position)'});
        collider(`fuel-${i}-totem`,totem,1,3.8);
      }
    }
  }
  // (None in the way of a route's own people and cars.)
  // (Nor where it would stand in the way of the learner's or a road user's line: kerbClear.)
  const taken=takenAway(location),off=plan.panels.filter(p=>p.posts.some(taken)||p.id.endsWith('-totem')&&taken(p)),gone=off.flatMap(p=>p.posts),ids=new Set(off.map(p=>p.id));
  if(gone.length){
    plan.panels=plan.panels.filter(p=>!p.posts.some(q=>gone.includes(q)));
    // (What is solid of one is each of its posts, or the whole of it, a price board's.)
    plan.colliders=plan.colliders.filter(c=>!ids.has(c.id)&&!gone.some(q=>q.x===c.position.x&&q.z===c.position.z));
  }
  return plan;
}

/** The wall to hang a name board on: the longest that faces a road, else the one facing the nearest road. */
function nameBoardWall(location:Location,walls:readonly import('./townscape').TownWall[]){
  const len=(w:import('./townscape').TownWall)=>Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z);
  const front=walls.find(w=>w.front);
  if(front)return front;
  const facing=walls.filter(w=>w.facesRoad).sort((a,b)=>len(b)-len(a))[0];
  if(facing)return facing;
  let best:{w:import('./townscape').TownWall;score:number}|null=null;
  for(const w of walls){
    if(len(w)<3)continue;
    const mid={x:(w.a.x+w.b.x)/2,z:(w.a.z+w.b.z)/2};
    for(const r of location.roads){
      if(!nearRoad(r,mid.x,mid.z,80))continue;
      const s=sampleRoad(r,mid.x,mid.z);
      if(s.distance>80)continue;
      const p=pointAtAlong(r,s.along),to={x:(p.x-mid.x)/(s.distance||1),z:(p.z-mid.z)/(s.distance||1)};
      const facingIt=to.x*w.out.x+to.z*w.out.z;
      if(facingIt<.5)continue;
      const score=facingIt*len(w)/(1+s.distance/20);
      if(!best||score>best.score)best={w,score};
    }
  }
  return best?.w??null;
}

/** A bus stop's flag and timetable on its pole, and its shelter if mapped. */
function busStopSigns(plan:SignPlan,s:BusStop,fits:(p:Vec2)=>boolean,hidesLight:(p:Vec2,from:number,to:number,width:number)=>boolean,hidesLong:(side:1|-1)=>boolean):void{
  // Flag on the road side of the pole, square to the traffic so drivers see its face on approach.
  const {width:flagW,height:flagH,bottom,out}=BUS_FLAG;
  const over=(k:number)=>({x:s.x+s.out.x*k,z:s.z+s.out.z*k}),sides=[-1,1] as const;
  const c=over(out*(sides.find(k=>!hidesLight(over(out*k),bottom,bottom+flagH,flagW))??sides.find(k=>!hidesLong(k))??-1));
  plan.panels.push({id:`${s.id}-flag`,face:{kind:'bus-flag',name:s.name??'Bus stop',indicator:s.indicator??null},x:c.x,y:s.y+bottom+flagH/2,z:c.z,
    normal:{x:-s.traffic.x,z:-s.traffic.z},width:flagW,height:flagH,twoSided:true,round:false,
    posts:[{x:s.x,z:s.z,y:s.y,height:BUS_FLAG.pole,radius:.045}],placement:'mapped stop position (OSM node), pole at the back of the kerb'});
  if(!s.shelter)return;
  // A shelter for passengers waiting behind the flag (upstream), a metre back from the kerb, its back panel
  // towards the shops and a clear walkway behind it. Position estimated (OSM maps the stop, not the shelter).
  const length=3.3,depth=Math.min(1.4,Math.max(1,s.pavement-1.6));
  const back=s.out;
  const fromKerb=1.1+depth/2;
  for(const upstream of [4,6,8,2.5,10]){
    const centre={x:s.x-s.traffic.x*upstream+back.x*(fromKerb-.5),z:s.z-s.traffic.z*upstream+back.z*(fromKerb-.5)};
    const corners=[-1,1].flatMap(a=>[-1,1].map(b=>({x:centre.x+s.traffic.x*a*length/2+back.x*b*depth/2,z:centre.z+s.traffic.z*a*length/2+back.z*b*depth/2})));
    if(![...corners,centre].every(fits))continue;
    plan.shelters.push({id:`${s.id}-shelter`,x:centre.x,z:centre.z,y:s.y,axis:s.traffic,back,length,depth,height:2.45});
    plan.colliders.push({id:`${s.id}-shelter`,kind:'wall',position:centre,headingDeg:headingFromDirection(s.traffic)*180/Math.PI,
      size:{width:depth,depth:length,height:2.45},occludes:false,shape:'box'});
    return;
  }
}
