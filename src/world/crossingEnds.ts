import type {Location,Road,Vec2} from '../contracts';
import {insidePolygon,pointAtAlong,roadHalfWidth,surfaceAt} from './roadGeometry';
import {trafficIslandAt} from './trafficIslands';

/**
 * The paving at the ends of a crossing that has none: most are in the middle of a dual carriageway, where people went over bare
 * grass from one half to the other. Paved as wide as the crossing and level with the road, through the raised grass of a central
 * reservation, as the Traffic Signs Manual has a refuge (chapter 6, 11.5.3): on to the next road or paving, or a landing where there
 * is only grass. Where the other half's crossing lies further along, the way goes aside to it between the two roads (a staggered
 * refuge), and not straight on to where nobody crosses. On a traffic island's grass it is paved the same way, but as high as the
 * grass, behind the same kerb: people walk there at that height. Drawn only (roadGround.ts): `surfaceAt`, by which people and cars go,
 * knows nothing of it.
 */
export interface CrossingEnd{id:string;road:Road;side:1|-1;at:Vec2;
  /** The paving, in pieces with no inside corners, the first at the crossing's own end; what a road or an island takes of it is cut
   * off where it is laid. */
  rings:Vec2[][];
  /** On a traffic island: as high as its grass. */
  raised:boolean;
  /** The crossing of the other half its way goes aside to. */
  to?:string}
export interface Crossed{id:string;roadId:string;along:number;width:number}

/** The widest ground paved all the way over; how deep a landing is; the widest traffic island paved right over where no other crossing
 * faces this one, and how far apart two crossings on to one are joined straight over its grass at most; looked for this often; and what is under a crossing's end when it
 * needs none, looked at this far past the kerb (metres). */
const WIDEST=12,LANDING=2,OVER=3,JOINED=20,EVERY=.25,FOOT=[.3,.6,1] as const;
/** A way aside: to a crossing further along than `from` and no further than `to`; `edge` of the grass and its kerb are left at each side
 * of it (room for a post; `tight` where there is little), it is `wide` at most, and less than `least` is no way; in pieces this long (metres). */
const ASIDE={from:1.5,to:35,edge:.65,tight:.35,roomy:1.3,wide:3,least:.8,piece:1} as const;
const PAVED=new Set(['paved','yard','parking','access','street']),OPEN=new Set(['green','grass','verge','field','meadow']);

/** Whether a shape may come within `far` of a place: by the box it is in. */
function near(shape:readonly Vec2[],p:Vec2,far:number):boolean{
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(const q of shape){if(q.x<x0)x0=q.x;if(q.x>x1)x1=q.x;if(q.z<z0)z0=q.z;if(q.z>z1)z1=q.z}
  return x0<p.x+far&&x1>p.x-far&&z0<p.z+far&&z1>p.z-far;
}
const area=(ring:readonly Vec2[])=>ring.reduce((n,p,i)=>{const q=ring[(i+1)%ring.length]!;return n+p.x*q.z-q.x*p.z},0)/2;
const facing=(ring:Vec2[])=>area(ring)<0?[...ring].reverse():ring;

/** Every crossing marked on the road: those the map has, and the studs at lights in mid-road where it has none. */
export const marked=(location:Location):Crossed[]=>[...location.crossings,...location.signals.flatMap(g=>(g.studs??[]).map((c,i)=>({...c,id:`${g.id}-studs-${i}`})))];

type Under='road'|'foot'|'grass'|'other';
/** A crossing's end on grass: its place out from the kerb (`out`) and along the road (`on`), how deep the paving is, and whether a road is there then. */
interface End{c:Crossed;road:Road;side:1|-1;d:Vec2;at:(out:number,on?:number)=>Vec2;deep:number;meets:boolean;raised:boolean}

const known=new WeakMap<Location['roads'],{crossings:Location['crossings'];areas:Location['areas'];all:CrossingEnd[]}>();
export function crossingEnds(location:Location):readonly CrossingEnd[]{
  const was=known.get(location.roads);
  if(was&&was.crossings===location.crossings&&was.areas===location.areas)return was.all;
  const roads=new Map(location.roads.map(r=>[r.id,r])),ends:End[]=[];
  /** What is under a place, asked near `p`. */
  const looker=(p:Vec2,far:number)=>{
    let by:{areas:Location['areas'];built:Vec2[][]}|null=null;
    return (q:Vec2):Under=>{
      const s=surfaceAt(location,q.x,q.z);
      if(s)return s.kind==='carriageway'?'road':s.kind==='island'&&trafficIslandAt(location,q.x,q.z)?'grass':'foot';
      by??={areas:location.areas.filter(a=>near(a.polygon,p,far)),built:location.buildings.map(b=>b.footprint).filter(f=>near(f,p,far))};
      const on=by.areas.filter(a=>insidePolygon(q,a.polygon));
      return on.some(a=>PAVED.has(a.kind))?'foot':on.some(a=>!OPEN.has(a.kind))||by.built.some(f=>insidePolygon(q,f))?'other':'grass';
    };
  };
  if(location.ground!=='paved')for(const c of marked(location)){
    const road=roads.get(c.roadId);
    if(!road)continue;
    const p=pointAtAlong(road,c.along),d=p.direction,half=roadHalfWidth(road),under=looker(p,half+WIDEST+c.width);
    for(const side of [-1,1] as const){
      const at=(out:number,on=0):Vec2=>({x:p.x-d.z*side*(half+out)+d.x*on,z:p.z+d.x*side*(half+out)+d.z*on});
      const foot=FOOT.map(o=>under(at(o)));
      if(foot[0]!=='grass'||foot.includes('foot'))continue;
      // As far as the ground is grass, along its middle and both its sides; and a little on, under the next kerb or to be cut by the next road.
      const reach=(on:number)=>{for(let o=EVERY;o<=WIDEST;o+=EVERY){const u=under(at(o,on));if(u!=='grass')return {o,u}}return null};
      const ways=[-c.width/2,0,c.width/2].map(reach),over=ways[1],deep=over&&over.u!=='other'?Math.max(...ways.map(w=>w&&w.u!=='other'?w.o:0)):Math.min(LANDING,...ways.map(w=>w?.u==='other'?w.o-EVERY:LANDING));
      const o=at(FOOT[0]),raised=!!trafficIslandAt(location,o.x,o.z);
      if(deep>=EVERY)ends.push({c,road,side,d,at,deep,meets:over?.u==='road'||raised,raised});
    }
  }
  const all=ends.map((e):CrossingEnd=>{
    const box=(deep:number)=>facing([e.at(-.1,-e.c.width/2),e.at(deep,-e.c.width/2),e.at(deep,e.c.width/2),e.at(-.1,e.c.width/2)]);
    const faced=e.meets?opposite(e,ends):null,other=faced&&faced.on>ASIDE.from?faced.end:null,under=looker(e.at(0),ASIDE.to+WIDEST);
    // (Straight over a traffic island only where it is narrow, or the other half's crossing is there; else a landing, and a way from it.)
    const deep=e.raised&&e.deep>OVER&&!(faced&&!other)?LANDING:e.deep;
    const way=other&&aside(e,other,under)||(e.raised&&deep<e.deep?over({...e,deep},ends,under):null);
    return {id:e.c.id,road:e.road,side:e.side,at:e.at(Math.min(deep,way?way.own:deep)/2),rings:way?[box(way.own),...way.rings]:[box(deep)],raised:e.raised,...(way?{to:way.to.c.id}:{})};
  });
  known.set(location.roads,{crossings:location.crossings,areas:location.areas,all});
  return all;
}

/** Whether a place is on the paving at a crossing's end, or within `room` of it. */
export function onCrossingEnd(location:Location,p:Vec2,room:number):boolean{
  return crossingEnds(location).some(e=>Math.hypot(e.at.x-p.x,e.at.z-p.z)<ASIDE.to+WIDEST&&e.rings.some(r=>near(r,p,room)&&(insidePolygon(p,r)||r.some((a,i)=>{
    const b=r[(i+1)%r.length]!,x=b.x-a.x,z=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1)));
    return Math.hypot(a.x+x*t-p.x,a.z+z*t-p.z)<room;
  }))));
}

/** The end of the other half's crossing that faces this one over the same grass, and how far aside it lies: the nearest. */
function opposite(e:End,ends:readonly End[]):{end:End;on:number}|null{
  const from=e.at(0);
  let best:End|null=null,least:number=ASIDE.to;
  for(const o of ends){
    if(o.road===e.road||!o.meets||Math.abs(o.d.x*e.d.x+o.d.z*e.d.z)<.8)continue;
    const p=o.at(0),x=p.x-from.x,z=p.z-from.z,on=Math.abs(x*e.d.x+z*e.d.z),out=(-x*e.d.z+z*e.d.x)*e.side,far=o.at(1);
    // (Out from this kerb, and facing it.)
    if(out<.3||out>WIDEST+3||((far.x-p.x)*-e.d.z+(far.z-p.z)*e.d.x)*e.side>=0||on>=least)continue;
    least=on;best=o;
  }
  return best&&{end:best,on:least};
}

interface Way{own:number;rings:Vec2[][];to:End}
/** The way between two ends over the grass between their roads: how deep the first's own paving is then, and the pieces from it to the
 * other's. Null where the grass does not go all the way, or leaves no room for one. */
function aside(e:End,o:End,under:(q:Vec2)=>Under):Way|null{
  const a=e.at(e.deep/2),b=o.at(o.deep/2),l=Math.hypot(b.x-a.x,b.z-a.z),on=Math.sign((b.x-a.x)*e.d.x+(b.z-a.z)*e.d.z)||1,back=e.c.width/2,past=o.c.width/2;
  const long=Math.abs((b.x-a.x)*e.d.x+(b.z-a.z)*e.d.z),n=Math.max(2,Math.ceil((long+back+past)/ASIDE.piece)),out={x:-e.d.z*e.side,z:e.d.x*e.side};
  if(l<.1)return null;
  const cuts:Array<[Vec2,Vec2]>=[];
  let own=e.deep;
  for(let k=0;k<=n;k++){
    const s=-back+(long+back+past)*k/n,t=Math.max(0,Math.min(1,s/long));
    // (Between the two middles, as far along as this; straight on past them.)
    const m={x:a.x+(b.x-a.x)*t+e.d.x*on*(s-t*long),z:a.z+(b.z-a.z)*t+e.d.z*on*(s-t*long)};
    if(under(m)!=='grass')return null;
    const edge=(way:number)=>{for(let w=.1;w<=WIDEST;w+=.1){const u=under({x:m.x+out.x*way*w,z:m.z+out.z*way*w});if(u!=='grass')return u==='road'?w:null}return null};
    const near=edge(-1),far=edge(1);
    if(near===null||far===null)return null;
    const spare=near+far-2*ASIDE.edge>=ASIDE.roomy?ASIDE.edge:ASIDE.tight,lo=-near+spare,hi=far-spare;
    if(hi-lo<ASIDE.least)return null;
    const c=(lo+hi)/2,w=Math.min(ASIDE.wide,hi-lo)/2,at=(v:number):Vec2=>({x:m.x+out.x*v,z:m.z+out.z*v});
    cuts.push([at(c-w),at(c+w)]);
    // (The crossing's own paving goes as far as the way's other side.)
    if(s<=back)own=Math.min(own,(m.x+out.x*(c+w)-e.at(0).x)*out.x+(m.z+out.z*(c+w)-e.at(0).z)*out.z);
  }
  const rings:Vec2[][]=[];
  for(let k=0;k<n;k++)rings.push(facing([cuts[k]![0],cuts[k+1]![0],cuts[k+1]![1],cuts[k]![1]]));
  return own<ASIDE.least?null:{own,rings,to:o};
}

/** The way from a landing on a traffic island straight over its grass to the landing of the nearest other crossing that comes on to it. */
function over(e:End,ends:readonly End[],under:(q:Vec2)=>Under):Way|null{
  const a=e.at(e.deep*.7);
  let best:Way|null=null,least=JOINED;
  for(const o of ends){
    if(o.road===e.road||!o.raised)continue;
    const b=o.at(Math.min(LANDING,o.deep)*.7),l=Math.hypot(b.x-a.x,b.z-a.z);
    if(l>=least||l<.5)continue;
    const w=Math.min(ASIDE.wide,e.c.width,o.c.width)/2,x=(b.x-a.x)/l,z=(b.z-a.z)/l,at=(t:number,v:number):Vec2=>({x:a.x+x*t-z*v,z:a.z+z*t+x*v}),n=Math.ceil(l/.5);
    if(!Array.from({length:n+1},(_,k)=>l*k/n).every(t=>[-w,0,w].every(v=>{const u=under(at(t,v));return u==='grass'||u==='road'&&v!==0&&(t<w||t>l-w)})))continue;
    // (Its corners at the landings may reach over the kerb: what the road takes of it is cut off.)
    least=l;best={own:e.deep,rings:[facing([at(0,-w),at(l,-w),at(l,w),at(0,w)])],to:o};
  }
  return best;
}
