import type {Location,Road,Vec2} from '../contracts';
import {pavementWidthAt,roadHalfWidth} from './roadGeometry';

/**
 * Where a wide piece of road ends at a narrower one the map says only how many lanes each has, and the wide one's square end
 * stood out into the pavement: a step or a notch in the kerb (Elgin, Alexandra Road). A real kerb runs in over a few metres.
 * On each side where the wide piece's corner stands out, the road beside the narrower one is wider at first, and its pavement
 * goes round it.
 */
export interface KerbTaper{
  at:Vec2;
  /** The wide road, and the side of it the taper is on (+1: right, looking to its end). */
  wide:Road;side:1|-1;
  /** The narrower road it runs in to. */
  road:Road;
  tarmac:Vec2[][];pavement:Vec2[][];
  /** The kerb, from the wide end to the narrow, and a place on the road beside each piece of it. */
  kerbs:Array<{a:Vec2;b:Vec2;from:Vec2}>;
}

/** Metres along for each metre in, and the shortest and longest; steps smaller than `least` are none. */
const RUN={per:4,shortest:1.5,longest:9,least:.05} as const;
/** A road within this of straight on is the wide one going on; one within this of the wide one runs into its end with it (radians). */
const ONWARD=.6,BESIDE=.75;

interface Arm{road:Road;index:number;dir:1|-1;angle:number;half:number;end:boolean}
const key=(p:Vec2)=>`${Math.round(p.x*50)}|${Math.round(p.z*50)}`;
const gap=(a:Vec2,b:Vec2)=>Math.hypot(a.x-b.x,a.z-b.z);
const about=(t:number)=>(t%(2*Math.PI)+2*Math.PI)%(2*Math.PI);

export function kerbTapers(location:Location):KerbTaper[]{
  const nodes=new Map<string,{at:Vec2;arms:Arm[]}>(),out:KerbTaper[]=[];
  for(const road of location.roads){
    const c=road.centreline,half=roadHalfWidth(road);
    c.forEach((at,index)=>{
      const k=key(at),n=nodes.get(k)??nodes.set(k,{at,arms:[]}).get(k)!;
      for(const dir of [1,-1] as const){
        let i=index+dir;while(c[i]&&gap(c[i]!,at)<.01)i+=dir;
        const q=c[i];if(q&&!(index>0&&gap(c[index-1]!,at)<.01))n.arms.push({road,index,dir,angle:Math.atan2(q.z-at.z,q.x-at.x),half,end:!c[index-dir]});
      }
    });
  }
  /** Along an arm from its point: its middle, half its width at each piece and how wide its pavement is at each point on one side
   * (+1: right, going away). On past other roads that join on the other side; half way to one that joins on this side. */
  const follow=(from:Arm,side:1|-1,reach:number):{line:Vec2[];half:number[];pave:number[];most:number}=>{
    const line=[from.road.centreline[from.index]!],half:number[]=[],pave:number[]=[];let length=0,arm=from;
    for(let guard=0;guard<40&&length<reach;guard++){
      const c=arm.road.centreline;let along=0,i=arm.index+arm.dir;
      for(let k=1;k<=arm.index;k++)along+=gap(c[k-1]!,c[k]!);
      while(c[i]&&gap(c[i]!,line.at(-1)!)<.01)i+=arm.dir;
      const q=c[i];
      if(!q)break;
      const l=gap(line.at(-1)!,q);
      if(!pave.length)pave.push(pavementWidthAt(arm.road,along,arm.dir*side));
      length+=l;line.push(q);half.push(arm.half);pave.push(pavementWidthAt(arm.road,along+arm.dir*l,arm.dir*side));
      if(location.junctions.some(j=>gap(j.position,q)<j.radius))return {line,half,pave,most:length/2};
      // (The next road round from the way it came, on this side: straight on, or one that joins.)
      const back=Math.atan2(line.at(-2)!.z-q.z,line.at(-2)!.x-q.x),next=nodes.get(key(q))!.arms.map(a=>({a,round:about(side*(back-a.angle))})).filter(o=>o.round>1e-6&&o.round<2*Math.PI-1e-6).sort((m,n)=>m.round-n.round)[0];
      if(!next)break;
      if(Math.abs(next.round-Math.PI)>ONWARD)return {line,half,pave,most:length/2};
      arm=next.a;
    }
    return {line,half,pave,most:length};
  };
  for(const {at,arms} of nodes.values()){
    if(arms.length<2||location.junctions.some(j=>gap(j.position,at)<j.radius))continue;
    for(const w of arms){
      if(!w.end)continue;
      for(const side of [1,-1] as const){
        // (`side` of the way to its end. Round from the wide road that way, the first road reached is what is beside its corner.)
        const others=arms.filter(a=>a!==w).map(a=>({a,round:about(-side*(a.angle-w.angle))})).sort((p,q)=>p.round-q.round);
        const on=others.find(o=>o.round>=BESIDE),into:Array<{a:Arm;back:boolean}>=[];
        // Another as wide or wider there already has its kerb out past the corner.
        if(!on||Math.abs(on.round-Math.PI)>ONWARD||others.some(o=>o.round<BESIDE&&o.a.half>=w.half-RUN.least))continue;
        if(on.a.half<w.half-RUN.least)into.push({a:on.a,back:false});
        // (Roads running into its end beside it: its corner stands out past the outermost of them too.)
        const beside=others.filter(o=>o.round<BESIDE).at(-1);
        const ux=Math.cos(w.angle),uz=Math.sin(w.angle),nx=uz*side,nz=-ux*side;
        const corner={x:at.x+nx*w.half,z:at.z+nz*w.half};
        if(beside){
          const bx=Math.cos(beside.a.angle),bz=Math.sin(beside.a.angle),off=Math.abs((corner.x-at.x)*bz-(corner.z-at.z)*bx);
          // (Only when the wide road's own edge is inside the other a little way back.)
          if(off>beside.a.half+RUN.least&&into.length)into.push({a:beside.a,back:true});
        }
        let c=0;for(let i=1;i<w.road.centreline.length;i++)c+=gap(w.road.centreline[i-1]!,w.road.centreline[i]!);
        const own=pavementWidthAt(w.road,w.dir>0?0:c,-w.dir*side);
        for(const {a,back} of into){
          // (Going away along `a`, the kerb is on this side of it.)
          const hand=(back?-side:side) as 1|-1,ax=Math.cos(a.angle),az=Math.sin(a.angle);
          const lateral=((corner.x-at.x)*-az+(corner.z-at.z)*ax)*hand,ahead=(corner.x-at.x)*ax+(corner.z-at.z)*az,step=lateral-a.half;
          if(step<RUN.least)continue;
          const wanted=Math.max(RUN.shortest,Math.min(RUN.longest,step*RUN.per))+Math.max(0,ahead),f=follow(a,hand,wanted),to=Math.min(wanted,f.most);
          if(to<Math.max(.5,ahead+.3))continue;
          // Along it: the middle, the kerb, and the back of the pavement.
          const mids:Vec2[]=[at],edge:Vec2[]=[corner],behind:Vec2[]=[{x:corner.x+nx*own,z:corner.z+nz*own}];
          let done=0;
          for(let i=1;i<f.line.length&&done<to-.01;i++){
            const p=f.line[i-1]!,q=f.line[i]!,l=gap(p,q),t=Math.min(l,to-done),dx=(q.x-p.x)/l,dz=(q.z-p.z)/l,m={x:p.x+dx*t,z:p.z+dz*t};
            done+=t;
            if(done<=ahead+.1)continue;
            const wide=f.half[i-1]!+step*(1-(done-Math.max(0,ahead))/(to-Math.max(0,ahead))),pave=own+(f.pave[i]!-own)*done/to;
            mids.push(m);edge.push({x:m.x-dz*hand*wide,z:m.z+dx*hand*wide});behind.push({x:m.x-dz*hand*(wide+pave),z:m.z+dx*hand*(wide+pave)});
          }
          const taper:KerbTaper={at,wide:w.road,side,road:a.road,tarmac:[],pavement:[],kerbs:[]};
          for(let i=1;i<mids.length;i++){
            taper.tarmac.push(...faces([mids[i-1]!,edge[i-1]!,edge[i]!,mids[i]!]));
            taper.pavement.push(...faces([edge[i-1]!,behind[i-1]!,behind[i]!,edge[i]!]));
            taper.kerbs.push({a:edge[i-1]!,b:edge[i]!,from:mids[i]!});
          }
          out.push(taper);
        }
      }
    }
  }
  return out;
}

/** Four corners as pieces with no inside corners, each in order (x to z): whole, or its two halves. */
function faces(ring:Vec2[]):Vec2[][]{
  const cross=(a:Vec2,b:Vec2,c:Vec2)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x),turns=ring.map((p,i)=>cross(p,ring[(i+1)%4]!,ring[(i+2)%4]!));
  const order=(r:Vec2[])=>r.reduce((n,p,i)=>{const q=r[(i+1)%r.length]!;return n+p.x*q.z-q.x*p.z},0)<0?[...r].reverse():r;
  if(turns.every(t=>t>=-1e-6)||turns.every(t=>t<=1e-6))return [order(ring)];
  return [[ring[0]!,ring[1]!,ring[2]!],[ring[0]!,ring[2]!,ring[3]!]].filter(r=>Math.abs(cross(r[0]!,r[1]!,r[2]!))>1e-3).map(order);
}
