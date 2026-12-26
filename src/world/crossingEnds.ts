import type {Location,Road,Vec2} from '../contracts';
import {insidePolygon,pointAtAlong,roadHalfWidth,surfaceAt} from './roadGeometry';

/**
 * The paving at the ends of a crossing that has none: most are in the middle of a dual carriageway, where people went over bare
 * grass from one half to the other. Paved as wide as the crossing and level with the road, through the raised grass of a central
 * reservation, as the Traffic Signs Manual has a refuge (chapter 6, 11.5.3): on to the next road or paving, or a landing where there
 * is only grass. Drawn only (roadGround.ts): `surfaceAt`, by which people and cars go, knows nothing of it.
 */
export interface CrossingEnd{id:string;road:Road;side:1|-1;at:Vec2;
  /** The paving, with no inside corners; what a road, an island or a kerb takes of it is cut off where it is laid. */
  ring:Vec2[]}
export interface Crossed{id:string;roadId:string;along:number;width:number}

/** The widest ground paved all the way over; how deep a landing is; looked for this often; and what is under a crossing's end when it
 * needs none, looked at this far past the kerb (metres). */
const WIDEST=12,LANDING=2,EVERY=.25,FOOT=[.3,.6,1] as const;
const PAVED=new Set(['paved','yard','parking','access','street']),OPEN=new Set(['green','grass','verge','field','meadow']);

/** Whether a shape may come within `far` of a place: by the box it is in. */
function near(shape:readonly Vec2[],p:Vec2,far:number):boolean{
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(const q of shape){if(q.x<x0)x0=q.x;if(q.x>x1)x1=q.x;if(q.z<z0)z0=q.z;if(q.z>z1)z1=q.z}
  return x0<p.x+far&&x1>p.x-far&&z0<p.z+far&&z1>p.z-far;
}

/** Every crossing marked on the road: those the map has, and the studs at lights in mid-road where it has none. */
export const marked=(location:Location):Crossed[]=>[...location.crossings,...location.signals.flatMap(g=>(g.studs??[]).map((c,i)=>({...c,id:`${g.id}-studs-${i}`})))];

const known=new WeakMap<Location['roads'],{crossings:Location['crossings'];areas:Location['areas'];all:CrossingEnd[]}>();
export function crossingEnds(location:Location):readonly CrossingEnd[]{
  const was=known.get(location.roads);
  if(was&&was.crossings===location.crossings&&was.areas===location.areas)return was.all;
  const roads=new Map(location.roads.map(r=>[r.id,r])),all:CrossingEnd[]=[];
  if(location.ground!=='paved')for(const c of marked(location)){
    const road=roads.get(c.roadId);
    if(!road)continue;
    const p=pointAtAlong(road,c.along),d=p.direction,half=roadHalfWidth(road);
    for(const side of [-1,1] as const){
      const at=(out:number,on=0):Vec2=>({x:p.x-d.z*side*(half+out)+d.x*on,z:p.z+d.x*side*(half+out)+d.z*on});
      let by:{areas:Location['areas'];built:Vec2[][]}|null=null;
      const under=(q:Vec2):'road'|'foot'|'grass'|'other'=>{
        const s=surfaceAt(location,q.x,q.z);
        if(s)return s.kind==='carriageway'?'road':'foot';
        by??={areas:location.areas.filter(a=>near(a.polygon,p,half+WIDEST+c.width)),built:location.buildings.map(b=>b.footprint).filter(f=>near(f,p,half+WIDEST+c.width))};
        const on=by.areas.filter(a=>insidePolygon(q,a.polygon));
        return on.some(a=>PAVED.has(a.kind))?'foot':on.some(a=>!OPEN.has(a.kind))||by.built.some(f=>insidePolygon(q,f))?'other':'grass';
      };
      const foot=FOOT.map(o=>under(at(o)));
      if(foot[0]!=='grass'||foot.includes('foot'))continue;
      // As far as the ground is grass, along its middle and both its sides; and a little on, under the next kerb or to be cut by the next road.
      const reach=(on:number)=>{for(let o=EVERY;o<=WIDEST;o+=EVERY){const u=under(at(o,on));if(u!=='grass')return {o,u}}return null};
      const ways=[-c.width/2,0,c.width/2].map(reach),over=ways[1],deep=over&&over.u!=='other'?Math.max(...ways.map(w=>w&&w.u!=='other'?w.o:0)):Math.min(LANDING,...ways.map(w=>w?.u==='other'?w.o-EVERY:LANDING));
      if(deep<EVERY)continue;
      const ring=[at(-.1,-c.width/2),at(deep,-c.width/2),at(deep,c.width/2),at(-.1,c.width/2)];
      all.push({id:c.id,road,side,at:at(deep/2),ring:side>0?ring.reverse():ring});
    }
  }
  known.set(location.roads,{crossings:location.crossings,areas:location.areas,all});
  return all;
}
