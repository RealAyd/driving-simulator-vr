// Ways round a centre's streets: out from where its first set starts, by places drawn at random (more often on the roads
// real tests use), and back to where it ends. Each is a list of junctions and the way taken through each.
import {dist} from '../draft/lib.mjs';
import {lengthOf} from './centre.mjs';

export function random(seed){let s=seed>>>0||1;return ()=>{s=Math.imul(s^(s>>>15),2246822507)+0x9e3779b9>>>0;return (s>>>8)/16777216}}
const stateKey=p=>`${p.road.id}|${p.dir}|${Math.round(p.along)}`;

/** Every place a drive can be (a road, a way along it, where it joined it), and the ways on from each. */
export function graphOf(C){
  const {net}=C,h=C.start.headingDeg*Math.PI/180,start=net.locate(C.start.x,C.start.z,h),nodes=new Map(),queue=[start];
  nodes.set(stateKey(start),{pos:start,on:[]});
  while(queue.length){
    const pos=queue.pop(),node=nodes.get(stateKey(pos));
    for(const d of net.decisions(pos))for(const o of d.options){
      const to={road:o.road,dir:o.dir,along:o.from},k=stateKey(to);
      node.on.push({k,d,o,length:Math.abs(d.along-pos.along)});
      if(!nodes.has(k)){nodes.set(k,{pos:to,on:[]});queue.push(to)}
    }
  }
  return {nodes,start:stateKey(start)};
}
const onRoad=(road,dir,along,p,near=14)=>{
  // Metres along a road, driven from `along`, to where it passes p; null when it does not.
  const c=road.centreline;let run=0,best=null;
  for(let i=1;i<c.length;i++){
    const a=c[i-1],b=c[i],l=dist(a,b)||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/(l*l))),d=Math.hypot(a.x+(b.x-a.x)*t-p.x,a.z+(b.z-a.z)*t-p.z);
    if(!best||d<best.d)best={d,s:run+t*l};run+=l;
  }
  return best.d<near&&(dir>0?best.s>=along-1:best.s<=along+1)?best.s:null;
};
const endsHere=(C,pos)=>onRoad(pos.road,pos.dir,pos.along,C.end)!==null;

/** The shortest way from one place to the first that `goal` takes, streets already driven counted longer. */
function reach(G,from,goal,weight){
  const cost=new Map([[from,0]]),prev=new Map(),open=[[0,from]];
  while(open.length){
    let bi=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[bi][0])bi=i;
    const [c,k]=open.splice(bi,1)[0];if(c>cost.get(k))continue;
    const node=G.nodes.get(k);
    if(k!==from&&goal(node.pos)){const way=[];for(let q=k;prev.has(q);q=prev.get(q).from)way.unshift(prev.get(q));return way}
    for(const e of node.on){const n=c+e.length*weight(node.pos.road)+8;if(n<(cost.get(e.k)??Infinity)){cost.set(e.k,n);prev.set(e.k,{...e,from:k});open.push([n,e.k])}}
  }
  return null;
}

/** One way round: `aims` roads to go by (each a road and a way along it), then back. Null when it cannot be done. */
export function loop(C,G,aims,rand,{unknown=2.2}={}){
  const driven=new Map(),noise=new Map();
  const weight=r=>{let n=noise.get(r.id);if(n===undefined){n=.7+rand()*.9;noise.set(r.id,n)}return n*(C.knownRoads.has(r.id)?1:unknown)*(1+1.6*(driven.get(r.id)??0))};
  let at=G.start;const way=[],take=part=>{for(const e of part){way.push(e);driven.set(e.o.road.id,(driven.get(e.o.road.id)??0)+1)}at=way.at(-1)?.k??at};
  for(const a of aims){const part=reach(G,at,p=>p.road.id===a.road.id&&p.dir===a.dir,weight);if(!part)return null;take(part)}
  // (Back: to a place from which the end is on the road ahead.)
  if(!endsHere(C,G.nodes.get(at).pos)||way.length<2){const part=reach(G,at,p=>endsHere(C,p),weight);if(!part)return null;take(part)}
  // No turning straight back, and no street driven the same way more than twice.
  const seen=new Map();for(const e of way){const k=`${e.o.road.id}|${e.o.dir}`;seen.set(k,(seen.get(k)??0)+1);if(seen.get(k)>2)return null}
  const last=G.nodes.get(at).pos,stop=onRoad(last.road,last.dir,last.along,C.end);
  let from=G.nodes.get(G.start).pos;const legs=[];
  for(const e of way){legs.push({road:from.road,dir:from.dir,from:from.along,to:e.d.along});from={road:e.o.road,dir:e.o.dir,along:e.o.from}}
  legs.push({road:from.road,dir:from.dir,from:from.along,to:stop});
  if(C.banned?.(legs).length)return null;
  const length=legs.reduce((n,l)=>n+Math.abs(l.to-l.from),0),known=legs.reduce((n,l)=>n+(C.knownRoads.has(l.road.id)?Math.abs(l.to-l.from):0),0);
  return {way,legs,length,share:known/length};
}

/** Points that bring the planner the same way: the middle of each road driven, and the end. */
export function throughOf(C,round){
  const at=(road,s)=>{const c=road.centreline;let run=0;for(let i=1;i<c.length;i++){const l=dist(c[i-1],c[i]);if(run+l>=s||i===c.length-1){const t=Math.min(1,(s-run)/(l||1));return {x:Math.round((c[i-1].x+(c[i].x-c[i-1].x)*t)*10)/10,z:Math.round((c[i-1].z+(c[i].z-c[i-1].z)*t)*10)/10}}run+=l}};
  const out=[];
  for(const l of round.legs.slice(1,-1))if(Math.abs(l.to-l.from)>24)out.push(at(l.road,(l.from+l.to)/2));
  const L=round.legs.at(-1);if(Math.abs(L.to-L.from)>70)out.push(at(L.road,(L.from+L.to)/2));
  out.push({x:C.end.x,z:C.end.z});
  return out;
}

/** Whether the app, going by the points a set has of this way, makes a turn that is banned: it takes any road within 20 m of a point, and a
 * banned way through that runs close beside the right one is often shorter (Leeds (Colton Mill), Selby Road: three ways in four). No other
 * place for the points mends it, so the way is not used. */
export function bannedAsWritten(C,round){
  if(!C.written)return false;
  const from=C.written.locate(C.start.x,C.start.z,C.start.headingDeg*Math.PI/180),p=from&&C.written.planThrough(from,throughOf(C,round),20,12000);
  return !p||C.banned(p.legs).length>0;
}

/** Many different ways round, `min` to `max` metres, at least `share` of each on known roads. */
export function loops(C,G,{seed=1,tries=3000,want=150,min=2300,max=8800,share=.5}={}){
  const rand=random(seed),roads=[...G.nodes.values()].map(n=>n.pos).filter(p=>lengthOf(p.road)>35);
  const list=[...new Map(roads.map(p=>[`${p.road.id}|${p.dir}`,p])).values()],w=list.map(p=>(C.knownRoads.has(p.road.id)?4:1)*Math.min(3,lengthOf(p.road)/80)),sum=w.reduce((a,b)=>a+b,0);
  const draw=()=>{let r=rand()*sum;for(let i=0;i<w.length;i++)if((r-=w[i])<0)return list[i];return list.at(-1)};
  const out=new Map(),not=new Set();
  for(let n=0;n<tries&&out.size<want;n++){
    const r=loop(C,G,Array.from({length:1+Math.floor(rand()*4)},draw),rand,{unknown:1.4+rand()*2.5});
    if(!r||r.length<min||r.length>max||r.share<share)continue;
    const k=r.way.map(e=>e.k).join('>');if(out.has(k)||not.has(k))continue;
    if(bannedAsWritten(C,r))not.add(k);else out.set(k,r);
  }
  return [...out.values()];
}
