import {headingFromDirection,type Block,type Location,type Road,type Vec2} from '../contracts';
import {roadHalfWidth,sampleRoad} from './roadGeometry';
import {joinsJunction} from './miniRoundabout';
import {insidePolygon} from './roadGeometry';
import {JOINED,MEET,along,cutRoad,ends,gap,heading,near,nearestOn,pointOn,roadLength,steps,toLine} from './roadParts';
import {layBridges} from './roadBridges';
import type {Ring} from './roundabouts';

/**
 * Roads that pass under or over where the learner drives: the main road beneath an interchange's roundabout (or on a
 * flyover above it), and a road in a tunnel. The world is flat, so they were drawn across the roundabout's island and
 * through the streets on top, with traffic driving over the grass. Here the part that is out of sight in the real place
 * is taken out: a main road ends at the bridge, with the bridge's parapets along both sides of the roundabout, and a
 * tunnel at its mouth. Traffic keeps to the slip roads: what is left of the main road, back to where they part, is closed
 * to it (passingRoads).
 */
/** The parapet: how far from the edge of the roundabout, how thick and how high (metres), and how far past the main road. */
const PARAPET={gap:.55,thick:.35,high:1.05,past:3,piece:5} as const;
/** A tunnel this long or more is a tunnel; shorter ones are arches and passages under a building, left as they are. */
const TUNNEL=60;
/** A street that ends at a bridge is closed for this far at most (metres), to its next junction, and only while the road
 * goes on as itself (the same name, within 45° or so, as a cosine). */
const STREET=150,CARRIES_ON=.7;
interface Street{left:number;name:string|undefined;dir?:Vec2}
/** A stub of main road shorter than this is not worth drawing. */
const SHORTEST=1;
const CONCRETE='#b9b7b0';

const closed=new WeakMap<Location,Set<string>>();
/** The roads traffic keeps off: main roads that end at a bridge here, back to the slip roads. */
export function passingRoads(location:Location):ReadonlySet<string>{return closed.get(location)??new Set()}

interface Area{ring:Ring;roads:Road[];line:Vec2[];half:number}
/** Where a road crosses a roundabout, and whether one passes over the other there. */
interface Cross{at:Vec2;dir:Vec2;apart:boolean}

function crossings(road:Road,area:Area):Cross[]{
  const out:Cross[]=[];
  for(const piece of area.roads)for(let j=1;j<piece.centreline.length;j++){
    const c=piece.centreline[j-1]!,d=piece.centreline[j]!,sx=d.x-c.x,sz=d.z-c.z;
    for(let i=1;i<road.centreline.length;i++){
      const a=road.centreline[i-1]!,b=road.centreline[i]!,rx=b.x-a.x,rz=b.z-a.z,k=rx*sz-rz*sx;
      if(Math.abs(k)<1e-9)continue;
      const t=((c.x-a.x)*sz-(c.z-a.z)*sx)/k,u=((c.x-a.x)*rz-(c.z-a.z)*rx)/k,l=Math.hypot(rx,rz);
      if(t>=0&&t<=1&&u>=0&&u<=1)out.push({at:{x:a.x+rx*t,z:a.z+rz*t},dir:{x:rx/l,z:rz/l},apart:road.level!==piece.level});
    }
  }
  return out;
}

/** Takes the hidden parts of `location`'s passing roads out and puts the parapets up. Once per location (prepareRoundabouts). */
export function cutPassingRoads(location:Location,rings:readonly Ring[]):void{
  const shut=new Set<string>();
  closed.set(location,shut);
  const named=new Set([location.spawn.roadId,location.streetscape?.roadId,...location.junctions.flatMap(j=>j.entries)]);
  const free=location.roads.filter(r=>r.centreline.length>=2&&!named.has(r.id)&&!rings.some(g=>g.roads.has(r)));
  const areas:Area[]=rings.map(ring=>{const roads=[...ring.roads];return {ring,roads,line:roads.flatMap(r=>r.centreline),half:Math.max(...roads.map(roadHalfWidth))}});
  const joins=(a:Area,p:Vec2)=>joinsJunction({position:a.ring.position,radius:a.ring.reach+1,discDiameter:1,outline:a.line},p);

  // The roads that pass each roundabout at another level, with the pieces that carry them on across its island.
  // (A road that joins a roundabout is one of its ways in and out, whatever its shape; one that crosses it on the same
  // level is a way through the middle.)
  const passing=new Map<Road,Area[]>(),walls:Array<Cross&{area:Area;half:number;road:Road}>=[];
  for(const area of areas){
    const {position:c,reach}=area.ring;
    const inside=free.filter(r=>toLine(c,r.centreline,false)<reach&&!ends(r).some(e=>joins(area,e))
      &&steps(r).some(s=>{const p=pointOn(r,s);return insidePolygon(p,area.line)&&toLine(p,area.line)>area.half}));
    const cross=new Map(inside.map(r=>[r,crossings(r,area)])),over=new Set(inside.filter(r=>cross.get(r)!.some(x=>x.apart)));
    for(let n=-1;n!==over.size;){
      n=over.size;
      for(const r of inside)if(ends(r).some(e=>insidePolygon(e,area.line)&&[...over].some(o=>ends(o).some(f=>gap(e,f)<MEET))))over.add(r);
    }
    for(const r of over){
      passing.set(r,[...(passing.get(r)??[]),area]);
      for(const x of cross.get(r)!)walls.push({...x,area,half:roadHalfWidth(r),road:r});
    }
  }
  const below=free.filter(r=>r.level<0),tunnels=new Set(below.filter(r=>{
    const all=new Set([r]);
    for(const a of all)for(const b of below)if(ends(a).some(e=>ends(b).some(f=>gap(e,f)<MEET)))all.add(b);
    return [...all].reduce((n,a)=>n+roadLength(a),0)>=TUNNEL;
  }));
  // (A tunnel under a roundabout is out of sight past it too: all of it, not only where it crosses. The Green Man, Wanstead.)
  for(const r of tunnels)passing.delete(r);
  if(!passing.size&&!tunnels.size&&!location.roads.some(r=>r.passes))return;

  /** Where a main road now ends: at a bridge (of which roundabout), or a tunnel's mouth. */
  const dead:Array<{at:Vec2;area?:Area;street?:Street}>=[],mouths:Array<{at:Vec2;dir:Vec2;half:number;name:string|undefined}>=[];
  for(const [road,over] of passing){
    const all=steps(road),total=all.at(-1)!,keep:Array<[number,number]>=[];
    const by=all.map(s=>{const p=pointOn(road,s);return over.find(a=>insidePolygon(p,a.line)||toLine(p,a.line)<a.half)});
    for(let i=0;i<all.length;i++){
      if(by[i])continue;
      let k=i;while(k+1<all.length&&!by[k+1])k++;
      if(all[k]!-all[i]!<SHORTEST){for(let m=i;m<=k;m++)by[m]=by[i-1]??by[k+1];continue}
      keep.push([all[i]!,all[k]!]);
      if(i>0)dead.push({at:pointOn(road,all[i]!),area:by[i-1]!});
      if(all[k]!<total)dead.push({at:pointOn(road,all[k]!),area:by[k+1]!});
      i=k;
    }
    for(const i of [0,all.length-1])if(by[i])dead.push({at:pointOn(road,all[i]!),area:by[i]!});
    cutRoad(location,road,keep);
  }
  for(const road of tunnels)if(!passing.has(road)){
    const total=roadLength(road);
    for(const [s,out] of [[0,-1],[total,1]] as const){
      const at=pointOn(road,s),d=heading(road,s);
      // (A mouth: not where the tunnel goes on, nor where streets meet over it.)
      if(![...tunnels].some(r=>r!==road&&ends(r).some(e=>gap(e,at)<MEET)))mouths.push({at,dir:{x:d.x*out,z:d.z*out},half:roadHalfWidth(road),name:road.name});
    }
    cutRoad(location,road,[]);
  }
  const meeting=(p:Vec2,not?:Road)=>location.roads.filter(r=>r!==not&&r.centreline.length>=2&&ends(r).some(e=>gap(e,p)<MEET));
  const open=mouths.filter(m=>meeting(m.at).length===1);
  dead.push(...open.map(({at,name})=>({at,street:{left:STREET,name}})));
  // Bridges away from a roundabout.
  const {dead:cutAt,parapets}=layBridges(location,r=>r.id===location.streetscape?.roadId||rings.some(g=>g.roads.has(r)));
  dead.push(...cutAt.map(({at,name})=>({at,street:{left:STREET,name}})));

  // Closed to traffic: back along the main road from there, to where its slip road leaves or joins it (a slip road
  // leads to the roundabout, the main road away from it). A street that ends at a bridge, or at a tunnel: that road only,
  // to its next junction, no other street it leads into.
  while(dead.length){
    const {at,area,street}=dead.pop()!;
    for(const road of meeting(at)){
      const first=gap(ends(road)[0],at)<=gap(ends(road)[1],at),far=ends(road)[first?1:0],total=roadLength(road);
      const from=heading(road,first?0:total),out=first?from:{x:-from.x,z:-from.z};
      if(shut.has(road.id)||(!street&&named.has(road.id))||street&&(road.name!==street.name||!!street.dir&&out.x*street.dir.x+out.z*street.dir.z<CARRIES_ON)||rings.some(g=>g.roads.has(road))
        ||area&&(joins(area,far)||gap(far,area.ring.position)<gap(at,area.ring.position)))continue;
      const joints=location.roads.filter(o=>o!==road&&o.level===road.level&&o.centreline.length>=2).flatMap(ends)
        .filter(e=>near(road,e,JOINED)).map(e=>sampleRoad(road,e.x,e.z).along).filter(s=>s>8&&s<total-8).sort((a,b)=>a-b);
      const joint=first?joints[0]:joints.at(-1);
      if(joint!==undefined){const [a,b]=cutRoad(location,road,[[0,joint],[joint,total]]);shut.add((first?a:b)!.id);continue}
      shut.add(road.id);
      if(street&&street.left<=total||meeting(far,road).filter(r=>!shut.has(r.id)).length!==1)continue;
      const end=heading(road,first?total:0),dir=first?end:{x:-end.x,z:-end.z};
      dead.push({at:far,...(area?{area}:{}),...(street?{street:{left:street.left-total,name:road.name,dir}}:{})});
    }
  }

  // The parapets: along both edges of the road on top (a roundabout, or a road), clear of the ways in and out.
  const used=location.roads.filter(r=>!shut.has(r.id)&&r.centreline.length>=2),blocks:Block[]=[],standing:Vec2[]=[];
  const wall=(c:Vec2,dir:Vec2,size:{width:number;depth:number})=>blocks.push({id:`bridge-parapet-${blocks.length}`,kind:'wall',
    position:{x:Math.round(c.x*100)/100,z:Math.round(c.z*100)/100},headingDeg:(headingFromDirection(dir)*180/Math.PI+360)%360,
    size:{...size,height:PARAPET.high},occludes:false,shape:'box',colour:CONCRETE});
  for(const p of [...walls.filter(w=>!tunnels.has(w.road)).map(({area,at,dir,half})=>({line:area.line,ring:true,half:area.half,pavement:area.roads[0]!.pavementWidth,at,dir,width:half})),...parapets.map(p=>({...p,ring:false}))])for(const side of [1,-1] as const){
    const mid=nearestOn(p.line,p.at),across=Math.abs(p.dir.x*mid.dir.z-p.dir.z*mid.dir.x),span=Math.min(30,(p.width+PARAPET.past)/Math.max(.3,across));
    // (Behind the pavement: a roundabout has one on the outside only.)
    const off=p.half+(side>0||!p.ring?Math.max(PARAPET.gap,p.pavement+.2):PARAPET.gap);
    for(let s=-span;s<span;s+=PARAPET.piece){
      const pts=[s,Math.min(span,s+PARAPET.piece)].map(d=>{
        const q=along(p.line,mid.along+d,p.ring),out=p.ring&&insidePolygon({x:q.x+q.dir.z*.5,z:q.z-q.dir.x*.5},p.line)?-1:1;
        return {x:q.x+q.dir.z*off*out*side,z:q.z-q.dir.x*off*out*side};
      }),c={x:(pts[0]!.x+pts[1]!.x)/2,z:(pts[0]!.z+pts[1]!.z)/2},l=gap(pts[0]!,pts[1]!);
      if(l<.5||standing.some(q=>gap(q,c)<PARAPET.piece*.6)||[...pts,c].some(q=>used.some(r=>near(r,q,roadHalfWidth(r)+.4))))continue;
      standing.push(c);
      wall(c,{x:(pts[1]!.x-pts[0]!.x)/l,z:(pts[1]!.z-pts[0]!.z)/l},{width:PARAPET.thick,depth:l+.05});
    }
  }
  for(const m of open)wall(m.at,m.dir,{width:2*m.half+2,depth:PARAPET.thick});
  location.blocks.push(...blocks);
}

