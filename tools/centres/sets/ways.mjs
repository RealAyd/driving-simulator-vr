// The planned way of a set, and the ways of the road users round it, measured in metres along each.
import {cumOf,at,project,dist,hdg,roadAt} from '../draft/lib.mjs';
import {throughOf} from './loops.mjs';

export const wrap=d=>((d+540)%360)-180;
export const r1=v=>Math.round(v*10)/10||0;
export const pt=p=>[r1(p.x),r1(p.z)];
export const half=r=>r.lanes.count*r.lanes.width/2;
export const nameOf=r=>r?.name??null;

/** A way, measured: places along it, how near things are to it, the roads under it and the parked cars beside it. */
export function measured(C,path){
  const cum=cumOf(path),W={path,cum,length:cum.at(-1)};
  W.head=(s,b=2)=>{const a=W.at(s-b),c=W.at(s+b);return hdg(c.x-a.x,c.z-a.z)};
  W.turned=(s,b=9)=>wrap(W.head(Math.min(W.length,s+b))-W.head(Math.max(0,s-b)));
  const index=s=>{let a=0,b=cum.length-1;while(a<b){const m=(a+b)>>1;if(cum[m]<s)a=m+1;else b=m}return a};
  W.at=s=>{s=Math.max(0,Math.min(W.length,s));const i=Math.max(1,index(s)),a=path[i-1],b=path[i],l=cum[i]-cum[i-1]||1e-9,t=(s-cum[i-1])/l;return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l}};
  /** Where the way comes nearest to a point, between two places on it: how far on, how far off, and to which side (+ right). */
  W.near=(p,from=0,to=Infinity)=>{
    let best=null;
    for(let i=Math.max(1,index(from));i<path.length&&cum[i-1]<=to;i++){const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,l=cum[i]-cum[i-1]||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(l*l))),d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);
      if(!best||d<best.d)best={d,s:cum[i-1]+t*l,across:((p.x-a.x)*-dz+(p.z-a.z)*dx)/l}}
    return best;
  };
  // Where the app would ease the car over between two places (shifts.ts shifted: each at the nearest point of the whole way):
  // on a road driven twice they can fall on two passes, and the car be moved over all the way between them.
W.spans=(a,b,s,off=1.4)=>{
    const here=p=>{let n=0,last=-99,at=0;for(let i=1;i<path.length;i++){const u=path[i-1],v=path[i],dx=v.x-u.x,dz=v.z-u.z,t=Math.max(0,Math.min(1,((p.x-u.x)*dx+(p.z-u.z)*dz)/(dx*dx+dz*dz||1e-9)));if(Math.hypot(u.x+dx*t-p.x,u.z+dz*t-p.z)<off){if(cum[i]-last>12){n++;at=cum[i]}last=cum[i]}}return n===1?at:null};
    const p=here(a),q=here(b);return p!==null&&q!==null&&q>=p&&q-p<60&&Math.abs(p-s)<45;
  };
  // (Which 20 m squares it goes through: most of the map is nowhere near it.)
  const cells=new Set();for(const p of path){const x=Math.floor(p.x/20),z=Math.floor(p.z/20);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)cells.add(`${x+i},${z+j}`)}
  W.close=p=>cells.has(`${Math.floor(p.x/20)},${Math.floor(p.z/20)}`);
  const roads=new Map();W.road=s=>{const k=Math.round(s*2);let r=roads.get(k);if(!r)roads.set(k,r=(roadAt(nearby(),W.at(k/2))??roadAt(C.place.roads,W.at(k/2))).road);return r};
  let few=null;const nearby=()=>few??=C.place.roads.filter(r=>r.centreline.some((p,i)=>W.close(p)||i>0&&dist(p,r.centreline[i-1])>18&&Array.from({length:Math.ceil(dist(p,r.centreline[i-1])/18)},(_,k,n=Math.ceil(dist(p,r.centreline[i-1])/18))=>({x:p.x+(r.centreline[i-1].x-p.x)*k/n,z:p.z+(r.centreline[i-1].z-p.z)*k/n})).some(W.close)));
  W.kerb=C.kerb.filter(W.close);
  // (Left of the middle of a two-way road, or null on a one-way one: how well the car keeps to its own side.)
  W.left=s=>{const r=W.road(s);if(r.oneway)return null;const c=r.centreline,q=project(c,cumOf(c),W.at(s)),u=at(c,cumOf(c),q.s),p=W.at(s);return q.across*(Math.sign(u.dx*p.dx+u.dz*p.dz)||1)*-1};
  return W;
}
export const cornerOf=m=>`${m.from.road.id}|${m.from.dir}>${m.to.road.id}|${m.to.dir}`;
/** Whether a way goes along a shift of another route: by where it starts, then by where it ends, once each. */
export const alongShift=(W,h)=>{const a=W.near(h.from),b=W.near(h.to);return a.d<3.5&&b.d<3.5&&b.s>a.s&&b.s-a.s<60&&W.spans(h.from,h.to,b.s,3.6)};
/**
 * The way of a loop as the app plans it, and its junctions along it. Null when the planner cannot do it. C.lent: where the
 * car left the road at a corner and the centre's published route has a shift for it, that shift, on every way that goes there.
 */
export function wayOf(E,C,round){
  const W=wayWith(E,C,round,[]),lent=W?C.lent.filter(h=>alongShift(W,h)):[];if(!lent.length)return W;
  const V=wayWith(E,C,round,lent);if(V)V.lent=lent;return V;
}
function wayWith(E,C,round,shifts){
  const through=throughOf(C,round),route={id:'x',scene:C.scene,start:C.start,through,shifts,actors:[],challenges:[]};
  const path=E.decisionPath(C.place,route,C.keepClear);if(!path)return null;
  const W=Object.assign(measured(C,path),{round,through}),{cum}=W;void cum;
  // Its junctions: each where the way comes nearest to it, in order.
  let run=0,last=0,slack=60;W.moves=[];
  for(const [i,e] of round.way.entries()){
    run+=Math.abs(round.legs[i].to-round.legs[i].from);
    // (Round a big roundabout the way keeps its radius from the middle, and is longer than the map's straight lines.)
    const R=e.d.roundabout?C.net.location.junctions.find(j=>dist(j.position,e.d.at)<1)?.radius??12:0;if(R)slack+=R*3;
    const q=W.near(e.d.at,Math.max(last,run-slack-run*.02),run+slack+run*.02);if(!q||q.d>R+25)return null;
    const s=q.s,goes=wrap(W.head(Math.min(W.length,s+20),3)-W.head(Math.max(0,s-18),3));last=Math.max(last,s-5);
    W.moves.push({s,e,from:{road:round.legs[i].road,dir:round.legs[i].dir},to:{road:e.o.road,dir:e.o.dir},goes,ring:e.d.roundabout,turns:Math.abs(goes)>38||e.d.roundabout,at:{x:e.d.at.x,z:e.d.at.z}});
  }
  return W;
}

/** The roads at a junction, each as driven away from it: where it leaves (degrees), and whether traffic may come in and go out by it. */
export function armsAt(C,p,level){
  const out=[];
  for(const road of C.net.location.roads){
    if(level!==undefined&&(road.level??0)!==(level??0))continue;
    const c=road.centreline,cu=cumOf(c),q=project(c,cu,p),L=cu.at(-1),mini=C.net.location.junctions.find(j=>dist(j.position,p)<1);
    if(mini?!C.joins(mini,c[0])&&!C.joins(mini,c.at(-1)):q.d>7)continue;
    const ways=mini?[C.joins(mini,c[0])?1:0,C.joins(mini,c.at(-1))?-1:0].filter(Boolean):q.s<=3?[1]:q.s>=L-3?[-1]:[1,-1];
    for(const dir of ways){
      const from=mini?(dir>0?0:L):q.s,room=dir>0?L-from:from;if(room<4)continue;
      const a=at(c,cu,from),b=at(c,cu,from+dir*Math.min(16,room));
      out.push({road,dir,from,out:mini?hdg(b.x-p.x,b.z-p.z):hdg(b.x-a.x,b.z-a.z),canIn:!road.oneway||dir<0,canOut:!road.oneway||dir>0});
    }
  }
  return out;
}

/** A road followed away from a junction, on through the roads it runs straight into, `far` metres: points about 4 m apart. */
export function away(C,arm,far,incoming=false){
  const out=[];out.legs=[];let {road,dir,from}=arm;const used=new Set();let left=far;
  while(left>0){
    const c=road.centreline,cu=cumOf(c),L=cu.at(-1),room=dir>0?L-from:from,go=Math.min(room,left);
    for(let s=0;s<go;s+=4){const q=at(c,cu,from+dir*s);out.push({x:q.x,z:q.z,road,dx:q.dx*dir,dz:q.dz*dir})}
    out.legs.push({road,dir,from,to:from+dir*go});left-=go;const e=at(c,cu,from+dir*go);out.push({x:e.x,z:e.z,road,dx:e.dx*dir,dz:e.dz*dir});
    if(left<=1)break;used.add(road.id);
    if(C.net.location.junctions.some(j=>dist(j.position,e)<j.radius+4))break;
    const h=hdg(e.dx*dir,e.dz*dir),on=armsAt(C,e,road.level).filter(a=>!used.has(a.road.id)&&Math.abs(wrap(a.out-h))<40&&(incoming?a.canIn:a.canOut)).sort((a,b)=>Math.abs(wrap(a.out-h))-Math.abs(wrap(b.out-h)))[0];
    if(!on)break;({road,dir,from}=on);
  }
  out.far=far-left;return out;
}

/** A road user's way, in by one arm of a junction and out by another, in its own lane as the app plans the car's. */
export function drive(E,C,inn,outn,back,on){
  const k=[inn,outn].map(a=>`${a.road.id}|${a.dir}|${Math.round(a.from)}`).join()+back+on,had=C.drives.get(k);if(had!==undefined)return had;
  const p=planned(E,C,inn,outn,back,on);C.drives.set(k,p);return p;
}
function planned(E,C,inn,outn,back,on){
  const A=away(C,inn,back,true),B=away(C,outn,on),no=why=>{C.noDrive?.(`${inn.road.name} > ${outn.road.name}: ${why}`);return null};
  if(A.far<30||B.far<18)return no(`only ${Math.round(A.far)} m before, ${Math.round(B.far)} m after`);
  // (The legs as the planner gives them: in along the one road, and on along the other; one leg where it is the same road.)
  const legs=A.legs.map(l=>({road:l.road,dir:-l.dir,from:l.to,to:l.from})).reverse(),first=B.legs[0],last=legs.at(-1);
  if(last.road===first.road&&last.dir===first.dir)legs.splice(-1,1,{...last,to:first.to},...B.legs.slice(1));else legs.push(...B.legs);
  const p=E.routeLanePath(legs,C.keepClear,E.drivingView(C.place).junctions,(x,z)=>E.surfaceAt(C.place,x,z)?.kind==='carriageway');
  if(!p||p.length<2)return no('no lane');
  const cu=cumOf(p),out=[];if(cu.at(-1)>(A.far+B.far)*1.25+30)return no(`${Math.round(cu.at(-1))} m for ${Math.round(A.far+B.far)}`);
  for(let q=0;q<cu.at(-1)-1;q+=3){const v=at(p,cu,q);out.push({x:v.x,z:v.z})}
  out.push({x:p.at(-1).x,z:p.at(-1).z});
  return kept(E,C,C.own([{body:'car',path:out}])[0].path);
}
/** The way moved over where a side of the car would be off the road (a narrow slip road, cut across at its corner), eased in and out. */
function kept(E,C,path){
  const cu=cumOf(path),road=p=>E.surfaceAt(C.place,p.x,p.z)?.kind==='carriageway',side=(q,k)=>({x:q.x-q.dz*k,z:q.z+q.dx*k}),HALF=.9,MOST=1;
  const by=path.map((p,i)=>{
    const q={...p,...(({dx,dz})=>({dx,dz}))(at(path,cu,cu[i]))},on=o=>road(side(q,o-HALF))&&road(side(q,o+HALF));if(on(0))return 0;
    for(let o=.1;o<=MOST;o+=.1)for(const k of [1,-1])if(on(o*k))return o*k;return 0;
  });
  if(!by.some(Boolean))return path;
  // (The most asked for near by, then evened out: no jink.)
  const near=(l,i,n)=>l.slice(Math.max(0,i-n),i+n+1),most=by.map((_,i)=>near(by,i,2).reduce((a,b)=>Math.abs(b)>Math.abs(a)?b:a,0)),even=most.map((_,i)=>{const l=near(most,i,2);return l.reduce((a,b)=>a+b,0)/l.length});
  return path.map((p,i)=>{const q=at(path,cu,cu[i]);return side({...p,dx:q.dx,dz:q.dz},even[i])});
}
