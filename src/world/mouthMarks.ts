import type {Location,Vec2} from '../contracts';
import {mouthLine,mouthTriangles,zigzagMarks,type JunctionMouth} from './junctionControls';
import {pointAtAlong,roadHalfWidth,waysIn} from './roadGeometry';
import {dividerOf} from './roadLanes';
import {layoutRoundabouts,splitterOutline} from './roundaboutLayout';

/**
 * The give way and stop lines, their triangles and the zebras' zig-zags as they are painted, none over another. Each road has its own
 * (junctionControls.ts), worked out without a look at the next: where two roads come in side by side, or a crossing stands close to a
 * line, they ran into one another. What a driver must not miss stays whole: a crossing, a line at lights, a splitter island. A line is
 * cut clear of those, and of the line of a wider road beside it; then a zig-zag gives way to all of these, and last a triangle.
 */
export interface RoadMarks{
  mouths:Map<JunctionMouth,{lines:Array<[Vec2,Vec2]>;triangles:Array<[Vec2,Vec2,Vec2]>}>;
  /** By crossing, each side (`<id>|1`, `<id>|-1`). */
  zigzags:Map<string,ReturnType<typeof zigzagMarks>>;
}
/** How wide each is painted (metres; buildWorld.ts), what is left clear between two, and the shortest piece of a line worth painting. */
export const PAINT={giveWay:.2,stop:.3,triangle:.12,zigzag:.1} as const;
const CLEAR=.08,PIECE=.25,CELL=12;

interface Stroke{a:Vec2;b:Vec2;half:number;level:number;by:string}
const toStroke=(p:Vec2,s:Stroke)=>{const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,t=Math.max(0,Math.min(1,((p.x-s.a.x)*dx+(p.z-s.a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(s.a.x+dx*t-p.x,s.a.z+dz*t-p.z)};

/** What is painted so far, by where it is. */
class Painted{
  private readonly cells=new Map<string,Stroke[]>();
  add(s:Stroke):void{
    const n=Math.max(1,Math.ceil(Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)/CELL)),keys=new Set<string>();
    for(let i=0;i<=n;i++)keys.add(`${Math.floor((s.a.x+(s.b.x-s.a.x)*i/n)/CELL)},${Math.floor((s.a.z+(s.b.z-s.a.z)*i/n)/CELL)}`);
    for(const k of keys)(this.cells.get(k)??this.cells.set(k,[]).get(k)!).push(s);
  }
  /** Whether a mark of `by`, `half` its width, would be on another's at `p`. */
  on(p:Vec2,half:number,level:number,by:string):boolean{
    const x=Math.floor(p.x/CELL),z=Math.floor(p.z/CELL);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const s of this.cells.get(`${x+i},${z+j}`)??[])
      if(s.level===level&&s.by!==by&&toStroke(p,s)<s.half+half+CLEAR)return true;
    return false;
  }
  /** The pieces of a line that are clear of everything. */
  clear(a:Vec2,b:Vec2,half:number,level:number,by:string):Array<[Vec2,Vec2]>{
    const long=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(2,Math.ceil(long/.06)),at=(i:number)=>({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}),out:Array<[Vec2,Vec2]>=[];
    let from=-1;
    for(let i=0;i<=n+1;i++){
      const free=i<=n&&!this.on(at(i),half,level,by);
      if(free&&from<0)from=i;
      if(!free&&from>=0){if(from===0&&i===n+1)return [[a,b]];if((i-1-from)/n*long>=PIECE)out.push([at(from),at(i-1)]);from=-1}
    }
    return out;
  }
}

export function roadMarks(location:Location,mouths:readonly JunctionMouth[]):RoadMarks{
  const painted=new Painted(),roads=new Map(location.roads.map(r=>[r.id,r])),out:RoadMarks={mouths:new Map(),zigzags:new Map()};
  const across=(by:string,id:string,along:number,from:number,to:number,half:number)=>{
    const road=roads.get(id);if(!road)return;
    const p=pointAtAlong(road,along),q=(t:number)=>({x:p.x-p.direction.z*t,z:p.z+p.direction.x*t});
    painted.add({a:q(from),b:q(to),half,level:road.level,by});
  };
  for(const c of location.crossings){
    const road=roads.get(c.roadId);if(!road||c.kind!=='zebra')continue;
    const half=roadHalfWidth(road);
    // (Its stripes, a hand's width in from their ends.)
    across(c.id,c.roadId,c.along,-half+.2,half-.2,c.width/2-CLEAR);
    for(const side of [-1,1])across(c.id,c.roadId,c.along+side*(c.width/2+c.giveWayOffset),-half+.25,half-.25,.1);
  }
  for(const g of location.signals)for(const s of g.stops){
    const road=roads.get(s.roadId);if(!road||!s.line)continue;
    const half=roadHalfWidth(road),middle=-dividerOf(road);across(`${g.id}|${s.roadId}`,s.roadId,s.along,road.oneway||s.dir>0?-half:middle,road.oneway||s.dir<0?half:middle,.15);
  }
  for(const j of location.junctions)for(const w of waysIn(location,j))for(const back of [.15,.55]){
    const half=roadHalfWidth(w.road),d=w.direction,q=(t:number)=>({x:w.x-d.x*back-d.z*t,z:w.z-d.z*back+d.x*t});
    painted.add({a:q(-half+.1),b:q(w.road.oneway?half-.1:-.1),half:.1,level:w.road.level,by:`${j.id}|${w.road.id}`});
  }
  for(const s of layoutRoundabouts(location).splitters){
    const edge=splitterOutline(s);edge.forEach((a,i)=>painted.add({a,b:edge[(i+1)%edge.length]!,half:.06,level:s.road.level,by:s.id}));
  }
  // The lines, a wider road's first.
  const shown=mouths.filter(m=>m.edge?.length!==0).sort((a,b)=>roadHalfWidth(b.road)-roadHalfWidth(a.road));
  for(const m of shown){
    const stop=m.kind==='stop',half=(stop?PAINT.stop:PAINT.giveWay)/2,level=m.road.level;
    const lines=(stop?mouthLine(m,.15,1,0):[.1,.55].flatMap(row=>mouthLine(m,row,.6,.3))).flatMap(([a,b])=>painted.clear(a,b,half,level,m.id));
    out.mouths.set(m,{lines,triangles:[]});
    for(const [a,b] of lines)painted.add({a,b,half,level,by:m.id});
  }
  for(const c of location.crossings){
    const road=roads.get(c.roadId);if(!road||c.kind!=='zebra')continue;
    for(const side of [-1,1]){
      const marks=zigzagMarks(location,c,side,mouths).filter(z=>{const [only]=painted.clear(z.a,z.b,PAINT.zigzag/2,road.level,c.id);return only?.[0]===z.a&&only[1]===z.b});
      out.zigzags.set(`${c.id}|${side}`,marks);
      for(const z of marks)painted.add({a:z.a,b:z.b,half:PAINT.zigzag/2,level:road.level,by:c.id});
    }
  }
  for(const m of shown){
    if(m.kind==='stop'||m.short)continue;
    const level=m.road.level;
    for(const [apex,left,right] of mouthTriangles(location,m)){
      const sides:[Vec2,Vec2][]=[[apex,left],[apex,right],[left,right]];
      if(sides.some(([a,b])=>painted.clear(a,b,PAINT.triangle/2,level,m.id)[0]?.[1]!==b))continue;
      out.mouths.get(m)!.triangles.push([apex,left,right]);
      for(const [a,b] of sides)painted.add({a,b,half:PAINT.triangle/2,level,by:m.id});
    }
  }
  return out;
}
