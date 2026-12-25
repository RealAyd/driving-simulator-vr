import type {Road,Vec2} from '../contracts';
import {insidePolygon} from './roadGeometry';
import type {Steps} from './steps';

/**
 * Scraps of ground left between roads that meet a few metres apart, road on every side: only the gap between their edges, no
 * island, so road like the rest. Between one-way roads alone the gap is an island on the map (a road in two halves before a
 * roundabout): there only what is too small for one, under SCRAP square metres, is filled; elsewhere all under MOST. The middle
 * of a crossroads of two dual carriageways is road all over: at each of its corners the road also goes straight on, away from it.
 */
export interface Sliver{at:Vec2;ring:Vec2[];road:Road}

/** The largest filled, between one-way roads, and in the middle of a crossroads (square metres); what is a corner (radians); how it is
 * measured (metres); the longest way round roads that may enclose one, and in how many pieces. */
const MOST=4,SCRAP=1.5,MIDDLE=60,CORNER=Math.PI/5,STEP=.25,ROUND=70,PIECES=24;

const gap=(a:Vec2,b:Vec2)=>Math.hypot(a.x-b.x,a.z-b.z);
const key=(p:Vec2)=>`${Math.round(p.x*50)}|${Math.round(p.z*50)}`;
/** A piece of road driven one way or the other. */
export interface Way{road:Road;from:Vec2;to:Vec2;start:string;end:string;angle:number;length:number;forward:boolean;/** Which of the road's pieces (the first is 0). */index:number;seen:boolean}

/** Every piece of ground with roads all round it, no longer round than `most` metres in no more than `pieces` pieces: the way
 * round it, along the roads' middles. `ring`: driven one way round. `middle`: the middle of a crossroads of two dual carriageways. */
export function rounds(roads:readonly Road[],most:number,pieces:number):Array<{line:Vec2[];ways:Way[];length:number;ring:boolean;middle:boolean}>{
  const out:Array<{line:Vec2[];ways:Way[];length:number;ring:boolean;middle:boolean}>=[],nodes=new Map<string,Way[]>(),ways:Way[]=[];
  for(const road of roads)for(let i=1;i<road.centreline.length;i++){
    const a=road.centreline[i-1]!,b=road.centreline[i]!,length=gap(a,b);
    if(length<.02)continue;
    for(const [from,to,forward] of [[a,b,true],[b,a,false]] as const){
      const w:Way={road,from,to,start:key(from),end:key(to),angle:Math.atan2(to.z-from.z,to.x-from.x),length,forward,index:i-1,seen:false},list=nodes.get(w.start);
      ways.push(w);if(list)list.push(w);else nodes.set(w.start,[w]);
    }
  }
  /** The way on that keeps the ground on one side: the first round from the way back. */
  const next=(w:Way):Way|null=>{
    let best:Way|null=null,least=Infinity;
    const back=w.angle+Math.PI;
    for(const o of nodes.get(w.end)!){
      let turn=((o.angle-back)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
      // (The way back itself comes last, whichever side of nothing the sum lands.)
      if(turn<1e-6)turn=2*Math.PI;
      if(turn<least){least=turn;best=o}
    }
    return best;
  };
  /** Driven clockwise (gone round here the other way), with four corners, and from each a one-way road on, straight ahead of the side
   * of the loop driven to it. */
  const crossed=(loop:readonly Way[])=>{
    if(!loop.every(l=>l.road.oneway&&!l.forward))return false;
    const turned=(a:number,b:number)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
    const corners=loop.map((l,i)=>({l,to:loop[(i+1)%loop.length]!})).filter(({l,to})=>turned(l.angle,to.angle)>CORNER);
    return corners.length===4&&corners.every(({to})=>nodes.get(to.start)!.some(o=>o.road.oneway&&o.forward&&turned(o.angle,to.angle+Math.PI)<CORNER));
  };
  for(const first of ways){
    // (From a junction only: a loop of roads has one.)
    if(first.seen||nodes.get(first.start)!.length<3)continue;
    const loop=[first];let total=first.length,w:Way|null=first;
    while((w=next(w))&&w!==first&&total<=most&&loop.length<=pieces){loop.push(w);total+=w.length}
    for(const l of loop)if(w===first)l.seen=true;
    first.seen=true;
    if(w!==first||total>most||loop.length<3)continue;
    const line=loop.map(l=>l.from),twice=line.reduce((n,p,i)=>{const q=line[(i+1)%line.length]!;return n+p.x*q.z-q.x*p.z},0);
    // (The outside of a loop runs the other way round.)
    if(twice>=-1)continue;
    out.push({line,ways:loop,length:total,ring:loop.every(l=>l.road.oneway&&l.forward===loop[0]!.forward),middle:crossed(loop)});
  }
  return out;
}

/** Every sliver between `roads`; `onRoad`: whether a place is on a carriageway as drawn without them; `ring`: the roads round
 * roundabouts. */
export function* sliverSteps(roads:readonly Road[],onRoad:(x:number,z:number)=>boolean,ring:ReadonlySet<Road>=new Set()):Steps<Sliver[]>{
  const out:Sliver[]=[];
  for(const {line,ways:loop,ring:around,middle} of rounds(roads,ROUND,PIECES)){
    // (A ring driven one way round has an island in it.)
    yield;
    const crossroads=middle&&!loop.some(l=>ring.has(l.road));
    if(around&&!crossroads)continue;
    const most=crossroads?MIDDLE:loop.every(l=>l.road.oneway)?SCRAP:MOST;
    for(const cells of scraps(line,onRoad)){
      if(cells.length*STEP*STEP>=most)continue;
      const outline=hull(cells.flatMap(c=>[[-STEP,-STEP],[STEP,-STEP],[STEP,STEP],[-STEP,STEP]].map(([x,z])=>({x:c.x+x!,z:c.z+z!}))));
      out.push({at:cells[Math.floor(cells.length/2)]!,ring:outline,road:loop[0]!.road});
    }
  }
  return out;
}

/** The ground inside a loop of roads that is no road, in pieces, each as the middles of squares STEP wide. */
function scraps(line:Vec2[],onRoad:(x:number,z:number)=>boolean):Vec2[][]{
  const xs=line.map(p=>p.x),zs=line.map(p=>p.z),x0=Math.min(...xs),z0=Math.min(...zs),n=Math.ceil((Math.max(...xs)-x0)/STEP),m=Math.ceil((Math.max(...zs)-z0)/STEP);
  const free=new Set<number>(),at=(k:number)=>({x:x0+(k%(n+1)+.5)*STEP,z:z0+(Math.floor(k/(n+1))+.5)*STEP});
  for(let k=0;k<(n+1)*(m+1);k++){const p=at(k);if(insidePolygon(p,line)&&!onRoad(p.x,p.z))free.add(k)}
  const out:Vec2[][]=[];
  for(const k of free){
    const piece:number[]=[k];free.delete(k);
    for(let i=0;i<piece.length;i++)for(const d of [1,-1,n+1,-n-1,n,-n,n+2,-n-2])if(free.delete(piece[i]!+d))piece.push(piece[i]!+d);
    out.push(piece.map(at));
  }
  return out;
}

function hull(points:Vec2[]):Vec2[]{
  const p=[...points].sort((a,b)=>a.x-b.x||a.z-b.z),half=(list:Vec2[])=>{
    const out:Vec2[]=[];
    for(const q of list){while(out.length>1&&(a=>(out.at(-1)!.x-a.x)*(q.z-a.z)-(out.at(-1)!.z-a.z)*(q.x-a.x))(out.at(-2)!)<=1e-9)out.pop();out.push(q)}
    return out.slice(0,-1);
  };
  return [...half(p),...half(p.reverse())];
}
