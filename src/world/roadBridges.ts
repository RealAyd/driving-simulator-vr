import {headingFromDirection,type Block,type Location,type Road,type Vec2} from '../contracts';
import {pavementWidthAt,roadHalfWidth,sampleRoad} from './roadGeometry';
import {JOINED,MEET,along,cutRoad,ends,gap,heading,near,nearestOn,roadLength} from './roadParts';
import {insidePolygon} from './roadGeometry';
import {nearBuildings} from './townscape';

/**
 * Bridges: where one road passes over another, away from a roundabout (passingRoads.ts has those). The world is flat, so
 * the two were drawn across each other, with traffic on one driving through the other. One of the two `passes`
 * (contracts): it is out of sight where they cross, and closed to traffic back to its next junction each side.
 *
 * - A road that passes over has a bridge: a deck across at its real height, on ramps between grass banks (or walls,
 *   where there is no room for one).
 * - A road that passes under ends either side, behind the parapets of the road on top.
 */
export const BRIDGE={clear:5.2,top:6.1,parapet:1.1,ramp:60,slope:1.6} as const;
/** Two crossings with less than this between them are one bridge (metres: both sides of a dual carriageway). */
const ONE_BRIDGE=30;
/** A ramp shorter than this is not worth drawing: the deck ends in a wall. (A steep bank a few metres long still looks like
 * the end of a bridge; none at all, as at Chichester's A27, a deck with one end in the air.) */
const SHORTEST_RAMP=7;
/** A ramp is down this far short of a junction (metres from where the roads meet). */
const CLEAR_OF_JOINT=6.5;
const CONCRETE='#b9b7b0';

/** Going away from the bridge: the road's edges, the foot of the bank beside each, and the height. */
export interface RampRow{left:Vec2;right:Vec2;toeLeft:Vec2;toeRight:Vec2;y:number}
export interface RoadBridge{
  /** The deck's corners in order: left and right at one end, right and left at the other. */
  deck:[Vec2,Vec2,Vec2,Vec2];
  /** Down from each end of the deck. `bank`: grass on that side, otherwise a wall. */
  ramps:Array<{rows:RampRow[];bank:{left:boolean;right:boolean}}>;
  /** Steel rails along it (a main road), otherwise a solid parapet. */
  rails:boolean;
}
const built=new WeakMap<Location,RoadBridge[]>();
export const roadBridges=(location:Location):readonly RoadBridge[]=>built.get(location)??[];
/** Whether a deck is overhead here (within `margin`): nothing tall stands under it. */
export function underDeck(location:Location,p:Vec2,margin=1):boolean{
  return roadBridges(location).some(b=>insidePolygon(p,b.deck)||b.deck.some((q,i)=>segment(p,q,b.deck[(i+1)%4]!)<margin));
}
/** Whether a point is on top of a bridge: on its deck, or a ramp. */
export const onBridge=(b:RoadBridge,p:Vec2):boolean=>insidePolygon(p,b.deck)
  ||b.ramps.some(r=>r.rows.some((q,i)=>{const n=r.rows[i+1];return !!n&&insidePolygon(p,[q.left,q.right,n.right,n.left])}));
function segment(p:Vec2,a:Vec2,b:Vec2):number{
  const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l)):0;
  return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);
}

/** Half the width a road takes up at a point along it: its carriageway, pavement (no wider than a street's) and a little over. */
const taken=(r:Road,s:number)=>roadHalfWidth(r)+Math.min(4,Math.max(pavementWidthAt(r,s,-1),pavementWidthAt(r,s,1)))+.5;

/** Where one road crosses another (not where one carries on as the other). */
export function crossingOf(a:Road,b:Road):{at:Vec2;alongA:number;alongB:number;a:Vec2;b:Vec2}|null{
  if(a.centreline.length<2||b.centreline.length<2)return null;
  const joined=(p:Vec2)=>[a,b].every(r=>ends(r).some(e=>gap(e,p)<MEET));
  let sa=0;
  for(let i=1;i<a.centreline.length;i++){
    const p=a.centreline[i-1]!,q=a.centreline[i]!,rx=q.x-p.x,rz=q.z-p.z,la=Math.hypot(rx,rz);
    let sb=0;
    for(let j=1;j<b.centreline.length;j++){
      const c=b.centreline[j-1]!,d=b.centreline[j]!,sx=d.x-c.x,sz=d.z-c.z,lb=Math.hypot(sx,sz),k=rx*sz-rz*sx;
      if(Math.abs(k)>1e-9){
        const t=((c.x-p.x)*sz-(c.z-p.z)*sx)/k,u=((c.x-p.x)*rz-(c.z-p.z)*rx)/k;
        const at={x:p.x+rx*t,z:p.z+rz*t};
        if(t>=0&&t<=1&&u>=0&&u<=1&&!joined(at))return {at,alongA:sa+la*t,alongB:sb+lb*u,a:{x:rx/la,z:rz/la},b:{x:sx/lb,z:sz/lb}};
      }
      sb+=lb;
    }
    sa+=la;
  }
  return null;
}

/**
 * Which road passes at every bridge of a place nobody has said it for (an area built from the map for free drive): the
 * smaller of the two, never the one the drive starts on. (A route's scene has it in its file: the road the route does
 * not drive.)
 */
export function choosePassing(location:Location):void{
  const size=(r:Road)=>r.id===location.spawn.roadId?Infinity:roadHalfWidth(r)*(r.speedLimitMph??30)*(r.oneway?1.5:1);
  const roads=location.roads.filter(r=>r.centreline.length>=2),boxes=new Map(roads.map(r=>[r,box(r)]));
  for(const a of roads)if(a.level>0||a.level<0)for(const b of roads){
    if(a.level===b.level||(b.level!==0&&b.id<a.id)||a.passes||b.passes||!meet(boxes.get(a)!,boxes.get(b)!))continue;
    const x=crossingOf(a,b);
    if(x)(size(a)>size(b)?b:a).passes=true;
  }
}
type Box=[number,number,number,number];
const box=(r:Road):Box=>{const xs=r.centreline.map(p=>p.x),zs=r.centreline.map(p=>p.z);return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]};
const meet=(a:Box,b:Box)=>a[0]<=b[1]&&a[1]>=b[0]&&a[2]<=b[3]&&a[3]>=b[2];

/** Whether a road ends alongside another, going its way (the other carriageway, or a slip road, cut or split at the same
 * place), not at it. */
function beside(o:Road,e:Vec2,r:Road):boolean{
  const at=nearestOn(r.centreline,e),d=heading(o,gap(ends(o)[0],e)<gap(ends(o)[1],e)?0:roadLength(o));
  return !near(r,e,roadHalfWidth(r))&&Math.abs(d.x*at.dir.x+d.z*at.dir.z)>.9;
}

/** Two roads that meet at less than about 35 degrees (as a cosine) run into one another. */
const MERGES=.82;
/** A road and those that carry it on either side while it goes on alone, as one line; `joints`, where others meet it. */
interface Chain{line:Vec2[];total:number;parts:Array<{road:Road;from:number;length:number;forward:boolean}>;joints:number[]}
function chainOf(location:Location,road:Road,fixed:(r:Road)=>boolean):Chain{
  const list=[{road,forward:true}],roads=location.roads.filter(r=>r.centreline.length>=2),met=[false,false];
  // (Another road that passes, running into the same one beside this: a slip road joining the main road at the end of
  // the bridge. The two come down as one, by the road that goes on.)
  const merging=new Set<Road>();
  const away=(r:Road,p:Vec2)=>{const start=gap(ends(r)[0],p)<MEET,h=heading(r,start?0:roadLength(r));return start?h:{x:-h.x,z:-h.z}};
  const joins=(o:Road,r:Road,p:Vec2)=>{const a=away(o,p),b=away(r,p);return !!o.passes&&!!r.passes&&o.level===r.level&&a.x*b.x+a.z*b.z>MERGES};
  for(const side of [0,1])for(let length=0;;){
    const last=side?list.at(-1)!:list[0]!,p=ends(last.road)[(side===1)===last.forward?1:0];
    for(const r of roads)if(r!==last.road&&ends(r).some(e=>gap(e,p)<MEET)&&joins(r,last.road,p))merging.add(r);
    const others=roads.filter(r=>!list.some(m=>m.road===r)&&!merging.has(r)),next=others.filter(r=>ends(r).some(e=>gap(e,p)<MEET));
    met[side]=next.length>0||others.some(r=>r.level===last.road.level&&near(r,p,JOINED)&&!beside(last.road,p,r));
    if(next.length!==1||fixed(next[0]!)||length>BRIDGE.ramp*2)break;
    const start=gap(ends(next[0]!)[0],p)<MEET,forward=side?start:!start;
    list[side?'push':'unshift']({road:next[0]!,forward});
    length+=roadLength(next[0]!);
  }
  let from=0;
  const parts=list.map(m=>{const length=roadLength(m.road),p={...m,from,length};from+=length;return p});
  const joints=[...met[0]?[0]:[],...met[1]?[from]:[]];
  for(const m of parts)for(const o of roads){
    if(merging.has(o)||parts.some(q=>q.road===o))continue;
    const on=(s:number)=>m.from+(m.forward?s:m.length-s);
    if(o.level===m.road.level)joints.push(...ends(o).filter(e=>near(m.road,e,JOINED)&&!beside(o,e,m.road)).map(e=>on(sampleRoad(m.road,e.x,e.z).along)));
    else if(!m.road.passes){const x=crossingOf(m.road,o);if(x)joints.push(on(x.alongA))}
  }
  return {line:parts.flatMap((m,i)=>{const c=m.forward?m.road.centreline:[...m.road.centreline].reverse();return i?c.slice(1):c}),total:from,parts,joints};
}

export interface Parapet{line:readonly Vec2[];half:number;pavement:number;at:Vec2;dir:Vec2;width:number}
/**
 * Takes the roads that pass out where they do, and lays the bridges. `fixed`: roads that must stay whole. Gives where
 * each now ends, and the parapets to put up along the roads on top.
 */
export function layBridges(location:Location,fixed:(r:Road)=>boolean):{dead:Array<{at:Vec2;name:string|undefined}>;parapets:Parapet[]}{
  const dead:Array<{at:Vec2;name:string|undefined}>=[],parapets:Parapet[]=[],bridges:RoadBridge[]=[],done=new Set<Road>();
  // (The widest first: where two come down as one, the ramp is as wide as the wider.)
  for(const road of location.roads.filter(r=>r.passes&&r.centreline.length>=2&&!fixed(r)).sort((p,q)=>roadHalfWidth(q)-roadHalfWidth(p))){
    if(done.has(road)||!location.roads.includes(road))continue;
    const chain=chainOf(location,road,fixed),{line,total}=chain;
    // What it passes, in order along it.
    const met:Array<{s:number;road:Road;at:Vec2;dir:Vec2;sin:number;cos:number;clear:number;up:boolean}>=[];
    for(const m of chain.parts){
      if(!m.road.passes)continue;
      done.add(m.road);
      for(const o of location.roads){
        if(o.level===m.road.level||o.passes||o.centreline.length<2)continue;
        const x=crossingOf(m.road,o);
        if(!x)continue;
        const sin=Math.max(.35,Math.abs(x.a.x*x.b.z-x.a.z*x.b.x));
        met.push({s:m.from+(m.forward?x.alongA:m.length-x.alongA),road:o,at:x.at,dir:x.b,sin,cos:Math.sqrt(1-sin*sin),clear:taken(o,x.alongB)/sin,up:m.road.level>o.level});
      }
    }
    if(!met.length)continue;
    met.sort((a,b)=>a.s-b.s);
    const groups:Array<typeof met>=[];
    for(const x of met){const g=groups.at(-1),l=g?.at(-1);if(l&&l.up===x.up&&x.s-x.clear-l.s-l.clear<ONE_BRIDGE)g!.push(x);else groups.push([x])}
    const half=roadHalfWidth(road),width=half+.6,cuts:Array<[number,number]>=[];
    const at=(s:number,side=0):Vec2=>{const p=along(line,s,false),o=Math.max(0,s-total)-Math.max(0,-s);return {x:p.x+p.dir.x*o-p.dir.z*side,z:p.z+p.dir.z*o+p.dir.x*side}};
    // (Where the last bridge along it ends, when the next is too near to come down between them.)
    let on:{s:number;left:Vec2;right:Vec2;d:Vec2}|null=null;
    for(const g of groups){
      const first=g[0]!,last=g.at(-1)!;
      if(!first.up){
        const skew=(x:typeof first)=>x.clear+(half+road.pavementWidth)*x.cos/x.sin;
        cuts.push([first.s-skew(first),last.s+skew(last)]);
        for(const x of g){const d=along(line,x.s,false).dir;parapets.push({line:x.road.centreline,half:roadHalfWidth(x.road),pavement:x.road.pavementWidth,at:x.at,dir:d,width:half})}
        continue;
      }
      // An end of the deck: its corners on a line beside the road below, along it.
      const end=(x:typeof first,out:1|-1)=>{
        const s=x.s+out*x.clear,mid=at(s),d=along(line,Math.max(0,Math.min(total,s)),false).dir,across=x.dir.x*-d.z+x.dir.z*d.x;
        const corner=(side:number)=>{const t=side/(Math.abs(across)<.35?Math.sign(across||1)*.35:across);return {x:mid.x+x.dir.x*t,z:mid.z+x.dir.z*t}};
        return {s,left:corner(-width),right:corner(width),dir:x.dir,d};
      };
      const a=end(first,-1),b=end(last,1);
      const ramps:RoadBridge['ramps']=[],after=groups[groups.indexOf(g)+1]?.[0],level=!!after?.up&&after.s-after.clear-b.s<BRIDGE.ramp*2;
      if(on)cuts.push([on.s,a.s]);
      for(const [e,out] of [[a,-1],[b,1]] as const){
        if(out<0?on:level)continue;
        const limit=out<0?Math.max(0,...chain.joints.filter(j=>j<e.s).map(j=>j+CLEAR_OF_JOINT)):Math.min(total,...chain.joints.filter(j=>j>e.s).map(j=>j-CLEAR_OF_JOINT));
        const length=Math.min(BRIDGE.ramp,Math.max(0,(limit-e.s)*out)),far=e.s+out*(length<SHORTEST_RAMP?0:length);
        cuts.push(out<0?[far,e.s+first.clear]:[e.s-last.clear,far]);
        // (Come down already, with the wider road it runs into on the bridge.)
        if(length<SHORTEST_RAMP||bridges.some(b=>[3,length].every(d=>onBridge(b,at(e.s+out*d)))))continue;
        const n=Math.ceil(length/5),start=(p:Vec2)=>e.s+(p.x-at(e.s).x)*e.d.x+(p.z-at(e.s).z)*e.d.z,l0=start(e.left),r0=start(e.right);
        ramps.push({bank:{left:true,right:true},rows:Array.from({length:n+1},(_,i)=>{
          const t=i/n,left=i?at(l0+(far-l0)*t,-width):e.left,right=i?at(r0+(far-r0)*t,width):e.right;
          return {left,right,toeLeft:left,toeRight:right,y:BRIDGE.top*(1-t*t*(3-2*t))};
        })});
      }
      if(on){
        const n=Math.max(1,Math.ceil((a.s-on.s)/5)),from=on;
        ramps.push({bank:{left:true,right:true},rows:Array.from({length:n+1},(_,i)=>{
          const s=from.s+(a.s-from.s)*i/n,left=i?i<n?at(s,-width):a.left:from.left,right=i?i<n?at(s,width):a.right:from.right;
          return {left,right,toeLeft:left,toeRight:right,y:BRIDGE.top};
        })});
      }
      on=level?b:null;
      cuts.push([first.s,last.s]);
      bridges.push({deck:[a.left,a.right,b.right,b.left],ramps,rails:road.oneway||(road.speedLimitMph??30)>=50});
      for(const [e,out] of [[a,-1],[b,1]] as const){
        const l=gap(e.left,e.right),k=.25*out;
        location.blocks.push({id:`bridge-abutment-${bridges.length}${out<0?'a':'b'}`,kind:'wall',position:{x:round((e.left.x+e.right.x)/2+e.d.x*k),z:round((e.left.z+e.right.z)/2+e.d.z*k)},
          headingDeg:(headingFromDirection(e.dir)*180/Math.PI+360)%360,size:{width:.5,depth:l,height:BRIDGE.clear},occludes:true,shape:'box',colour:CONCRETE} satisfies Block);
      }
    }
    // (Merged where they overlap.)
    cuts.sort((p,q)=>p[0]-q[0]);
    const merged=cuts.reduce<Array<[number,number]>>((m,c)=>{const l=m.at(-1);if(l&&c[0]<=l[1])l[1]=Math.max(l[1],c[1]);else m.push([...c]);return m},[]);
    for(const [from,to] of merged)for(const s of [from,to])if(s>0&&s<total)dead.push({at:at(s),name:road.name});
    for(const m of chain.parts){
      const own=merged.map(([p,q])=>m.forward?[p-m.from,q-m.from] as const:[m.length-(q-m.from),m.length-(p-m.from)] as const).filter(([p,q])=>q>0&&p<m.length).sort((p,q)=>p[0]-q[0]);
      if(!own.length)continue;
      const keep:Array<[number,number]>=[];
      let s=0;
      for(const [p,q] of own){if(p-s>1)keep.push([s,p]);s=Math.max(s,q)}
      if(m.length-s>1)keep.push([s,m.length]);
      cutRoad(location,m.road,keep);
    }
  }
  if(bridges.length)banks(location,bridges);
  built.set(location,bridges);
  return {dead,parapets};
}
const round=(n:number)=>Math.round(n*100)/100;

/** The banks beside the ramps, as wide as there is room for, and the ground under the bridges cleared. */
function banks(location:Location,bridges:readonly RoadBridge[]):void{
  const real=location.buildings.filter(b=>b.source!=='approximate'),built=nearBuildings(real),paved=location.ground==='paved';
  const roads=location.roads.filter(r=>r.centreline.length>=2),blocked=(p:Vec2)=>built(p,.6)||roads.some(r=>near(r,p,roadHalfWidth(r)+r.pavementWidth+.4));
  const room=(p:Vec2,d:Vec2,far:number)=>{let s=0;while(s+.5<=far&&!blocked({x:p.x+d.x*(s+.5),z:p.z+d.z*(s+.5)}))s+=.5;return s};
  for(const b of bridges)for(const ramp of b.ramps){
    const {rows}=ramp;
    for(const side of ['left','right'] as const){
      const toe=side==='left'?'toeLeft':'toeRight',other=side==='left'?'right':'left';
      const feet=rows.map((r,i)=>{
        // (Beside the road below, along it: the wall there faces it.)
        const across=gap(r[other],r[side]),d={x:(r[side].x-r[other].x)/across,z:(r[side].z-r[other].z)/across};
        const s=paved?0:room(r[side],d,BRIDGE.slope*r.y);
        return {i,s,y:r.y,p:{x:r[side].x+d.x*s,z:r[side].z+d.z*s}};
      });
      ramp.bank[side]=feet.every(f=>f.y<1.5||f.s>=.6*f.y);
      if(ramp.bank[side])for(const f of feet)rows[f.i]![toe]=f.p;
    }
  }
  const under=(p:Vec2)=>bridges.some(b=>insidePolygon(p,b.deck)||b.ramps.some(r=>r.rows.some((q,i)=>{const n=r.rows[i+1];return !!n&&insidePolygon(p,[q.toeLeft,q.toeRight,n.toeRight,n.toeLeft])})));
  location.trees=location.trees.filter(p=>!under(p));
  location.buildings=location.buildings.filter(b=>b.source!=='approximate'||!b.footprint.some(under));
}
