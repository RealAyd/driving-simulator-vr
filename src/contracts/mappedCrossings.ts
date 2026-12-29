import type {Location} from './location';
import mapped from '../../content/crossings.json';

/**
 * Signal crossings that are on OpenStreetMap and that a place's file left out: the map has them where a road is split in two, or
 * close to a junction, and the lights and the stop line were there with nothing for people to cross on (the owner, December 2026:
 * "No pedestrian crossing at that point. So why are they headed there?"). By road (its id ends in the map's own way number), one or more:
 * `node` the map's point, `along` how far along the road, `long` the road's length there, so that a road cut shorter by the edge
 * of another place is left alone (metres). `lights`: what the set by it is, where the file has it wrong: the crossing's `own`, its
 * stop lines put too far back; or a `junction`'s, whose traffic is let go before it comes to the crossing; `alone`: in mid-street, and the file
 * has no lights for it: a stop line of its own, in the set of the road's other half or one by itself; `out`: on the way out of a junction, whose lights have let the traffic go: it has no
 * stop line; `joined`: at a junction whose lights have their middle further off, or are put there from the map later (mappedLights.ts), its lines there already. Checked against the map with tools/centres/foot_spots.mjs --osm, or written from it by joint_crossings.py and rest_crossings.mjs; never one that is not on it.
 */
interface Mapped{node:number;along:number;long:number;lights?:string}
const MAPPED:Readonly<Record<string,Mapped|readonly Mapped[]|undefined>>=mapped;
/** A stop line of the crossing's own is this far before its middle (metres). */
const LINE=3.5;
/** Same length: within this (metres). A crossing already there is within NEAR of it; its lights are the set within LIGHTS of it. */
const SAME=.6,NEAR=6,LIGHTS=45;

/** How the id of a set of lights put here for a crossing alone in mid-street (`alone`) begins. */
const ALONE='lights-';
/** Whether a set of lights is only of such crossings: no ways cross in it, whatever its streets are called. */
export const onlyCrossings=(group:Location['signals'][number]):boolean=>group.kind==='crossing'&&group.crossings.length>0&&group.id.startsWith(ALONE);

export function addMappedCrossings(location:Location):Location{
  for(const road of location.roads)for(const c of [MAPPED[road.id]??[]].flat() as Mapped[]){
    const line=road.centreline;let long=0,at=line[0]!;
    for(let i=1;i<line.length;i++){
      const a=line[i-1]!,b=line[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);
      if(long<=c.along&&long+l>=c.along){const t=(c.along-long)/(l||1);at={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}}
      long+=l;
    }
    if(Math.abs(long-c.long)>SAME||location.crossings.some(o=>o.roadId===road.id&&Math.abs(o.along-c.along)<NEAR))continue;
    const id=`signal-${c.node}`,far=(g:Location['signals'][number])=>Math.hypot(g.position.x-at.x,g.position.z-at.z);
    location.crossings.push({id,roadId:road.id,kind:'signal',along:c.along,width:3,giveWayOffset:1,zigzagMarks:0,...(c.lights==='out'||c.lights==='joined'?{out:true as const}:{})});
    const lights=location.signals.reduce<Location['signals'][number]|null>((b,g)=>far(g)<LIGHTS&&(!b||far(g)<far(b))?g:b,null);
    if(c.lights==='alone'){
      const stops=(road.oneway?[1] as const:[1,-1] as const).map(dir=>({roadId:road.id,along:Math.max(.6,Math.min(long-.6,c.along-dir*LINE)),dir,line:true}));
      // (The other half of the road has its own already: they are one set, red for both together.)
      if(lights?.kind==='crossing'){lights.stops.push(...stops);if(!lights.crossings.includes(id))lights.crossings.push(id)}
      else location.signals.push({id:`${ALONE}${c.node}`,kind:'crossing',position:{x:at.x,z:at.z},stops,crossings:[id]});
      continue;
    }
    if(!lights||c.lights==='joined')continue;
    if(!lights.crossings.includes(id))lights.crossings.push(id);
    if(c.lights==='junction')lights.kind='junction';
    if(c.lights==='own')lights.stops=(road.oneway?[1] as const:[1,-1] as const).map(dir=>({roadId:road.id,along:Math.max(.6,Math.min(long-.6,c.along-dir*LINE)),dir,line:true,mapped:[]}));
  }
  return location;
}

/** Those at a junction (`joined`) go to the set with the stop nearest to them, once all of a place's lights are there. */
export function joinMappedCrossings(location:Location):Location{
  const roads=new Map(location.roads.map(r=>[r.id,r])),at=(road:Location['roads'][number],along:number)=>{
    let left=along;
    for(let i=1;;i++){
      const a=road.centreline[i-1]!,b=road.centreline[i]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;
      if(left<=l||i===road.centreline.length-1){const t=Math.min(1,left/l);return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}}
      left-=l;
    }
  };
  for(const c of location.crossings){
    const road=roads.get(c.roadId);
    if(!road||![MAPPED[c.roadId]??[]].flat().some(m=>(m as Mapped).lights==='joined'&&c.id===`signal-${(m as Mapped).node}`)||location.signals.some(g=>g.crossings.includes(c.id)))continue;
    const p=at(road,c.along);let best:Location['signals'][number]|null=null,least=LIGHTS;
    for(const g of location.signals)for(const s of g.kind==='junction'?g.stops:[]){
      const r=roads.get(s.roadId);if(!r)continue;
      const q=at(r,s.along),d=Math.hypot(q.x-p.x,q.z-p.z);if(d<least){least=d;best=g}
    }
    best?.crossings.push(c.id);
  }
  return location;
}
