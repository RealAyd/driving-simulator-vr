import type {Location,Road,Vec2} from '../contracts';
import {bayLines} from './carPark';
import {lightZigzags} from './signalLines';
import {behindLine,hasMiddle,junctionMouths,mouthSteps,mouthLane,mouthLine,mouthLineBack,mouthPoint,lineEnds,mouthTriangles,sameLine,schoolFrontages,zigzagsAt,zigzagsOf,type JunctionMouth} from './junctionControls';
import {dividerOf,lanesOn} from './roadLanes';
import {insidePolygon,onOtherCarriageway,pointAtAlong,roadHalfWidth,sampleRoad,surfaceAt,waysIn} from './roadGeometry';
import {layoutRoundabouts,splitterMarks,splitterOutline} from './roundaboutLayout';
import {roundaboutRings,type Ring} from './roundabouts';
import {all,type Steps} from './steps';

/**
 * All the paint on a place's roads, as data: buildWorld.ts draws it, tools/centres/paint.mjs counts where one marking lies on
 * another. (The stop lines at traffic lights are drawn with the lights, signalLights.ts, and are here to be kept clear of.)
 */
export type PaintKind='zebra'|'crossing'|'lights'|'splitter'|'mini'|'line'|'edge'|'triangle'|'words'|'zigzag'|'school'|'lane'|'bay';
/** One straight stroke, `width` metres wide, square at its ends. */
export interface Stroke{a:Vec2;b:Vec2;width:number}
export interface Marking{id:string;kind:PaintKind;level:number;
  /** The height it is painted at (metres). */
  y:number;strokes:Stroke[];
  /** The ground it takes up, where other paint would run through it between its strokes. */
  ground?:Vec2[];
  /** Words on the road, read by someone facing `heading`. */
  words?:{text:'STOP'|'SCHOOL KEEP CLEAR';at:Vec2;heading:number;width:number;height:number}}

/** A road that turns more than this at one place (25 degrees, as a cosine) has a corner there: no mark goes round it. */
const CORNER=Math.cos(25*Math.PI/180);
/** A line across a mouth turns no more than this from one place to the next, and the main road's edge no more than this (degrees). */
const LINE_TURN=40,EDGE_TURN=30;
/** Two mouths this near (metres) may have lines that meet: marks no further apart than this; the roads run within about 70 degrees of each other (as a
 * cosine), and what goes is no longer than LINE_END. */
const LINES_NEAR=25,LINES_MEET=1,SIDE_BY_SIDE=.3,LINE_END=5;
const middleOf=(s:Stroke):Vec2=>({x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2});
const within=(p:Vec2,q:Vec2,far:number)=>(p.x-q.x)**2+(p.z-q.z)**2<far*far;
const headingOf=(d:Vec2)=>Math.atan2(d.x,-d.z);
/** A rectangle `along` metres each way in direction `d`, and `across` each way beside it. */
const box=(c:Vec2,d:Vec2,along:number,across:number):Vec2[]=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>({x:c.x+d.x*along*u!-d.z*across*v!,z:c.z+d.z*along*u!+d.x*across*v!}));
/** (Its pieces added up: a roundabout that is one road, its end at its own start, came out as no metres long, and had no line between its lanes.) */
const lengthOf=(road:Road)=>road.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-road.centreline[i]!.x,p.z-road.centreline[i]!.z),0);

/** What is painted already, found by place. */
class Laid{
  private readonly cells=new Map<number,Array<{m:Marking;stroke?:Stroke;ground?:Vec2[]}>>();
  private readonly key=(i:number,j:number)=>i*65537+j;
  add(m:Marking):void{
    const put=(piece:{m:Marking;stroke?:Stroke;ground?:Vec2[]},ps:readonly Vec2[])=>{
      const xs=ps.map(p=>p.x),zs=ps.map(p=>p.z);
      for(let i=Math.floor((Math.min(...xs)-1)/CELL);i<=Math.floor((Math.max(...xs)+1)/CELL);i++)for(let j=Math.floor((Math.min(...zs)-1)/CELL);j<=Math.floor((Math.max(...zs)+1)/CELL);j++){
        const k=this.key(i,j),list=this.cells.get(k);if(list)list.push(piece);else this.cells.set(k,[piece]);
      }
    };
    for(const stroke of m.strokes)put({m,stroke},[stroke.a,stroke.b]);
    if(m.ground)put({m,ground:m.ground},m.ground);
  }
  /** The markings that take up a place, `more` metres round them too (1 at most). */
  under(p:Vec2,level:number,more=0):Set<Marking>{
    const hit=new Set<Marking>();
    for(const {m,stroke,ground} of this.cells.get(this.key(Math.floor(p.x/CELL),Math.floor(p.z/CELL)))??[]){
      if(m.level!==level||hit.has(m))continue;
      if(stroke?onStroke(p,stroke,more):insidePolygon(p,ground!)||more>0&&ground!.some((a,i)=>onStroke(p,{a,b:ground![(i+1)%ground!.length]!,width:0},more)))hit.add(m);
    }
    return hit;
  }
  /** Whether any of a stroke's middle line is on paint. */
  touches({a,b}:Stroke,level:number,more:number):boolean{return along(a,b).some(p=>this.under(p,level,more).size>0)}
  /** What is left of strokes, all their width kept `more` metres off the paint there is: pieces `least` metres long or more. */
  clear(strokes:readonly Stroke[],level:number,more:number,least:number):Stroke[]{
    return strokes.flatMap(s=>{
      const ps=along(s.a,s.b),free=ps.map(p=>!this.under(p,level,more+s.width/2).size);
      if(free.every(Boolean))return [s];
      const out:Stroke[]=[],n=ps.length-1,l=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z);
      for(let i=0;i<=n;i++){
        if(!free[i])continue;
        let j=i;while(j<n&&free[j+1])j++;
        if((j-i)*l/n>=least)out.push({a:ps[i]!,b:ps[j]!,width:s.width});
        i=j;
      }
      return out;
    });
  }
}
/** Places along a stroke, its ends too, this close together at most (metres). */
const STEP=.1,CELL=8;
function along(a:Vec2,b:Vec2):Vec2[]{
  const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/STEP));
  return Array.from({length:n+1},(_,k)=>({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n}));
}
/** Places all over a piece of ground, its edges too. */
function allOver(ground:readonly Vec2[]):Vec2[]{
  const xs=ground.map(p=>p.x),zs=ground.map(p=>p.z),out=ground.flatMap((a,i)=>along(a,ground[(i+1)%ground.length]!));
  for(let x=Math.min(...xs);x<Math.max(...xs);x+=.2)for(let z=Math.min(...zs);z<Math.max(...zs);z+=.2)if(insidePolygon({x,z},ground))out.push({x,z});
  return out;
}

/** A crossing's studs, white squares (Traffic Signs Manual chapter 6, 15.9.2): 95 to 110 mm across, their middles 250 to 720 mm apart, the
 * first no more than 1.3 m from the kerb. Close together, to be seen from behind the car. */
export const STUD={size:.11,apart:.4,edge:.3} as const;
/** Where a row's studs are across a road this wide each side of its middle: the same from both kerbs. */
export const studRow=(half:number):number[]=>{const long=2*(half-STUD.edge),n=Math.max(1,Math.round(long/STUD.apart));return Array.from({length:n+1},(_,k)=>long*(k/n-.5))};
/** Bare road between two markings (metres). A crossing has two marks of its zigzags on a side at least: where a give way triangle
 * leaves room for fewer, the triangle goes. */
const GAP=.15,LEAST_ZIGZAGS=2;
/** A painted island this near the line across its road (metres) has the line down the middle begin at its far end. */
const ISLAND_NEAR=12;
/** A line cut to less than this much of itself is left out. */
const LEAST_LINE=.2;
/** A school's stretch of kerb is painted where this much of it is clear (metres), and its words have a metre more than they are long. */
const LEAST_SCHOOL=8;
/** A school's stretch goes this far along from right outside it at most, and no nearer than this to the ends of its road (metres). */
const SCHOOL_ASIDE=30,SCHOOL_END=12;

/** Stretches of road (metres along each, by its id). */
type Bare=Map<string,Array<[number,number]>>;
/** A place's markings but the lines along its roads (`laneLines`), none on another. What everybody must stop or give way at is
 * painted first and whole, the rest round it: crossings, the lines at lights, islands, lines at junctions, a crossing's zigzags,
 * triangles and STOP, and outside schools. `bare`: the roads under crossings and zigzags (metres along each), with no lane lines. */
function* standing(location:Location,mouths:readonly JunctionMouth[],laid:Laid,bare:Bare):Steps<Marking[]>{
  const out:Marking[]=[],roads=new Map(location.roads.map(r=>[r.id,r]));
  const lay=(m:Marking)=>{if(m.strokes.length||m.words){out.push(m);laid.add(m)}};
  const lines:Marking[]=[];
  /** The ground of every crossing with lights, and whether a stud of one is off all the others': where the two halves of a road lie a little
   * over each other, their crossings are one, with no stud in the middle of it. */
  const grounds=[...location.crossings.filter(c=>c.kind==='signal').map(c=>({id:c.id,c})),...location.signals.flatMap(g=>(g.studs??[]).map((c,i)=>({id:`${g.id}-studs-${i}`,c})))].map(({id,c})=>{
    const road=roads.get(c.roadId)!,p=pointAtAlong(road,c.along);return {id,level:road.level,ground:box(p,p.direction,c.width/2,roadHalfWidth(road))}});
  const offOthers=(p:Vec2,id:string,level:number)=>!grounds.some(g=>g.id!==id&&g.level===level&&insidePolygon(p,g.ground));
  for(const c of location.crossings){
    yield;
    const road=roads.get(c.roadId)!,half=roadHalfWidth(road),p=pointAtAlong(road,c.along),d=p.direction,y=road.surfaceHeight+.008,level=road.level;
    // (`lateral` to the right of the road's direction, `on` along it, straight on from the crossing's middle.)
    const at=(lateral:number,on:number):Vec2=>({x:p.x-d.z*lateral+d.x*on,z:p.z+d.x*lateral+d.z*on});
    const across=(from:number,to:number,on:number,width:number):Stroke=>({a:at(from,on),b:at(to,on),width});
    const ground=box(p,d,c.width/2,half),strokes:Stroke[]=[],edge=c.width/2+c.giveWayOffset;
    if(c.kind==='signal'){
      // Studs along both edges and a stop line on each approach (traffic comes to it on its left).
      for(const e of [-1,1])for(const l of studRow(half))if(offOthers(at(l,e*c.width/2),c.id,level))strokes.push(across(l-STUD.size/2,l+STUD.size/2,e*c.width/2,STUD.size));
      lay({id:c.id,kind:'crossing',level,y,strokes:laid.clear(strokes,level,.03,.1),ground});
      if(c.line!==false)lines.push({id:`${c.id}-lines`,kind:'lights',level,y,strokes:[-1,1].map(side=>across(side<0?-half+.1:.1-dividerOf(road),side<0?-dividerOf(road)-.1:half-.1,side*edge,.3))});
      continue;
    }
    // Stripes parallel to traffic, broken give way lines on both approaches: as many as go between the kerbs, in the middle.
    const row=(gap:number)=>{const n=Math.floor((2*half-.2+gap)/(.6+gap)),from=-(n*(.6+gap)-gap)/2;return Array.from({length:n},(_,k)=>from+k*(.6+gap))};
    for(const l of row(.6))strokes.push({a:at(l+.3,-c.width/2),b:at(l+.3,c.width/2),width:.6});
    for(const side of [-1,1])for(const l of row(.3))strokes.push(across(l,l+.6,side*edge,.2));
    lay({id:c.id,kind:'zebra',level,y,strokes:laid.clear(strokes,level,.05,.3),ground});
  }
  // Lights in mid-road where the map has no crossing: its studs.
  for(const g of location.signals)for(const [i,c] of (g.studs??[]).entries()){
    const road=roads.get(c.roadId)!,half=roadHalfWidth(road),p=pointAtAlong(road,c.along),d=p.direction,strokes:Stroke[]=[],id=`${g.id}-studs-${i}`;
    for(const e of [-1,1])for(const l of studRow(half)){const at=(v:number)=>({x:p.x-d.z*v+d.x*e*c.width/2,z:p.z+d.x*v+d.z*e*c.width/2});if(offOthers(at(l),id,road.level))strokes.push({a:at(l-STUD.size/2),b:at(l+STUD.size/2),width:STUD.size})}
    lay({id,kind:'crossing',level:road.level,y:road.surfaceHeight+.008,strokes:laid.clear(strokes,road.level,.03,.1),ground:box(p,d,c.width/2,half)});
  }
  for(const g of location.signals)for(const [i,s] of g.stops.entries()){
    const road=roads.get(s.roadId);if(!s.line||!road)continue;
    const p=pointAtAlong(road,s.along),half=roadHalfWidth(road),l={x:p.direction.z*s.dir,z:-p.direction.x*s.dir},from=road.oneway?-half:dividerOf(road)*s.dir;
    lines.push({id:`${g.id}-${i}`,kind:'lights',level:road.level,y:road.surfaceHeight+.018,strokes:[{a:{x:p.x+l.x*from,z:p.z+l.z*from},b:{x:p.x+l.x*half,z:p.z+l.z*half},width:.3}]});
  }
  // (Drawn with the lights, as they are: signalLights.ts.)
  yield;
  lines.forEach(lay);
  yield;
  // A painted island stops short of a crossing, a line or the next island.
  for(const s of layoutRoundabouts(location).splitters){
    yield;
    const level=s.road.level,whole=splitterMarks(s),strokes=laid.clear(whole,level,GAP,.3);
    lay({id:s.id,kind:'splitter',level,y:s.y+.007,strokes,...(strokes.length===whole.length?{ground:splitterOutline(s)}:{})});
  }
  for(const j of location.junctions)waysIn(location,j).forEach(({road,x,z,direction:d},i)=>{
    // Two-way roads: only the half carrying traffic into the junction (left of travel).
    const half=roadHalfWidth(road),to=road.oneway?half:0,strokes:Stroke[]=[];
    for(const row of [-.15,-.55])for(let l=-half+.1;l<to-.3;l+=.9){
      const at=(v:number):Vec2=>({x:x-d.z*v+d.x*row,z:z+d.x*v+d.z*row});
      strokes.push({a:at(l),b:at(l+.6),width:.2});
    }
    lay({id:`${j.id}-${road.id}-${i}`,kind:'mini',level:road.level,y:.012,strokes:laid.clear(strokes,road.level,.05,.3)});
  });
  // At a STOP the word, at a give way line its triangles: where there is room for the whole of them.
  // (Two ways in side by side can come to the same place: the one with a sign has its line first, then the wider, and no scrap of the other's.)
  const whole:Marking[]=[],long=(ss:readonly Stroke[])=>ss.reduce((n,{a,b})=>n+Math.hypot(b.x-a.x,b.z-a.z),0);
  const line=(id:string,level:number,y:number,strokes:Stroke[])=>{
    const left=laid.clear(strokes,level,.05,.2),there=long(left)>=Math.max(1,long(strokes)*LEAST_LINE);
    if(there)lay({id:`${id}-line`,kind:'line',level,y,strokes:left});
    return there;
  };
  // (Each line's ends found once: every one is held against all those painted before it.)
  const painted:JunctionMouth[]=[],found=new Map<JunctionMouth,ReturnType<typeof lineEnds>>(),ends=(m:JunctionMouth)=>{let e=found.get(m);if(!e)found.set(m,e=lineEnds(m));return e};
  // (And its marks, and the place where it begins.)
  const drawn=new Map<JunctionMouth,Stroke[]>(),begins=new Map(mouths.map(m=>[m,mouthPoint(m,0,0)]));
  const marks=(m:JunctionMouth):Stroke[]=>{
    let ss=drawn.get(m);
    if(!ss)drawn.set(m,ss=[.1,.55].flatMap(row=>mouthLine(m,row,.6,.3,LINE_TURN)).map(([a,b])=>({a,b,width:.2})).filter(s=>open(middleOf(s))));
    return ss;
  };
  // Where two roads come out side by side and their lines meet, one line: no end of either across the other's way to its own.
  const alone=(m:JunctionMouth,own:Stroke[]):Stroke[]=>{
    const at=begins.get(m)!;
    // (On round its corner, but not across the mouth of a side road of its own just there: Abergavenny, Holywell Road at Fosterville Crescent.)
    const sides=mouths.filter(o=>o.main===m.road&&o.road.level===m.road.level&&within(begins.get(o)!,at,LINES_NEAR)),off=(r:Road,p:Vec2)=>sampleRoad(r,p.x,p.z).distance-roadHalfWidth(r);
    if(sides.length){const kept=own.filter(s=>off(m.road,middleOf(s))<.2||!sides.some(o=>off(o.road,middleOf(s))<0));if(kept.length*3>own.length)own=kept}
    let left=own;
    for(const o of mouths){
      if(o===m||o.road===m.road||o.kind==='stop'||o.edge?.length===0||o.road.level!==m.road.level)continue;
      const by=begins.get(o)!;
      if(!within(by,at,LINES_NEAR)||by.dir.x*at.dir.x+by.dir.z*at.dir.z<SIDE_BY_SIDE||sameLine(o,m,ends))continue;
      const his=marks(o);
      if(!own.some(s=>his.some(t=>[s.a,s.b].some(p=>within(p,t.a,LINES_MEET)||within(p,t.b,LINES_MEET)))))continue;
      // (An end of it only: two lines that run along together for longer are left as they are.)
      const less=left.filter(s=>!behindLine(o,middleOf(s)));
      if(long(left)-long(less)<2*LINE_END)left=less;
    }
    // (And no odd mark by itself beyond the part that is gone.)
    if(left.length<own.length)left=left.filter(s=>left.filter(t=>within(middleOf(s),middleOf(t),2.2)).length>4);
    return left.length*2>own.length?left:own;
  };
  // The main road's edge, on across the half where traffic turns in: one thin row (diagram 1009A), none of it on a pavement or an island.
  const open=(p:Vec2)=>surfaceAt(location,p.x,p.z)?.kind==='carriageway';
  const across=(m:JunctionMouth)=>{
    if(!m.across)return;
    const strokes=mouthLine({...m,...m.across,edge:m.across.edge??[],ahead:m.across.ahead??[]},.05,.6,.3,EDGE_TURN).filter(([a,b])=>open(a)&&open(b)&&open({x:(a.x+b.x)/2,z:(a.z+b.z)/2})).map(([a,b])=>({a,b,width:.1}));
    lay({id:`${m.id}-edge`,kind:'edge',level:m.road.level,y:m.road.surfaceHeight+.013,strokes:laid.clear(strokes,m.road.level,.05,.2)});
  };
  for(const m of [...mouths].sort((a,b)=>+b.signed-+a.signed||roadHalfWidth(b.road)-roadHalfWidth(a.road))){
    if(m.edge?.length===0||painted.some(o=>sameLine(o,m,ends)))continue;
    yield;
    const [from,to]=mouthLane(m),y=m.road.surfaceHeight+.013,level=m.road.level;
    if(m.kind==='stop'){
      if(!line(m.id,level,y,mouthLine(m,.15,1,0,LINE_TURN).map(([a,b])=>({a,b,width:.3}))))continue;
      painted.push(m);across(m);
      const middle=(from+to)/2,at=mouthPoint(m,4.5+mouthLineBack(m,middle),middle),width=Math.min(2.2,to-from-.4),height=2.8;
      whole.push({id:`${m.id}-words`,kind:'words',level,y:y+.001,strokes:[],ground:box(at,at.dir,height/2,width/2),words:{text:'STOP',at,heading:headingOf(mouthPoint(m,0,0).dir),width,height}});
      continue;
    }
    // Two rows of broken lines across the lane, along the edge of the road it gives way to, then in each lane the
    // triangle a few metres back, its point towards the driver approaching (diagrams 1003 and 1023).
    // (All of it on another's line already: that is its line too, and its triangle is painted.)
    const own=alone(m,marks(m)),there=own.filter(s=>laid.touches(s,level,.05)).length;
    if(!line(m.id,level,y,own)&&there<own.length*.8)continue;
    painted.push(m);across(m);
    if(!m.short)mouthTriangles(location,m).forEach(([p,q,r],i)=>whole.push({id:`${m.id}-triangle-${i}`,kind:'triangle',level,y,strokes:([[p,q],[p,r],[q,r]] as const).map(([a,b])=>({a,b,width:.12})),ground:[p,q,r]}));
  }
  yield;
  const blocked=whole.map(m=>({m,over:allOver(m.ground!)})).filter(({m,over})=>!over.some(p=>laid.under(p,m.level,GAP).size));
  // A crossing's zigzags end before the next line, crossing or island on the way, and before a triangle.
  const gone=new Set<Marking>();
  for(const c of location.crossings)if(zigzagsOf(location,c))for(const side of [-1,1] as const){
    yield;
    const road=roads.get(c.roadId)!,level=road.level,{marks,line,over:under}=zigzagsAt(location,c,side,mouths),strokes=(k:number)=>marks.filter(m=>m.mark===k).map(({a,b})=>({a,b,width:.1}));
    let n=1+Math.max(-1,...marks.map(m=>m.mark));
    const until=(hits:(s:Stroke)=>boolean)=>{for(let k=0;k<n;k++)if(strokes(k).some(hits))return k;return n};
    // (Its own line it starts beside, a little nearer it on a bend.)
    n=until(s=>along(s.a,s.b).some(p=>[...laid.under(p,level,GAP)].some(m=>m.id!==c.id&&m.id!==line)));
    for(const {m} of blocked){
      if(m.level!==level||gone.has(m)||Math.hypot(m.ground![0]!.x-pointAtAlong(road,c.along).x,m.ground![0]!.z-pointAtAlong(road,c.along).z)>n*2+30)continue;
      const k=until(s=>along(s.a,s.b).some(p=>insidePolygon(p,m.ground!)||m.ground!.some((a,i)=>onStroke(p,{a,b:m.ground![(i+1)%m.ground!.length]!,width:0},GAP))));
      if(k===n)continue;
      if(k<LEAST_ZIGZAGS)gone.add(m);else n=k;
    }
    for(const {road:id,from,to} of under(n))(bare.get(id)??bare.set(id,[]).get(id)!).push([from,to]);
    lay({id:`${c.id}-zigzag-${side}`,kind:'zigzag',level,y:road.surfaceHeight+.008,strokes:laid.clear(Array.from({length:n},(_,k)=>strokes(k)).flat(),level,.03,.5)});
  }
  // At lights in mid-road where the map has no crossing, on the way to each line, as far as there is room.
  for(const z of lightZigzags(location)){
    const strokes=(k:number)=>z.marks.filter(m=>m.mark===k).map(({a,b})=>({a,b,width:.1})),road=roads.get(z.stop.roadId)!;
    let n=0;while(strokes(n).length&&!strokes(n).some(s=>along(s.a,s.b).some(p=>[...laid.under(p,z.level,GAP)].some(m=>m.id!==z.id))))n++;
    if(n<LEAST_ZIGZAGS)continue;
    lay({id:`${z.id}-zigzag`,kind:'zigzag',level:z.level,y:road.surfaceHeight+.008,strokes:laid.clear(Array.from({length:n},(_,k)=>strokes(k)).flat(),z.level,.03,.5)});
    for(const m of z.marks)if(m.mark<n)(bare.get(m.roadId)??bare.set(m.roadId,[]).get(m.roadId)!).push([m.along-1.3,m.along+1.3]);
  }
  // (Nor a triangle between a crossing's zigzags, on none of them: only the crossing's own marks are there.)
  const inZigzags=(m:Marking)=>m.kind==='triangle'&&[...bare].some(([id,spans])=>{
    const road=roads.get(id)!;
    return road.level===m.level&&m.ground!.some(p=>{const s=sampleRoad(road,p.x,p.z);return s.distance<roadHalfWidth(road)&&spans.some(([a,b])=>s.along>a&&s.along<b)});
  });
  for(const {m,over} of blocked)if(!gone.has(m)&&!inZigzags(m)&&!over.some(p=>laid.under(p,m.level,GAP).size))lay(m);
  yield;
  for(const f of schoolFrontages(location)){
    yield;
    const road=f.road,y=road.surfaceHeight+.012,level=road.level,off=f.side*(roadHalfWidth(road)-.35);
    const at=(along:number,lat:number)=>{const p=pointAtAlong(road,along);return {x:p.x-p.direction.z*lat,z:p.z+p.direction.x*lat,dir:p.direction}};
    // Zig-zags: 1 m legs, 0.4 m across, along the kerb: the longest stretch with no crossing, line or side road in it, as near the
    // school as there is room (a crossing's own zigzags are often right outside).
    const whole=Math.ceil(f.length),aside=Math.floor(Math.max(0,Math.min(SCHOOL_ASIDE,f.along-f.length/2-SCHOOL_END))),beyond=Math.floor(Math.max(0,Math.min(SCHOOL_ASIDE,lengthOf(road)-SCHOOL_END-f.along-f.length/2)));
    const from=f.along-f.length/2-aside,legs=Array.from({length:aside+whole+beyond},(_,k):Stroke=>({a:at(from+k,off+(k%2?.2:-.2)*f.side),b:at(from+k+1,off+(k%2?-.2:.2)*f.side),width:.1}));
    const free=legs.map(s=>!laid.touches(s,level,.4)&&!onOtherCarriageway(location,(s.a.x+s.b.x)/2,(s.a.z+s.b.z)/2,road.id,.3));
    let start=0,long=0;
    for(let k=0,n=0;k<free.length;k++){
      n=free[k]?Math.min(whole,n+1):0;
      const at=k-n+1,off=(from:number,of:number)=>Math.abs(from+of/2-aside-whole/2);
      if(n>long||n===long&&n>0&&off(at,n)<off(start,long)){long=n;start=at}
    }
    if(long<LEAST_SCHOOL)continue;
    lay({id:`${f.id}-zigzag`,kind:'school',level,y,strokes:legs.slice(start,start+long)});
    // The words beside them, in the middle or as near it as there is room for them.
    const height=6,width=1.6,middle=from+start+long/2;
    for(let d=0,done=false;d<=(long-height-1)/2&&!done;d+=.5)for(const [s,aside] of [[d,1.1],[-d,1.1],[d,1.25],[-d,1.25]] as const){
      const mid=at(middle+s,off-f.side*aside),ground=box(mid,mid.dir,height/2,width/2);
      if(allOver(ground).some(p=>laid.under(p,level,.03).size))continue;
      lay({id:`${f.id}-words`,kind:'words',level,y:y+.001,strokes:[],ground,words:{text:'SCHOOL KEEP CLEAR',at:mid,heading:headingOf(mid.dir)+(f.side>0?Math.PI:0),width,height}});
      done=true;break;
    }
  }
  if(location.bays.length)out.push({id:'bays',kind:'bay',level:0,y:0,strokes:bayLines(location.bays).map(([a,b])=>({a,b,width:.1}))});
  return out;
}

export class RoadPaint{
  /** Everything but the lines along the roads. */
  readonly markings:readonly Marking[];
  private readonly laid:Laid;
  private readonly bare:Bare;
  private readonly known=new Map<Road,Marking>();
  private readonly joined=new Map<Ring,readonly string[]>();
  constructor(private readonly location:Location,made=all(RoadPaint.standing(location))){this.markings=made.markings;this.laid=made.laid;this.bare=made.bare}
  private static *standing(location:Location):Steps<{markings:readonly Marking[];laid:Laid;bare:Bare}>{
    const laid=new Laid(),bare:Bare=new Map();
    return {laid,bare,markings:yield* standing(location,yield* mouthSteps(location),laid,bare)};
  }
  /** The paint, made with places to pause. */
  static *steps(location:Location):Steps<RoadPaint>{return new RoadPaint(location,yield* RoadPaint.standing(location))}
  /** The lines along a road: its middle or lane lines, and its edges'. Solid ones in metre pieces, to follow its bends. */
  laneLines(road:Road):Marking{
    const was=this.known.get(road);
    if(was)return was;
    const {location}=this,half=roadHalfWidth(road),total=lengthOf(road),strokes:Stroke[]=[];
    const inJunction=(p:Vec2)=>location.junctions.some(j=>Math.hypot(p.x-j.position.x,p.z-j.position.z)<=j.radius+.5);
    // A crossing's zigzags take the lines' place there; none down the middle of a painted island.
    const bare=this.bare.get(road.id)??[];
    const islands=layoutRoundabouts(location).splitters.filter(p=>p.road===road).map(p=>[Math.min(p.noseAlong,p.tailAlong),Math.max(p.noseAlong,p.tailAlong)] as const);
    // Past a line across the road: as far as its end, where that is near, or over the crossing or the junction it is for.
    const across=[...location.signals.flatMap(g=>g.stops.filter(s=>s.roadId===road.id).map(s=>({at:s.along,way:s.dir,over:g.kind==='junction'?18:4}))),
      ...junctionMouths(location).filter(m=>m.road===road&&m.edge?.length!==0).map(m=>({at:m.lineAlong,way:m.dir,over:18}))];
    const beyond=(at:number,way:1|-1)=>across.some(l=>{const past=(at-l.at)*way,left=way>0?total-l.at:l.at;return l.way===way&&past>-.1&&past<(left<30?30:l.over)});
    const middle=-dividerOf(road),mouths=junctionMouths(location).filter(m=>m.road===road&&m.edge?.length!==0);
    // The longer marks of a warning line (diagram 1004, over 40 mph 1004.1) on the way to a line across the road, right up to it, and past a painted
    // island from where that begins: down the middle of a street that gives way, or comes to a mini-roundabout, and between lanes at lights too.
    const limit=road.speedLimitMph??30,[mark,space]=limit>40?[6,3]:[4,2],reach=(limit>30?7:5)*(mark+space);
    const warned=(offset:number,way?:1|-1):Array<{at:number;way:1|-1;far:number}>=>{
      if(!way&&road.markings.centre==='none'&&!hasMiddle(road))return [];
      const ends=mouths.filter(m=>!way||m.dir===way).map(m=>({at:m.lineAlong-m.dir*(mouthLineBack(m,-offset*m.dir)+(m.kind==='stop'?.3:.65)),way:m.dir}));
      for(const j of location.junctions)if(!road.oneway&&j.entries.includes(road.id))for(const w of waysIn(location,j))if(w.road===road){
        const p=sampleRoad(road,w.x,w.z),to=p.direction.x*w.direction.x+p.direction.z*w.direction.z>0?1:-1;
        if(!way||way===to)ends.push({at:p.along-to*.65,way:to});
      }
      if(way){for(const g of location.signals)for(const s of g.stops)if(s.roadId===road.id&&s.dir===way)ends.push({at:s.along-way*.15,way})}
      else for(const e of ends){const on=islands.find(([a,b])=>e.way>0?b>e.at-ISLAND_NEAR&&a<e.at:a<e.at+ISLAND_NEAR&&b>e.at);if(on)e.at=e.way>0?on[0]:on[1]}
      // (Two lines a short street apart share it.)
      return ends.map(e=>{const next=ends.filter(o=>o.way!==e.way&&(o.at-e.at)*e.way<0).map(o=>Math.abs(o.at-e.at)/2);return {...e,far:Math.min(reach,...next)}});
    };
    // (One mark, in pieces short enough to follow a bend. At a corner, but for a roundabout's own, it stops: the longer straight part of it is painted.)
    const longMark=(offset:number,width:number,from:number,way:1|-1,length:number,on:string|readonly string[]=road.id)=>{
      const beside=(s:number)=>{const p=pointAtAlong(road,s),d=p.direction;return {x:p.x-d.z*offset,z:p.z+d.x*offset}};
      let runs:Stroke[][]=[[]];
      for(let d=0;d<length-.1;d+=2){
        const s=from+way*d,e=from+way*Math.min(length,d+2),mid=(s+e)/2;
        if(Math.min(s,e)<-.01||Math.max(s,e)>total+.01||bare.some(([a,b])=>mid>a&&mid<b))continue;
        const u=pointAtAlong(road,s-way*.02).direction,v=pointAtAlong(road,e).direction;
        if(on===road.id&&d>0&&u.x*v.x+u.z*v.z<CORNER)runs.push([]);
        const c=beside(mid),w=pointAtAlong(road,s+way*.02).direction;
        if(on===road.id&&w.x*v.x+w.z*v.z<CORNER){runs.push([]);continue}
        if(!onOtherCarriageway(location,c.x,c.z,on))runs.at(-1)!.push({a:beside(s),b:beside(e),width});
      }
      if(runs.length>1)runs=[runs.reduce((a,b)=>b.length>a.length?b:a)];
      strokes.push(...this.laid.clear(runs[0]!,road.level,GAP,.5));
    };
    const warning=(offset:number,width:number,ends:ReturnType<typeof warned>)=>{
      for(const {at,way,far} of ends)for(let s=0;s+mark<=far+.01;s+=mark+space)longMark(offset,width,at-way*s,way===1?-1:1,mark);
    };
    // (`way`: a line between two lanes going that way: up to the line across them, and not on over the junction.)
    const lines=(offset:number,dash:number,gap:number,width:number,way?:1|-1)=>{
      const centre=!road.oneway&&way===undefined&&offset===middle;
      const piece=gap>0?dash:1,step=gap>0?dash+gap:1,ends=(centre||way)&&gap>0?warned(offset,way):[];
      warning(offset,width,ends);
      for(let s=centre?road.markings.centreFrom:0;s<total;s+=step){
        // (Not among the longer marks, nor past the line they lead to.)
        if(ends.some(e=>{const back=(e.at-s-piece/2)*e.way;return back<e.far+piece/2&&back>(centre?-Math.min(30,(e.way>0?total-e.at:e.at)+1):0)}))continue;
        const long=Math.min(piece,total-s),mid=s+long/2,p=pointAtAlong(road,mid),d=p.direction,c={x:p.x-d.z*offset,z:p.z+d.x*offset};
        if(inJunction(c)||onOtherCarriageway(location,c.x,c.z,road.id)||bare.some(([a,b])=>mid>a&&mid<b)||way&&beyond(mid+way*dash/2,way)||centre&&islands.some(([a,b])=>mid+piece/2>a&&mid-piece/2<b))continue;
        const to=(h:number):[Vec2,Vec2]=>[{x:c.x-d.x*h,z:c.z-d.z*h},{x:c.x+d.x*h,z:c.z+d.z*h}];
        // (Up to a line across the road or a crossing, and on beyond it.)
        const [a,b]=to((long+(gap>0?0:.05))/2);
        strokes.push(...this.laid.clear([{a,b,width}],road.level,GAP,gap>0?1:.3));
      }
    };
    // Between lanes that go the same way, lane lines (diagram 1005: short dashes, long gaps); between the two ways, the
    // centre line (none on a one-way road).
    // Round a roundabout the longer marks, all the way: on past the roads that come to it, whose last metres lie across its outer lane.
    const ring=road.oneway?roundaboutRings(location).find(g=>g.roads.has(road)):undefined;
    const round=ring&&this.about(ring);
    for(const way of [1,-1] as const)for(let k=1;k<lanesOn(road,way);k++){
      const offset=-way*(half-k*road.lanes.width);
      // (A metre in from where one road of the ring ends and the next begins, so their marks never touch.)
      if(round)for(let s=1;s<total-2;s+=6)longMark(offset,.1,s,1,Math.min(4,total-1-s),round);
      else lines(offset,2,4,.1,way);
    }
    if(!road.oneway&&road.markings.centre==='dashed')lines(middle,3,6,.1);   // UK centre/lane line: short dash, long gap
    else if(!road.oneway&&road.markings.centre==='hazard')lines(middle,6,3,.15);  // hazard warning line
    else if(!road.oneway&&road.markings.centre==='solid')lines(middle,0,0,.1);
    else if(!road.oneway)warning(middle,.1,warned(middle));
    if(road.markings.edges)for(const side of [-1,1])lines(side*(half-.2),0,0,.1);
    const out:Marking={id:`lines-${road.id}`,kind:'lane',level:road.level,y:road.surfaceHeight+.006,strokes};
    this.known.set(road,out);
    return out;
  }
  /** A roundabout's own roads and those that end on it, by their ids. */
  private about(ring:Ring):readonly string[]{
    let ids=this.joined.get(ring);
    if(!ids){
      const near=(p:Vec2)=>ring.line.some((q,i)=>{const o=ring.line[(i+1)%ring.line.length]!,x=o.x-q.x,z=o.z-q.z,k=Math.max(0,Math.min(1,((p.x-q.x)*x+(p.z-q.z)*z)/(x*x+z*z||1)));return Math.hypot(p.x-q.x-x*k,p.z-q.z-z*k)<1});
      this.joined.set(ring,ids=this.location.roads.filter(r=>ring.roads.has(r)||near(r.centreline[0]!)||near(r.centreline.at(-1)!)).map(r=>r.id));
    }
    return ids;
  }
  /** Every marking there is. */
  all():Marking[]{return [...this.markings,...this.location.roads.map(r=>this.laneLines(r)).filter(m=>m.strokes.length)]}
}
const painted=new WeakMap<readonly Road[],RoadPaint>();
/** A place's paint, worked out once for as long as its roads stay as they are. */
export function* paintSteps(location:Location):Steps<RoadPaint>{
  let paint=painted.get(location.roads);
  if(!paint)painted.set(location.roads,paint=yield* RoadPaint.steps(location));
  return paint;
}

/** Where one marking lies on another (`metres` of the later one's strokes). */
export interface Overlap{over:Marking;under:Marking;metres:number;at:Vec2}
/** Whether a place is painted by a stroke, or as good as (`more` metres round it). */
export function onStroke(p:Vec2,{a,b,width}:Stroke,more=0):boolean{
  const l=Math.hypot(b.x-a.x,b.z-a.z);
  if(l<1e-6)return Math.hypot(p.x-a.x,p.z-a.z)<width/2+more;
  const ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,x=p.x-a.x,z=p.z-a.z,on=x*ux+z*uz;
  return on>-more&&on<l+more&&Math.abs(x*uz-z*ux)<width/2+more;
}
/** The paint lying on other paint: metres of each stroke's middle line on another marking's strokes, or run through the ground
 * it takes up. Words count for the ground they take. */
export function overlaps(markings:readonly Marking[]):Overlap[]{
  interface Piece{m:number;stroke?:Stroke;ground?:Vec2[]}
  const cells=new Map<string,Piece[]>(),out=new Map<string,Overlap>();
  const put=(piece:Piece,ps:readonly Vec2[])=>{
    const xs=ps.map(p=>p.x),zs=ps.map(p=>p.z);
    for(let i=Math.floor((Math.min(...xs)-.5)/CELL);i<=Math.floor((Math.max(...xs)+.5)/CELL);i++)for(let j=Math.floor((Math.min(...zs)-.5)/CELL);j<=Math.floor((Math.max(...zs)+.5)/CELL);j++){
      const k=`${i},${j}`;(cells.get(k)??cells.set(k,[]).get(k)!).push(piece);
    }
  };
  markings.forEach((m,i)=>{for(const s of m.strokes)put({m:i,stroke:s},[s.a,s.b]);if(m.ground)put({m:i,ground:m.ground},m.ground)});
  const under=(p:Vec2,i:number,half:number):number[]=>{
    const hit=new Set<number>();
    for(const q of cells.get(`${Math.floor(p.x/CELL)},${Math.floor(p.z/CELL)}`)??[]){
      // (Strokes on strokes are counted once, for the later; through another's ground, for whoever runs through it.)
      if(q.m===i||hit.has(q.m)||markings[q.m]!.level!==markings[i]!.level)continue;
      if(q.stroke?q.m<i&&onStroke(p,q.stroke,half):insidePolygon(p,q.ground!))hit.add(q.m);
    }
    return [...hit];
  };
  markings.forEach((m,i)=>{
    for(const {a,b,width} of m.strokes){
      const l=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.round(l/STEP));
      for(let k=0;k<n;k++){
        const p={x:a.x+(b.x-a.x)*(k+.5)/n,z:a.z+(b.z-a.z)*(k+.5)/n};
        for(const u of under(p,i,Math.min(.02,width/2))){
          const key=`${i}|${u}`,o=out.get(key);
          if(o)o.metres+=l/n;else out.set(key,{over:m,under:markings[u]!,metres:l/n,at:p});
        }
      }
    }
  });
  return [...out.values()];
}
