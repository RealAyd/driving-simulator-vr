import type {Location} from './location';
import mapped from '../../content/lights.json';

/**
 * Traffic lights that are on OpenStreetMap and that a place's file left out: the map often splits a road in two exactly at its
 * lights, and one that faces one way was lost there. By the number of the map's way that arrives at it (the end of a road's id):
 * `node` the map's point, `dir` which way along the road (1 as it is drawn), `to` the ways it goes on into, so that a road cut short
 * by the edge of a place is left alone. Written by tools/centres/joint_lights.py; never one that is not on the map.
 */
interface Mapped{node:number;dir:number;to:readonly number[]}
const MAPPED:Readonly<Record<string,readonly Mapped[]|undefined>>=mapped;
/** The stop is this far inside the end of its road (metres): the line itself is put in its place later (signalLines.ts). */
const INSIDE=.6;
/** One that is there already for the same traffic: this near, and no further to the side (metres). */
const NEAR=16,BESIDE=2.5;
/** Lights this close together run as one set (metres), and it is a junction's when they face ways this far apart (radians). */
const SET=45,ACROSS=.6;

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

export function addMappedLights(location:Location):Location{
  const roads=new Map(location.roads.map(r=>[r.id,r]));
  const sets=location.signals.map(group=>({group,at:group.stops.flatMap(s=>{const r=roads.get(s.roadId);return r?[placeOf(r,s.along,s.dir)]:[]})}));
  for(const road of location.roads)for(const light of MAPPED[way(road.id)]??[]){
    const dir=light.dir>0?1:-1,end=dir>0?road.centreline.at(-1)!:road.centreline[0]!;
    if(road.oneway&&dir<0||!location.roads.some(o=>o!==road&&light.to.includes(Number(way(o.id)))&&[o.centreline[0]!,o.centreline.at(-1)!].some(p=>apart(p,end)<.5)))continue;
    let long=0;for(let i=1;i<road.centreline.length;i++)long+=apart(road.centreline[i-1]!,road.centreline[i]!);
    if(long<2*INSIDE)continue;
    const along=dir>0?long-INSIDE:INSIDE,here=placeOf(road,along,dir);
    if(sets.some(s=>s.at.some(p=>apart(p,here)<NEAR&&p.hx*here.hx+p.hz*here.hz>.7&&Math.abs((p.x-here.x)*here.hz-(p.z-here.z)*here.hx)<BESIDE)))continue;
    const far=(s:typeof sets[number])=>Math.min(...s.at.map(p=>apart(p,here))),stop={roadId:road.id,along,dir,line:true} as const;
    const near=sets.reduce<typeof sets[number]|null>((b,s)=>far(s)<SET&&(!b||far(s)<far(b))?s:b,null);
    if(near){
      near.group.stops.push(stop);near.at.push(here);
      if(near.at.some(p=>across(p,near.at[0]!)>ACROSS))near.group.kind='junction';
      continue;
    }
    const group:Location['signals'][number]={id:`lights-${light.node}`,kind:'crossing',position:{x:here.x,z:here.z},stops:[stop],crossings:[]};
    location.signals.push(group);sets.push({group,at:[here]});
  }
  return location;
}
