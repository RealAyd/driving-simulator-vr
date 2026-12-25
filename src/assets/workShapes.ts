import {LORRY_LOOKS,VAN_LOOKS,WORK,type WorkId} from '../actors/vehicleKinds';
import type {LampLayout,Spot} from '../actors/vehicleLights';

/**
 * The shapes of the working vehicles (vans, lorries, the ambulance, the fire engine), made here from sizes: no model
 * files, nobody's design. Plain arrays, no engine imports (drawn by workVehicles.ts). Forward −z, nearside −x, the ground
 * at y 0, metres. Colours are as seen (sRGB); a vertex's alpha is how much it reflects, as on the parked cars.
 */
type V3=[number,number,number];
type RGB=readonly [number,number,number];
export interface Paint{c:RGB;/** How much it reflects (0 to 1). */shine:number;/** Where in the lettering picture a point is (none: plain). */uv?:((p:V3)=>[number,number])|undefined}
export interface Geometry{positions:number[];normals:number[];colors:number[];uvs:number[];indices:number[]}
export interface Axle{y:number;z:number;radius:number;geometry:Geometry}
export interface WorkShape{body:Geometry;axles:Axle[];lamps:LampLayout}
/** near: as it is seen beside a car; far: past NEAR_TO metres; parked: standing among the parked cars. */
export type Detail='near'|'far'|'parked';

const hex=(h:string):RGB=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255) as unknown as RGB;
const body=(h:string):Paint=>({c:hex(h),shine:.7});
const GLASS:Paint={c:[.045,.055,.065],shine:1},TYRE:Paint={c:[.055,.055,.06],shine:0},TRIM:Paint={c:[.085,.088,.095],shine:.25},DARK:Paint={c:[.03,.03,.034],shine:0},
  FRAME:Paint={c:[.12,.125,.135],shine:.1},STEEL:Paint={c:[.42,.43,.45],shine:.5},RIM:Paint={c:[.46,.47,.49],shine:.45},ALLOY:Paint={c:[.66,.67,.69],shine:.4},SEAM:Paint={c:[.1,.1,.11],shine:.1},
  HEAD:Paint={c:[.56,.6,.65],shine:.9},TAIL:Paint={c:[.48,.03,.03],shine:.4},AMBER:Paint={c:[.78,.36,.05],shine:.4},PLATE_FRONT:Paint={c:[.93,.93,.9],shine:.1},PLATE_REAR:Paint={c:[.93,.76,.12],shine:.1},
  BLUE_LAMP:Paint={c:[.05,.13,.5],shine:.9},YELLOW:Paint={c:[.93,.85,.1],shine:.35},RED:Paint={c:[.7,.08,.06],shine:.6};

/** Triangles gathered corner by corner, then given smooth normals (creased where faces bend more than 38 degrees). */
export class Builder{
  private p:number[]=[];private c:number[]=[];private uv:number[]=[];
  tri(a:V3,b:V3,c:V3,paint:Paint){
    for(const q of [a,b,c]){
      this.p.push(...q);this.c.push(...paint.c,paint.shine);
      this.uv.push(...(paint.uv?.(q)??WHITE));
    }
  }
  /** A four-sided face, anticlockwise seen from outside; one drawn to nothing at a side is a triangle. */
  quad(a:V3,b:V3,c:V3,d:V3,paint:Paint){
    const same=(p:V3,q:V3)=>Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])+Math.abs(p[2]-q[2])<1e-5;
    if(!same(a,b)&&!same(b,c)&&!same(c,a))this.tri(a,b,c,paint);
    if(!same(a,c)&&!same(c,d)&&!same(d,a))this.tri(a,c,d,paint);
  }
  /** A box by its middle and size; `cut` takes its edges along the length off. */
  box(x:number,y:number,z:number,w:number,h:number,l:number,paint:Paint,faces='xXyYzZ'){
    const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-l/2,z1=z+l/2;
    if(faces.includes('X'))this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],paint);
    if(faces.includes('x'))this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],paint);
    if(faces.includes('Z'))this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],paint);
    if(faces.includes('z'))this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],paint);
    if(faces.includes('Y'))this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],paint);
    if(faces.includes('y'))this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],paint);
  }
  /** A box with rounded corners in plan and a softened top and bottom (a mirror, a lamp bar, an air deflector). */
  soft(x:number,y:number,z:number,w:number,h:number,l:number,paint:Paint,r=.03,n=3){
    const ring=(inset:number,yy:number):V3[]=>{const a=w/2-inset,b=l/2-inset,k=Math.max(.002,Math.min(r,a,b)),out:V3[]=[];
      for(const [sx,sz,t0] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]] as const)for(let i=0;i<=n;i++){const t=(t0+i/n)*Math.PI/2;out.push([x+sx*(a-k)+Math.cos(t)*k,yy,z+sz*(b-k)+Math.sin(t)*k])}
      return out};
    const e=Math.min(r*.6,h*.3),rings=[ring(e,y-h/2),ring(0,y-h/2+e),ring(0,y+h/2-e),ring(e,y+h/2)];
    for(let k=0;k<3;k++)for(let i=0,m=rings[0]!.length;i<m;i++){const j=(i+1)%m,a=rings[k]!,b=rings[k+1]!;this.quad(a[j]!,a[i]!,b[i]!,b[j]!,paint)}
    const top=rings[3]!,low=rings[0]!;
    for(let i=1;i<top.length-1;i++){this.quad(top[0]!,top[i+1]!,top[i]!,top[i]!,paint);this.quad(low[0]!,low[i]!,low[i+1]!,low[i+1]!,paint)}
  }
  /** A round bar from a to b. */
  bar(a:V3,b:V3,r:number,paint:Paint,n=6){
    const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d)||1,u=d.map(v=>v/L) as V3,ref:V3=Math.abs(u[1])<.9?[0,1,0]:[1,0,0];
    const cross=(p:V3,q:V3):V3=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
    let s=cross(ref,u);const sl=Math.hypot(...s);s=s.map(v=>v/sl) as V3;const t=cross(u,s);
    const at=(o:V3,k:number):V3=>{const w=k/n*Math.PI*2,c=Math.cos(w)*r,q=Math.sin(w)*r;return [o[0]+s[0]*c+t[0]*q,o[1]+s[1]*c+t[1]*q,o[2]+s[2]*c+t[2]*q]};
    for(let k=0;k<n;k++)this.quad(at(a,k),at(a,k+1),at(b,k+1),at(b,k),paint);
  }
  finish():Geometry{
    const {p,c,uv}=this,n=p.length/3,faces=new Float32Array(p.length),area=new Float32Array(p.length);// (each corner's own share: by its angle, so that how a face is cut in two does not show)
    for(let t=0;t<n;t+=3){
      const a=t*3,b=a+3,d=a+6,e1=[p[b]!-p[a]!,p[b+1]!-p[a+1]!,p[b+2]!-p[a+2]!],e2=[p[d]!-p[a]!,p[d+1]!-p[a+1]!,p[d+2]!-p[a+2]!];
      const m=[e1[1]!*e2[2]!-e1[2]!*e2[1]!,e1[2]!*e2[0]!-e1[0]!*e2[2]!,e1[0]!*e2[1]!-e1[1]!*e2[0]!],l=Math.hypot(...m)||1;
      for(let k=0;k<3;k++){
        const o=a+k*3,q=a+(k+1)%3*3,r=a+(k+2)%3*3,u=[0,1,2].map(i=>p[q+i]!-p[o+i]!),v=[0,1,2].map(i=>p[r+i]!-p[o+i]!);
        const w=Math.acos(Math.max(-1,Math.min(1,(u[0]!*v[0]!+u[1]!*v[1]!+u[2]!*v[2]!)/(Math.hypot(...u)*Math.hypot(...v)||1))));
        for(let i=0;i<3;i++){faces[o+i]=m[i]!/l;area[o+i]=m[i]!/l*w}
      }
    }
    const key=(i:number)=>`${Math.round(p[i*3]!*2000)},${Math.round(p[i*3+1]!*2000)},${Math.round(p[i*3+2]!*2000)}`;
    const at=new Map<string,number[]>();
    for(let i=0;i<n;i++){const k=key(i);(at.get(k)??at.set(k,[]).get(k)!).push(i)}
    const out:Geometry={positions:[],normals:[],colors:[],uvs:[],indices:[]},made=new Map<string,number>(),crease=Math.cos(38*Math.PI/180);
    const index=new Array<number>(n);
    for(const [k,list] of at)for(const i of list){
      let x=0,y=0,z=0;
      for(const j of list)if(faces[i*3]!*faces[j*3]!+faces[i*3+1]!*faces[j*3+1]!+faces[i*3+2]!*faces[j*3+2]!>=crease){x+=area[j*3]!;y+=area[j*3+1]!;z+=area[j*3+2]!}
      const l=Math.hypot(x,y,z)||1,q=[x/l,y/l,z/l],col=c.slice(i*4,i*4+4),t=[uv[i*2]!,uv[i*2+1]!];
      const id=`${k}|${q.map(v=>Math.round(v*60)).join()}|${col.map(v=>Math.round(v*255)).join()}|${t.map(v=>Math.round(v*2048)).join()}`;
      let v=made.get(id);
      if(v===undefined){v=out.positions.length/3;made.set(id,v);out.positions.push(p[i*3]!,p[i*3+1]!,p[i*3+2]!);out.normals.push(...q);out.colors.push(...col);out.uvs.push(...t)}
      index[i]=v;
    }
    out.indices=index;
    return out;
  }
}
/** A plain (white) spot of the lettering picture. */
const WHITE:readonly [number,number]=[.02,.96];

/** A body at one height: its front and back (z), half its width, and how round its corners are there. */
interface Level{y:number;front:number;back:number;half:number;rf:number;rb:number}
/** Where a side is divided: so far behind the front there, or at a place along it. */
type Column=number|{front:number};
interface Cell{x:number;y:number;z:number;part:'front'|'side'|'back'|'corner'|'top';/** Metres behind the front, and before the back, at that height. */behind:number;before:number;side:-1|1;/** How far round its corner (0 to 1). */turn:number}
interface Hull{levels:Level[];columns:Column[];/** Across the front and the back (metres from the middle). */across?:number[];arches?:{z:number;r:number;y:number}[];
  /** The front bows out by this much in the middle (metres). */bow?:number;paint:(c:Cell)=>Paint;corner?:number;open?:boolean}

/** A closed body: outlines at each height joined up, wheel arches cut into its sides, rounded where its levels draw in. */
function hull(b:Builder,h:Hull,detail:Detail){
  const n=h.corner??(detail==='near'?4:2),arcs=detail==='near'?9:detail==='parked'?6:4,across=h.across??[0,.35,.7];
  const cols:Array<{kind:'front'|'cornerF'|'side'|'cornerB'|'back';v:number|{front:number};k:number}>=[];
  for(const x of across)cols.push({kind:'front',v:x,k:0});
  for(let i=0;i<=n;i++)cols.push({kind:'cornerF',v:0,k:i/n});
  const sides:Array<{at:number;v:Column}>=h.columns.map(v=>({at:typeof v==='number'?v:h.levels[0]!.front+v.front,v}));
  for(const a of h.arches??[])for(let i=0;i<=arcs;i++){const z=a.z-Math.cos(Math.PI*i/arcs)*a.r;sides.push({at:z,v:z})}
  sides.sort((p,q)=>p.at-q.at);
  for(const s of sides)cols.push({kind:'side',v:s.v,k:0});
  for(let i=0;i<=n;i++)cols.push({kind:'cornerB',v:0,k:i/n});
  for(const x of [...across].reverse())cols.push({kind:'back',v:x,k:0});
  const arch=(z:number)=>Math.max(0,...(h.arches??[]).map(a=>Math.abs(z-a.z)<a.r-1e-6?a.y+Math.sqrt(a.r*a.r-(z-a.z)**2):0));
  const outline=(l:Level):V3[]=>{
    let last=l.front+l.rf;
    const bow=(x:number)=>-(h.bow??0)*(1-(x/l.half)**2);
    return cols.map(c=>{
      if(c.kind==='front'){const x=Math.min(c.v as number,l.half-l.rf);return [x,l.y,l.front+bow(x)]}
      if(c.kind==='cornerF'){const t=c.k*Math.PI/2,x=l.half-l.rf+Math.sin(t)*l.rf;return [x,l.y,l.front+l.rf-Math.cos(t)*l.rf+bow(x)*(1-c.k)]}
      if(c.kind==='cornerB'){const t=c.k*Math.PI/2;return [l.half-l.rb+Math.cos(t)*l.rb,l.y,l.back-l.rb+Math.sin(t)*l.rb]}
      if(c.kind==='back')return [Math.min(c.v as number,l.half-l.rb),l.y,l.back];
      const z=Math.min(l.back-l.rb,Math.max(last,typeof c.v==='number'?c.v:l.front+c.v.front));last=z;
      return [l.half,Math.max(l.y,arch(z)),z];
    });
  };
  const rings=h.levels.map(outline),mirror=(p:V3):V3=>[-p[0],p[1],p[2]];
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<cols.length-1;i++){
    const A=rings[j]![i]!,B=rings[j]![i+1]!,C=rings[j+1]![i+1]!,D=rings[j+1]![i]!,ka=cols[i]!.kind,kb=cols[i+1]!.kind,l=h.levels[j]!,m=h.levels[j+1]!;
    const part=ka==='front'&&kb!=='side'&&(ka===kb||cols[i+1]!.k===0)?'front':kb==='back'?'back':ka==='side'||kb==='side'||ka==='cornerF'&&cols[i]!.k===1?'side':'corner';
    const x=(A[0]+B[0]+C[0]+D[0])/4,y=(A[1]+B[1]+C[1]+D[1])/4,z=(A[2]+B[2]+C[2]+D[2])/4;
    const behind=z-(l.front+m.front)/2,before=(l.back+m.back)/2-z;
    for(const side of [1,-1] as const){
      const paint=h.paint({x:x*side,y,z,part,behind,before,side,turn:(cols[i]!.k+cols[i+1]!.k)/2});
      if(side>0)b.quad(A,D,C,B,paint);else b.quad(mirror(B),mirror(C),mirror(D),mirror(A),paint);
    }
  }
  // Closed over the top, and underneath (dark).
  const top=rings.at(-1)!,low=rings[0]!;
  for(let i=0;i<cols.length-1;i++){
    if(!h.open){const p=h.paint({x:0,y:top[i]![1],z:(top[i]![2]+top[i+1]![2])/2,part:'top',behind:0,before:0,side:1,turn:0});b.quad(mirror(top[i]!),mirror(top[i+1]!),top[i+1]!,top[i]!,p)}
    if(detail==='near'){const y=h.levels[0]!.y,q=(p:V3):V3=>[p[0],y,p[2]];b.quad(q(low[i]!),q(low[i+1]!),mirror(q(low[i+1]!)),mirror(q(low[i]!)),DARK)}
  }
  // Inside each arch: its roof and a dark wall behind the wheel.
  for(const a of h.arches??[])for(const side of [1,-1] as const){
    const x=side*(h.levels[1]!.half-.004),inner=side*(h.levels[1]!.half-.34),pts=Array.from({length:arcs+1},(_,i)=>{const t=Math.PI*i/arcs;return {y:a.y+Math.sin(t)*a.r,z:a.z-Math.cos(t)*a.r}});
    for(let i=0;i<arcs;i++){
      const p=pts[i]!,q=pts[i+1]!,quad:[V3,V3,V3,V3]=[[x,p.y,p.z],[x,q.y,q.z],[inner,q.y,q.z],[inner,p.y,p.z]];
      if(side>0)b.quad(quad[0],quad[1],quad[2],quad[3],DARK);else b.quad(quad[3],quad[2],quad[1],quad[0],DARK);
      const w:[V3,V3,V3]=[[inner,a.y-.05,a.z],[inner,p.y,p.z],[inner,q.y,q.z]];
      if(side>0)b.tri(w[0],w[1],w[2],DARK);else b.tri(w[0],w[2],w[1],DARK);
    }
  }
}

/** A pair of wheels on their axle (its middle at 0): tyre, rim and its holes; `twin`: two a side at the back of a lorry. */
function wheels(radius:number,width:number,half:number,detail:Detail,options:{twin?:boolean;hub?:boolean;paint?:Paint}={}):Geometry{
  const b=new Builder();wheelsInto(b,0,0,radius,width,half,detail,options);return b.finish();
}
function wheelsInto(b:Builder,cy:number,cz:number,radius:number,width:number,half:number,detail:Detail,{twin=false,hub=false,paint=RIM}:{twin?:boolean;hub?:boolean;paint?:Paint}={}){
  const n=detail==='near'?26:detail==='parked'?14:12,rim=radius*(hub?.6:.66);
  // From the inside of the tyre out over the tread to the hub: how far out of the axle, how far across (0: the outer face).
  const ring:Array<[number,number,Paint]>=detail==='near'
    ?[[radius*.72,-width,TYRE],[radius*.95,-width,TYRE],[radius,-width+.03,TYRE],[radius,-.03,TYRE],[radius*.95,0,TYRE],[rim,.004,TYRE],[rim*.93,-.012,ALLOY],[rim*.86,hub?-.07:-.045,paint],[rim*.42,hub?.0:-.02,paint],[rim*.3,hub?.05:-.005,STEEL]]
    :[[radius,-width,TYRE],[radius,-.02,TYRE],[rim,0,TYRE],[rim*.35,-.02,paint]];
  const spot=(side:number,r:number,x:number,k:number):V3=>{const t=k/n*Math.PI*2;return [side*(half+x),cy+Math.sin(t)*r,cz+Math.cos(t)*r]};
  for(const side of [1,-1] as const){
    for(let i=0;i<ring.length-1;i++)for(let k=0;k<n;k++){
      const [r0,x0]=ring[i]!,[r1,x1,p1]=ring[i+1]!;
      // (Dark holes round the rim: every other piece of its dish.)
      const p=detail==='near'&&i===7&&k%(hub?3:2)===0?DARK:p1;
      const q:[V3,V3,V3,V3]=[spot(side,r0,x0,k),spot(side,r0,x0,k+1),spot(side,r1,x1,k+1),spot(side,r1,x1,k)];
      if(side>0)b.quad(q[0],q[3],q[2],q[1],p);else b.quad(q[0],q[1],q[2],q[3],p);
    }
    const [r,x]=ring.at(-1)!;
    for(let k=0;k<n;k++){const c:V3=[side*(half+x),cy,cz],p=spot(side,r,x,k),q=spot(side,r,x,k+1);if(side>0)b.tri(c,q,p,detail==='near'?STEEL:paint);else b.tri(c,p,q,detail==='near'?STEEL:paint)}
    if(twin&&detail==='near')for(let k=0;k<n;k++){
      const out=-width-.04,q:[V3,V3,V3,V3]=[spot(side,radius,out-width,k),spot(side,radius,out-width,k+1),spot(side,radius,out,k+1),spot(side,radius,out,k)];
      if(side>0)b.quad(q[0],q[3],q[2],q[1],TYRE);else b.quad(q[0],q[1],q[2],q[3],TYRE);
    }
  }
}

const range=(a:number,b:number,step:number)=>{const n=Math.max(1,Math.round((b-a)/step));return Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)};
/** Every `step` from a on, short of b. */
const every=(a:number,step:number,b:number)=>Array.from({length:Math.max(0,Math.ceil((b-a)/step-1e-6))},(_,i)=>a+i*step);
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
/** Lamps where they are drawn on, both sides from the offside's. */
function lampsAt(o:{tail:[number,number,number,number,number];head:[number,number,number,number,number];side:[number,number,number];rear?:[number,number,number];high?:Spot|null}):LampLayout{
  const both=(make:(s:number)=>Spot)=>[make(-1),make(1)];
  const [tx,ty,tz,tw,th]=o.tail,[hx,hy,hz,hw,hh]=o.head,[sx,sy,sz]=o.side,[ix,iy,iz]=o.rear??[tx,ty+th*.55,tz];
  const turn=(s:number):Spot[]=>[{x:s*(hx+hw*.42),y:hy,z:hz-.008,nx:0,nz:-1,w:.12,h:.09},{x:s*sx,y:sy,z:sz,nx:s,nz:0,w:.1,h:.05},{x:s*ix,y:iy,z:iz+.008,nx:0,nz:1,w:.13,h:.1}];
  return {tail:both(s=>({x:s*tx,y:ty,z:tz,nx:0,nz:1,w:tw,h:th})),head:both(s=>({x:s*hx,y:hy,z:hz,nx:0,nz:-1,w:hw,h:hh})),left:turn(-1),right:turn(1),high:o.high??null,
    reverse:both(s=>({x:s*tx*.97,y:ty-th*.6,z:tz+.004,nx:0,nz:1,w:.09,h:.06}))};
}

/** The lettering picture: how many lines, each this share of its height, the words on it this much longer than tall. */
export const SIGN_LINES=8,SIGN_LONG=4;
/** Lettering over the piece of a side from z0 to z1 and y0 to y1 (it reads forwards on both sides). */
const lettered=(line:number,z0:number,z1:number,y0:number,y1:number,side:number):Paint['uv']=>([,y,z])=>{
  // (The first line is plain white, for everything without lettering.)
  const u=side>0?(z1-z)/(z1-z0):(z-z0)/(z1-z0),v=(y-y0)/(y1-y0),h=1/(SIGN_LINES+1);
  return [lerp(.006,.994,u),1-h*(line+1)-h*(1-lerp(.03,.97,v))];
};

interface VanSize{L:number;half:number;H:number;axle:[number,number];wheel:number;nose:number;/** Where the windscreen's foot, its head and the back of the door's window are (metres behind the front). */foot:number;head:number;door:number;roof:'low'|'high'}
const VANS:Record<'van-small'|'van-medium'|'van-large'|'ambulance',VanSize>={
  'van-small':{L:4.5,half:.92,H:1.86,axle:[-1.4,1.36],wheel:.315,nose:.98,foot:1.02,head:1.78,door:2.42,roof:'low'},
  'van-medium':{L:5.2,half:.98,H:2.02,axle:[-1.66,1.55],wheel:.335,nose:1.02,foot:.98,head:1.84,door:2.5,roof:'low'},
  'van-large':{L:5.9,half:1.02,H:2.62,axle:[-1.98,1.68],wheel:.345,nose:1.08,foot:.9,head:1.86,door:2.5,roof:'high'},
  ambulance:{L:6.4,half:1.02,H:2.3,axle:[-2.23,1.7],wheel:.345,nose:1.08,foot:.9,head:1.86,door:2.5,roof:'low'}
};

/** A van's front, sides and glass; `end`: where its own body stops (the ambulance's box begins). */
function vanBody(b:Builder,v:VanSize,paint:Paint,detail:Detail,o:{sign?:number|undefined;end?:number;side?:(c:Cell)=>Paint|null;rear?:(c:Cell)=>Paint|null;columns?:number[];rows?:number[]}={}){
  const F=-v.L/2,B=o.end??v.L/2,w=v.half,near=detail==='near',belt=v.nose+.2,lintel=v.roof==='high'?2.02:v.H-.2;
  const lv=(y:number,front:number,half:number,rf:number,rb=.06):Level=>({y,front:F+front,back:B,half,rf,rb});
  const screen=(t:number)=>lerp(v.foot,v.head,t);
  const levels:Level[]=[lv(.24,.09,w-.05,.2),lv(.36,.015,w-.012,.24),lv(.6,0,w,.27),lv(.7,.025,w,.28),lv(v.nose-.12,.05,w,.29),lv(v.nose-.03,.1,w,.3),lv(v.nose+.03,.24,w-.004,.32),lv(v.nose+.1,.55,w-.008,.33),lv(belt,v.foot,w-.012,.3),
    ...[.12,.34,.56,.78].map(t=>lv(lerp(belt,lintel,t),screen(t*.96),w-.014-t*t*.1,.27-.06*t)),lv(lintel,v.head,w-.12,.2)];
  if(v.roof==='high')levels.push(lv(lintel+.2,v.head+.24,w-.135,.22),lv(v.H-.12,v.head+.5,w-.16,.24,.08),lv(v.H-.04,v.head+.68,w-.21,.24,.12),lv(v.H,v.head+1,w-.4,.2,.18));
  else levels.push(lv(v.H-.09,v.head+.22,w-.16,.2,.08),lv(v.H-.03,v.head+.42,w-.22,.2,.12),lv(v.H,v.head+.75,w-.42,.18,.18));
  for(const y of o.rows??[])if(!levels.some(l=>Math.abs(l.y-y)<.012)){
    const k=levels.findIndex(l=>l.y>y),p=levels[k-1]!,q=levels[k]!,t=(y-p.y)/(q.y-p.y);
    levels.splice(k,0,{y,front:lerp(p.front,q.front,t),back:B,half:lerp(p.half,q.half,t),rf:lerp(p.rf,q.rf,t),rb:p.rb});
  }
  const glassTop=lintel-.03,door=F+v.door,sign=o.sign,z0=door+.32,z1=B-.45,y0=v.roof==='high'?1.28:v.nose+.22,y1=y0+(z1-z0)/SIGN_LONG;
  if(sign!==undefined&&!o.rows)for(const y of [y0,y1]){
    const k=levels.findIndex(l=>l.y>y);if(k<1)continue;
    const p=levels[k-1]!,q=levels[k]!,t=(y-p.y)/(q.y-p.y);levels.splice(k,0,{y,front:lerp(p.front,q.front,t),back:B,half:lerp(p.half,q.half,t),rf:lerp(p.rf,q.rf,t),rb:p.rb});
  }
  hull(b,{levels,columns:[{front:.36},{front:.42},door-.07,door,door+.03,...(sign===undefined?[]:[z0,z1]),lerp(door,B,.5),...(o.columns??[]),B-.5],across:near?[0,.18,.36,.5,.62,.7]:[0,.4,.66],bow:.05,arches:v.axle.map(z=>({z,r:v.wheel+.085,y:v.wheel})),
    paint:c=>{
      const own=c.part==='back'?o.rear?.(c):c.part==='side'||c.part==='top'?o.side?.(c):null;
      if(c.y<.58&&c.part!=='top')return TRIM;
      if(c.part==='top')return own??paint;
      if(c.part==='back')return own??paint;
      // The windscreen, between its pillars, and the front doors' windows.
      if(c.y>belt&&c.y<glassTop){
        if(c.part==='front'||c.part==='corner'&&c.z<0&&c.turn<.5)return GLASS;
        if(c.part==='side'&&c.z<door-.07&&c.behind>.36)return GLASS;
        if(c.part==='corner'&&c.z<0)return paint;
      }
      if(own)return own;
      // The grille, between the lamps.
      if(c.y>.7&&c.y<v.nose-.12&&c.z<F+.4){
        if(c.part==='front')return Math.abs(c.x)<.5?TRIM:HEAD;
        if(c.part==='corner')return c.turn<.8?HEAD:paint;
      }
      if(sign!==undefined&&c.part==='side'&&c.z>z0&&c.z<z1&&c.y>y0&&c.y<y1)return {c:[1,1,1],shine:.7,uv:lettered(sign,z0,z1,y0,y1,c.side)};
      return paint;
    }},detail);
  const lampY=(.7+v.nose-.12)/2;
  if(near)for(const s of [-1,1]){
    // Each lamp's edge and the bar across it, and a fog lamp in the bumper.
    b.box(s*.56,lampY,F-.022,.03,v.nose-.82,.03,TRIM,'zxX');b.box(s*(w-.36),.47,F-.022,.17,.075,.05,HEAD,'zxXyY');
  }
  if(near){
    for(const y of range(.735,v.nose-.15,.06))b.box(0,y,F-.048,.94,.014,.03,STEEL,'zyY');
    b.box(0,.47,F-.055,.52,.115,.03,PLATE_FRONT,'zxXyY');
    b.box(0,.345,F-.03,1.1,.07,.05,DARK,'zyY');
    // Wipers, handles, door seams, a rubbing strip.
    for(const s of [-.12,.52])b.bar([s,belt+.03,F+v.foot-.05],[s-.42,belt+.12,F+screen(.14)-.055],.008,DARK,4);
    for(const s of [-1,1]){
      const sx=s*(w+.003);
      const seam=(z:number,lo:number,hi:number)=>b.box(sx,(lo+hi)/2,z,.006,hi-lo,.011,SEAM,s>0?'X':'x');
      seam(door+.012,.42,belt+.02);seam(F+1.02,.62+v.wheel*.25,v.nose+.08);
      b.box(s*(w+.012),v.nose-.03,door-.16,.03,.035,.17,TRIM);
      if(!o.end){
        const slide=lerp(door,B,s<0?.5:.5);
        if(s<0||v.L<5)seam(slide,.42,sign===undefined?lintel-.06:y0-.02);
        if(s<0){b.box(s*(w+.012),v.nose-.03,door+.2,.03,.035,.17,TRIM);b.box(s*(w+.004),v.nose+.17,lerp(slide,B-.2,.5),.012,.022,B-.2-slide,SEAM,'xYy')}
      }
      const front=v.axle[0]+v.wheel+.16,back=v.axle[1]-v.wheel-.16;
      b.box(s*(w+.008),.64,(front+back)/2,.024,.1,back-front,TRIM);
      if(!o.end)b.box(s*(w+.008),.64,(v.axle[1]+v.wheel+.16+B-.1)/2,.024,.1,B-.1-v.axle[1]-v.wheel-.16,TRIM);
      // The lip of each arch.
      for(const z of v.axle){const r=v.wheel+.085,m=9;for(let i=0;i<m;i++){const at=(t:number,k:number,x:number):V3=>[s*x,v.wheel+Math.sin(t)*(r+k),z-Math.cos(t)*(r+k)],t=Math.PI*(.04+.92*i/m),u=Math.PI*(.04+.92*(i+1)/m);
        const q:[V3,V3,V3,V3]=[at(t,0,w+.012),at(t,.045,w+.006),at(u,.045,w+.006),at(u,0,w+.012)];if(s>0)b.quad(q[0],q[1],q[2],q[3],TRIM);else b.quad(q[3],q[2],q[1],q[0],TRIM)}}
    }
  }
  // Door mirrors, on their arms.
  for(const s of [-1,1]){
    const y=belt+.2,z=F+v.foot+.42;
    b.soft(s*(w+.11),y,z,.17,v.roof==='high'?.36:.27,.1,TRIM,.035,near?3:1);
    if(near){b.box(s*(w+.11),y,z+.052,.13,v.roof==='high'?.3:.21,.004,GLASS,'Z');b.box(s*(w+.02),y-.09,z,.09,.05,.06,TRIM)}
  }
  return {F,B,belt,lintel,lampY};
}

/** The back doors of a van or a box: the seam between them, hinges, a handle, the plate and the lamps. */
function backDoors(b:Builder,o:{B:number;half:number;low:number;high:number;paint:Paint;detail:Detail;lamps:[number,number,number];windows?:boolean}){
  const {B,half,low,high,detail}=o,near=detail==='near';
  const [lx,ly,lh]=o.lamps;
  for(const s of [-1,1]){
    b.box(s*lx,ly,B+.012,.13,lh,.05,TAIL,'ZxXyY');
    b.box(s*lx,ly+lh*.31,B+.018,.125,lh*.2,.05,AMBER,'ZxXyY');
    if(near)b.box(s*lx,ly-lh*.36,B+.018,.11,lh*.16,.05,HEAD,'ZxXyY');
    if(o.windows){const y=lerp(low,high,.72),h=(high-low)*.34;b.box(s*half*.44,y,B+.004,half*.66,h,.01,GLASS,near?'ZxXyY':'Z')}
  }
  b.box(near?.0:0,low+.2,B+.012,.52,.115,.02,PLATE_REAR,near?'ZxXyY':'Z');
  if(!near)return;
  b.box(0,(low+high)/2,B+.003,.014,high-low,.006,SEAM,'Z');
  b.box(.09,low+.42,B+.02,.05,.17,.03,TRIM);
  for(const s of [-1,1])for(const t of [.12,.5,.88])b.box(s*(half-.03),lerp(low,high,t),B-.01,.05,.07,.05,TRIM);
}

const chequers=(z0:number,step:number,y0:number,row:number,rows:number,a:Paint,c:Paint)=>(z:number,y:number):Paint|null=>{
  const j=Math.floor((y-y0)/row);return j<0||j>=rows?null:(Math.floor((z-z0)/step)+j)%2===0?a:c;
};

function van(id:'van-small'|'van-medium'|'van-large',look:number,detail:Detail):WorkShape{
  const v=VANS[id],l=VAN_LOOKS[look%VAN_LOOKS.length]!,paint=body(l.colour),b=new Builder(),{B,F,lintel,lampY}=vanBody(b,v,paint,detail,{sign:detail==='far'&&l.sign===undefined?undefined:l.sign});
  const lamps:[number,number,number]=[v.half-.075,v.nose+.02,v.roof==='high'?.62:.5];
  backDoors(b,{B,half:v.half-.06,low:.5,high:lintel,paint,detail,lamps,windows:id==='van-small'||look%3===0});
  b.box(0,.46,B+.035,v.half*1.92,.17,.09,TRIM,'ZYyxX');
  return done(b,v.axle,v.wheel,.2,v.half-.02,detail,lampsAt({tail:[lamps[0],lamps[1],B+.045,.13,lamps[2]*.7],head:[v.half-.3,lampY,F-.035,.26,.13],side:[v.half+.02,v.nose-.12,F+.86],rear:[lamps[0],lamps[1]+lamps[2]*.31,B+.05]}));
}

/** The body as gathered, its wheels apart to turn (near) or fixed (far off, or parked). */
function done(b:Builder,at:readonly number[],radius:number,width:number,half:number,detail:Detail,lamps:LampLayout,o:{twin?:boolean;hub?:boolean;paint?:Paint}={}):WorkShape{
  if(detail!=='near'){at.forEach(z=>wheelsInto(b,radius,z,radius,width,half,detail,o));return {body:b.finish(),axles:[],lamps}}
  return {body:b.finish(),lamps,axles:at.map((z,i)=>({y:radius,z,radius,geometry:wheels(radius,width,half,detail,{...o,twin:!!o.twin&&i>0})}))};
}

interface CabSize{F:number;len:number;half:number;H:number;axle:number;wheel:number;/** A second row of seats (the fire engine's). */crew?:boolean;/** Height of the windscreen's foot. */sill:number}
/** A lorry's cab, over its engine: a flat front with round corners, a deep windscreen, steps, big mirrors. */
function cab(b:Builder,c:CabSize,paint:Paint,detail:Detail,o:{band?:(c:Cell)=>Paint|null;rows?:number[];columns?:number[]}={}){
  const {F,len,half:w,H,sill}=c,B=F+len,near=detail==='near',top=H-.42;
  const lv=(y:number,front:number,half:number,rf:number,rb=.07):Level=>({y,front:F+front,back:B,half,rf,rb});
  const levels:Level[]=[lv(.34,.07,w-.04,.2),lv(.44,.0,w-.01,.24),lv(.72,0,w,.26),lv(.8,.035,w,.27),lv(1.02,.04,w,.28),lv(sill-.18,.05,w,.28),lv(sill,.07,w-.004,.28),
    lv(lerp(sill,top,.33),.115,w-.02,.27),lv(lerp(sill,top,.66),.165,w-.045,.26),lv(top,.23,w-.075,.25),lv(H-.2,.34,w-.1,.25,.1),lv(H-.06,.5,w-.15,.25,.14),lv(H,.8,w-.36,.2,.2)];
  for(const y of o.rows??[])if(!levels.some(l=>Math.abs(l.y-y)<.012)){const k=levels.findIndex(l=>l.y>y),p=levels[k-1]!,q=levels[k]!,t=(y-p.y)/(q.y-p.y);levels.splice(k,0,{y,front:lerp(p.front,q.front,t),back:B,half:lerp(p.half,q.half,t),rf:lerp(p.rf,q.rf,t),rb:p.rb})}
  const door=c.crew?F+1.5:B-.24;
  hull(b,{levels,columns:[{front:.33},{front:.4},door,door+.09,...(c.crew?[B-.3]:[]),...(o.columns??[])],across:near?[0,.3,.6,.8]:[0,.7],bow:.05,arches:[{z:c.axle,r:c.wheel+.11,y:c.wheel}],
    paint:k=>{
      if(k.part==='top')return paint;
      if(k.y<.72)return k.part==='side'&&k.y>.5?paint:TRIM;
      if(k.y>sill&&k.y<top){
        if(k.part==='front'||k.part==='corner'&&k.z<F+.6&&k.turn<.5)return GLASS;
        if(k.part==='side'&&k.behind>.4&&(k.z<door||!!c.crew&&k.z>door+.09&&k.z<B-.3))return GLASS;
      }
      const own=o.band?.(k);if(own)return own;
      if(k.part==='front'&&k.y>.8&&k.y<sill-.18&&Math.abs(k.x)<.8)return k.y<1.02||Math.abs(k.x)<.6?TRIM:paint;
      return paint;
    }},detail);
  const lampY=.6;
  for(const s of [-1,1]){
    b.box(s*(w-.33),lampY,F-.012,.36,.17,.06,TRIM,near?'zxXyY':'z');b.box(s*(w-.33),lampY,F-.03,.3,.12,.04,HEAD,near?'zxXyY':'z');
    // Mirrors: a tall pair of glasses in one case, held out on two arms.
    const y=lerp(sill,top,.5),z=F+.16;
    b.soft(s*(w+.17),y,z,.2,.62,.12,TRIM,.045,near?3:1);
    if(near){
      b.box(s*(w+.17),y+.09,z+.062,.16,.36,.004,GLASS,'Z');b.box(s*(w+.17),y-.2,z+.062,.16,.14,.004,GLASS,'Z');
      for(const h of [-.24,.24])b.bar([s*(w-.03),y+h,z+.12],[s*(w+.14),y+h,z],.014,TRIM,5);
      const seam=(at:number)=>b.box(s*(w+.002),(.8+sill)/2,at,.006,sill-.78,.012,SEAM,s>0?'X':'x');
      seam(door+.045);if(c.crew){seam(B-.24);b.box(s*(w+.012),sill-.12,B-.42,.03,.04,.17,TRIM)}
      b.box(s*(w+.012),sill-.12,door-.16,.03,.04,.17,TRIM);
      for(const h of [.5,.66])b.box(s*(w-.02),h,F+.55,.07,.035,.36,STEEL);
      for(const y of [sill-.02])b.bar([s*.18-.04,y+.03,F+.03],[s*.18-.5,y+.14,F+.055],.009,DARK,4);
    }
  }
  if(near){
    for(const y of range(.86,sill-.24,.085))b.box(0,y,F-.028,1.16,.022,.03,STEEL,'zyY');
    b.box(0,.56,F-.06,.52,.115,.03,PLATE_FRONT,'zxXyY');
    // A sun visor over the windscreen.
    b.soft(0,top+.05,F+.14,w*1.7,.07,.2,TRIM,.03,2);
  }
  return {B,lampY};
}

/** The frame a lorry's body stands on: rails, tank, guards at the side and back, mudguards, lamps. */
function chassis(b:Builder,o:{from:number;to:number;half:number;axles:readonly number[];wheel:number;deck:number;detail:Detail;guards?:boolean}){
  const {from,to,half,deck,detail}=o,near=detail==='near',mid=(from+to)/2;
  for(const s of [-1,1])b.box(s*.42,deck-.15,mid,.1,.24,to-from,FRAME,near?'xXyzZ':'xXy');
  if(near)for(const z of range(from+.4,to-.2,1.3))b.box(0,deck-.15,z,.8,.12,.09,FRAME);
  const first=o.axles[0]!,front=from+.35,back=first-o.wheel-.22;
  if(near){
    b.soft(half-.32,.66,front+.38,.5,.5,.8,STEEL,.12,3);b.box(-half+.3,.68,front+.32,.46,.42,.56,TRIM);
    if(o.guards!==false)for(const s of [-1,1]){
      const z0=front+(s>0?.9:.7);
      for(const y of [.52,.8])b.box(s*(half-.06),y,(z0+back)/2,.03,.1,back-z0,ALLOY);
      for(const z of [z0+.15,back-.15])b.box(s*(half-.08),.72,z,.04,.5,.05,FRAME);
      const last=o.axles.at(-1)!+o.wheel+.25;
      if(to-.25-last>.6)for(const y of [.52,.8])b.box(s*(half-.06),y,(last+to-.25)/2,.03,.1,to-.25-last,ALLOY);
    }
    for(const s of [-1,1])for(const z of o.axles){
      const r=o.wheel+.09,m=8;
      for(let i=0;i<m;i++){const t=Math.PI*(.12+.76*i/m),u=Math.PI*(.12+.76*(i+1)/m),at=(a:number,x:number):V3=>[s*x,o.wheel+Math.sin(a)*r,z-Math.cos(a)*r];
        const q:[V3,V3,V3,V3]=[at(t,half-.02),at(u,half-.02),at(u,half-.6),at(t,half-.6)];if(s>0)b.quad(q[3],q[2],q[1],q[0],TRIM);else b.quad(q[0],q[1],q[2],q[3],TRIM)}
    }
  }else for(const s of [-1,1])if(o.guards!==false)b.box(s*(half-.06),.66,(front+.8+back)/2,.03,.34,Math.max(.2,back-front-.8),FRAME,'xX');
  // The bar across the back, the lamps on it and the plate.
  b.box(0,.56,to-.06,half*1.9,.13,.09,near?ALLOY:FRAME);
  for(const s of [-1,1]){b.box(s*(half-.26),.72,to-.03,.4,.15,.06,TRIM,near?'ZxXyY':'Z');b.box(s*(half-.31),.72,to-.015,.24,.115,.05,TAIL,'Z');b.box(s*(half-.13),.72,to-.015,.1,.115,.05,AMBER,'Z')}
  b.box(0,.73,to-.03,.52,.115,.04,PLATE_REAR,near?'ZxXyY':'Z');
}
const lorryLamps=(half:number,F:number,B:number,lampY:number,cabHalf:number)=>lampsAt({tail:[half-.31,.72,B+.025,.24,.115],head:[cabHalf-.33,lampY,F-.06,.3,.12],side:[cabHalf+.02,1.05,F+.42],rear:[half-.13,.72,B+.025]});

/** A straight-sided box with thin metal edges: a lorry's body. */
function boxBody(b:Builder,o:{F:number;B:number;half:number;low:number;high:number;paint:Paint;detail:Detail;edge?:Paint;sign?:number|undefined;ribs?:number;columns?:number[];rows?:number[];cell?:(c:Cell)=>Paint|null;round?:number}){
  const {F,B,half,low,high,paint}=o,r=o.round??.03,edge=o.edge??ALLOY,lv=(y:number,inset:number):Level=>({y,front:F+inset,back:B-inset,half:half-inset,rf:.045,rb:.045});
  const L=B-F-.9,z0=F+.45,z1=z0+L,hh=Math.min(L/SIGN_LONG,high-low-.7),wide=hh*SIGN_LONG,s0=(z0+z1-wide)/2,s1=s0+wide,y0=lerp(low,high,.56)-hh/2,y1=y0+hh;
  const rows=[...(o.sign===undefined?[]:[y0,y1]),...(o.rows??[])].filter(y=>y>low+.13&&y<high-.13).sort((p,q)=>p-q);
  hull(b,{levels:[lv(low,0),lv(low+.12,0),...rows.map(y=>lv(y,0)),lv(high-.12,0),lv(high-r,0),lv(high,r)],columns:[F+.1,...(o.sign===undefined?[]:[s0,s1]),...(o.columns??[]),B-.1],across:[0,half-.12],corner:o.detail==='near'?2:1,
    paint:c=>{
      const own=o.cell?.(c);if(own)return own;
      if(c.part==='top')return paint;
      if(c.y<low+.12||c.y>high-.12||c.part==='corner'||c.part==='side'&&(c.z<F+.1||c.z>B-.1)||c.part==='back'&&Math.abs(c.x)>half-.12)return edge;
      if(o.sign!==undefined&&c.part==='side'&&c.z>s0&&c.z<s1&&c.y>y0&&c.y<y1)return {c:[1,1,1],shine:.7,uv:lettered(o.sign,s0,s1,y0,y1,c.side)};
      return paint;
    }},o.detail);
}

function boxLorry(id:'lorry-box'|'lorry-rigid',look:number,detail:Detail):WorkShape{
  const k=WORK[id],big=id==='lorry-rigid',l=LORRY_LOOKS[look%LORRY_LOOKS.length]!,b=new Builder(),F=-k.halfLength,B=k.halfLength,w=k.halfWidth,near=detail==='near';
  const wheel=big?.49:.4,cw=big?1.2:1.08,front=F+(big?1.35:1.12),rear=big?[B-2.35]:[B-1.75],deck=big?1.12:.95,paint=body(l.cab),len=big?2.1:1.75,H=big?2.95:2.45;
  const {lampY}=cab(b,{F,len,half:cw,H,axle:front,wheel,sill:big?1.62:1.38},paint,detail);
  const from=F+len+.12;
  chassis(b,{from:from-.3,to:B,half:w,axles:rear,wheel,deck,detail});
  boxBody(b,{F:from,B,half:w,low:deck,high:k.height,paint:body(l.box),detail,sign:l.sign});
  // The air deflector on the cab's roof, up to the box.
  if(near||big){const y=H-.02,h=k.height-H-.12;const a=cw-.22,z0=F+.75,z1=F+len-.05;const p:V3[]=[[-a,y,z0],[a,y,z0],[a-.06,y+h,z1],[-a+.06,y+h,z1]];b.quad(p[1]!,p[0]!,p[3]!,p[2]!,paint);b.tri([a,y,z0],[a-.06,y+h,z1],[a,y,z1],paint);b.tri([-a,y,z0],[-a,y,z1],[-a+.06,y+h,z1],paint)}
  // The doors at the back: two, with their locking bars.
  if(near){
    b.box(0,(deck+k.height)/2,B+.003,.016,k.height-deck-.26,.006,SEAM,'Z');
    for(const x of [-.62,-.2,.2,.62]){b.bar([x,deck+.1,B+.03],[x,k.height-.12,B+.03],.016,ALLOY,5);b.box(x,deck+.55,B+.035,.16,.05,.03,STEEL)}
    for(const s of [-1,1])for(const z of range(from+.6,B-.5,1.7))b.box(s*(w+.004),deck+.05,z,.02,.03,.09,AMBER);
  }
  for(const s of [-1,1])if(near)b.box(s*(w-.1),k.height-.06,B+.008,.1,.05,.02,TAIL,'ZxXyY');
  return done(b,[front,...rear],wheel,.27,w-.04,detail,lorryLamps(w,F,B,lampY,cw),{twin:true,hub:true});
}

function tipper(look:number,detail:Detail):WorkShape{
  const k=WORK['lorry-tipper'],l=LORRY_LOOKS[look%LORRY_LOOKS.length]!,b=new Builder(),F=-k.halfLength,B=k.halfLength,w=k.halfWidth,near=detail==='near';
  const wheel=.5,front=F+1.35,rear=[B-2.45,B-1.12],deck=1.2,paint=body(l.cab),steel:Paint={c:hex(l.box==='#a3201d'||l.box==='#1f4688'?l.box:'#565c63'),shine:.35};
  const {lampY}=cab(b,{F,len:2.05,half:1.2,H:2.9,axle:front,wheel,sill:1.6},paint,detail);
  const f=F+2.2,top=2.62,inner=.07,low=deck+.02,floor=deck+.35;
  chassis(b,{from:f-.3,to:B,half:w,axles:rear,wheel,deck,detail});
  // The body: open on top, its walls ribbed, stone heaped inside it.
  b.box(0,low+.06,(f+B)/2,w*1.86,.12,B-f,FRAME);
  for(const s of [-1,1]){
    b.box(s*(w-.05),(low+top)/2,(f+B)/2,.05,top-low,B-f,steel);
    b.box(s*(w-.05),top-.02,(f+B)/2,.12,.1,B-f,steel);
    for(const z of near?range(f+.06,B-.06,.72):[])b.box(s*(w-.012),(low+top)/2,z,.05,top-low,.1,steel);
  }
  b.box(0,(low+top+.18)/2,f+.03,w*1.9,top-low+.18,.06,steel);b.box(0,(low+top)/2,B-.04,w*1.9,top-low,.05,steel);
  // (A lip out over the cab.)
  b.box(0,top+.16,f-.32,w*1.8,.05,.7,steel);
  if(near)for(const x of [-.75,0,.75])b.box(x,(low+top)/2,B-.005,.09,top-low,.05,steel);
  const stone:Paint={c:[.4,.37,.33],shine:0},n=near?6:3,heap=(i:number,j:number):V3=>{const u=i/n,v=j/n;return [lerp(-w+.12,w-.12,u),floor+.75+Math.sin(u*Math.PI)*Math.sin(v*Math.PI)*.55+Math.sin(i*7.1+j*3.3)*.03,lerp(f+.1,B-.1,v)]};
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)b.quad(heap(i,j),heap(i,j+1),heap(i+1,j+1),heap(i+1,j),stone);
  if(near)b.soft(0,2.96,F+.85,.3,.1,.16,AMBER,.04,3);
  return done(b,[front,...rear],wheel,.28,w-.04,detail,lorryLamps(w,F,B,lampY,1.2),{twin:true,hub:true});
}

function refuse(look:number,detail:Detail):WorkShape{
  const k=WORK['lorry-refuse'],b=new Builder(),F=-k.halfLength,B=k.halfLength,w=k.halfWidth,near=detail==='near';
  const wheel=.49,front=F+1.35,rear=[B-3.1,B-1.75],deck=1.1,white=body('#e9ebeb'),green=body(look%2?'#2f6f3c':'#2a5a86');
  const {lampY}=cab(b,{F,len:2,half:1.2,H:2.75,axle:front,wheel,sill:1.5},white,detail);
  const f=F+2.12,g=B-1.55,H=k.height;
  chassis(b,{from:f-.3,to:B,half:w,axles:rear,wheel,deck,detail,guards:true});
  // The body, its top edges round, ribbed; then the hopper, sloping down to the back, open where the bins go in.
  const lv=(y:number,inset:number,back:number,half=w-inset):Level=>({y,front:f+inset*.6,back,half,rf:.08,rb:.05});
  hull(b,{levels:[lv(deck,0,g),lv(1.5,0,g),lv(1.95,0,g),lv(H-.42,0,g),lv(H-.2,.05,g),lv(H-.07,.16,g),lv(H,.36,g)],columns:near?range(f+.5,g-.2,.7):[f+.5,g-.2],across:[0,.8],paint:c=>c.y>1.5&&c.y<1.95&&c.part==='side'?green:white},detail);
  if(near)for(const s of [-1,1])for(const z of range(f+.35,g-.3,.72))b.box(s*(w+.01),(deck+H-.4)/2,z,.03,H-.45-deck,.07,white);
  const lh=(y:number,front:number,back:number,inset=0):Level=>({y,front,back,half:w-.02-inset,rf:.03,rb:.05});
  hull(b,{levels:[lh(.78,g,B-.12),lh(1.05,g,B),lh(1.3,g,B-.02),lh(2.05,g,B-.22),lh(2.75,g,B-.42),lh(H-.12,g,B-.66),lh(H-.02,g,B-.85,.1)],columns:[g+.3,B-.7],across:near?[0,.5,1]:[0,1],
    paint:c=>c.part==='back'?c.y>1.3&&c.y<2.05&&Math.abs(c.x)<1?DARK:c.y>2.05&&Math.abs(c.x)<1?green:white:c.y>1.3&&c.y<2.05&&c.part==='side'?green:white},detail);
  if(near){
    // Red and yellow stripes down the back's edges, the bin lift, two amber lamps.
    for(const s of [-1,1])for(let i=0;i<7;i++)b.box(s*(w-.13),1.12+i*.13,B+.012-Math.max(0,(i-1.5)*.034),.16,.128,.02,i%2?RED:YELLOW,'ZxX');
    b.box(0,1.2,B+.03,1.7,.1,.12,STEEL);for(const s of [-1,1]){b.bar([s*.6,1.2,B+.06],[s*.6,1.85,B-.08],.035,STEEL,5);b.soft(s*.85,H+.03,B-.95,.16,.12,.16,AMBER,.05,3)}
    b.soft(0,2.81,F+.85,.3,.1,.16,AMBER,.04,3);
  }
  return done(b,[front,...rear],wheel,.28,w-.04,detail,lorryLamps(w,F,B,lampY,1.2),{twin:true,hub:true});
}

function ambulance(detail:Detail):WorkShape{
  const v=VANS.ambulance,k=WORK.ambulance,b=new Builder(),near=detail==='near',yellow:Paint={c:hex('#f0d516'),shine:.6},green:Paint={c:hex('#0f7a3d'),shine:.6};
  const F=-v.L/2,start=F+2.62,w=k.halfWidth,row=.27,y0=.92,step=.56,chk=chequers(start,step,y0,row,2,green,yellow);
  const {lampY}=vanBody(b,v,yellow,detail,{end:start+.05,rows:[y0,y0+row],columns:[start-step,start-2*step],side:c=>c.part==='side'&&c.z>F+.95&&c.y>y0&&c.y<Math.min(y0+row*2,v.nose+.2)?chk(c.z,c.y):null});
  const B=k.halfLength;
  boxBody(b,{F:start,B,half:w,low:.62,high:k.height,paint:yellow,edge:yellow,detail,round:.09,rows:[y0,y0+row,y0+2*row,1.72,2.3],columns:every(start+step,step,B-.14),
    cell:c=>{
      if(c.part==='side'){
        const p=chk(c.z,c.y);if(p)return p;
        // A dark window high up on each side, behind the door on the nearside.
        if(c.y>1.72&&c.y<2.3&&c.z>start+step*3&&c.z<start+step*4)return GLASS;
      }
      return null;
    }});
  // The wheels stand in the box's own arches: dark round them.
  for(const s of [-1,1]){const r=v.wheel+.09,m=near?12:6;for(let i=0;i<m;i++){const t=Math.PI*i/m,u=Math.PI*(i+1)/m,at=(a:number):V3=>[s*(w+.006),v.wheel+Math.sin(a)*r,v.axle[1]-Math.cos(a)*r],c:V3=[s*(w+.006),v.wheel,v.axle[1]];if(s>0)b.tri(c,at(t),at(u),DARK);else b.tri(c,at(u),at(t),DARK)}
    b.box(s*(w-.03),.52,(start+v.axle[1]-r)/2,.05,.2,v.axle[1]-r-start,TRIM);b.box(s*(w-.03),.52,(v.axle[1]+r+B)/2,.05,.2,B-v.axle[1]-r,TRIM)}
  // The back: stripes of red and yellow either side of the doors, their windows, lamps, a step.
  for(const s of [-1,1]){
    const n=near?9:0;
    for(let i=0;i<n;i++){const y=.8+i*.2,x0=s*(w-.42),x1=s*(w-.03),z=B+.006,h=.2,k=.1;const q:[V3,V3,V3,V3]=[[x0,y,z],[x1,y-k,z],[x1,y-k+h,z],[x0,y+h,z]];const p=i%2?yellow:RED;if(s>0)b.quad(q[0],q[1],q[2],q[3],p);else b.quad(q[3],q[2],q[1],q[0],p)}
    b.box(s*.36,2.05,B+.008,.52,.5,.01,GLASS,near?'ZxXyY':'Z');
    b.box(s*(w-.1),1.32,B+.02,.13,.42,.05,TAIL,'ZxXyY');b.box(s*(w-.1),1.6,B+.02,.13,.12,.05,AMBER,'ZxXyY');
    b.soft(s*(w-.16),k.height-.09,B-.06,.24,.12,.2,BLUE_LAMP,.04,near?3:1);
  }
  b.box(0,.46,B+.02,w*1.8,.16,.16,TRIM);b.box(0,.46,B+.105,.52,.115,.02,PLATE_REAR,'Z');
  if(near)b.box(0,1.75,B+.005,.014,1.9,.006,SEAM,'Z');
  // The lamps over the cab: blue, unlit.
  b.soft(0,v.H+.07,F+2.12,1.5,.14,.3,BLUE_LAMP,.06,near?4:1);
  for(const s of [-1,1])b.soft(s*(w-.2),k.height-.12,start+.03,.3,.13,.16,BLUE_LAMP,.04,near?3:1);
  return done(b,v.axle,v.wheel,.2,w-.03,detail,lampsAt({tail:[w-.1,1.32,B+.055,.13,.3],head:[v.half-.3,lampY,F-.035,.26,.13],side:[v.half+.02,v.nose-.12,F+.86],rear:[w-.1,1.6,B+.055]}));
}

function fireEngine(detail:Detail):WorkShape{
  const k=WORK['fire-engine'],b=new Builder(),F=-k.halfLength,B=k.halfLength,w=k.halfWidth,near=detail==='near',red=body('#b3130f'),yellow:Paint={c:hex('#f0d516'),shine:.6},shutter:Paint={c:[.6,.61,.63],shine:.4};
  const wheel=.49,front=F+1.4,rear=B-2.15,len=3.25,H=2.85,y0=.98,row=.24,step=.62,chk=chequers(F,step,y0,row,2,yellow,red),f=F+len+.06;
  const band=(c:Cell)=>c.part==='side'&&c.y>y0&&c.y<y0+2*row?chk(c.z,c.y):null;
  const {lampY}=cab(b,{F,len,half:1.22,H,axle:front,wheel,crew:true,sill:1.55},red,detail,{band,rows:[y0,y0+row,y0+2*row],columns:every(F+step*2,step,F+len-.1)});
  chassis(b,{from:f-.3,to:B,half:w,axles:[rear],wheel,deck:.95,detail,guards:false});
  boxBody(b,{F:f,B,half:w,low:.7,high:2.72,paint:red,edge:red,detail,round:.05,rows:[y0,y0+row,y0+2*row,1.56,2.45],columns:[...every(F+step*6,step,B-.12),f+.18,f+1.42,f+1.56,f+2.85,f+3].filter((z,i,a)=>z>f+.12&&z<B-.12&&!a.some((q,j)=>j<i&&Math.abs(q-z)<.02)),
    cell:c=>{
      const p=band(c);if(p)return p;
      // Roller shutters over the lockers.
      if(c.part==='side'&&c.y>1.56&&c.y<2.45&&(c.z>f+.18&&c.z<f+1.42||c.z>f+1.56&&c.z<f+2.85||c.z>f+3&&c.z<B-.12))return shutter;
      if(c.part==='back'&&c.y>1.02&&c.y<2.45&&Math.abs(c.x)<.75)return shutter;
      return null;
    }});
  for(const s of [-1,1]){
    const r=wheel+.12,m=near?12:6;for(let i=0;i<m;i++){const t=Math.PI*i/m,u=Math.PI*(i+1)/m,at=(a:number):V3=>[s*(w+.006),wheel+Math.sin(a)*r,rear-Math.cos(a)*r],c:V3=[s*(w+.006),wheel,rear];if(s>0)b.tri(c,at(t),at(u),DARK);else b.tri(c,at(u),at(t),DARK)}
    if(near){
      for(const [a,c] of [[f+.18,f+1.42],[f+1.56,f+2.85],[f+3,B-.12]] as const){for(const y of range(1.62,2.4,.1))b.box(s*(w+.002),y,(a+c)/2,.006,.012,c-a,SEAM,s>0?'X':'x');b.box(s*(w+.012),1.6,(a+c)/2,.03,.035,c-a-.1,STEEL)}
      for(let i=0;i<8;i++){const y=.85+i*.2,x0=s*(w-.42),x1=s*(w-.03),z=B+.006,q:[V3,V3,V3,V3]=[[x0,y,z],[x1,y-.1,z],[x1,y+.1,z],[x0,y+.2,z]],p=i%2?yellow:red;if(s>0)b.quad(q[0],q[1],q[2],q[3],p);else b.quad(q[3],q[2],q[1],q[0],p)}
      b.bar([s*(w-.08),2.8,f+.1],[s*(w-.08),2.8,B-.1],.022,STEEL,5);
    }
    if(near&&s>0)for(const y of range(1.1,2.4,.1))b.box(0,y,B+.004,1.44,.012,.008,SEAM,'Z');
    b.soft(s*(w-.16),2.79,B-.12,.22,.15,.2,BLUE_LAMP,.05,near?3:1);
  }
  // The ladder along the roof, and the lamps over the cab: blue, unlit.
  for(const x of [-.05,.45])b.box(x,3.02,(f+B)/2-.5,.05,.1,B-f+1.1,ALLOY);
  for(const z of near?range(f-.9,B-.2,.32):[])b.bar([-.05,3.02,z],[.45,3.02,z],.016,ALLOY,4);
  for(const z of [f+.4,B-.7])b.box(.2,2.85,z,.8,.28,.06,FRAME);
  b.soft(0,H+.08,F+.95,1.9,.16,.32,BLUE_LAMP,.06,near?4:1);
  return done(b,[front,rear],wheel,.28,w-.04,detail,lorryLamps(w,F,B,lampY,1.22),{twin:true,hub:true});
}

/** A working vehicle's shape; `look`: which of its colours and lettering. (The police car is a car with markings: workVehicles.ts.) */
export function workShape(id:Exclude<WorkId,'police-car'>,look:number,detail:Detail):WorkShape{
  switch(id){
    case 'van-small':case 'van-medium':case 'van-large':return van(id,look,detail);
    case 'lorry-box':case 'lorry-rigid':return boxLorry(id,look,detail);
    case 'lorry-tipper':return tipper(look,detail);
    case 'lorry-refuse':return refuse(look,detail);
    case 'ambulance':return ambulance(detail);
    case 'fire-engine':return fireEngine(detail);
  }
}
/** How many looks a kind comes in. */
export const looksOf=(id:WorkId)=>id.startsWith('van-')?VAN_LOOKS.length:id==='lorry-refuse'?2:id.startsWith('lorry-')?LORRY_LOOKS.length:1;

/** A police car's markings, laid on a car's own painted body: `body` its triangles (three points each, nine numbers), `roof`
 * how high its roof is. Blue and yellow chequers along the sides, red and yellow across the back, a lamp bar, unlit. */
export function policeMarks(body:ArrayLike<number>,roof:number,bar=true):Geometry{
  const b=new Builder(),blue:Paint={c:hex('#0c3fa8'),shine:.6},yellow:Paint={c:hex('#e2e61e'),shine:.6},OUT=.005;
  const cut=(poly:V3[],axis:0|1|2,at:number,keep:1|-1):V3[]=>poly.flatMap((p,i)=>{
    const q=poly[(i+1)%poly.length]!,a=(p[axis]-at)*keep,c=(q[axis]-at)*keep,out:V3[]=a>=0?[p]:[];
    if(a>=0!==c>=0){const t=a/(a-c);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t])}
    return out;
  });
  const lay=(tri:V3[],n:V3,along:0|2,step:number,y0:number,row:number,rows:number,one:Paint,two:Paint)=>{
    const lo=Math.min(...tri.map(p=>p[along])),hi=Math.max(...tri.map(p=>p[along])),yl=Math.min(...tri.map(p=>p[1])),yh=Math.max(...tri.map(p=>p[1]));
    for(let j=0;j<rows;j++){
      const a=y0+j*row;if(yh<=a||yl>=a+row)continue;
      const strip=cut(cut(tri,1,a,1),1,a+row,-1);
      for(let i=Math.floor(lo/step);i*step<hi;i++){
        const p=cut(cut(strip,along,i*step,1),along,(i+1)*step,-1).map(q=>[q[0]+n[0]*OUT,q[1]+n[1]*OUT,q[2]+n[2]*OUT] as V3);
        for(let k=1;k<p.length-1;k++)b.tri(p[0]!,p[k]!,p[k+1]!,(i+j)%2===0?one:two);
      }
    }
  };
  const side=roof*.36,row=roof*.115;
  let back=-Infinity;for(let i=2;i<body.length;i+=3)back=Math.max(back,body[i]!);
  for(let t=0;t+8<body.length;t+=9){
    const p=[0,3,6].map(k=>[body[t+k]!,body[t+k+1]!,body[t+k+2]!] as V3) as [V3,V3,V3],[q,r,s]=p;
    const e=[r[0]-q[0],r[1]-q[1],r[2]-q[2]],f=[s[0]-q[0],s[1]-q[1],s[2]-q[2]],m=[e[1]!*f[2]!-e[2]!*f[1]!,e[2]!*f[0]!-e[0]!*f[2]!,e[0]!*f[1]!-e[1]!*f[0]!],l=Math.hypot(...m);
    if(l<1e-9)continue;
    let n:V3=[m[0]!/l,m[1]!/l,m[2]!/l],tri:V3[]=p;
    // (Facing out, whichever way its triangle was wound.)
    const x=(q[0]+r[0]+s[0])/3,z=(q[2]+r[2]+s[2])/3;
    if(Math.abs(n[0])>.6){if(n[0]*x<0){n=n.map(v=>-v) as V3;tri=[q,s,r]}lay(tri,n,2,.5,side,row,2,blue,yellow)}
    else if(Math.abs(n[2])>.6&&z>back-.7){if(n[2]<0){n=n.map(v=>-v) as V3;tri=[q,s,r]}lay(tri,n,0,.17,roof*.44,row*.9,2,RED,yellow)}
  }
  if(bar){b.soft(0,roof+.075,.12,1.12,.1,.26,BLUE_LAMP,.05,4);for(const s of [-1,1])b.box(s*.38,roof+.015,.12,.1,.05,.18,TRIM)}
  return b.finish();
}

/** The parked vans' shapes, to bake among the parked cars: plain ones (those have no picture to take lettering from). */
const parked=new Map<string,Geometry>();
export function parkedShape(as:'van-small'|'van-medium',look:number):Geometry{
  const plain=VAN_LOOKS.findIndex(l=>l.sign===undefined&&l.colour===VAN_LOOKS[look%VAN_LOOKS.length]!.colour),key=`${as}-${plain}`;
  let g=parked.get(key);
  if(!g){g=workShape(as,plain,'parked').body;parked.set(key,g)}
  return g;
}
