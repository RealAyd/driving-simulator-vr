import {closedEnd} from '../world/closedEnds';
import type {Location,Road,Vec2} from '../contracts';
import {leftLane} from '../world/roadLanes';
import {pointAtAlong,roadHalfWidth,nearRoad,sampleRoad,surfaceAt} from '../world/roadGeometry';
import {drivingView} from '../world/roundabouts';
import {joinsJunction} from '../world/miniRoundabout';
import {bannedAt,bannedNext,wayKeyOf,type Banned} from '../world/bannedTurns';
import runsOut from '../../content/freeDriveWays.json';
import {ahead as roundFrom,project,ringLanes,type RingLanes} from '../world/roundaboutLanes';
import {Boxes,Spots} from '../world/spots';
import {all,type Steps} from '../world/steps';

/**
 * Mock test routes on a location's road network, and the examiner's directions for them. A route is a series of
 * manoeuvres at junctions (side roads, road ends, mini-roundabouts) from where the learner is, chosen so it never
 * runs into a dead end or the edge of the area. Directions follow the wording examiners use ("Take the next road on
 * the left", "At the end of the road, turn right", "At the roundabout, take the second exit"); where the route just
 * follows the road, nothing is said (the briefing asks the learner to follow the road ahead).
 */

export type Turn='left'|'right'|'ahead';
/** Ways on and off a roundabout this near each other round it are one place (metres); and this much of the way round, or more, is
 * to the right, whichever way the road out points. */
const RING_NEAR=4,BESIDE_IN=8,MOST_ROUND=.62;
/** Driving along a road one way, from a point on it (metres along the road's own direction). */
export interface RoadPos{road:Road;dir:1|-1;along:number;
  /** How well the car fits it (from `locate`): metres from the centreline, and the cosine of the angle to the road. */
  fit?:{distance:number;alignment:number};
  /** Come on to it by the first turn of a banned way of two or more (a turn back over a gap between two carriageways): what may not follow. */
  next?:Banned|undefined}
export interface RouteStep{
  /** What the examiner says. */
  say:string;
  turn:Turn;
  /** Mini-roundabout exit (1 = first), when at one, and how many there are (from the way in). */
  exit?:number;exits?:number;
  /** Where the manoeuvre happens. */
  at:Vec2;
  /** The road the learner should be on afterwards, and which way. */
  to:{road:Road;dir:1|-1};
  /** The road it is taken from (the learner is on it before). */
  from:{road:Road;dir:1|-1};
  /** Distance along the route to the manoeuvre (metres from the route's start). */
  distance:number;
  /** The kind of junction: a side road off this one, the end of this road (emerging), a mini-roundabout, or
   *  traffic lights. */
  kind:'side'|'end'|'roundabout'|'lights';
  /** Roads join from both sides here (a crossroads). */
  crossroads:boolean;
}
/** A stretch of the route: a road driven one way between two points on it (metres along the road's own direction). */
export interface RouteLeg{road:Road;dir:1|-1;from:number;to:number}
/** A junction and the way taken through it, as a lesson weighs it. */
export type JunctionChoice=Pick<RouteStep,'kind'|'turn'|'crossroads'|'at'>;
export interface PlanOptions{
  /** Roads to take, in order, from the start (a way to a junction the lesson needs), before choosing freely. */
  forced?:Array<{road:Road;dir:1|-1}>;
  /** How much a lesson wants a junction and way through it (0: no preference): taken more often. */
  prefer?:(j:JunctionChoice)=>number;
  /** Into a street again rather than end the route short (a mock test in a small area). */
  again?:boolean;
  /** Whether the car gets round a sharp turn, or two one just after the other, by these legs: asked where the way turns back on itself
   * (a route worked out afresh; the scenario sets' own ways are given). */
  canTurn?:(legs:readonly RouteLeg[])=>boolean;
}
export interface Route{steps:RouteStep[];legs:RouteLeg[];length:number}

const len=(r:Road)=>r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i]!.x,p.z-r.centreline[i]!.z),0);
const dirAt=(road:Road,along:number,dir:1|-1):Vec2=>{const p=pointAtAlong(road,along);return {x:p.direction.x*dir,z:p.direction.z*dir}};
/** Signed turn from one direction to another, radians: positive is to the right (clockwise). */
const turnAngle=(a:Vec2,b:Vec2)=>Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z);
const ORD=['first','second','third','fourth','fifth'];
/** Sharpest turn a route takes at a side road or road end (radians, about 135°). */
const SHARPEST=2.35;
/** A turn sharper than this (radians, about 110°) from one one-way road onto another beside it is a U-turn between the
 * halves of a dual carriageway. */
const U_TURN=1.9;
/** Driving a route can still do from a turn for it to count as leading on (not soon into a dead end). */
const LEADS_ON=800;
/** Where nothing leads on that far: the least a way on must still allow (to drive on, and to pull up). */
const MIN_ONWARD=200;
/** A street turned into is not turned into again until this many others have been (no circling one block). */
const RECENT=3;
/** A junction this near the last one is one with it to the car (metres). Turned by more than this over the two, or by one sharp turn
 * (radians; 150 and 112 degrees), whether it gets round is looked into. */
const ONE_AFTER=16,HAIRPIN=2.6,SHARP=1.95;
/** And by one turn of this much (100 degrees) from one one-way road to another: round the tip where a road splits in two. */
const ROUND_TIP=1.75;
/** A road square across the car's way counts as this much further off (metres): locate, `along`. */
const ASKEW=6;
/** Driving a start leaves before the first junction (metres). */
const START_ROOM=60;
/** The line of a junction's lights is this far before it at most (metres). */
const LINE_BACK=60;
/** An unnamed road at least this long is a street a route may take (shorter: a link or a stub). */
const UNNAMED_MIN=40;
/** A short slip road between two roads, by the map's own kind of it. */
const isShortLink=(road:Road)=>!road.name&&/^(motorway|trunk|primary|secondary|tertiary)-link-/.test(road.id)&&len(road)<UNNAMED_MIN;
/** Nor more than twice, plus this many times for each 3 km of route (a small town is driven round, not again and
 * again; a long test in a small area has to go back over some streets). */
const TURNS_INTO_PER_3KM=2;

/** How far the way has turned over the last junctions, each straight after the one before (radians), and the leg to the last. */
/** (`into`: on short slip roads, and any road as short straight after one, the way it was going before them.) */
export interface Behind{swing:number;leg?:RouteLeg;into?:Vec2}
/** A way taken at a junction: the road, the way along it and where it is joined. */
export const wayKey=(o:{road:Road;dir:1|-1;from:number})=>wayKeyOf(o.road,o.dir,o.from);
const NONE:ReadonlySet<string>=new Set();
/** Ways a free drive does not take of itself, by place: the road and the direction driven (content/freeDriveWays.json). A signal for one is followed. */
const RUNS_OUT=runsOut as Readonly<Record<string,readonly string[]>>;

interface Option{road:Road;dir:1|-1;from:number;angle:number;
  /** The turn measured further along the new road (20 m): a road that bends straight back is a U-turn in effect. */
  overall:number;
  /** The two roads only come close here, with a kerb between them: no way for a car, however the map lies. */
  kerb?:true;
  /** What may not follow it (RoadPos.next). */
  next?:Banned}
interface Decision{road:Road;dir:1|-1;along:number;at:Vec2;kind:'side'|'end';options:Option[];roundabout:boolean;straight:Option|null;crossroads:boolean;
  /** The junction as it is, where a turn there is banned and so not among the options: the learner sees that road all the same. */
  whole?:Decision;
  /** Short slip roads at a road's end: the way on where the turns there that are allowed leave no other. */
  links?:Option[]}
/** Where a car is that has just taken a way on. */
const onTo=(o:Option):RoadPos=>({road:o.road,dir:o.dir,along:o.from,...(o.next?{next:o.next}:{})});

/** A road's end this near another road joins it (metres). */
const SIDE=7;
export class RoadNetwork{
  /** Turns banned here (Location.bannedTurns), by the road, the way along it and where: left out of every choice. */
  private readonly banned:Banned=new Map();
  private readonly nodes:Array<{x:number;z:number;junction:boolean;radius:number}>=[];
  private readonly ends:Array<Array<{road:Road;dir:1|-1}>>=[];
  private readonly roadNodes=new Map<Road,[number,number]>();
  private readonly sideRoads=new Map<Road,Array<{along:number;road:Road;dir:1|-1}>>();

  /** The place as driven: a roundabout's ring is one junction (drivingView). */
  readonly location:Location;
  /** (And as it is built.) */
  /** `asWritten`: with the turns that are banned, for a set's way, which is its own, and to settle a place. */
  /** `links`: with short slip roads as ways to take, wherever there are any (`withLinks`). */
  constructor(readonly place:Location,asWritten=false,private readonly links=false){
    const location=this.location=drivingView(place);
    if(!asWritten)this.banned=bannedAt(place.bannedTurns);
    for(const j of location.junctions){this.nodes.push({x:j.position.x,z:j.position.z,junction:true,radius:j.radius});this.ends.push([])}
    const NODE=3,met=new Spots<Vec2&{i:number}>(NODE);
    const nodeAt=(p:Vec2)=>{
      const on=location.junctions.findIndex(j=>joinsJunction(j,p));
      if(on>=0)return on;
      // (The first of them that is near, as if each were tried.)
      let first=Infinity;
      met.near(p,NODE,n=>{first=Math.min(first,n.i);return false});
      if(first<Infinity)return first;
      const i=this.nodes.push({x:p.x,z:p.z,junction:false,radius:0})-1;this.ends.push([]);met.add({x:p.x,z:p.z,i});
      return i;
    };
    for(const road of location.roads){
      if(road.centreline.length<2)continue;
      const a=nodeAt(road.centreline[0]!),b=nodeAt(road.centreline.at(-1)!);
      this.ends[a]!.push({road,dir:1});
      if(!road.oneway)this.ends[b]!.push({road,dir:-1});
      this.roadNodes.set(road,[a,b]);
    }
    const boxes=new Boxes(location.roads.map(road=>{
      const xs=road.centreline.map(p=>p.x),zs=road.centreline.map(p=>p.z),list:Array<{along:number;road:Road;dir:1|-1}>=[];
      this.sideRoads.set(road,list);
      return {road,list,length:len(road),x0:Math.min(...xs)-SIDE,x1:Math.max(...xs)+SIDE,z0:Math.min(...zs)-SIDE,z1:Math.max(...zs)+SIDE};
    }));
    for(const other of location.roads){
      if(other.centreline.length<2)continue;
      for(const [end,dir] of [[other.centreline[0]!,1],[other.centreline.at(-1)!,-1]] as const){
        // (Nor in over an end closed to cars.)
        if(dir<0&&other.oneway||this.shut(other,dir>0?-1:1))continue;
        for(const {road,list,length:L} of boxes.at(end)){
          if(other===road||other.level!==road.level)continue;
          const at=sampleRoad(road,end.x,end.z);
          if(at.distance<SIDE&&at.along>8&&at.along<L-8)list.push({along:at.along,road:other,dir});
        }
      }
    }
    for(const list of this.sideRoads.values())list.sort((p,q)=>p.along-q.along);
  }

  /** Whether a road is closed to cars where it ends, going this way along it, and meets no other road there (world/closedEnds.ts). */
  private shut(road:Road,dir:1|-1):boolean{
    return closedEnd(road,dir>0)&&!this.ends[this.roadNodes.get(road)![dir>0?1:0]]!.some(e=>e.road!==road);
  }

  length(road:Road){return len(road)}

  /** The same roads with the short slip roads as ways to take too, where a route without them is too short; null where there are none. */
  withLinks():RoadNetwork|null{
    return this.linked??=this.links||!this.location.roads.some(isShortLink)?null:new RoadNetwork(this.place,false,true);
  }
  private linked:RoadNetwork|null=null;

  /** Where a car at (x, z) heading `heading` is: the nearest road, and which way along it. */
  /** `along`: the road it is driving along, where another it is just passing the end of is as near. */
  locate(x:number,z:number,heading:number,along=false):RoadPos|null{
    let best:{road:Road;s:ReturnType<typeof sampleRoad>;score:number}|null=null;
    for(const road of this.location.roads){
      const s=sampleRoad(road,x,z),score=s.distance+(along?ASKEW*(1-Math.abs(s.direction.x*Math.sin(heading)-s.direction.z*Math.cos(heading))):0);
      if(!best||score<best.score)best={road,s,score};
    }
    if(!best||best.s.distance>12)return null;
    const fwd={x:Math.sin(heading),z:-Math.cos(heading)};
    const dot=best.s.direction.x*fwd.x+best.s.direction.z*fwd.z,dir:1|-1=dot>=0?1:-1;
    const fit={distance:best.s.distance,alignment:Math.abs(dot)};
    if(dir<0&&best.road.oneway)return {road:best.road,dir:1,along:best.s.along,fit};
    return {road:best.road,dir,along:best.s.along,fit};
  }

  /** Every decision on a road driven one way, worked out once: planning a route asks for the same roads many times. */
  private readonly whole=new Map<Road,Partial<Record<1|-1,Decision[]>>>();
  /** The decisions ahead on a road driven one way from `along`: side roads, then the road's end. */
  private decisions(pos:RoadPos):Decision[]{
    const all=this.asDrawn(pos);
    return this.banned.size?all.map(d=>this.allowed(d,pos.next)).filter(d=>d.kind==='end'||d.options.length>0):all;
  }
  /** The same with the turns that are banned: the roads there are. */
  private asDrawn({road,dir,along}:RoadPos):Decision[]{
    const both=this.whole.get(road)??{},all=both[dir]??=this.allDecisions(road,dir);
    this.whole.set(road,both);
    return all.filter(d=>d.kind==='end'||(dir>0?d.along>along+4:d.along<along-4));
  }
  /** A junction with only the turns that are allowed there, having come by a way that `next` may not follow. */
  private allowed(d:Decision,next?:Banned):Decision{
    const here=this.banned.get(wayKey({road:d.road,dir:d.dir,from:d.along})),rules=[here,next].filter((r):r is Banned=>r instanceof Map);
    if(!rules.length)return d;
    const left=(os:Option[])=>os.flatMap(o=>{
      const next=bannedNext(rules,wayKey(o));
      return next===true?[]:next?[{...o,next}]:[o];
    });
    let options=left(d.options);
    if(d.options.length&&!options.length)options=left(d.links??[]);
    if(options.length===d.options.length&&options.every((o,i)=>o===d.options[i]))return d;
    const straight=d.straight&&options.find(o=>wayKey(o)===wayKey(d.straight!))||null;
    return {...d,options,straight,whole:d};
  }
  /** What may not follow a way driven (its legs): the last of them may be the first turn of a banned way of two. */
  after(legs:readonly RouteLeg[]):Banned|undefined{
    let next:Banned|undefined;
    for(let i=1;this.banned.size&&i<legs.length;i++){
      const a=legs[i-1]!,b=legs[i]!,k=wayKey({road:b.road,dir:b.dir,from:b.from}),on=bannedNext([this.banned.get(wayKey({road:a.road,dir:a.dir,from:a.to})),next],k);
      // (The same road in two pieces, up to here and on: still on it.)
      if(a.road===b.road&&a.dir===b.dir)continue;
      next=on===true?undefined:on;
    }
    return next;
  }
  private allDecisions(road:Road,dir:1|-1):Decision[]{
    const L=len(road);
    const out:Decision[]=[];
    const optionFrom=(o:{road:Road;dir:1|-1},at:number,from?:number):Option=>{
      const start=from??(o.dir>0?0:len(o.road));
      const along=(m:number)=>o.dir>0?Math.min(start+m,len(o.road)):Math.max(start-m,0);
      const inDir=dirAt(road,at,dir),p0=pointAtAlong(o.road,start),p1=pointAtAlong(o.road,along(20));
      return {road:o.road,dir:o.dir,from:start,angle:turnAngle(inDir,dirAt(o.road,along(6),o.dir)),overall:turnAngle(inDir,{x:p1.x-p0.x,z:p1.z-p0.z})};
    };
    for(const e of [...(this.sideRoads.get(road)??[])].sort((p,q)=>dir*(p.along-q.along))){
      const p=pointAtAlong(road,e.along);
      const o=optionFrom(e,e.along);
      if(this.kerbBetween(pointAtAlong(e.road,o.from),p,e.road,road))o.kerb=true;
      // Not a side road that doubles back (joining at a sharp angle): almost a U-turn, not a test manoeuvre.
      if(!this.fit(o))continue;
      // A road joining opposite, within a few metres: a crossroads.
      const crossroads=(this.sideRoads.get(road)??[]).some(x=>x!==e&&Math.abs(x.along-e.along)<10&&Math.sign(optionFrom(x,x.along).angle)===-Math.sign(o.angle));
      out.push({road,dir,along:e.along,at:{x:p.x,z:p.z},kind:'side',options:[o],roundabout:false,straight:null,crossroads});
    }
    const endAlong=dir>0?L:0;
    const [na,nb]=this.roadNodes.get(road)!;
    const node=dir>0?nb:na;
    const options:Option[]=[];
    for(const e of this.ends[node]!)if(e.road!==road)options.push(optionFrom(e,endAlong));
    // T-junction: the road ends at the side of a through road.
    const end=pointAtAlong(road,endAlong);
    // (Not over an end closed to cars: bollards, or only a path on. Warwick, the old Birmingham Road.)
    if(!this.shut(road,dir))for(const other of this.location.roads){
      if(other===road||other.level!==road.level||!nearRoad(other,end.x,end.z,7))continue;
      const at=sampleRoad(other,end.x,end.z);
      if(at.distance>7||at.along<3||at.along>len(other)-3)continue;
      const kerb=this.kerbBetween(end,pointAtAlong(other,at.along),road,other)?{kerb:true as const}:{};
      options.push({...optionFrom({road:other,dir:1},endAlong,at.along),...kerb});
      if(!other.oneway)options.push({...optionFrom({road:other,dir:-1},endAlong,at.along),...kerb});
    }
    const n=this.nodes[node]!;
    // At a mini-roundabout every exit counts (they are numbered); elsewhere no doubling back.
    const links=n.junction?[]:options.filter(o=>!this.fit(o)&&this.fit(o,true));
    if(!n.junction)for(let k=options.length-1;k>=0;k--)if(!this.fit(options[k]!))options.splice(k,1);
    const straight=options.filter(o=>Math.abs(o.angle)<.6).sort((a,b)=>Math.abs(a.angle)-Math.abs(b.angle))[0]??null;
    const crossroads=!!straight&&options.some(o=>o.angle<-.6)&&options.some(o=>o.angle>.6);
    out.push({road,dir,along:endAlong,at:n.junction?{x:n.x,z:n.z}:{x:end.x,z:end.z},kind:'end',options,roundabout:n.junction,straight,crossroads,...(links.length?{links}:{})});
    return out;
  }

  /** From the end of one road to the middle of another it comes close to: pavement or an island on the way. */
  private kerbBetween(a:Vec2,b:Vec2,from:Road,to:Road):boolean{
    const d=Math.hypot(b.x-a.x,b.z-a.z);
    // (On to its carriageway already.)
    if(d<roadHalfWidth(to)+.3)return false;
    for(let s=0;s<d;s+=.5){const k=surfaceAt(this.location,a.x+(b.x-a.x)*s/d,a.z+(b.z-a.z)*s/d);if(k&&k.kind!=='carriageway')return true}
    return false;
  }

  /**
   * A route of about `target` metres from a position: at each junction it sometimes turns (side roads), and at
   * road ends it picks a way on, never straight back and never into a dead end. Deterministic for a seed.
   */
  plan(start:RoadPos,target:number,seed=1,options:PlanOptions={}):Route{
    let state=seed>>>0||1;
    const rand=()=>{state=Math.imul(state^(state>>>15),2246822507)+0x9e3779b9>>>0;return (state>>>8)/16777216};
    let best:Route={steps:[],legs:[],length:0};
    for(let attempt=0;attempt<60;attempt++){
      const steps:RouteStep[]=[],legs:RouteLeg[]=[];
      let pos=start,distance=0,ok=true,lastSay='',stuck=false,behind:Behind={swing:0};
      // Roads already driven: a route should not go round the same block twice.
      const key=(r:Road)=>r.name??r.id;
      const driven=new Map<string,number>([[key(start.road),1]]);
      const uses=(r:Road)=>driven.get(key(r))??0;
      // The streets turned into, in order: one among the last few is not turned into again (round the same block).
      const entered:string[]=[key(start.road)];
      const most=2+Math.floor(target/3000)*TURNS_INTO_PER_3KM;
      const lately=(r:Road)=>entered.slice(-RECENT).includes(key(r))||uses(r)>=most;
      const forced=[...(options.forced??[])];
      const want=(d:Decision,o:Option)=>options.prefer?.(this.choice(d,o))??0;
      while(distance<target&&steps.length<80){
        // (Not where it cannot get round: a sharp turn between narrow kerbs, or two turnings one after another that bring it back the way
        // it came, round the island of a split mouth. Bletchley, Rickley Lane.)
        const from=pos,back=behind,gets=options.canTurn;
        const ds=this.decisions(pos).map(d=>{
          if(!gets)return d;
          const left=d.options.filter(o=>this.canGo(back,from,d,o,gets));
          return left.length===d.options.length?d:{...d,options:left,straight:d.straight&&left.includes(d.straight)?d.straight:null,...(back.into?{whole:d.whole??d}:{})};
        }).filter(d=>d.kind==='end'||d.options.length>0);
        // A road that ends in a dead end (the edge of the area): the last side road off it is the way on.
        // (Only looked for where it is asked about: a way through given roads never does, and how far every road leads on is long work.)
        const end=ds.at(-1);let found:Decision|null|undefined;
        // (Where nothing leads on far, as on a few streets with no loops: the side road that goes furthest, if it
        // goes further than the way on at the end.)
        const furthest=(os:Option[])=>Math.max(0,...os.map(o=>this.reach(o)));
        const sides=ds.filter(d=>d.kind==='side');
        const lastSide=()=>{
          if(found!==undefined)return found;
          const deadEnd=!!end&&end.kind==='end'&&!end.options.some(o=>this.leadsOn(o));
          return found=!deadEnd?null:[...sides].reverse().find(d=>this.leadsOn(d.options[0]!))
            ??sides.filter(d=>this.reach(d.options[0]!)>furthest(end.options)+50).sort((a,b)=>this.reach(b.options[0]!)-this.reach(a.options[0]!))[0]??null;
        };
        let taken:{d:Decision;o:Option}|null=null;
        // Again and again if need be: any way off this road from which one can drive on for ever (where none can, the furthest), the
        // least driven of them.
        if(options.again&&!options.forced?.length){
          const ways=ds.flatMap(d=>d.options.map(o=>({d,o}))),forEver=ways.filter(w=>this.goesOn(w.o));
          // (A side road straight after the last turn leaves no time to signal: only where no other goes on.)
          const later=forEver.filter(w=>w.d.kind==='end'||Math.abs(w.d.along-pos.along)>35),on=later.length?later:forEver;
          const far=Math.max(0,...ways.map(w=>this.reach(w.o))),may=on.length?on:ways.filter(w=>this.reach(w.o)>=Math.max(MIN_ONWARD,far*.8));
          const count=(w:{o:Option})=>uses(w.o.road)+(key(w.o.road)!==key(pos.road)&&entered.slice(-RECENT).includes(key(w.o.road))?1:0);
          const least=Math.min(...may.map(count)),few=may.filter(w=>count(w)===least);
          taken=few[Math.floor(rand()*few.length)]??null;
          if(!taken){ok=steps.length>0;break}
        }
        if(!taken)for(const d of ds){
          // On the way to a junction the lesson needs: the roads given, in order.
          const next=forced[0];
          if(next){
            const o=d.options.find(x=>x.road===next.road&&x.dir===next.dir);
            if(o){forced.shift();taken={d,o};break}
            if(d.kind==='side')continue;
            forced.length=0;
          }
          if(d.kind==='side'){
            // Not straight after the last manoeuvre (room to signal), and not every road: more often when a lesson
            // wants this turn.
            const o=d.options[0]!,keen=want(d,o)>0;
            if(d===lastSide()){
              // Forced (the road ahead is a dead end), but not round the same block again: the route ends here.
              if(key(o.road)!==key(pos.road)&&lately(o.road)){ok=steps.length>0||distance>=MIN_ONWARD;stuck=true;break}
              taken={d,o};break;
            }
            if(Math.abs(d.along-pos.along)>35&&uses(o.road)<=(keen?1:0)&&rand()<(keen?.85:.3)&&this.leadsOn(o)){taken={d,o};break}
            continue;
          }
          // Not into a street turned into lately (round the same block again and again in a small town): the route
          // ends instead.
          const fresh=d.options.filter(o=>key(o.road)===key(pos.road)||!lately(o.road));
          let viable=fresh.filter(o=>this.leadsOn(o));
          // Nothing leads on far: the way that goes furthest, while it leaves room to drive on and pull up.
          if(viable.length===0){const far=furthest(fresh);if(far>=MIN_ONWARD)viable=fresh.filter(o=>this.reach(o)>=far-1)}
          // Into a dead end (the edge of the area): the route ends at the last junction (or, with none yet, here if
          // it has gone some way: a road to follow, then the pull-up).
          if(viable.length===0){ok=steps.length>0||distance>=MIN_ONWARD;stuck=true;break}
          // Short links (a few metres between two junctions on the map) only when there is nothing else: two
          // manoeuvres moments apart are confusing to follow.
          const room=(o:Option)=>o.dir>0?len(o.road)-o.from:o.from;
          if(viable.some(o=>room(o)>40))viable=viable.filter(o=>room(o)>40);
          // A lesson's kind of turn wherever there is one (most of the time: some variety).
          if(options.prefer&&rand()<.85){const keen=viable.filter(x=>want(d,x)>0);if(keen.length)viable=keen}
          const least=Math.min(...viable.map(o=>uses(o.road)));
          viable=viable.filter(o=>uses(o.road)===least);
          // Prefer going on (ahead) sometimes, turning otherwise; or what the lesson wants.
          let o:Option;
          if(options.prefer&&viable.some(x=>want(d,x)>0)){
            const w=viable.map(x=>1+3*Math.max(0,want(d,x))),total=w.reduce((a,b)=>a+b,0);
            let r=rand()*total,i=0;
            while(i<viable.length-1&&r>=w[i]!){r-=w[i]!;i++}
            o=viable[i]!;
          }else o=d.straight&&viable.includes(d.straight)&&rand()<.45?d.straight:viable[Math.floor(rand()*viable.length)]!;
          taken={d,o};
        }
        if(!ok||!taken||stuck)break;
        const {d,o}=taken;
        behind=this.past(behind,pos,d,o);
        distance+=Math.abs(d.along-pos.along);
        let turn:Turn=Math.abs(o.angle)<.6?'ahead':o.angle>0?'right':'left';
        let say:string;
        // (Said of the roads there are: one that may not be turned into is counted too.)
        const as=d.whole??d;
        let exit:number|undefined,exits:number|undefined;
        // Traffic lights at the junction: the examiner names them ("At the traffic lights, turn left").
        const lights=this.lightsAt(d);
        if(lights){
          const sameRoad=!!o.road.name&&o.road.name===pos.road.name;
          say=turn==='ahead'?(sameRoad?'':'At the traffic lights, go straight ahead.'):`At the traffic lights, turn ${turn}.`;
        }else if(d.roundabout){
          // Exits counted clockwise from the left (UK), the way the learner would count them.
          // (The way back, on a road split into one-way halves at the roundabout, can measure as a sharp left: it is
          // the last exit going round, not the first.)
          const back=(x:Option)=>{
            if(x.angle>-1.9)return false;
            const p=pointAtAlong(x.road,x.dir>0?Math.min(x.from+20,len(x.road)):Math.max(x.from-20,0));
            return sampleRoad(pos.road,p.x,p.z).distance<15;
          };
          const round=(x:Option)=>back(x)?x.angle+2*Math.PI:x.angle;
          const order=[...as.options].sort((a,b)=>round(a)-round(b));
          exit=order.findIndex(x=>wayKey(x)===wayKey(o))+1;exits=order.length;
          const round2=this.wayRound(d.at,pos,o);
          if(round2)({exit,exits,turn}=round2);
          const way=turn==='ahead'?', that\'s straight ahead':turn==='left'?', that\'s to the left':', that\'s to the right';
          say=`At the roundabout, take the ${ORD[exit-1]??`${exit}th`} exit${way}.`;
        }else if(d.kind==='side'&&turn==='ahead'){
          // A side road leaving at a shallow angle (a fork): "bear left", as examiners say. (It said "the next road on
          // the left" while the step was ahead: the owner heard left as the assisted car carried on along the fork.)
          say=`Bear ${o.angle>0?'right':'left'}.`;
        }else if(d.kind==='side'){
          // "The next road" unless a road on the same side comes first.
          const barred=this.banned.size?this.asDrawn(pos).filter(x=>!this.allowed(x,pos.next).options.length):[],sameSide=[...ds,...barred].filter(x=>x.kind==='side'&&x.along*pos.dir<d.along*pos.dir&&Math.sign(x.options[0]!.angle)===Math.sign(o.angle)).length;
          say=`Take the ${sameSide===0?'next':ORD[sameSide]} road on the ${turn==='right'?'right':'left'}.`;
        }else if(as.straight&&turn!=='ahead'){
          say=`At the junction, turn ${turn}.`;
        }else if(turn==='ahead'){
          // Only where there is a real choice and a different road ahead; the same road carrying on is "follow the road".
          // (On to a slip road where another way goes ahead too: which side of that one it is.)
          const sameRoad=!!o.road.name&&o.road.name===pos.road.name,beside=isShortLink(o.road)?as.options.find(x=>wayKey(x)!==wayKey(o)&&Math.abs(x.angle)<.6):undefined;
          say=beside?`Bear ${o.angle>beside.angle?'right':'left'}.`:as.options.length>1&&!sameRoad?'At the junction, go straight ahead.':'';
        }else{
          say=`At the end of the road, turn ${turn}.`;
        }
        if(say&&say===lastSay&&steps.length>0&&distance-steps.at(-1)!.distance<40)say=`Then ${say[0]!.toLowerCase()}${say.slice(1)}`;
        lastSay=say;
        if(say)steps.push({say,turn,...(exit&&exits?{exit,exits}:{}),at:d.at,to:{road:o.road,dir:o.dir},from:{road:pos.road,dir:pos.dir},distance,
          kind:this.choice(d,o).kind,crossroads:d.crossroads});
        legs.push({road:pos.road,dir:pos.dir,from:pos.along,to:d.along});
        // (Counted when turned into: carrying on along the same street is not driving it again.)
        if(key(o.road)!==key(pos.road)){driven.set(key(o.road),uses(o.road)+1);entered.push(key(o.road))}
        pos=onTo(o);
      }
      // On along the road after the last direction (up to 80 m): the route stopped at that junction, so the assisted
      // steering had no way on and carried straight on over the corner (the owner's report, Wakefield: into a sign).
      if(ok){const room=pos.dir>0?len(pos.road)-pos.along:pos.along;if(room>5)legs.push({road:pos.road,dir:pos.dir,from:pos.along,to:pos.along+pos.dir*Math.min(80,room-1)})}
      if(ok&&distance>best.length){best={steps,legs,length:distance};if(distance>=target)break}
    }
    return best;
  }

  /**
   * Whether a turn suits a test route: not one that doubles back (a sharp angle, or a lane that bends round to run
   * back beside the road just left), and not onto a short unnamed road (a link or stub; the examiner names none, so
   * a longer unnamed street, common on industrial estates, is fine), but for a slip road where `links`.
   */
  private fit(o:Option,links=this.links):boolean{
    return Math.abs(o.angle)<=SHARPEST&&Math.abs(o.overall)<=SHARPEST&&(!!o.road.name||len(o.road)>=UNNAMED_MIN||links&&isShortLink(o.road));
  }

  /** Lights at a junction that face the way in to it: the learner comes to their line on the way, not only somewhere round the
   * junction (a slip road, a side road just beside it). A junction the map draws as several, one set of lights: from the first. */
  private readonly lit=new Map<Decision,boolean>();
  private lightsAt(d:Decision):boolean{
    const as=d.whole??d;let is=this.lit.get(as);
    if(is===undefined)this.lit.set(as,is=!d.roundabout&&this.facing(d));
    return is;
  }
  private facing(d:Decision):boolean{
    const near=this.location.signals.filter(g=>g.kind==='junction'&&Math.hypot(g.position.x-d.at.x,g.position.z-d.at.z)<35);
    if(near.length===0)return false;
    const stops=near.flatMap(g=>g.stops);
    // Back along the road, and the one that runs straight on into it, and so on.
    let pieces=[{road:d.road,dir:d.dir,end:d.along,left:LINE_BACK}];
    for(let k=0;k<6&&pieces.length;k++){
      if(pieces.some(p=>stops.some(s=>s.roadId===p.road.id&&s.dir===p.dir&&(p.end-s.along)*p.dir>-4&&(p.end-s.along)*p.dir<p.left)))return true;
      pieces=pieces.flatMap(p=>{
        const start=p.dir>0?0:len(p.road),left=p.left-Math.abs(p.end-start),c=pointAtAlong(p.road,start),way=dirAt(p.road,start,p.dir);
        if(left<=0)return [];
        return this.location.roads.flatMap(road=>road===p.road||road.level!==p.road.level?[]:([1,-1] as const).flatMap(dir=>{
          if(dir<0&&road.oneway)return [];
          const end=dir>0?len(road):0,e=pointAtAlong(road,end);
          return Math.hypot(e.x-c.x,e.z-c.z)<1&&Math.abs(turnAngle(dirAt(road,end,dir),way))<.6?[{road,dir,end,left}]:[];
        }));
      });
    }
    return false;
  }

  /** The junction and way through it, as a lesson weighs it. */
  /**
   * At a roundabout bigger than a mini: which exit it is, of how many, going round it, and which way that is. (By the roads'
   * directions alone, a way out most of the way round could read as "the first exit, to the left".)
   */
  private wayRound(at:Vec2,pos:RoadPos,o:Option):{exit:number;exits:number;turn:Turn}|null{
    const r=this.bigRing(at);
    if(!r)return null;
    const {from,own}=this.outOf(r,pos,o);
    const outs=r.exits.map(e=>roundFrom(r,from,e)).filter(d=>d>RING_NEAR&&d<r.length-RING_NEAR),exit=outs.filter(d=>d<own-RING_NEAR).length+1,share=own/r.length;
    const turn:Turn=share>=MOST_ROUND?'right':Math.abs(o.angle)<.6?'ahead':share<=1-MOST_ROUND||o.angle<0?'left':'right';
    return {exit,exits:Math.max(exit,outs.length+(own>r.length-RING_NEAR?1:0)),turn};
  }

  /** Where a way in meets a roundabout, and how far round from it a way out leaves (metres). */
  private outOf(r:RingLanes,pos:RoadPos,o:Option):{from:number;own:number}{
    const on=pos.dir>0?pos.road.centreline.at(-1)!:pos.road.centreline[0]!,off=o.dir>0?o.road.centreline[0]!:o.road.centreline.at(-1)!,from=project(r,on).along;
    const own=roundFrom(r,from,project(r,off).along),way=dirAt(pos.road,pos.dir>0?len(pos.road):0,pos.dir);
    // (Out beside the way in: on its left, the first exit; on its right, all the way round.)
    return {from,own:own<BESIDE_IN&&(off.x-on.x)*way.z-(off.z-on.z)*way.x<=0?own+r.length:own};
  }

  /** The ways on to a few metres of road with both ends at the one junction: part of it, not a way out of it. (Taken for one, the way jumped 12 m
   * across the junction and the car went over the pavement. Hereford, Newtown Road.) */
  get scraps():ReadonlySet<string>{
    return this.inOne??=new Set(this.location.roads.flatMap(road=>{
      const [a,b]=this.roadNodes.get(road)!,L=len(road);
      return a===b&&L<ONE_AFTER?[wayKey({road,dir:1,from:0}),wayKey({road,dir:-1,from:L})]:[];
    }));
  }
  private inOne?:ReadonlySet<string>;

  /** The lanes round a roundabout bigger than a mini, if there is one here. */
  private bigRing(at:Vec2):RingLanes|undefined{
    const j=this.location.junctions.find(j=>Math.hypot(j.position.x-at.x,j.position.z-at.z)<.5);
    return j&&ringLanes(j);
  }

  /** Whether a way off a roundabout is right beside the way in, on its left. */
  private hardBy(at:Vec2,pos:RoadPos,o:Option):boolean{
    const r=this.bigRing(at);
    return !!r&&this.outOf(r,pos,o).own<BESIDE_IN;
  }

  private choice(d:Decision,o:Option):JunctionChoice{
    const lights=this.lightsAt(d);
    // Where this road carries straight on, turning off it is turning into a side road (the map often splits a
    // road at every junction, so it shows as a road end); only with no way ahead is it emerging from a road end.
    // (At a crossroads the priority is not known from the map: it counts as a road end, with care both ways.)
    const as=d.whole??d,kind=d.roundabout?'roundabout':lights?'lights':d.kind==='side'||as.straight&&!d.crossroads?'side':'end';
    return {kind,turn:Math.abs(o.angle)<.6?'ahead':o.angle>0?'right':'left',crossroads:d.crossroads,at:d.at};
  }

  /** What is behind the car once it has gone from `pos` through `d` by `o`. */
  private past(b:Behind,pos:RoadPos,d:Decision,o:Option):Behind{
    return {swing:d.roundabout?0:(Math.abs(d.along-pos.along)<ONE_AFTER?b.swing:0)+o.angle,leg:{road:pos.road,dir:pos.dir,from:pos.along,to:d.along},
      ...(isShortLink(o.road)||b.into&&len(o.road)<UNNAMED_MIN?{into:b.into??dirAt(pos.road,d.along,pos.dir)}:{})};
  }
  /** Whether the car can go that way: not over a kerb; not off a roundabout right beside the way on to it, on its left (the car went
   * on round the ring and off it over the grass, again and again); and where it is sharp, or brings it back the way it came, only if
   * there is room to get round. */
  private canGo(b:Behind,pos:RoadPos,d:Decision,o:Option,canTurn:(legs:readonly RouteLeg[])=>boolean):boolean{
    if(o.kerb||this.scraps.has(wayKey(o)))return false;
    // (Nor back by a slip road, through the gap in a dual carriageway: no way to lengthen a test. Stoke, Newcastle Road.)
    if(b.into&&this.links){const p=pointAtAlong(o.road,o.from),q=pointAtAlong(o.road,Math.max(0,Math.min(len(o.road),o.from+o.dir*20)));if(Math.abs(turnAngle(b.into,{x:q.x-p.x,z:q.z-p.z}))>U_TURN)return false}
    const soon=Math.abs(d.along-pos.along)<ONE_AFTER;
    const gets=()=>canTurn([...soon&&b.leg?[b.leg]:[],{road:pos.road,dir:pos.dir,from:pos.along,to:d.along},{road:o.road,dir:o.dir,from:o.from,to:o.dir>0?len(o.road):0}]);
    const halves=pos.road.oneway&&o.road.oneway;
    // (Round a mini and back the way it came, off by the other half of a split road: its corner can be too tight. Hendon, Lismore Boulevard. A bigger
    // one is gone right round: there is room.)
    if(d.roundabout)return !this.hardBy(d.at,pos,o)&&(!halves||Math.abs(o.angle)<=SHARP||!!this.bigRing(d.at)||gets());
    // (At the tip of a split road the car went over the pavement, turned by 105 degrees. Hartlepool, Church Street.)
    if(Math.abs((soon?b.swing:0)+o.angle)<=HAIRPIN&&Math.abs(o.angle)<=(halves?ROUND_TIP:SHARP))return true;
    return gets();
  }

  /**
   * The roads to take from `start` to the nearest junction a lesson needs (`goal`), through it, by the shortest
   * way (within `reach` metres); null when there is none.
   */
  wayTo(start:RoadPos,goal:(j:JunctionChoice)=>boolean,seed=1,reach=1600,canTurn:(legs:readonly RouteLeg[])=>boolean=()=>true,behind:Behind={swing:0}):{way:Array<{road:Road;dir:1|-1}>;at:Vec2;end:RoadPos;behind:Behind}|null{
    const key=(p:RoadPos)=>this.stateKey(p.road,p.dir,p.along,p.next);
    const dist=new Map<string,number>([[key(start),0]]);
    const prev=new Map<string,{from:string;road:Road;dir:1|-1}>();
    const open:Array<[number,RoadPos]>=[[0,start]],came=new Map<string,Behind>([[key(start),behind]]);
    let best:{cost:number;from:string;through:Option;at:Vec2;behind:Behind}|null=null;
    while(open.length){
      open.sort((a,b)=>a[0]-b[0]);
      const [cost,pos]=open.shift()!,k=key(pos);
      if(cost>(dist.get(k)??Infinity)||cost>reach||(best&&cost>=best.cost))continue;
      for(const d of this.decisions(pos)){
        const c=cost+Math.abs(d.along-pos.along),back=came.get(k)??{swing:0},options=d.options.filter(o=>this.canGo(back,pos,d,o,canTurn));
        // (In a small area where nothing leads on far, as the planner does: what leaves room to drive on.)
        let viable=options.filter(o=>this.leadsOn(o));
        if(viable.length===0)viable=options.filter(o=>this.reach(o)>=MIN_ONWARD);
        const through=viable.filter(o=>goal(this.choice(d,o)));
        if(through.length&&(!best||c<best.cost)){const o=through[Math.abs(seed)%through.length]!;best={cost:c,from:k,through:o,at:d.at,behind:this.past(back,pos,d,o)}}
        for(const o of viable){
          const np=onTo(o),nk=key(np);
          if(c<(dist.get(nk)??Infinity)){dist.set(nk,c);came.set(nk,this.past(back,pos,d,o));prev.set(nk,{from:k,road:o.road,dir:o.dir});open.push([c,np])}
        }
      }
    }
    if(!best)return null;
    const way:Array<{road:Road;dir:1|-1}>=[];
    for(let k=best.from;prev.has(k);k=prev.get(k)!.from)way.unshift({road:prev.get(k)!.road,dir:prev.get(k)!.dir});
    way.push({road:best.through.road,dir:best.through.dir});
    return {way,at:best.at,end:{road:best.through.road,dir:best.through.dir,along:best.through.from},behind:best.behind};
  }

  /**
   * A set route through points, in order (each passed within `near` metres): the way at each junction found by the
   * shortest search, then planned as a test route (the examiner's words, the legs to steer), carrying on up to 80 m
   * past the last point. Null when the points cannot be reached in that order (one-way streets kept to).
   */
  planThrough(start:RoadPos,through:readonly Vec2[],near=20,reach=4000):Route|null{return all(this.planThroughSteps(start,through,near,reach))}
  /** The same with places to pause. */
  *planThroughSteps(start:RoadPos,through:readonly Vec2[],near=20,reach=4000):Steps<Route|null>{
    // Points of `through` from index `wp` passed driving `road` one way from `a` to `b` (how many).
    // (A road nowhere near the next point passes none: told from the box round it, without walking along it.)
    const boxes=new Map<Road,[number,number,number,number]>();
    const box=(r:Road)=>{const xs=r.centreline.map(p=>p.x),zs=r.centreline.map(p=>p.z),b:[number,number,number,number]=[Math.min(...xs)-near,Math.max(...xs)+near,Math.min(...zs)-near,Math.max(...zs)+near];boxes.set(r,b);return b};
    // (The places looked at along a road, each worked out once: the search comes along the same roads again and again.)
    const points=new Map<string,Vec2[]>();
    const passes=(road:Road,dir:1|-1,a:number,b:number,wp:number)=>{
      let k=wp;
      const next=through[k],[x0,x1,z0,z1]=boxes.get(road)??box(road);
      if(!next||next.x<x0||next.x>x1||next.z<z0||next.z>z1)return k;
      const key=`${road.id}|${dir}|${a}`;
      let on=points.get(key);
      if(!on)points.set(key,on=[]);
      for(let s=a,i=0;k<through.length&&(dir>0?s<=b:s>=b);s+=dir*2,i++){
        const p=on[i]??=pointAtAlong(road,s);
        while(k<through.length&&Math.hypot(p.x-through[k]!.x,p.z-through[k]!.z)<near)k++;
      }
      return k;
    };
    // (Each with the road before it, not the whole way there: only the one that arrives is written out.)
    type Taken={road:Road;dir:1|-1;before:Taken|null};
    type State={pos:RoadPos;cost:number;wp:number;way:Taken|null};
    const open:State[]=[{pos:start,cost:0,wp:0,way:null}];
    const seen=new Map<string,number>();
    // (Kept in order as each is put in, after those that cost the same: sorting them all again each time took seconds.)
    const put=(s:State)=>{let a=0,b=open.length;while(a<b){const m=(a+b)>>1;if(open[m]!.cost<=s.cost)a=m+1;else b=m}open.splice(a,0,s)};
    while(open.length){
      const s=open.shift()!;yield;
      if(s.cost>reach)break;
      const L=len(s.pos.road),toEnd=s.pos.dir>0?L:0;
      if(passes(s.pos.road,s.pos.dir,s.pos.along,toEnd,s.wp)===through.length){
        // (Planned to the last junction taken: the plan then runs on along the last road.)
        const forced:Array<{road:Road;dir:1|-1}>=[];for(let w=s.way;w;w=w.before)forced.push({road:w.road,dir:w.dir});
        const route=this.plan(start,Math.max(1e-3,s.cost),1,{forced:forced.reverse()});
        return route.legs.length?route:null;
      }
      for(const d of this.decisions(s.pos)){
        const wp=passes(s.pos.road,s.pos.dir,s.pos.along,d.along,s.wp),cost=s.cost+Math.abs(d.along-s.pos.along);
        for(const o of d.options){
          const k=`${this.stateKey(o.road,o.dir,o.from,o.next)}|${wp}`;
          if((seen.get(k)??Infinity)<=cost)continue;
          seen.set(k,cost);
          put({pos:onTo(o),cost,wp,way:{road:o.road,dir:o.dir,before:s.way}});
        }
      }
    }
    return null;
  }

  /**
   * The best of many routes for a purpose (a lesson's junctions): the highest `score` among routes of at least
   * 70% of `target`, trying seeds from `seed`.
   */
  planFor(start:RoadPos,target:number,seed:number,score:(route:Route)=>number,tries=30,options:PlanOptions={}):Route{
    let best:{route:Route;score:number}|null=null;
    for(let k=0;k<tries;k++){
      const route=this.plan(start,target,seed+k*7919,options);
      if(route.length<target*.7&&best)continue;
      const sc=score(route);
      if(!best||sc>best.score)best={route,score:sc};
    }
    return best!.route;
  }

  /**
   * The way ahead for free driving (no route): along the road from `pos`; the next turning on the side signalled
   * (`turn`, at least `from` metres on); at a road's end the way signalled, else straight on, else the way that leads
   * furthest. About `metres` long, or to a dead end; with how far along it the signalled turning is (null: none),
   * and whether it stops at a dead end or the edge of the area (`ends`: nothing leads on from its last leg).
   * At a road's end a way that leads on comes before one that soon ends, straight on or not (straight on into the
   * last few metres before the edge of the area is how the car ran off the end of the road).
   * `slowing`: metres the car needs to slow for a turning; one signalled nearer than that is passed (at a road's end,
   * where the way also goes straight on), since the car would run wide off the road trying to take it.
   */
  wayAhead(pos:RoadPos,turn:'left'|'right'|null,metres=220,from=8,slowing=0,avoid:ReadonlySet<string>=NONE,toTurning=false):{legs:RouteLeg[];turnAt:number|null;ends:boolean}{
    const legs:RouteLeg[]=[];
    // (A way whose every end is the edge of the area leads on for a while, then stops: one with no end is taken before it.)
    const short=RUNS_OUT[this.place.id]??[],endless=(o:Option)=>this.reach(o)>=LEADS_ON,
      // (With no signal on, nor by one that soon runs out at the edge of the area where another goes on for longer.)
      free=(o:Option)=>!avoid.has(wayKey(o))&&(!!want||!short.includes(`${o.road.id}|${o.dir}`));
    const side=(o:Option)=>Math.abs(o.angle)<.6?null:o.angle>0?'right':'left';
    let at=pos,driven=0,want=turn,turnAt:number|null=null,ends=false;
    // (Further while the turning signalled is still to come; or, `toTurning`, on a road that only ends, to where it is left: known only once the car was
    // on that road, the side road off it was too near to slow for, and the car went on to the end. Hexham, Bowman Drive.)
    const further=()=>driven<metres||driven<700&&(!!want||toTurning&&this.roomAhead(at)<Infinity);
    while(further()&&legs.length<16){
      const ds=this.decisions(at);
      let taken:{d:Decision;o:Option}|null=null;
      // The road ahead running into a dead end or the edge of the area (nothing leads on from its end): the last side
      // road off it that leads on is the way, as the route planner takes it (never on to the edge's barrier).
      const last=ds.at(-1),onward=ds.some(d=>d.options.some(o=>endless(o)&&free(o)))?endless:(o:Option)=>this.leadsOn(o);
      const deadEnd=!last||last.kind==='end'&&!last.options.some(o=>onward(o)&&free(o));
      // (Where none leads on far, the side road that goes furthest, if it goes further than the way on at the end.)
      const sides=deadEnd&&!want?ds.filter(d=>d.kind==='side'&&free(d.options[0]!)&&Math.abs(d.along-at.along)+driven>=from+slowing):[];
      const endReach=Math.max(0,...(last?.options??[]).filter(free).map(o=>this.reach(o)));
      const lastSide=[...sides].reverse().find(d=>onward(d.options[0]!))
        ??sides.filter(d=>this.reach(d.options[0]!)>endReach+50).sort((a,b)=>this.reach(b.options[0]!)-this.reach(a.options[0]!))[0];
      for(const d of ds){
        const to=Math.abs(d.along-at.along);
        if(d.kind==='side'){
          const o=d.options[0]!;
          if(want&&side(o)===want&&driven+to>=from+slowing&&this.reach(o)>0){taken={d,o};break}
          if(d===lastSide){taken={d,o};break}
          continue;
        }
        // (Not round onto the other half of a dual carriageway where it runs close by the end of this half: the map
        // has no way across there, and the car ran over the central reservation trying to turn round.)
        const acrossMedian=(o:Option)=>at.road.oneway&&o.road.oneway&&Math.abs(o.angle)>U_TURN&&o.from>0&&o.from<len(o.road);
        const able=d.options.filter(o=>this.reach(o)>0&&!acrossMedian(o)),all=able.some(free)?able.filter(free):able;
        // The ways that lead on; where none does (a few streets with no way round), those with room to drive on.
        const on=all.filter(o=>onward(o)),far=on.length?on:all.filter(o=>this.reach(o)>=MIN_ONWARD),os=far.length?far:all;
        const pick=(list:Option[])=>[...list].sort((a,b)=>this.reach(b)-this.reach(a)||Math.abs(a.angle)-Math.abs(b.angle))[0];
        // (The way signalled even where it soon ends: the driver asked for it, and the car is stopped before the end.)
        const straightOn=!!d.straight&&os.includes(d.straight);
        const o=(want&&(driven+to>=slowing||!straightOn)?pick(all.filter(x=>side(x)===want)):undefined)??(d.straight&&os.includes(d.straight)?d.straight:undefined)??pick(os);
        if(o)taken={d,o};
      }
      const end=taken?taken.d.along:at.dir>0?len(at.road):0;
      legs.push({road:at.road,dir:at.dir,from:at.along,to:end});
      driven+=Math.abs(end-at.along);
      if(!taken){ends=true;break}
      if(want&&side(taken.o)===want){want=null;turnAt=driven}
      at=onTo(taken.o);
      // Stopped at a junction: some of the road beyond it too (a path ending at a corner would not turn into it).
      if(!further()||legs.length>=16){
        const room=at.dir>0?len(at.road)-at.along:at.along;
        legs.push({road:at.road,dir:at.dir,from:at.along,to:at.along+at.dir*Math.min(80,room)});
      }
    }
    return {legs,turnAt,ends};
  }

  /** Metres to the first junction ahead, a side road or the road's end. */
  roomToJunction(pos:RoadPos):number{return Math.abs(this.decisions(pos)[0]!.along-pos.along)}

  /** Metres to a dead end or the edge of the area ahead (Infinity when the road ends at a junction). */
  roomAhead(pos:RoadPos):number{
    // (An end whose ways on all run to a dead end or the edge of the area is a dead end too.)
    const end=this.decisions(pos).at(-1);
    return !end||end.options.some(o=>this.leadsOn(o))?Infinity:Math.abs(end.along-pos.along);
  }

  /** Whether one can drive on for ever from an option: some way on from it comes round to where it has been. */
  goesOn(o:{road:Road;dir:1|-1;from:number;next?:Banned}):boolean{
    if(!this.endless){
      // (All the places a route can be, less those with no way on, again and again: what is left leads into a loop.)
      const ways=this.ways(),on=new Set(ways.keys());
      for(let fewer=true;fewer;){fewer=false;for(const k of on)if(!ways.get(k)!.some(([,next])=>next!==null&&on.has(next))){on.delete(k);fewer=true}}
      this.endless=on;
    }
    return this.endless.has(this.stateKey(o.road,o.dir,o.from,o.next));
  }
  private endless:ReadonlySet<string>|null=null;

  /**
   * Whether driving on along an option leads on: at least LEADS_ON metres more driving are possible from it, however
   * many junctions later, without a dead end or the edge of the area (a road whose every way on soon ends in one
   * does not lead on).
   */
  leadsOn(o:{road:Road;dir:1|-1;from:number;next?:Banned}):boolean{return this.reach(o)>=this.leadsOnMetres()}
  /**
   * How far a way on must lead: LEADS_ON, or in a small area (where no way goes that far without driving a road
   * twice) most of the furthest any does.
   */
  private leadsOnMetres():number{
    if(this.leadsOnOf===null){let most=0;for(const r of this.reaches().values())most=Math.max(most,r);this.leadsOnOf=Math.min(LEADS_ON,Math.max(MIN_ONWARD,most*.7))}
    return this.leadsOnOf;
  }
  private leadsOnOf:number|null=null;

  /**
   * Where to start a drive from a place's start (`x`, `z`, `heading`): there if the road ahead leads on, otherwise
   * facing the other way if that does, otherwise the nearest named road that does (the left lane, facing along it).
   * A start facing a dead end or the edge of the area gives the examiner almost nowhere to go.
   */
  startNear(x:number,z:number,heading:number):{x:number;z:number;heading:number}{
    const here=this.locate(x,z,heading);
    // Room to move off and get going before the first junction (its direction is given in good time).
    const room=(road:Road,dir:1|-1,along:number)=>{const d=this.decisions({road,dir,along})[0];return d?Math.abs(d.along-along):Infinity};
    const place=(road:Road,dir:1|-1,along:number)=>{
      const p=pointAtAlong(road,along),d={x:p.direction.x*dir,z:p.direction.z*dir},lane=leftLane(road,dir);
      // Left of travel (UK) is (dz, −dx).
      return {x:p.x+d.z*lane,z:p.z-d.x*lane,heading:Math.atan2(d.x,-d.z)};
    };
    if(here&&this.leadsOn({road:here.road,dir:here.dir,from:here.along})&&room(here.road,here.dir,here.along)>=START_ROOM)
      // Where it is, unless at the kerb's edge (then in the lane).
      return (here.fit?.distance??0)>roadHalfWidth(here.road)-.9?place(here.road,here.dir,here.along):{x,z,heading};
    if(!here)return {x,z,heading};
    let best:{road:Road;dir:1|-1;along:number;reach:number;distance:number}|null=null;
    const consider=(road:Road,dir:1|-1,along:number)=>{
      if(road.oneway&&dir<0)return;
      // (Too near a junction counts as going less far: anywhere with room is better.)
      const reach=this.reach({road,dir,from:along})-(room(road,dir,along)<START_ROOM?LEADS_ON:0),p=pointAtAlong(road,along),distance=Math.hypot(p.x-x,p.z-z);
      if(!best||reach>best.reach+1||Math.abs(reach-best.reach)<=1&&distance<best.distance)best={road,dir,along,reach,distance};
    };
    consider(here.road,here.dir,here.along);
    for(const road of this.location.roads){
      if(!road.name)continue;
      const L=len(road);
      for(let along=15;along<=L-20;along+=15)for(const dir of [1,-1] as const){
        const p=pointAtAlong(road,along);
        if(Math.hypot(p.x-x,p.z-z)<400)consider(road,dir,along);
      }
    }
    const b=best!;
    return place(b.road,b.dir,b.along);
  }
  /** How far one can drive on from an option (metres, up to LEADS_ON), by the longest way. */
  reach(o:{road:Road;dir:1|-1;from:number;next?:Banned}):number{
    const reach=this.reaches(),k=this.stateKey(o.road,o.dir,o.from,o.next);
    // (Every option is one of the places reached from a road's start; anything else, by its own ways on.)
    return reach.get(k)??this.onward({road:o.road,dir:o.dir,along:o.from,...(o.next?{next:o.next}:{})},reach);
  }
  private stateKey(road:Road,dir:number,from:number,next?:Banned){return `${road.id}|${dir}|${Math.round(from)}${next?`|${[...next.keys()].join()}`:''}`}
  private onward(pos:RoadPos,reach:Map<string,number>):number{
    let best=0;
    for(const d of this.decisions(pos)){
      const to=Math.abs(d.along-pos.along);
      best=Math.max(best,to);
      for(const o of d.options)best=Math.max(best,to+(reach.get(this.stateKey(o.road,o.dir,o.from,o.next))??0));
    }
    return Math.min(LEADS_ON,best);
  }
  /**
   * Every place a route can be (a road, a direction, where it joined it), all of them reached from any road's start,
   * and how far one can drive on from each (worked out again until nothing changes; capped, so it settles).
   */
  private readonly states=new Map<string,RoadPos>();
  /** Each place's ways on: [metres to the junction, the place it leads to (none: just the road to its end)]. */
  private ways():Map<string,Array<[number,string|null]>>{return this.waysOn??all(this.waySteps())}
  private *waySteps():Steps<Map<string,Array<[number,string|null]>>>{
    if(this.waysOn)return this.waysOn;
    const states=this.states;
    const queue:RoadPos[]=this.location.roads.flatMap(r=>[{road:r,dir:1 as const,along:0},...(r.oneway?[]:[{road:r,dir:-1 as const,along:len(r)}])]);
    for(const p of queue)states.set(this.stateKey(p.road,p.dir,p.along),p);
    while(queue.length){
      if(queue.length%20===0)yield;
      const pos=queue.pop()!;
      for(const d of this.decisions(pos))for(const o of d.options){
        const k=this.stateKey(o.road,o.dir,o.from,o.next);
        if(!states.has(k)){const p=onTo(o);states.set(k,p);queue.push(p)}
      }
    }
    const ways=new Map<string,Array<[number,string|null]>>();
    for(const [k,p] of states)ways.set(k,this.decisions(p).flatMap(d=>{
      const to=Math.abs(d.along-p.along);
      return [[to,null] as [number,string|null],...d.options.map(o=>[to,this.stateKey(o.road,o.dir,o.from,o.next)] as [number,string|null])];
    }));
    return this.waysOn=ways;
  }
  private waysOn:Map<string,Array<[number,string|null]>>|null=null;
  /** How far one can drive on from each place. */
  private reaches():Map<string,number>{return this.reachOf??all(this.reachSteps())}
  /** Works it out now, with places to pause. */
  *reachSteps():Steps<Map<string,number>>{
    if(this.reachOf)return this.reachOf;
    const ways=yield* this.waySteps(),states=this.states;
    // The longest way on without driving any road twice (round a small loop at the end of a cul-de-sac for ever
    // leads nowhere), up to LEADS_ON: searched way by way, stopping as soon as one goes that far.
    const reach=new Map<string,number>();
    let done=0;
    for(const k of states.keys()){
      if(++done%20===0)yield;
      const visited=new Map<string,number>([[states.get(k)!.road.id,1]]);
      let budget=20000;
      const longest=(at:string,done:number):number=>{
        let best=done;
        for(const [to,next] of ways.get(at)!){
          best=Math.max(best,done+to);
          if(best>=LEADS_ON||--budget<0)return LEADS_ON;
          if(!next)continue;
          const road=states.get(next)!.road.id,times=visited.get(road)??0;
          if(times>=1)continue;
          visited.set(road,times+1);
          best=Math.max(best,longest(next,done+to));
          visited.set(road,times);
          if(best>=LEADS_ON)return LEADS_ON;
        }
        return best;
      };
      reach.set(k,Math.min(LEADS_ON,longest(k,0)));
    }
    return this.reachOf=reach;
  }
  private reachOf:Map<string,number>|null=null;
}
