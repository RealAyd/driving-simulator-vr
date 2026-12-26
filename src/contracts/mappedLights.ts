import type {Location} from './location';
import mapped from '../../content/lights.json';

/**
 * Traffic lights that are on OpenStreetMap and that a place's file left out: the map often splits a road in two exactly at its
 * lights, and one that faces one way was lost there. By the number of the map's way that arrives at it (the end of a road's id):
 * `node` the map's point, `dir` which way along the road (1 as it is drawn), `to` the ways it goes on into, so that a road cut short
 * by the edge of a place is left alone; `back`: how far before it the line is, where the map does not say which way it faces or another
 * road runs in there: it stands in the middle of the junction (metres); `own`: a set of its own, whatever is near. Written by tools/centres/joint_lights.py; never one that is not on the map.
 */
interface Mapped{node:number;dir:number;to:readonly number[];back?:number;own?:boolean}
const MAPPED:Readonly<Record<string,readonly Mapped[]|undefined>>=mapped;
/** The stop is this far inside the end of its road (metres): the line itself is put in its place later (signalLines.ts). */
const INSIDE=.6;
/** One that is there already for the same traffic: this near, and no further to the side (metres). */
const NEAR=16,BESIDE=2.5;
/** Lights this close together run as one set (metres), and it is a junction's when they face ways this far apart (radians). */
const SET=45,ACROSS=.6;
/** Where three roads or more meet, this far ahead of a light, is the junction it is for (metres). A crossing in mid-street keeps lights
 * of its own: one for other traffic joins them only this close, or where both are for the same junction. */
const AHEAD=45,CLOSE=25;

const way=(id:string)=>/-(\d{4,})(?:-[^-]*)?$/.exec(id)?.[1]??'';
type Place={x:number;z:number;hx:number;hz:number};
const apart=(a:{x:number;z:number},b:{x:number;z:number})=>Math.hypot(a.x-b.x,a.z-b.z);
function placeOf(road:Location['roads'][number],along:number,dir:number):Place{
  let left=along;const line=road.centreline;
  for(let i=1;;i++){
    const a=line[i-1]!,b=line[i]!,long=apart(a,b)||1;
    if(left<=long||i===line.length-1){const t=Math.min(1,left/long),x=(b.x-a.x)/long,z=(b.z-a.z)/long;return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,hx:x*dir,hz:z*dir}}
    left-=long;
  }
}
/** The angle between the lines two stops face along, whichever way. */
const across=(a:Place,b:Place)=>Math.acos(Math.min(1,Math.abs(a.hx*b.hx+a.hz*b.hz)));

/** Where three ends of roads or more come together. */
function meetings(location:Location):{x:number;z:number}[]{
  const at=new Map<string,{p:{x:number;z:number};n:number}>();
  for(const r of location.roads)for(const p of [r.centreline[0]!,r.centreline.at(-1)!]){
    const k=`${Math.round(p.x*2)}|${Math.round(p.z*2)}`,m=at.get(k);if(m)m.n++;else at.set(k,{p,n:1});
  }
  return [...at.values()].filter(m=>m.n>2).map(m=>m.p);
}
const faces=(s:Place,p:{x:number;z:number})=>{const x=p.x-s.x,z=p.z-s.z,on=x*s.hx+z*s.hz;return on>0&&on<AHEAD&&Math.abs(x*s.hz-z*s.hx)<on*.6+3};

export function addMappedLights(location:Location):Location{
  const roads=new Map(location.roads.map(r=>[r.id,r]));let meet:{x:number;z:number}[]|null=null;
  const sets=location.signals.map(group=>({group,at:group.stops.flatMap(s=>{const r=roads.get(s.roadId);return r?[placeOf(r,s.along,s.dir)]:[]})}));
  type Lit=typeof sets[number];
  /** The set is for a junction, as the builder has it: more ways than one, and its middle. */
  const settle=(s:Lit)=>{
    if(s.group.kind==='junction'||!s.at.some(p=>across(p,s.at[0]!)>ACROSS))return;
    s.group.kind='junction';s.group.position={x:s.at.reduce((n,p)=>n+p.x,0)/s.at.length,z:s.at.reduce((n,p)=>n+p.z,0)/s.at.length};
  };
  for(const road of location.roads)for(const light of MAPPED[way(road.id)]??[]){
    const dir=light.dir>0?1:-1,end=dir>0?road.centreline.at(-1)!:road.centreline[0]!;
    if(road.oneway&&dir<0||!location.roads.some(o=>o!==road&&light.to.includes(Number(way(o.id)))&&[o.centreline[0]!,o.centreline.at(-1)!].some(p=>apart(p,end)<.5)))continue;
    let long=0;for(let i=1;i<road.centreline.length;i++)long+=apart(road.centreline[i-1]!,road.centreline[i]!);
    // (A piece too short for that has the line at its end, but not where other roads meet it: a car would wait among them.)
    const back=light.back&&long>light.back+1?light.back:INSIDE;
    if(long<2*INSIDE||light.back&&back===INSIDE&&light.to.length>1)continue;
    const along=dir>0?long-back:back,here=placeOf(road,along,dir);
    if(sets.some(s=>s.at.some(p=>apart(p,here)<NEAR&&p.hx*here.hx+p.hz*here.hz>.7&&Math.abs((p.x-here.x)*here.hz-(p.z-here.z)*here.hx)<BESIDE)))continue;
    const far=(s:Lit)=>Math.min(...s.at.map(p=>apart(p,here))),stop={roadId:road.id,along,dir,line:true} as const;
    const ahead=(meet??=meetings(location)).filter(p=>faces(here,p)),together=(s:Lit)=>ahead.some(p=>s.at.some(o=>faces(o,p)));
    const own=(s:Lit)=>s.group.kind==='crossing'&&s.group.crossings.length>0&&s.at.some(p=>across(p,here)>ACROSS)&&far(s)>=CLOSE&&!together(s);
    const near=light.own?undefined:sets.filter(s=>far(s)<SET&&!own(s)).sort((a,b)=>far(a)-far(b))[0];
    if(near){
      near.group.stops.push(stop);near.at.push(here);
      // (Two sets for one junction, only for want of this one, would each let their own traffic go: they are one.)
      for(const o of sets.filter(s=>s!==near&&far(s)<SET&&together(s)&&together(near))){
        const first=sets.indexOf(o)<sets.indexOf(near),to:Lit=first?o:near,from:Lit=first?near:o;
        to.group.stops.push(...from.group.stops);to.at.push(...from.at);to.group.crossings.push(...from.group.crossings.filter(c=>!to.group.crossings.includes(c)));
        if(from.group.kind==='junction')to.group.kind='junction';
        sets.splice(sets.indexOf(from),1);location.signals.splice(location.signals.indexOf(from.group),1);settle(to);
        if(from===near)break;
      }
      settle(near);
      continue;
    }
    const group:Location['signals'][number]={id:`lights-${light.node}`,kind:'crossing',position:{x:here.x,z:here.z},stops:[stop],crossings:[]};
    location.signals.push(group);sets.push({group,at:[here]});
  }
  return location;
}
