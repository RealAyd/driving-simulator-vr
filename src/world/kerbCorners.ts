import type {Location,Road,Vec2} from '../contracts';
import {roundaboutRings} from './roundabouts';
import {layoutRoundabouts} from './roundaboutLayout';
import {kerbPoints,type Away} from './kerbPoints';
import {trafficIslandAt} from './trafficIslands';
import {sliverSteps,type Sliver} from './slivers';
import {kerbTapers,type KerbTaper} from './kerbTapers';
import {insidePolygon,pavementWidthAt,roadHalfWidth,roadsNear,roundMini,sampleRoad} from './roadGeometry';
import {all,type Steps} from './steps';

/**
 * The curve of the kerb at the corners of junctions and on the inside of sharp bends: one source for what is drawn (roadGround.ts) and for what the car
 * drives on (`surfaceAt`, roadGeometry.ts). At each corner between two roads with a pavement, and where a road's kerb
 * meets a mini-roundabout, a circle that touches both kerbs: on the road's side of it is carriageway.
 */
export interface KerbCorner{
  /** The junction it is at. */
  at:Vec2;
  /** The circle's middle (on the pavement's side) and its radius. */
  centre:Vec2;radius:number;
  /** Round the curve from one road's kerb to the other's, its ends where it touches them. */
  arc:Vec2[];
  /** The middles of the two roads, from beside one end of the curve through the junction to beside the other. */
  middle:Vec2[];
  /** The pavement's width behind it, kept all the way round (metres, no more than the radius). */
  pave:number;
  road:Road;
}

/** How big (metres): on streets, in yards and car parks, and where both pavements are at least `wide`. The least pavement
 * left behind the curve at the corner, and the smallest curve worth having. */
const RADIUS={street:4.5,service:3,most:6,wide:3.5,behind:1,least:.5,bend:5.5} as const;
/** The inside of a bend is curved where the road turns by more than this at a point (radians). */
const BEND=.35;
/** The widest pavement carried round a curve (metres). */
const PAVE_MOST=3;
/** A kerb goes on along the next road where that turns by no more than this (radians). */
const ON=.6;
/** The nose of an island between two one-way roads that part at less than PART (radians; nobody turns round it): its radius. */
const PART=.8,NOSE=1;
/** Two roads' kerbs that meet less than this inside a mini-roundabout's edge leave only a point there (metres). */
const RIM=1.5;
/** The most of an island's tip a curve takes (metres). */
const TIP=2.5;
/** How far an island goes on past the middle of the curve at its tip (metres). */
const ISLAND=4;
/** Corners sharper or blunter than these (radians) have none: two roads merging, a bend. */
const SHARPEST=.5,BLUNTEST=2.75;
/** Where the roads part at more than this (radians) a curve takes little of the pavement, and is as big as any. */
const BLUNT=1.9;
/** Between kerbs at less than this (radians) a car turns by well over a right angle. */
const ACUTE=1.3;
/** The furthest from the junction a curve may begin (metres). */
const REACH=16;
/** Where people walk is looked at this often (metres). */
const STEP=.4;
/** Corners and buildings are looked up by squares this big (metres). */
const CELL=25;
const service=(r:Road)=>!r.name&&/^(service|track|living|pedestrian|footway|driveway)/.test(r.id);

/** A road going away from a point. */
interface Arm{road:Road;index:number;dir:1|-1;angle:number;end:boolean}
/** The kerb line along an arm: the road's middle, with half its width at each piece, and how far the curve may go. */
interface Side{line:Vec2[];half:number[];pave:number;most:number}

const key=(p:Vec2)=>`${Math.round(p.x*50)}|${Math.round(p.z*50)}`;
const gap=(a:Vec2,b:Vec2)=>Math.hypot(a.x-b.x,a.z-b.z);
/** Nearest place on a line to a point: how far its piece's edge is, and the place. */
function nearest(s:Side,p:Vec2):{off:number;at:Vec2}{
  let off=Infinity,at=s.line[0]!;
  for(let i=1;i<s.line.length;i++){
    const a=s.line[i-1]!,b=s.line[i]!,dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l2));
    const q={x:a.x+dx*t,z:a.z+dz*t},d=gap(p,q)-s.half[i-1]!;
    if(d<off){off=d;at=q}
  }
  return {off,at};
}
/** The part of a line from its start to the place on it nearest `p`. */
function upTo(line:readonly Vec2[],p:Vec2):Vec2[]{
  const out:Vec2[]=[line[0]!];
  let best=Infinity,cut=1;
  for(let i=1;i<line.length;i++){
    const a=line[i-1]!,b=line[i]!,over=Math.abs(gap(a,p)+gap(p,b)-gap(a,b));
    if(over<best-1e-6){best=over;cut=i}
  }
  out.push(...line.slice(1,cut));
  if(gap(out.at(-1)!,p)>.01)out.push(p);
  return out;
}

function* corners(location:Location):Steps<KerbCorner[]>{
  const nodes=new Map<string,{at:Vec2;arms:Arm[]}>(),out:KerbCorner[]=[];
  for(const road of location.roads){
    const c=road.centreline;
    c.forEach((at,index)=>{
      const k=key(at),n=nodes.get(k)??nodes.set(k,{at,arms:[]}).get(k)!;
      for(const dir of [1,-1] as const){
        let i=index+dir;while(c[i]&&gap(c[i]!,at)<.01)i+=dir;
        const q=c[i];if(q&&!(index>0&&gap(c[index-1]!,at)<.01))n.arms.push({road,index,dir,angle:Math.atan2(q.z-at.z,q.x-at.x),end:!c[index-dir]});
      }
    });
  }
  /** Along an arm from its point, on one side (+1: to the right going away), on over joints where nothing else meets. */
  const follow=(from:Arm,right:1|-1):Side=>{
    const line:Vec2[]=[from.road.centreline[from.index]!],half:number[]=[];
    let arm=from,length=0,most=REACH,pave=Infinity;
    for(let guard=0;guard<40&&length<REACH+4;guard++){
      const c=arm.road.centreline,q=c[arm.index+arm.dir];
      if(!q){most=Math.min(most,length-.5);break}
      const p=line.at(-1)!,l=gap(p,q);
      const next=nodes.get(key(q))?.arms??[],mini=location.junctions.some(j=>gap(j.position,q)<j.radius);
      if(l>=.01){
        let along=0;for(let i=1;i<=arm.index;i++)along+=gap(c[i-1]!,c[i]!);
        // (The pavement near the corner: further along it may end or widen as it likes.)
        if(length<8)pave=Math.min(pave,pavementWidthAt(arm.road,along+arm.dir*Math.min(l,1),arm.dir*right));
        line.push(q);half.push(roadHalfWidth(arm.road));length+=l;
      }
      if(mini||next.length>2){most=Math.min(most,mini?length:length/2);break}
      if(next.length<2){most=Math.min(most,length-.5);break}
      // (The way on: not the one it came by. A roundabout drawn as one line closes on its own first point.)
      const back=next.findIndex(a=>a.road===arm.road&&a.dir!==arm.dir&&a.index===arm.index+arm.dir),beyond=back<0?undefined:next[1-back];
      if(!beyond){most=Math.min(most,length-.5);break}
      arm=beyond;
    }
    return {line,half,pave,most};
  };
  /** The same from a place along a road. */
  const from=({road,piece,from:at,dir}:Away,right:1|-1):Side=>{
    const index=dir>0?piece:piece-1,q=road.centreline[index]!,l=gap(at,q),half=roadHalfWidth(road);
    let along=0;for(let i=1;i<piece;i++)along+=gap(road.centreline[i-1]!,road.centreline[i]!);
    const pave=pavementWidthAt(road,along+gap(road.centreline[piece-1]!,at)+dir*Math.min(l,1),dir*right),arms=nodes.get(key(q))?.arms??[],g=Math.atan2(q.z-at.z,q.x-at.x);
    // (On past the piece's end: along whichever road is next round on this side, where that is much the same way. One that joins on
    // the other side is no matter.)
    const on=arms.filter(a=>!(a.road===road&&a.index===index&&a.dir===-dir)).map(a=>({a,turn:Math.atan2(Math.sin(a.angle-g),Math.cos(a.angle-g))*right})).sort((x,y)=>y.turn-x.turn)[0];
    if(!on||Math.abs(on.turn)>ON)return {line:[at,q],half:[half],pave,most:on?l*.8:l-.5};
    const s=follow(on.a,right);
    return l<.01?s:{line:[at,...s.line],half:[half,...s.half],pave:Math.min(pave,l<8?s.pave:pave),most:Math.min(REACH,l+s.most)};
  };
  /** The circle of radius `r` touching the kerb along `a` (on its right going away) and whatever `b` says is how far off. */
  const touching=(a:Side,b:(p:Vec2)=>number,r:number):Vec2|null=>{
    // (The other kerb first: most places are ruled out by it.)
    const fit=(c:Vec2)=>{const d=b(c)-r;return d<-.01?d:Math.min(d,nearest(a,c).off-r)};
    // (Where its middle can be: beside each piece, and swung round the point between two on the outside of a bend.)
    let was:Vec2|null=null,turned=0;
    const look=(c:Vec2):Vec2|null=>{
      if(fit(c)<-.01){was=c;return null}
      // (Clear from the very start: it touches only this kerb, not both, unless the other is just there.)
      if(!was)return b(c)-r<.05?c:null;
      let lo:Vec2=was,hi=c;
      for(let m=0;m<12;m++){const x={x:(lo.x+hi.x)/2,z:(lo.z+hi.z)/2};if(fit(x)>=-.01)hi=x;else lo=x}
      return Math.abs(b(hi)-r)<.06&&Math.abs(nearest(a,hi).off-r)<.06?hi:null;
    };
    for(let i=1;i<a.line.length;i++){
      const p=a.line[i-1]!,q=a.line[i]!,l=gap(p,q),g=Math.atan2(q.z-p.z,q.x-p.x),u={x:Math.cos(g),z:Math.sin(g)},o=a.half[i-1]!+r,n=Math.max(1,Math.ceil(l/.5));
      if(i>1){
        const d=Math.atan2(Math.sin(g-turned),Math.cos(g-turned)),m=Math.ceil(Math.abs(d)/.05);
        for(let k=1;k<m;k++){const h=turned+d*k/m,c=look({x:p.x-Math.sin(h)*o,z:p.z+Math.cos(h)*o});if(c)return c}
      }
      turned=g;
      for(let k=0;k<=n;k++){const c=look({x:p.x+u.x*l*k/n-u.z*o,z:p.z+u.z*l*k/n+u.x*o});if(c)return c}
    }
    return null;
  };
  // The buildings near each square.
  const standing=new Map<number,Location['buildings']>();
  for(const b of location.buildings){
    let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
    for(const p of b.footprint){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}
    for(let i=Math.floor((x0-REACH)/CELL);i<=Math.floor((x1+REACH)/CELL);i++)for(let j=Math.floor((z0-REACH)/CELL);j<=Math.floor((z1+REACH)/CELL);j++){
      const k=i*65537+j,list=standing.get(k);if(list)list.push(b);else standing.set(k,[b]);
    }
  }
  // What the map has standing beside the roads: walls, hedges and fences, benches, post boxes.
  const things=new Map<number,Vec2[]>(),stands=(p:Vec2)=>{const k=Math.floor(p.x/CELL)*65537+Math.floor(p.z/CELL),list=things.get(k);if(list)list.push(p);else things.set(k,[p])};
  (location.items??[]).forEach(stands);
  for(const {line} of location.boundaries??[])line.slice(1).forEach((b,i)=>{const a=line[i]!,n=Math.max(1,Math.ceil(gap(a,b)));for(let k=0;k<=n;k++)stands({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n})});
  /** Whether nothing of that is on the road out to a curve, or at its kerb. */
  const clearOfThings=(c:KerbCorner)=>{
    const i=Math.floor(c.centre.x/CELL),j=Math.floor(c.centre.z/CELL),ring=[c.centre,...c.middle];
    return ![-1,0,1].some(m=>[-1,0,1].some(n=>things.get((i+m)*65537+j+n)?.some(p=>gap(p,c.centre)>c.radius-.4&&insidePolygon(p,ring))));
  };
  // Where the routes' people walk beside the roads, a step apart: they wait there, and come to it from across the road.
  const feet=new Map<number,Vec2[]>();
  for(const way of location.gather?.clear??[])way.forEach((b,i)=>{
    const a=way[i-1]??b,n=Math.max(1,Math.ceil(gap(a,b)/STEP));
    for(let k=i?1:0;k<=n;k++){
      const p={x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n};
      if(roadsNear(location.roads,p.x,p.z).some(r=>sampleRoad(r,p.x,p.z).distance<=roadHalfWidth(r)))continue;
      const c=Math.floor(p.x/CELL)*65537+Math.floor(p.z/CELL),list=feet.get(c);if(list)list.push(p);else feet.set(c,[p]);
    }
  });
  /** Whether a curve leaves them the pavement they walk on. */
  const clearOfPeople=(c:KerbCorner)=>{
    if(!feet.size)return true;
    const i=Math.floor(c.centre.x/CELL),j=Math.floor(c.centre.z/CELL),ring=[c.centre,...c.middle];
    return ![-1,0,1].some(m=>[-1,0,1].some(n=>feet.get((i+m)*65537+j+n)?.some(p=>gap(p,c.centre)>c.radius&&insidePolygon(p,ring))));
  };
  /** Whether no building stands on the road out to a curve, or on the first metre of pavement behind it. */
  const clearOfBuildings=(c:KerbCorner)=>{
    const in1=c.arc.map(p=>{const k=Math.min(1,RADIUS.behind/c.radius);return {x:p.x+(c.centre.x-p.x)*k,z:p.z+(c.centre.z-p.z)*k}});
    return !(standing.get(Math.floor(c.centre.x/CELL)*65537+Math.floor(c.centre.z/CELL))??[]).some(b=>(in1.some(p=>insidePolygon(p,b.footprint))||b.footprint.some(p=>gap(p,c.centre)>c.radius-RADIUS.behind&&insidePolygon(p,[c.centre,...c.middle]))));
  };
  const along=(line:readonly Vec2[])=>line.slice(1).reduce((n,p,i)=>n+gap(p,line[i]!),0);
  const largest=(between:number,pave:number,roads:readonly Road[])=>{
    const s=Math.sin(between/2),aim=roads.some(service)?RADIUS.service:pave>=RADIUS.wide||between>BLUNT?RADIUS.most:RADIUS.street;
    return Math.min(aim,(pave/s-RADIUS.behind)/(1/s-1));
  };
  /** The curve with its ends at `ta` and `tb`, unless another road comes into it. */
  const curve=(centre:Vec2,radius:number,ta:Vec2,tb:Vec2,middle:Vec2[],at:Vec2,pave:number,road:Road,own:ReadonlySet<Road>):KerbCorner|null=>{
    const g0=Math.atan2(ta.z-centre.z,ta.x-centre.x),turn=(t=>Math.atan2(Math.sin(t),Math.cos(t)))(Math.atan2(tb.z-centre.z,tb.x-centre.x)-g0);
    if(Math.abs(turn)<.15)return null;
    const n=Math.max(2,Math.ceil(Math.abs(turn)/.24)),arc=Array.from({length:n+1},(_,k)=>({x:centre.x+Math.cos(g0+turn*k/n)*radius,z:centre.z+Math.sin(g0+turn*k/n)*radius}));
    for(const o of roadsNear(location.roads,centre.x,centre.z))if(!own.has(o)&&arc.some(p=>sampleRoad(o,p.x,p.z).distance<roadHalfWidth(o)-.05))return null;
    return {at,centre,radius,arc,middle,pave:Math.min(pave,radius,PAVE_MOST),road};
  };
  // Squares and shops' paving close by: the pavement behind a curve goes on to it, with no scrap of grass in between.
  const squares=location.areas.filter(a=>a.kind==='paved').map(({polygon:ring})=>({ring,x0:Math.min(...ring.map(p=>p.x)),x1:Math.max(...ring.map(p=>p.x)),z0:Math.min(...ring.map(p=>p.z)),z1:Math.max(...ring.map(p=>p.z))}));
  const paved=({centre:c,arc,radius}:KerbCorner)=>squares.some(({ring,x0,x1,z0,z1})=>c.x+radius>x0&&c.x-radius<x1&&c.z+radius>z0&&c.z-radius<z1
    &&(insidePolygon(c,ring)||arc.some(p=>insidePolygon({x:(p.x+c.x)/2,z:(p.z+c.z)/2},ring))));
  // The curves laid so far, by square.
  const laid=new Map<number,KerbCorner[]>();
  const lay=(c:KerbCorner)=>{
    if(paved(c))c.pave=Math.min(c.radius,PAVE_MOST);
    out.push(c);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=(Math.floor(c.at.x/CELL)+i)*65537+Math.floor(c.at.z/CELL)+j,list=laid.get(k);if(list)list.push(c);else laid.set(k,[c])}
  };
  /** Whether the pavement behind a curve is let be by every road beside it and every other curve (a narrow strip between
   * two roads: not cut into from both sides). */
  const inward=(c:KerbCorner,p:Vec2):Vec2=>{const k=Math.min(.9,.9/c.radius);return {x:p.x+(c.centre.x-p.x)*k,z:p.z+(c.centre.z-p.z)*k}};
  const apart=(c:KerbCorner)=>c.arc.every(p=>{
    const q=inward(c,p);
    return !roadsNear(location.roads,q.x,q.z).some(r=>sampleRoad(r,q.x,q.z).distance<roadHalfWidth(r))
      &&!(laid.get(Math.floor(q.x/CELL)*65537+Math.floor(q.z/CELL))??[]).some(o=>gap(q,o.centre)>o.radius&&insidePolygon(q,[o.centre,...o.middle]));
  });
  /** Whether enough pavement is left behind the curve all the way round. */
  const behind=(c:KerbCorner)=>c.arc.every(p=>{
    const k=Math.min(1,RADIUS.behind/c.radius),q={x:p.x+(c.centre.x-p.x)*k,z:p.z+(c.centre.z-p.z)*k},mini=location.junctions.find(j=>gap(j.position,q)<j.radius+4);
    return roadsNear(location.roads,q.x,q.z).some(r=>{const s=sampleRoad(r,q.x,q.z);return s.distance<=roadHalfWidth(r)+pavementWidthAt(r,s.along,Math.sign(s.lateral)||1)+.02})
      ||!!mini&&gap(mini.position,q)<=mini.radius+(roundMini(location,mini)?.width??0)+.02;
  });
  /** Whether an island goes on past the curve at its tip: one hardly bigger than the curves is let be. */
  const goesOn=(c:KerbCorner)=>{
    const l=gap(c.at,c.centre)||1,q={x:c.centre.x+(c.centre.x-c.at.x)*ISLAND/l,z:c.centre.z+(c.centre.z-c.at.z)*ISLAND/l};
    return !roadsNear(location.roads,q.x,q.z).some(r=>sampleRoad(r,q.x,q.z).distance<roadHalfWidth(r))
      &&!(laid.get(Math.floor(q.x/CELL)*65537+Math.floor(q.z/CELL))??[]).some(o=>gap(q,o.centre)>o.radius&&insidePolygon(q,[o.centre,...o.middle]));
  };
  const edge=(c:Vec2,m:Vec2,r:number)=>{const l=gap(c,m)||1;return {x:c.x+(m.x-c.x)*r/l,z:c.z+(m.z-c.z)*r/l}};
  const bends:Array<{at:Vec2;arms:[Arm,Arm];turn:number}>=[];
  for(const {at,arms} of nodes.values()){
    yield;
    const mini=location.junctions.find(j=>gap(j.position,at)<j.radius);
    if(mini){
      // Each side of each road in: from its kerb on to the roundabout's, no further round than half way to the next road.
      if(gap(mini.position,at)>.5)continue;
      const sorted=[...arms].sort((a,b)=>a.angle-b.angle);
      sorted.forEach((a,i)=>{
        for(const right of [1,-1] as const){
          const b=sorted[(i+right+sorted.length)%sorted.length]!,round=((right*(b.angle-a.angle))%(2*Math.PI)+2*Math.PI)%(2*Math.PI)||2*Math.PI;
          const s=follow(a,right),flat={...s,line:s.line.map(p=>right>0?p:{x:p.x,z:-p.z})},mid={x:mini.position.x,z:mini.position.z*right};
          if(!(s.pave>0)||s.most<mini.radius+.5)continue;
          // (Its kerb meets the next road's about where it comes to the roundabout: a point between two roads, below.)
          if(round<ACUTE&&Math.min(roadHalfWidth(a.road),roadHalfWidth(b.road))/Math.sin(round/2)>mini.radius-RIM)continue;
          const free=round/2;
          for(let r=largest(2,s.pave,[a.road]);r>=RADIUS.least;r*=.88){
            const f=touching(flat,p=>gap(p,mid)-mini.radius,r);
            if(!f)continue;
            const c={x:f.x,z:f.z*right},m=nearest(s,c).at,to=upTo(s.line,m),turned=Math.abs((t=>Math.atan2(Math.sin(t),Math.cos(t)))(Math.atan2(c.z-at.z,c.x-at.x)-a.angle));
            if(along(to)>s.most||turned>free)continue;
            const got=curve(c,r,edge(c,m,r),edge(c,mini.position,r),[...to.reverse()],at,s.pave,a.road,new Set(arms.map(x=>x.road)));
            if(got&&behind(got)&&apart(got)){lay(got);break}
          }
        }
      });
      continue;
    }
    if(arms.length===2){
      const [a,b]=arms as [Arm,Arm],turn=Math.abs((t=>Math.atan2(Math.sin(t),Math.cos(t)))(a.angle-b.angle+Math.PI));
      if(turn>BEND&&turn<Math.PI-SHARPEST/2)bends.push({at,arms:[a,b],turn});
      continue;
    }
    if(arms.length<3)continue;
    arms.sort((a,b)=>a.angle-b.angle);
    arms.forEach((a,i)=>{
      const b=arms[(i+1)%arms.length]!,between=((b.angle-a.angle)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
      if(between<SHARPEST||between>BLUNTEST)return;
      const sa=follow(a,1),sb=follow(b,-1),pave=Math.min(sa.pave,sb.pave);
      if(!(pave>0))return;
      const own=new Set(arms.map(x=>x.road));
      // (Turned round by more than a right angle: big enough for a car whatever the pavement, which is carried round behind it.
      // Between two one-way roads it is an island, that would be mostly gone.)
      const acute=between<ACUTE&&!(a.road.oneway&&b.road.oneway),full=[a.road,b.road].some(service)?RADIUS.service:pave>=RADIUS.wide?RADIUS.most:RADIUS.street;
      for(let r=acute?full:largest(between,pave,[a.road,b.road]);r>=RADIUS.least;r*=.88){
        const c=touching(sa,p=>nearest(sb,p).off,r);
        if(!c)continue;
        const ma=nearest(sa,c).at,mb=nearest(sb,c).at,la=upTo(sa.line,ma),lb=upTo(sb.line,mb);
        if(along(la)>sa.most||along(lb)>sb.most)continue;
        const got=curve(c,r,edge(c,ma,r),edge(c,mb,r),[...la.reverse(),...lb.slice(1)],at,acute?Math.max(pave,RADIUS.behind):pave,a.road,own);
        if(got&&(acute?clearOfBuildings(got)&&clearOfThings(got)&&clearOfPeople(got):behind(got))&&apart(got)){lay(got);break}
      }
    });
  }
  // Where two kerbs meet in a point though the roads share none on the map, or a corner above got no curve: as big as on any street,
  // the pavement carried round behind it.
  const rings=roundaboutRings(location),onIsland=(at:Vec2,a:Side,b:Side)=>{
    const way=({line:[p,q]}:Side)=>{const l=gap(p!,q!)||1;return {x:(q!.x-p!.x)/l,z:(q!.z-p!.z)/l}},u=way(a),v=way(b),l=Math.hypot(u.x+v.x,u.z+v.z)||1;
    return !!trafficIslandAt(location,at.x+(u.x+v.x)/l,at.z+(u.z+v.z)/l);
  };
  for(const {at,a,b,between} of kerbPoints(location)){
    yield;
    if(location.junctions.some(j=>gap(j.position,at)<j.radius-(between<ACUTE?RIM:0))||roadsNear(location.roads,at.x,at.z).some(r=>r!==a.road&&r!==b.road&&sampleRoad(r,at.x,at.z).distance<roadHalfWidth(r)-.05))continue;
    if((laid.get(Math.floor(at.x/CELL)*65537+Math.floor(at.z/CELL))??[]).some(o=>insidePolygon(at,[o.centre,...o.middle])))continue;
    const sa=from(a,1),sb=from(b,-1),own=new Set([a.road,b.road]),island=onIsland(at,sa,sb),least=Math.min(sa.pave,sb.pave),pave=island?0:Math.max(least,RADIUS.behind);
    if(!(least>0)&&!island||rings.some(g=>insidePolygon(at,g.line)))continue;
    const tip=island?TIP/(1/Math.sin(between/2)-1):Infinity;
    for(let r:number=Math.min(tip,island&&between<PART?NOSE:[a.road,b.road].some(service)?RADIUS.service:pave>=RADIUS.wide?RADIUS.most:RADIUS.street);r>=RADIUS.least;r*=.88){
      const c=touching(sa,p=>nearest(sb,p).off,r);
      if(!c)continue;
      const ma=nearest(sa,c).at,mb=nearest(sb,c).at,la=upTo(sa.line,ma),lb=upTo(sb.line,mb);
      if(along(la)>sa.most||along(lb)>sb.most)continue;
      const got=curve(c,r,edge(c,ma,r),edge(c,mb,r),[...la.reverse(),...lb],at,pave,a.road,own);
      if(got&&(between>BLUNT?behind(got):clearOfBuildings(got)&&clearOfThings(got)&&clearOfPeople(got))&&(!island||goesOn(got))&&apart(got)){lay(got);break}
    }
  }
  // The inside of a bend, in one road or where one goes on as another: the sharpest point of each first, the others of the
  // same bend being within its curve. Only its own kerbs have a say, and the buildings behind them.
  bends.sort((p,q)=>q.turn-p.turn);
  const bent:KerbCorner[]=[];
  for(const {at,arms} of bends){
    yield;
    if(bent.some(c=>c.middle.some(p=>gap(p,at)<.05)))continue;
    const [a,b]=((((arms[1].angle-arms[0].angle)%(2*Math.PI))+2*Math.PI)%(2*Math.PI)<Math.PI?arms:[arms[1],arms[0]]) as [Arm,Arm];
    const sa=follow(a,1),sb=follow(b,-1),pave=Math.min(sa.pave,sb.pave),own=new Set([a.road,b.road]);
    if(!(pave>0))continue;
    for(let r=[a.road,b.road].some(service)?RADIUS.street:RADIUS.bend;r>=RADIUS.least;r*=.9){
      const c=touching(sa,p=>nearest(sb,p).off,r);
      if(!c)continue;
      const ma=nearest(sa,c).at,mb=nearest(sb,c).at,la=upTo(sa.line,ma),lb=upTo(sb.line,mb);
      if(along(la)>sa.most||along(lb)>sb.most)continue;
      const got=curve(c,r,edge(c,ma,r),edge(c,mb,r),[...la.reverse(),...lb.slice(1)],at,pave,a.road,own);
      if(got&&clearOfBuildings(got)&&apart(got)){lay(got);bent.push(got);break}
    }
  }
  return out;
}

/** Whether a place just within a curve's circle is on the road's side of its straight piece there. */
function pastChord({corner:{centre}}:Shape,{from,step,least}:{from:number;step:number;least:number},x:number,z:number,d2:number):boolean{
  const g=Math.atan2(z-centre.z,x-centre.x)-from,off=((g%step)+step)%step-step/2;
  return d2*Math.cos(off)**2>=least;
}

/** A curve as it is looked up: the area it shapes (its ring, and a box round that), and its circles squared. */
interface Shape{corner:{centre:Vec2;road:Road};ring:Vec2[];x0:number;x1:number;z0:number;z1:number;outer:number;inner:number;
  /** The curve as it is drawn, in straight pieces: where the first begins and how far round each goes (radians), and the least of them from the middle, squared. */
  drawn?:{from:number;step:number;least:number}}
interface Known{count:number;all:KerbCorner[];slivers:Sliver[];tapers:KerbTaper[];cells:Map<number,Shape[]>}
const known=new WeakMap<readonly Road[],Known>();
/** Places seen another way (roundabouts as junctions: roundabouts.ts), whose kerbs are the place's own. */
const views=new WeakMap<readonly Road[],Location>();
/** Places being looked over (below): no curve at any corner. */
const square=new WeakSet<Location>(),NONE:Known={count:0,all:[],slivers:[],tapers:[],cells:new Map()};
/**
 * Work that only looks a place over while its roads are not finished: whether a road is there at all, which road's end has a
 * line. Without the kerbs round corners, which take longer than all the looking and would be worked out again for the finished
 * roads. The place has a new list of roads after it: nothing worked out this way is kept.
 */
export const lookedOver=<T>(location:Location,work:()=>T):T=>all(lookedOverSteps(location,function*(){return work()}));
export function* lookedOverSteps<T>(location:Location,work:()=>Steps<T>):Steps<T>{
  square.add(location);
  try{return yield* work()}finally{square.delete(location);location.roads=[...location.roads]}
}
export const kerbsAsIn=(view:Location,location:Location):void=>{views.set(view.roads,location)};
/** The place a view is of; a place itself. */
export const placeOf=(location:Location):Location=>views.get(location.roads)??location;
function of(location:Location):Known{
  const k=known.get(location.roads);
  return square.has(location)?NONE:k?.count===location.roads.length?k:all(worked(location));
}
/** Works a place's curves out now, with places to pause, if they are not yet. */
export function* kerbSteps(location:Location):Steps{if(!square.has(location)&&known.get(location.roads)?.count!==location.roads.length)yield* worked(location)}
function* worked(location:Location):Steps<Known>{
  const own=views.get(location.roads);
  if(own)return of(own);
  const k:Known={count:location.roads.length,all:yield* corners(location),slivers:[],tapers:[],cells:new Map()};
  const {cells}=k,put=(c:Shape)=>{
    for(let i=Math.floor(c.x0/CELL);i<=Math.floor(c.x1/CELL);i++)for(let j=Math.floor(c.z0/CELL);j<=Math.floor(c.z1/CELL);j++){
      const q=i*65537+j,list=cells.get(q);if(list)list.push(c);else cells.set(q,[c]);
    }
  };
  for(const corner of k.all){
    const ring=[corner.centre,...corner.middle],xs=ring.map(p=>p.x),zs=ring.map(p=>p.z),inner=corner.radius-corner.pave;
    const from=Math.atan2(corner.arc[0]!.z-corner.centre.z,corner.arc[0]!.x-corner.centre.x),to=Math.atan2(corner.arc[1]!.z-corner.centre.z,corner.arc[1]!.x-corner.centre.x),step=Math.abs(Math.atan2(Math.sin(to-from),Math.cos(to-from))),least=(corner.radius*Math.cos(step/2))**2;
    put({corner,drawn:{from,step,least},ring,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),outer:corner.radius*corner.radius,inner:Math.min(least,inner*inner)});
  }
  // (Road all over, `outer` 0; or pavement all over, no `inner` and an `outer` nothing reaches.)
  const whole=(ring:Vec2[],at:Vec2,road:Road,kind:'carriageway'|'pavement')=>{
    const xs=ring.map(p=>p.x),zs=ring.map(p=>p.z);
    put({corner:{centre:at,road},ring,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),outer:kind==='pavement'?Infinity:0,inner:0});
  };
  yield;
  k.tapers=kerbTapers(location);
  yield;
  for(const t of k.tapers){
    for(const ring of t.pavement)whole(ring,t.at,t.road,'pavement');
    for(const ring of t.tarmac)whole(ring,t.at,t.road,'carriageway');
  }
  known.set(location.roads,k);
  // Scraps of ground between roads, with the curves in place: road all over.
  k.slivers=yield* sliverSteps(location.roads,(x,z)=>location.junctions.some(j=>gap(j.position,{x,z})<=j.radius)||roadsNear(location.roads,x,z).some(r=>sampleRoad(r,x,z).distance<=roadHalfWidth(r))||cornerRoad(location,x,z),new Set(roundaboutRings(location).flatMap(g=>[...g.roads])));
  yield;
  // (Not where a traffic island's bollard stands.)
  if(k.slivers.length){const {bollards}=layoutRoundabouts(location);k.slivers=k.slivers.filter(s=>!bollards.some(b=>gap(b.at,s.at)<3))}
  for(const {at,ring,road} of k.slivers)whole(ring,at,road,'carriageway');
  return k;
}
/** Every curve at a location, worked out once for its roads. */
export const kerbCorners=(location:Location):readonly KerbCorner[]=>of(location).all;
/** Every place where the kerb runs in from a wide piece of road to a narrower one (kerbTapers.ts). */
export const taperedKerbs=(location:Location):readonly KerbTaper[]=>of(location).tapers;
/** Every scrap of ground between roads that is taken for road (slivers.ts). */
export const filledSlivers=(location:Location):readonly Sliver[]=>of(location).slivers;

/** What a corner's curve makes of a place beside the roads' own carriageways: the road out to the kerb, the pavement behind
 * it, or nothing. */
export function atCorner(location:Location,x:number,z:number):{road:Road;kind:'carriageway'|'pavement'}|null{
  const list=of(location).cells.get(Math.floor(x/CELL)*65537+Math.floor(z/CELL));
  if(!list)return null;
  let behind:Road|null=null;
  for(const c of list){
    if(x<c.x0||x>c.x1||z<c.z0||z>c.z1)continue;
    const dx=x-c.corner.centre.x,dz=z-c.corner.centre.z,d2=dx*dx+dz*dz;
    if(d2<c.inner||!insidePolygon({x,z},c.ring))continue;
    if(d2>=c.outer||c.drawn&&d2>c.drawn.least&&pastChord(c,c.drawn,x,z,d2))return {road:c.corner.road,kind:'carriageway'};
    behind=c.corner.road;
  }
  return behind&&{road:behind,kind:'pavement'};
}
/** Whether any corner's curve comes into a box. */
export function curvesIn(location:Location,{x0,x1,z0,z1}:{x0:number;x1:number;z0:number;z1:number}):boolean{
  const {cells}=of(location);
  for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++)
    if(cells.get(i*65537+j)?.some(c=>c.x0<=x1&&c.x1>=x0&&c.z0<=z1&&c.z1>=z0))return true;
  return false;
}
/** Whether a place is on the road out to a corner's kerb. */
export const cornerRoad=(location:Location,x:number,z:number):boolean=>atCorner(location,x,z)?.kind==='carriageway';
