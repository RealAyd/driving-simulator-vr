import type {Location,Road,Vec2} from '../contracts';
import {insidePolygon,pointAtAlong,roadHalfWidth,surfaceAt} from './roadGeometry';

/**
 * The paving at the ends of a crossing that has none: most are in the middle of a dual carriageway, where people went over bare
 * grass from one half to the other. Paved as wide as the crossing and level with the road, through the raised grass of a central
 * reservation, as the Traffic Signs Manual has a refuge (chapter 6, 11.5.3): on to the next road or paving, or a landing where there
 * is only grass. Where the other half's crossing lies further along, the way goes aside to it between the two roads (a staggered
 * refuge), and not straight on to where nobody crosses. On the grass of a traffic island, or of a roundabout's middle, it is paved the same way, but as high as the
 * grass, behind the same kerb: people walk there at that height. Drawn only (roadGround.ts): `surfaceAt`, by which people and cars go,
 * knows nothing of it.
 */
export interface CrossingEnd{id:string;road:Road;side:1|-1;at:Vec2;
  /** The paving, in pieces with no inside corners; what a road or an island takes of it is cut off where it is laid. Two ends with a way
   * between them have the same pieces. */
  rings:Vec2[][];
  /** On a traffic island or a roundabout's: as high as its grass. */
  raised:boolean;
  /** The crossing of the other half its way goes aside to. */
  to?:string}
export interface Crossed{id:string;roadId:string;along:number;width:number}

/** The paving begins this far under the kerb (metres). */
const KERB=.1;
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
/** The outline round some places, with no inside corners. */
function around(places:readonly Vec2[]):Vec2[]{
  const all=[...places].sort((a,b)=>a.x-b.x||a.z-b.z),turn=(a:Vec2,b:Vec2,c:Vec2)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
  const half=(of:readonly Vec2[])=>{const out:Vec2[]=[];for(const p of of){while(out.length>1&&turn(out[out.length-2]!,out[out.length-1]!,p)<=1e-6)out.pop();out.push(p)}out.pop();return out};
  return facing([...half(all),...half([...all].reverse())]);
}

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
      if(s)return s.kind==='carriageway'?'road':s.kind==='island'?'grass':'foot';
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
      // (Where the kerb is only just further out than the road's own, on a bend: from there.)
      const first=foot[0]==='road'&&foot[1]==='grass'?1:0;
      if(foot[first]!=='grass'||foot.includes('foot'))continue;
      // As far as the ground is grass, along its middle and both its sides; and a little on, under the next kerb or to be cut by the next road.
      const reach=(on:number)=>{for(let o=first?FOOT[1]:EVERY;o<=WIDEST;o+=EVERY){const u=under(at(o,on));if(u!=='grass')return {o,u}}return null};
      const ways=[-c.width/2,0,c.width/2].map(reach),over=ways[1],deep=over&&over.u!=='other'?Math.max(...ways.map(w=>w&&w.u!=='other'?w.o:0)):Math.min(LANDING,...ways.map(w=>w?.u==='other'?w.o-EVERY:LANDING));
      const o=at(FOOT[first]!),raised=surfaceAt(location,o.x,o.z)?.kind==='island';
      if(deep>=EVERY)ends.push({c,road,side,d,at,deep,meets:over?.u==='road'||raised,raised});
    }
  }
  const ways=new Map<End,{way:Way;to:End}>(),all=ends.map((e):CrossingEnd=>{
    const box=(deep:number)=>facing([e.at(-KERB,-e.c.width/2),e.at(deep,-e.c.width/2),e.at(deep,e.c.width/2),e.at(-KERB,e.c.width/2)]);
    const faced=e.meets?opposite(e,ends):null,other=faced&&faced.end,under=looker(e.at(0),ASIDE.to+WIDEST);
    // (Straight over a traffic island only where it is narrow, or the other half's crossing is there; else a landing, and a way from it.)
    const deep=e.raised&&e.deep>OVER&&!(faced&&faced.on<=ASIDE.from)?LANDING:e.deep;
    // (Two ends that go to one another have the one way between them.)
    const back=other&&ways.get(other)?.to===e?ways.get(other)!.way:null;
    const way=back??(faced&&other?faced.on>ASIDE.from?aside(e,other,under):straight(e,other):null)??(e.raised&&deep<=LANDING?over({...e,deep},ends,under):null);
    if(way)ways.set(e,{way,to:way.ends[0]===e||way.ends[0].c===e.c&&way.ends[0].side===e.side?way.ends[1]:way.ends[0]});
    return {id:e.c.id,road:e.road,side:e.side,at:e.at(Math.min(deep,way?way.own:deep)/2),rings:way?way.rings:[box(deep)],raised:e.raised,...(way?{to:ways.get(e)!.to.c.id}:{})};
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

/** The paving that two ends share: its pieces, how deep it is at the ends at least, and which they are. */
interface Way{own:number;rings:Vec2[][];ends:[End,End]}
/** Two crossings that face one another: one piece from kerb to kerb, straight at its sides where they are not quite in line. */
function straight(e:End,o:End):Way{
  const mouth=(q:End)=>[-1,1].map(k=>q.at(-KERB,k*q.c.width/2));
  return {own:Math.min(e.deep,o.deep),rings:[around([...mouth(e),...mouth(o)])],ends:[e,o]};
}
/** The way between two ends over the grass between their roads: the first's own paving, the way, and the other's, each as far as the way's
 * other side, so that their edges meet. Null where the grass does not go all the way, or leaves no room for one. */
function aside(e:End,o:End,under:(q:Vec2)=>Under):Way|null{
  const a=e.at(e.deep/2),b=o.at(o.deep/2),on=Math.sign((b.x-a.x)*e.d.x+(b.z-a.z)*e.d.z)||1,back=e.c.width/2,past=o.c.width/2;
  const long=Math.abs((b.x-a.x)*e.d.x+(b.z-a.z)*e.d.z),out={x:-e.d.z*e.side,z:e.d.x*e.side};
  if(long<.1)return null;
  // (Cut at the sides of both crossings, and every piece's length between them.)
  const from=Math.min(back,long-past),to=Math.max(back,long-past),n=Math.max(1,Math.ceil((to-from)/ASIDE.piece));
  const at=[-back,...Array.from({length:n+1},(_,k)=>from+(to-from)*k/n).filter(s=>s>-back+.05&&s<long+past-.05),long+past];
  const rooms:Array<{m:Vec2;near:number;far:number}>=[];
  for(const s of at){
    const t=Math.max(0,Math.min(1,s/long));
    // (Between the two middles, as far along as this; straight on past them.)
    const m={x:a.x+(b.x-a.x)*t+e.d.x*on*(s-t*long),z:a.z+(b.z-a.z)*t+e.d.z*on*(s-t*long)};
    if(under(m)!=='grass')return null;
    const edge=(way:number)=>{for(let w=.1;w<=WIDEST;w+=.1){const u=under({x:m.x+out.x*way*w,z:m.z+out.z*way*w});if(u!=='grass')return u==='road'?w:null}return null};
    const near=edge(-1),far=edge(1);
    if(near===null||far===null)return null;
    rooms.push({m,near,far});
  }
  // (The same grass left beside it all the way.)
  const spare=rooms.every(r=>r.near+r.far-2*ASIDE.edge>=ASIDE.roomy)?ASIDE.edge:ASIDE.tight,wide=Math.min(ASIDE.wide,...rooms.map(r=>r.near+r.far-2*spare));
  if(wide<ASIDE.least)return null;
  const cuts=rooms.map(({m,near,far}):[Vec2,Vec2]=>{const c=(far-near)/2,p=(v:number)=>({x:m.x+out.x*v,z:m.z+out.z*v});return [p(c-wide/2),p(c+wide/2)]});
  const deep=(q:End,p:Vec2)=>{const k=q.at(0);return ((p.x-k.x)*-q.d.z+(p.z-k.z)*q.d.x)*q.side};
  // Each crossing's own paving: from its kerb to the way's other side, where the way passes its sides.
  const near=(s:number)=>cuts[at.reduce((k,v,i)=>Math.abs(v-s)<Math.abs(at[k]!-s)?i:k,0)]!;
  const own=(q:End,side:0|1,...along:number[])=>{const edge=along.map(s=>near(s)[side]);return {ring:around([...[-1,1].map(k=>q.at(-KERB,k*q.c.width/2)),...edge]),deep:Math.min(...edge.map(p=>deep(q,p)))}};
  const mine=own(e,1,-back,back),its=own(o,0,long-past,long+past);
  // (The way ends along the crossings' own sides, not square across: no tooth where they are not quite in line.)
  const ending=(q:End,k:number,side:0|1)=>{
    const cut=cuts[k]!,c=cut[side],corner=[-1,1].map(w=>q.at(-KERB,w*q.c.width/2)).reduce((m,p)=>Math.hypot(p.x-c.x,p.z-c.z)<Math.hypot(m.x-c.x,m.z-c.z)?p:m);
    const x=c.x-corner.x,z=c.z-corner.z,l=x*x+z*z||1,f=cut[1-side]!,t=Math.max(0,Math.min(1,((f.x-corner.x)*x+(f.z-corner.z)*z)/l));
    cut[1-side]={x:corner.x+x*t,z:corner.z+z*t};
  };
  ending(e,0,1);ending(o,cuts.length-1,0);
  const rings=cuts.slice(1).map((c,k)=>around([...cuts[k]!,...c]));
  return Math.min(mine.deep,its.deep)<ASIDE.least?null:{own:Math.min(mine.deep,its.deep),rings:[mine.ring,...rings,its.ring],ends:[e,o]};
}

/** The way from a landing on a traffic island over its grass to the landing of the nearest other crossing that comes on to it: one piece
 * round the two, with straight sides. */
function over(e:End,ends:readonly End[],under:(q:Vec2)=>Under):Way|null{
  const box=(q:End)=>{const deep=Math.min(LANDING,q.deep);return [q.at(-KERB,-q.c.width/2),q.at(deep,-q.c.width/2),q.at(deep,q.c.width/2),q.at(-KERB,q.c.width/2)]},a=e.at(Math.min(LANDING,e.deep)*.7);
  let best:Way|null=null,least=JOINED;
  for(const o of ends){
    if(o.road===e.road||!o.raised)continue;
    const b=o.at(Math.min(LANDING,o.deep)*.7),l=Math.hypot(b.x-a.x,b.z-a.z);
    if(l>=least||l<.5)continue;
    const w=Math.min(ASIDE.wide,e.c.width,o.c.width)/2,x=(b.x-a.x)/l,z=(b.z-a.z)/l,at=(t:number,v:number):Vec2=>({x:a.x+x*t-z*v,z:a.z+z*t+x*v}),n=Math.ceil(l/.5);
    if(!Array.from({length:n+1},(_,k)=>l*k/n).every(t=>[-w,0,w].every(v=>{const u=under(at(t,v));return u==='grass'||u==='road'&&v!==0&&(t<w||t>l-w)})))continue;
    // (Its corners at the landings may reach over the kerb: what the road takes of it is cut off.)
    least=l;best={own:Math.min(LANDING,e.deep),rings:[around([...box(e),...box(o)])],ends:[e,o]};
  }
  return best;
}
