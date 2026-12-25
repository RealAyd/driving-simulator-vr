import {lookedOverSteps} from '../world/kerbCorners';
import type {Location,Road,Vec2} from '../contracts';
import {junctionMouths,mouthSteps} from '../world/junctionControls';
import {nearRoad,pointAtAlong,roadHalfWidth,sampleRoad,roadsChanged} from '../world/roadGeometry';
import {cutRoad,roadLength as lengthOf} from '../world/roadParts';
import {all,type Steps} from '../world/steps';
import {meetsRing,roundaboutRings} from '../world/roundabouts';
import type {DecisionRoute} from './route';

/** One of the roads that meet at a junction: a road's end there, or (`through`) one way along a road that goes past. */
interface Arm{road:Road;atEnd:boolean;through?:true;out:Vec2}
/** The junction is this near where the car waits, a road user's way this near the junction, and looked at this far out (metres). */
const AHEAD=20,PAST=6,OUT=12;
/** Said of a stop at the line of a roundabout. */
const AT_LINE=/give way line/;
/** A road's end on another's centreline (metres): the other goes on past it; and nearer its ends than this, they meet there. */
const ON=1.5,ENDS=2.5;
/** And going over a main road split there, at a slant: this near the split. */
const OVER=2.5;
/** A road user comes and goes by the arm its way is within this of (as a cosine: about 40 degrees); one coming from straight
 * across from the car (within 35 degrees) gives way itself, or meets it: it is not on the road the car waits to join. */
const SAME=.77,ACROSS=-.82;
const far=(a:Vec2,b:Vec2)=>Math.hypot(a.x-b.x,a.z-b.z);

/** A road's end at a junction; `through`: the road goes on past it, and this is one side of it. */
export interface RoadEnd{road:string;atEnd:boolean;through?:true}

/** A place where a scenario waits for traffic, at a junction with nothing but its lines to say who goes. */
export interface Wait{
  route:string;challenge:string;
  /** The road end the car waits at. */
  own:RoadEnd;
  /** Coming out: the road it gives way to (where the road user comes from, and where it goes). Otherwise it turns off across it. */
  out:boolean;
  main:readonly RoadEnd[];
  /** The road straight on across the junction from it, where there is one: it gives way too. */
  across?:RoadEnd;
  /** The junction, where the road the car is on goes past it. */
  at:Vec2;
}

/** Where the scenarios of a scene's routes have the car wait for a road user at a junction, and which road that is on. */
export function waitsOf(location:Location,routes:readonly DecisionRoute[]):Wait[]{
  const found:Wait[]=[],rings=roundaboutRings(location);
  const armsAt=(n:Vec2,level:number):Arm[]=>location.roads.flatMap((road):Arm[]=>{
    if(road.level!==level||!nearRoad(road,n.x,n.z,1.5))return [];
    const c=road.centreline,ends=([false,true] as const).filter(atEnd=>far(atEnd?c.at(-1)!:c[0]!,n)<.5),long=lengthOf(road);
    const to=(s:number):Vec2=>{const p=pointAtAlong(road,Math.max(0,Math.min(long,s))),d=far(p,n)||1;return {x:(p.x-n.x)/d,z:(p.z-n.z)/d}};
    if(ends.length)return ends.map(atEnd=>({road,atEnd,out:to(atEnd?long-OUT:OUT)}));
    const s=sampleRoad(road,n.x,n.z);
    return s.distance>roadHalfWidth(road)+1.5?[]:[{road,atEnd:true,through:true,out:to(s.along-OUT)},{road,atEnd:false,through:true,out:to(s.along+OUT)}];
  });
  for(const route of routes)for(const c of route.challenges){
    // (Coming out of a road, the lights held green are others': on the way of the car it waits for.)
    if(c.lights&&!/^Emerging/.test(c.title)||/-(?:move-off|pull-up)$/.test(c.id))continue;
    const stage=c.stages.find(s=>{const p=c.place[s.id],a=p?.when&&route.actors.find(x=>x.id===p.when!.actor);return p?.pause.kind==='stop'&&s.wait&&a&&a.kind!=='pedestrian'});
    if(!stage)continue;
    const place=c.place[stage.id]!,at=place.pause.at,path=route.actors.find(a=>a.id===place.when!.actor)!.path;
    // The junction: where the road the car is on ends or passes another road's end, ahead of it, on its way to where the
    // scenario is over (on past where the map only starts the same road again).
    const ahead:Array<{own:Arm;arms:Arm[];n:Vec2;way:number}>=[];
    const look=(road:Road,from:Vec2,run:number,gone:ReadonlySet<Road>):void=>{
      const c0=road.centreline,cuts=location.roads.filter(o=>o!==road&&o.level===road.level).flatMap(o=>[o.centreline[0]!,o.centreline.at(-1)!])
        .filter(p=>far(p,from)<AHEAD&&far(p,c0[0]!)>ENDS&&far(p,c0.at(-1)!)>ENDS&&nearRoad(road,p.x,p.z,ON)&&sampleRoad(road,p.x,p.z).distance<ON);
      for(const [n,ways] of [...cuts.map(p=>[p,[true,false]] as const),[c0.at(-1)!,[true]] as const,[c0[0]!,[false]] as const])for(const atEnd of ways){
        if(road.oneway&&!atEnd)continue;
        const d=run+far(from,n),way=d+far(n,c.endAt),arms=armsAt(n,road.level),own=arms.find(a=>a.road===road&&a.atEnd===atEnd);
        // (An arm lies the way the car comes from: it is not going away along it.)
        if(!own||d>AHEAD||own.out.x*(from.x-n.x)+own.out.z*(from.z-n.z)<0)continue;
        if(arms.length===2&&!own.through){const on=arms.find(a=>a!==own)!.road;if(!gone.has(on))look(on,n,d,new Set([...gone,on]))}
        else if(arms.length>2)ahead.push({own,arms,n,way});
      }
    };
    for(const road of location.roads)if(nearRoad(road,at.x,at.z,roadHalfWidth(road)+1)&&sampleRoad(road,at.x,at.z).distance<=roadHalfWidth(road)+1)look(road,at,0,new Set([road]));
    const waitAt=({own,arms,n}:{own:Arm;arms:Arm[];n:Vec2}):Omit<Wait,'route'|'challenge'>|null=>{
      if(location.junctions.some(j=>far(j.position,n)<=j.radius+4)||rings.some(g=>meetsRing(g,n)))return null;
      if(location.signals.some(g=>g.kind==='junction'&&far(g.position,n)<25||g.stops.some(s=>s.roadId===own.road.id&&Math.abs(s.along-(own.atEnd?lengthOf(own.road):0))<25)))return null;
      // The road user's way through it: by which road it comes, and by which it goes.
      let near=Infinity,k=0;const way:Vec2[]=[];
      path.forEach((p,i)=>{const a=path[i-1]??p,m=Math.max(1,Math.ceil(far(a,p)));for(let j=i?1:m;j<=m;j++)way.push({x:a.x+(p.x-a.x)*j/m,z:a.z+(p.z-a.z)*j/m})});
      way.forEach((p,i)=>{const d=far(p,n);if(d<near){near=d;k=i}});
      if(near>PAST)return null;
      const arm=(step:1|-1):Arm|null=>{
        let i=k;while(way[i+step]&&far(way[i]!,n)<OUT)i+=step;
        const p=way[i]!,d=far(p,n);if(d<OUT-3)return null;
        const [a]=[...arms].sort((x,y)=>(y.out.x-x.out.x)*(p.x-n.x)+(y.out.z-x.out.z)*(p.z-n.z));
        return a&&(a.out.x*(p.x-n.x)+a.out.z*(p.z-n.z))/d>SAME?a:null;
      };
      const comes=arm(-1),goes=arm(1);
      if(!comes||!goes||comes===own||comes===goes)return null;
      const out=goes!==own;
      if(out&&comes.out.x*own.out.x+comes.out.z*own.out.z<ACROSS)return null;
      const over=out?arms.find(a=>a!==own&&a!==comes&&a!==goes&&a.out.x*own.out.x+a.out.z*own.out.z<ACROSS):undefined;
      const ref=(a:Arm)=>({road:a.road.id,atEnd:a.atEnd,...(a.through?{through:true as const}:{})});
      return {own:ref(own),out,...(over?{across:ref(over)}:{}),at:{x:n.x,z:n.z},main:out?[ref(comes),ref(goes)]:[ref(comes)]};
    };
    // (The nearest; or else another ahead of the car: further from where it was told of the turn.)
    for(const [i,q] of ahead.sort((a,b)=>a.way-b.way).entries()){
      if(i&&far(q.n,c.instructAt)<=far(at,c.instructAt))continue;
      const w=waitAt(q);
      if(w){found.push({route:route.id,challenge:c.id,...w});break}
    }
  }
  return found;
}

const mouthId=(a:RoadEnd)=>`mouth-${a.road}-${a.atEnd?'end':'start'}`;
/** What is wrong with the lines where a scenario waits: none on the road it comes out of, or one on the road it is told has priority. */
export function wrongLines(location:Location,waits:readonly Wait[],mouths=junctionMouths(location)):Array<Wait&{missing:boolean;onMain:string[]}>{
  return waits.flatMap(w=>{
    const missing=w.out&&(!!w.own.through||!mouths.some(m=>m.id===mouthId(w.own)));
    const onMain=w.main.filter(a=>!a.through).map(mouthId).filter(id=>{const m=mouths.find(m=>m.id===id);return m&&(w.out||m.main.id===w.own.road||m.main2?.id===w.own.road)});
    return missing||onMain.length?[{...w,missing,onMain}]:[];
  });
}

/** Whether the map bears out the road the car waits for as the main one. At a crossroads it must: that road is wider, or goes on by one
 * name, or this one has a sign. Where it does not, no line is made up; give_way.mjs says so, and the words have to do. */
function shown(location:Location,w:Wait):boolean{
  if(!w.across)return true;
  const road=(a:RoadEnd)=>location.roads.find(r=>r.id===a.road)!,own=road(w.own),[a,b]=w.main.map(road) as [Road,Road];
  return Math.min(roadHalfWidth(a),roadHalfWidth(b))>roadHalfWidth(own)+.05||!!a.name&&a.name===b.name&&a.name!==own.name||!!own.ends?.[w.own.atEnd?'end':'start'];
}

/**
 * A main road the map splits at a crossroads, on a smaller road it draws as going straight over it: the lines were painted across
 * the main road, and there were none on the smaller. The two halves have one name, run straight on into each other and are wider
 * than the road between them: that one is cut there, and each side of it gives way like any side road. (West Wickham, Rose Walk
 * over Glebe Way.) Not at lights or a roundabout, nor half of a
 * dual carriageway, one way and narrower than the road across it.
 */
export function cutAtMain(location:Location):NonNullable<Location['giveWay']>{
  const ends=new Map<string,Array<{road:Road;n:Vec2;out:Vec2}>>(),cut:NonNullable<Location['giveWay']>=[];
  for(const road of location.roads)if(road.name)for(const atEnd of [false,true]){
    const c=road.centreline,n=atEnd?c.at(-1)!:c[0]!,q=pointAtAlong(road,atEnd?Math.max(0,lengthOf(road)-OUT):Math.min(lengthOf(road),OUT)),d=far(q,n)||1,k=`${road.name}|${road.level}|${Math.round(n.x)}|${Math.round(n.z)}`;
    ends.set(k,[...(ends.get(k)??[]),{road,n:{x:n.x,z:n.z},out:{x:(q.x-n.x)/d,z:(q.z-n.z)/d}}]);
  }
  for(const [a,b,...more] of ends.values()){
    if(!a||!b||more.length||a.road===b.road||a.out.x*b.out.x+a.out.z*b.out.z>ACROSS)continue;
    const n=a.n,wide=Math.min(roadHalfWidth(a.road),roadHalfWidth(b.road));
    const past=location.roads.filter(r=>r!==a.road&&r!==b.road&&r.level===a.road.level&&!r.oneway&&r.name!==a.road.name&&(r.markings.centre==='none'||a.road.markings.centre!=='none')&&roadHalfWidth(r)<wide-.05&&far(r.centreline[0]!,n)>ENDS&&far(r.centreline.at(-1)!,n)>ENDS&&nearRoad(r,n.x,n.z,OVER)&&sampleRoad(r,n.x,n.z).distance<OVER);
    if(past.length!==1||location.junctions.some(j=>far(j.position,n)<=j.radius+4)||location.signals.some(g=>g.kind==='junction'&&far(g.position,n)<25))continue;
    const [before,after]=cutAt(location,past[0]!,n),to=[a.road.id,b.road.id];
    cut.push({road:before.id,atEnd:true,to},{road:after.id,atEnd:false,to});
  }
  return cut;
}
/** A road cut in two at a point on it, both parts ending just there. */
function cutAt(location:Location,road:Road,n:Vec2):[Road,Road]{
  const s=sampleRoad(road,n.x,n.z).along,parts=cutRoad(location,road,[[0,s],[s,lengthOf(road)]]);
  parts[0]!.centreline=[...parts[0]!.centreline.slice(0,-1),{...n}];parts[1]!.centreline=[{...n},...parts[1]!.centreline.slice(1)];
  return [parts[0]!,parts[1]!];
}

/** The roads on to a roundabout that a scenario waits at the give way line of, where none is drawn: the road's last piece is a few
 * metres long, or the map ends it short of a mini-roundabout it does not say it joins. */
export function unlinedEntries(location:Location,routes:readonly DecisionRoute[],mouths=junctionMouths(location)):Array<{road:string;atEnd:boolean}&({to:string}|{mini:Location['junctions'][number]})>{
  const rings=roundaboutRings(location),out:ReturnType<typeof unlinedEntries>=[];
  for(const route of routes)for(const c of route.challenges){
    const stop=Object.values(c.place).find(p=>p.pause.kind==='stop'&&AT_LINE.test(p.state))?.pause.at;
    if(!stop||c.lights)continue;
    let best:{way:number;entry:(typeof out)[number]}|null=null;
    for(const road of location.roads)for(const atEnd of road.oneway?[true]:[true,false]){
      const c0=road.centreline,n=atEnd?c0.at(-1)!:c0[0]!,back=atEnd?c0[0]!:c0.at(-1)!,way=far(stop,n);
      // (The car is on it, or comes to it.)
      if(way>AHEAD||far(back,stop)>4&&!(nearRoad(road,stop.x,stop.z,roadHalfWidth(road)+1)&&sampleRoad(road,stop.x,stop.z).distance<=roadHalfWidth(road)+1))continue;
      const mini=location.junctions.find(j=>j.radius&&far(j.position,n)<=j.radius),ring=rings.find(g=>!g.roads.has(road)&&meetsRing(g,n));
      if(!mini&&!ring||best&&best.way<=way)continue;
      const on=ring&&[...ring.roads].sort((a,b)=>sampleRoad(a,n.x,n.z).distance-sampleRoad(b,n.x,n.z).distance)[0]!;
      best={way,entry:{road:road.id,atEnd,...(mini?{mini}:{to:on!.id})}};
    }
    if(!best)continue;
    const e=(best as {entry:(typeof out)[number]}).entry;
    if('mini' in e?e.mini.entries.includes(e.road):mouths.some(m=>m.id===mouthId(e)))continue;
    if(!out.some(o=>o.road===e.road&&o.atEnd===e.atEnd))out.push(e);
  }
  return out;
}

/**
 * The give way lines as a scene's scenarios have them: where the map leaves it open who goes first (it splits a road at a
 * junction, or draws the road the car comes out of as going on past it), the road a scenario waits at the end of has the
 * line, and the road it waits for has none. Drawn, and kept by the traffic, as every other line is (junctionControls.ts); no
 * sign: the map has none. Before the place is built, with every route of the scene.
 */
export const giveWayWhereWaited=(location:Location,routes:readonly DecisionRoute[]):void=>all(giveWaySteps(location,routes));
export const giveWaySteps=(location:Location,routes:readonly DecisionRoute[]):Steps=>lookedOverSteps(location,()=>settleLines(location,routes));
function* settleLines(location:Location,routes:readonly DecisionRoute[]):Steps{
  const cut=cutAtMain(location);if(cut.length)location.giveWay=[...location.giveWay??[],...cut];
  yield;
  // (A road that goes past the junction is cut there: its two sides are then ends like the others.)
  // (The lines are worked out again only after a cut: they take a while on a big map.)
  let mouths=yield* mouthSteps(location);
  yield;
  let wrong=wrongLines(location,waitsOf(location,routes),mouths);
  yield;
  for(let n=0;n<20;n++){
    const w=wrong.find(w=>w.missing&&w.own.through&&shown(location,w)),road=w&&location.roads.find(r=>r.id===w.own.road);
    if(!w||!road)break;
    cutAt(location,road,w.at);
    mouths=yield* mouthSteps(location);yield;wrong=wrongLines(location,waitsOf(location,routes),mouths);
  }
  const lines=new Map<string,NonNullable<Location['giveWay']>[number]>(),put=(a:RoadEnd,to:string[])=>{const k=`${a.road}|${a.atEnd}`;if(!lines.has(k))lines.set(k,{road:a.road,atEnd:a.atEnd,to})};
  for(const {road,atEnd,to} of cut)put({road,atEnd},to);
  for(const w of wrong){
    // (And the road that goes on across: a crossroads. `to` counts only where the map settles nothing, as for the first.)
    if(w.missing&&shown(location,w))for(const e of [w.own,...w.across?[w.across]:[]])put(e,[...new Set(w.main.map(m=>m.road))]);
    for(const m of w.main)if(!m.through&&w.onMain.includes(mouthId(m)))put(m,[]);
  }
  for(const e of unlinedEntries(location,routes,mouths))if('mini' in e)e.mini.entries=[...e.mini.entries,e.road];else put(e,[e.to]);
  if(lines.size)location.giveWay=[...lines.values()];
  roadsChanged(location);
}
