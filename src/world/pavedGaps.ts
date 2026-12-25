import type {Location,Vec2} from '../contracts';
import {insidePolygon,nearRoad,pavementWidthAt,roadHalfWidth,surfaceAt} from './roadGeometry';
import {all,type Steps} from './steps';

/**
 * Bare corners between a pavement and the paved ground behind it. The map draws a forecourt or a yard by its own outline, often with
 * a corner cut off or a little askew to the road, and the pavement is as wide as a rule says: a wedge of grass was left between
 * the two, in the middle of paving. A short gap shut in at both ends (the area comes up to the pavement there, or another
 * pavement does) is no verge: the area is carried on to the pavement. (A strip of grass that runs on beside the road is one, and
 * so is a gap that opens on to grass: they stay.)
 */
type Area=Location['areas'][number];
const PAVED:ReadonlySet<Area['kind']>=new Set(['paved','yard','parking','access','street']);
/** How far ground goes on under a pavement (metres): the pavement is a kerb higher and has no back, so from a car what lies under
 * its edge is seen. */
export const UNDER=.8;
/** The widest gap closed, the longest along the road, how often it is measured there, and the rim that is no gap:
 * `underPavements` covers it. */
const WIDE=2.5,LONG=8,EVERY=.4,LEAST=.2;
const CELL=8;
const cell=(i:number,j:number)=>i*65537+j,cellAt=(x:number,z:number)=>cell(Math.floor(x/CELL),Math.floor(z/CELL));

/** The pieces that close them, each of the kind of the area it carries on. */
export const pavedGaps=(location:Location):Area[]=>all(findGaps(location));
/** `by`: only along the roads that come near one of these places. */
function* findGaps(location:Location,by?:readonly Vec2[]):Steps<Area[]>{
  if(location.ground==='paved')return [];
  const areas=location.areas.filter(a=>PAVED.has(a.kind));
  if(!areas.length)return [];
  // Every area's edges, and the areas themselves, by where they are.
  const cells=new Map<number,Array<{a:Vec2;b:Vec2;area:Area}>>();
  for(const area of areas)area.polygon.forEach((a,i)=>{
    const b=area.polygon[(i+1)%area.polygon.length]!;
    for(let x=Math.floor((Math.min(a.x,b.x)-WIDE)/CELL);x<=Math.floor((Math.max(a.x,b.x)+WIDE)/CELL);x++)for(let z=Math.floor((Math.min(a.z,b.z)-WIDE)/CELL);z<=Math.floor((Math.max(a.z,b.z)+WIDE)/CELL);z++){
      const k=cell(x,z),list=cells.get(k);if(list)list.push({a,b,area});else cells.set(k,[{a,b,area}]);
    }
  });
  // (Any area at all, by where it reaches: grass the map draws there is meant.)
  const reach=new Map<number,Area[]>();
  for(const a of location.areas){
    const xs=a.polygon.map(p=>p.x),zs=a.polygon.map(p=>p.z),x1=Math.max(...xs)/CELL,z1=Math.max(...zs)/CELL;
    for(let x=Math.floor(Math.min(...xs)/CELL);x<=x1;x++)for(let z=Math.floor(Math.min(...zs)/CELL);z<=z1;z++){
      const k=cell(x,z);if(!cells.has(k))continue;
      const list=reach.get(k);if(list)list.push(a);else reach.set(k,[a]);
    }
  }
  const over=(p:Vec2)=>(reach.get(cellAt(p.x,p.z))??[]).filter(a=>insidePolygon(p,a.polygon));
  /** The first area straight out from a pavement's back, and how far. */
  const beyond=(p:Vec2,out:Vec2):{d:number;area:Area}|null=>{
    let best:{d:number;area:Area}|null=null;
    for(const e of cells.get(cellAt(p.x,p.z))??[]){
      const ex=e.b.x-e.a.x,ez=e.b.z-e.a.z,k=out.x*ez-out.z*ex;
      if(Math.abs(k)<1e-9)continue;
      const wx=e.a.x-p.x,wz=e.a.z-p.z,d=(wx*ez-wz*ex)/k,t=(wx*out.z-wz*out.x)/k;
      if(d>=0&&d<=WIDE&&t>=0&&t<=1&&(!best||d<best.d))best={d,area:e.area};
    }
    return best;
  };
  const out:Area[]=[];
  for(const road of location.roads){
    const half=roadHalfWidth(road),wide=Math.max(road.pavementWidth,...(road.pavementProfile??[]).map(p=>Math.max(p.left,p.right)));
    if(by&&!by.some(p=>nearRoad(road,p.x,p.z,half+wide+WIDE+1)))continue;
    yield;
    for(const side of [-1,1] as const){
      let run:Array<{at:Vec2;out:Vec2;d:number;area:Area}>=[],long=0,along=0,shut=()=>false;
      /** The gap ends here; `now`: whether it is shut in, not open to what is beyond (asked only when there is a gap to close). */
      const open=()=>false,closed=()=>true,close=(now:()=>boolean)=>{
        const area=run[0]?.area;
        if(area&&long<=LONG&&shut()&&now()){
          const on=(r:typeof run[number],k:number)=>({...r,at:{x:r.at.x+r.out.z*side*k,z:r.at.z-r.out.x*side*k}}),all=[on(run[0]!,-UNDER-EVERY),...run,on(run.at(-1)!,UNDER+EVERY)];
          const under=all.map(r=>({x:r.at.x-r.out.x*UNDER,z:r.at.z-r.out.z*UNDER})),beyond=all.map(r=>({x:r.at.x+r.out.x*(r.d+.1),z:r.at.z+r.out.z*(r.d+.1)})).reverse();
          out.push({kind:area.kind,like:area.like??area.polygon[0]!,polygon:[...under,...beyond]});
        }
        run=[];long=0;shut=now;
      };
      for(let i=1;i<road.centreline.length;i++){
        const a=road.centreline[i-1]!,b=road.centreline[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);
        if(l<.01)continue;
        const ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,o={x:-uz*side,z:ux*side},n=Math.max(1,Math.ceil(l/EVERY));
        for(let k=0;k<n;k++){
          const t=(k+.5)/n*l,c={x:a.x+ux*t,z:a.z+uz*t};
          // (Most of a town is nowhere near any: asked first, by the usual width.)
          if(!road.pavementProfile?.length&&!cells.has(cellAt(c.x+o.x*(half+road.pavementWidth),c.z+o.z*(half+road.pavementWidth)))){close(open);continue}
          const wide=pavementWidthAt(road,along+t,side);
          if(wide<=0){close(open);continue}
          const at={x:c.x+o.x*(half+wide),z:c.z+o.z*(half+wide)},bare={x:at.x+o.x*.03,z:at.z+o.z*.03},next=beyond(at,o);
          if(next&&next.d<LEAST){close(closed);continue}
          const here=over(bare);
          if(here.length){close(here.some(a=>PAVED.has(a.kind))?closed:open);continue}
          if(!next){close(()=>!!surfaceAt(location,bare.x,bare.z));continue}
          if(surfaceAt(location,bare.x,bare.z)){close(closed);continue}
          // (And all of it bare: not a gap with a road in it.)
          if(surfaceAt(location,at.x+o.x*next.d/2,at.z+o.z*next.d/2)){close(open);continue}
          run.push({at,out:o,d:next.d,area:next.area});long+=l/n;
        }
        along+=l;
      }
      close(open);
    }
  }
  return out;
}

/**
 * Strips that carry paved areas on under the pavements they meet: a pavement is a kerb higher and has no back, so where the paving
 * ended at its edge a rim of bare grass was seen under it from a car.
 */
export const underPavements=(location:Location):Area[]=>all(underSteps(location));
function* underSteps(location:Location):Steps<Area[]>{
  if(location.ground==='paved')return [];
  const out:Area[]=[];
  for(const area of location.areas){
    if(!PAVED.has(area.kind))continue;
    yield;
    const ring=area.polygon,turn=Math.sign(ring.reduce((n,p,i)=>{const q=ring[(i+1)%ring.length]!;return n+p.x*q.z-q.x*p.z},0))||1;
    ring.forEach((a,i)=>{
      const b=ring[(i+1)%ring.length]!,l=Math.hypot(b.x-a.x,b.z-a.z);
      if(l<.05)return;
      const ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,o={x:uz*turn,z:-ux*turn},n=Math.ceil(l),at=(t:number,off:number)=>({x:a.x+ux*t+o.x*off,z:a.z+uz*t+o.z*off});
      const over=(t:number,off:number)=>{const p=at(t,off);return surfaceAt(location,p.x,p.z)};
      // How far under it may go at `t`: never out at the pavement's other side, on to the grass there.
      const deep=(t:number)=>over(t,LEAST)?.kind!=='pavement'?0:over(t,UNDER)?UNDER:over(t,.5)?.45:.15;
      // Marks along the edge, and one past each end: at a corner, the next edge's strip begins there (and the paving's own next edge
      // can lie between: only the far side counts).
      const past=(t:number)=>over(t,UNDER)?.kind==='pavement'?UNDER:deep(t);
      const marks:Array<[number,number]>=[[-UNDER/2,past(-UNDER/2)],...Array.from({length:n+1},(_,k):[number,number]=>[k/n*l,deep(k/n*l)]),[l+UNDER/2,past(l+UNDER/2)]];
      /** The last place that still has pavement over it, from the mark `on` towards the bare one `off`. */
      const last=(on:[number,number],off:number)=>{let best=on;for(let k=0,far=off;k<3;k++){const t=(best[0]+far)/2,d=deep(t);if(d)best=[t,d];else far=t}return best};
      let run:Array<[number,number]>=[];
      marks.forEach((m,k)=>{
        const before=marks[k-1],next=marks[k+1];
        if(!m[1])return;
        if(before&&!before[1])run.push(last(m,before[0]));
        run.push(m);
        if(next?.[1])return;
        if(next)run.push(last(m,next[0]));
        const t0=run[0]![0],t1=run.at(-1)![0];
        if(t1-t0>.05)out.push({kind:area.kind,like:area.like??ring[0]!,polygon:[at(t0,-.05),at(t1,-.05),...run.reverse().filter((r,i,a)=>!i||r[0]!==a[i-1]![0]).map(([t,d])=>at(t,d))]});
        run=[];
      });
    });
  }
  return out;
}

/** Closes them: the pieces join the place's areas (looked for again beside them: closing one can shut another in), and all of it
 * goes on under the pavements. A new list of areas each time: what goes by them is kept by it (ground.ts). */
export const closePavedGaps=(location:Location):void=>all(pavedGapSteps(location));
export function* pavedGapSteps(location:Location):Steps{
  let by:Vec2[]|undefined;
  for(let n=0;n<3;n++){
    const gaps=yield* findGaps(location,by);
    if(!gaps.length)break;
    location.areas=[...location.areas,...gaps];by=gaps.flatMap(g=>g.polygon);
  }
  location.areas=[...location.areas,...yield* underSteps(location)];
}
