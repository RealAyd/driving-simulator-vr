import {Color3,DynamicTexture,Mesh,StandardMaterial,Texture,TransformNode,VertexData,type Scene} from '../../engine/babylon';
import type {Location,Vec2} from '../../contracts';
import {packed} from '../packed';
import {mapWorldUVs,texture} from '../surfaces';
import {VERGE,laneBanks,laneGates,type BankPoint,type BankRun} from './banks';
import {TAPER,laneWay,type LaneWay} from './way';

/**
 * A country lane's banks as drawn (banks.ts says where): earth and grass up to the hedge, the hedge above it, its top ragged
 * against the sky; the tarmac of the passing places, field gates, and mud. One mesh a material for each square of ground, so that
 * those out of sight cost nothing; the materials are shared.
 */

/** The banks in one square of this many metres are one mesh a material; each run of bank is shared out in pieces of so many points (15 m). */
const CELL=90,PIECE=10;
/** Metres of hedge one picture covers. */
const LEAVES=1.7;

type RGB=readonly [number,number,number];
class Faces{
  readonly p:number[]=[];readonly n:number[]=[];readonly uv:number[]=[];readonly c:number[]=[];readonly i:number[]=[];
  point(x:number,y:number,z:number,u:number,v:number,c:RGB):number{this.p.push(x,y,z);this.uv.push(u,v);this.c.push(c[0],c[1],c[2],1);return this.p.length/3-1}
  quad(a:number,b:number,c:number,d:number,flip:boolean){if(flip)this.i.push(a,c,b,a,d,c);else this.i.push(a,b,c,a,c,d)}
  mesh(name:string,scene:Scene,parent:TransformNode,material:StandardMaterial,normals?:number[]):Mesh|null{
    if(!this.i.length)return null;
    const m=new Mesh(name,scene),d=new VertexData(),n:number[]=normals??[];
    if(!normals)VertexData.ComputeNormals(this.p,this.i,n);
    d.positions=this.p;d.indices=this.i;d.normals=n;d.uvs=this.uv;d.colors=this.c;
    packed(d).applyToMesh(m);
    m.material=material;m.parent=parent;m.isPickable=false;m.hasVertexAlpha=false;m.freezeWorldMatrix();
    return m;
  }
}

/** The same rough number for the same place. */
const rough=(a:number,b:number,c:number)=>{const s=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-Math.floor(s)};

interface Section{u:number;y:(p:BankPoint)=>number;c:RGB;/** How ragged (metres). */r:number}
const EARTH:RGB=[.62,.5,.37],GRASS:RGB=[.74,.8,.55],DEEP:RGB=[.5,.55,.48],LIT:RGB=[1,1,1];
const BANK_SECTION:readonly Section[]=[
  {u:-VERGE-.05,y:()=>.004,c:[.66,.6,.46],r:0},{u:0,y:()=>.05,c:EARTH,r:.03},{u:.14,y:p=>p.bank*.42,c:EARTH,r:.06},{u:.3,y:p=>p.bank*.8,c:GRASS,r:.07},{u:.62,y:p=>p.bank,c:GRASS,r:.05}];
const HEDGE_SECTION:readonly Section[]=[
  {u:.5,y:p=>p.bank-.12,c:DEEP,r:.04},{u:.2,y:p=>p.bank+(p.top-p.bank)*.2,c:[.68,.72,.64],r:.12},{u:.1,y:p=>p.bank+(p.top-p.bank)*.5,c:[.86,.88,.82],r:.14},{u:.2,y:p=>p.bank+(p.top-p.bank)*.82,c:LIT,r:.13},
  {u:.55,y:p=>p.top,c:LIT,r:.12},{u:1.25,y:p=>p.top-.04,c:LIT,r:.12},{u:1.75,y:p=>p.bank+(p.top-p.bank)*.55,c:[.8,.82,.76],r:.1},{u:1.85,y:()=>-.05,c:DEEP,r:0}];

function strip(f:Faces,run:BankRun,from:number,to:number,section:readonly Section[],repeat:number){
  const rows:number[][]=[];
  for(let k=from;k<=to;k++){
    const p=run.points[k]!,last=run.points.length-1;
    // (Rounded down at its ends, as a bank is at a gateway.)
    const e=Math.min(1,.62+.38*Math.min(k,last-k)/1.5),q={...p,bank:p.bank*e,top:p.top*e};
    let v=0,before:{u:number;y:number}|null=null;
    rows.push(section.map((s,j)=>{
      const wob=(rough(Math.round(p.at.x*10),Math.round(p.at.z*10),j)-.5)*2*s.r,u=s.u+wob,y=s.y(q)+wob*.8;
      if(before)v+=Math.hypot(u-before.u,y-before.y);
      before={u,y};
      return f.point(p.at.x+p.out.x*u,y,p.at.z+p.out.z*u,p.along/repeat,v/repeat,s.c);
    }));
  }
  for(let k=1;k<rows.length;k++)for(let j=1;j<section.length;j++)f.quad(rows[k-1]![j-1]!,rows[k]![j-1]!,rows[k]![j]!,rows[k-1]![j]!,run.side<0);
  // Its ends closed.
  for(const [at,flip] of [[from,false],[to,true]] as const)if(at===0||at===run.points.length-1){
    // (Its own corners: the picture laid across it, not drawn out to one point.)
    const p=run.points[at]!,row=rows[at-from]!.map(i=>{const x=f.p[i*3]!,y=f.p[i*3+1]!,z=f.p[i*3+2]!;return f.point(x,y,z,((x-p.at.x)*p.out.x+(z-p.at.z)*p.out.z)/repeat,y/repeat,[.72,.76,.68])});
    for(let j=1;j+1<row.length;j++)if(flip===(run.side<0))f.i.push(row[0]!,row[j+1]!,row[j]!);else f.i.push(row[0]!,row[j]!,row[j+1]!);
  }
}

/** Shoots above the hedge (and some at the foot of it, on the bank's shoulder): pictures of leaves standing along its top and leaning out of its face, seen through between them. */
function shoots(f:Faces,normals:number[],run:BankRun,from:number,to:number){
  for(let k=from;k<to;k++){
    const a=run.points[k]!,b=run.points[k+1]!;
    // (None where the hedge is rounded down at its end.)
    if(k<2||k>run.points.length-4)continue;
    for(let n=0;n<6;n++){
      const t=(n+rough(k,n,a.at.x))/6,r=rough(a.at.z,k,n),face=n%2===1,low=n===5;
      const x=a.at.x+(b.at.x-a.at.x)*t,z=a.at.z+(b.at.z-a.at.z)*t,top=a.top+(b.top-a.top)*t,bank=a.bank+(b.bank-a.bank)*t;
      const wide=.6+r*.6,tall=(.4+rough(n,a.at.x,k)**2*.5)*(face?.8:1),u=face?.14:.25+r*.9,y=face?bank+(top-bank)*(.05+r*.7):top-.2;
      // Turned a little each its own way.
      const l=Math.hypot(b.at.x-a.at.x,b.at.z-a.at.z)||1,turn=(r-.5)*1.5,dx=(b.at.x-a.at.x)/l,dz=(b.at.z-a.at.z)/l,cx=dx*Math.cos(turn)-dz*Math.sin(turn),cz=dx*Math.sin(turn)+dz*Math.cos(turn);
      const ox=x+a.out.x*u,oz=z+a.out.z*u,lean=face?-.16:-.05,c:RGB=low?[.95,1,.72]:face?[.8,.83,.76]:LIT,cell=Math.floor(rough(k,a.at.z,n)*4)/4;
      const at=(s:number,h:number)=>f.point(ox+cx*wide/2*s+a.out.x*lean*h,(low?bank*.72:y)+(low?tall*.55:tall)*h,oz+cz*wide/2*s+a.out.z*lean*h,cell+(s+1)/2*.25,h,c);
      const q=[at(-1,0),at(1,0),at(1,1),at(-1,1)];
      for(let m=0;m<4;m++)normals.push(-a.out.x*.5,.86,-a.out.z*.5);
      f.i.push(q[0]!,q[1]!,q[2]!,q[0]!,q[2]!,q[3]!);
    }
  }
}

function random(seed:number){let s=seed;return ()=>(s=(s*16807)%2147483647)/2147483647}
/** A leaf: a pointed oval. */
function leaf(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,turn:number,colour:string){
  ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.fillStyle=colour;ctx.beginPath();ctx.moveTo(-r,0);ctx.quadraticCurveTo(0,-r*.62,r,0);ctx.quadraticCurveTo(0,r*.62,-r,0);ctx.fill();ctx.restore();
}
const green=(rand:()=>number,light:number)=>{const h=78+rand()*34,s=24+rand()*22;return `hsl(${h},${s}%,${light}%)`};
function hedgeTexture(scene:Scene):DynamicTexture{
  const N=512,tex=new DynamicTexture('lane-hedge',{width:N,height:N},scene,true),ctx=tex.getContext() as unknown as CanvasRenderingContext2D,rand=random(4711);
  ctx.fillStyle='#1d2716';ctx.fillRect(0,0,N,N);
  // Dark leaves behind, lighter ones on top; drawn over the edges too, so that it repeats with no seam.
  for(const [n,light,size] of [[1500,13,11],[1700,20,10],[1500,28,9],[520,37,8]] as const)for(let k=0;k<n;k++){
    const x=rand()*N,y=rand()*N,r=size*(.6+rand()*.7),t=rand()*Math.PI,c=green(rand,light*(.8+rand()*.4));
    for(const ox of [0,N,-N])for(const oy of [0,N,-N])if(x+ox>-20&&x+ox<N+20&&y+oy>-20&&y+oy<N+20)leaf(ctx,x+ox,y+oy,r,t,c);
  }
  tex.update(true);tex.wrapU=tex.wrapV=Texture.WRAP_ADDRESSMODE;tex.anisotropicFilteringLevel=8;
  return tex;
}
function shootTexture(scene:Scene):DynamicTexture{
  const N=128,tex=new DynamicTexture('lane-shoots',{width:N*4,height:N},scene,true),ctx=tex.getContext() as unknown as CanvasRenderingContext2D,rand=random(99);
  ctx.clearRect(0,0,N*4,N);
  for(let cell=0;cell<4;cell++){
    ctx.save();ctx.beginPath();ctx.rect(cell*N+1,0,N-2,N);ctx.clip();
    // Arching stems, leafy low down and thinning to their tips; a thick of leaves at the foot, so that they rise out of the hedge.
    for(let k=0;k<9;k++){
      const x0=cell*N+N*(.22+rand()*.56),lean=(rand()-.5)*1.5,tall=N*(.35+rand()*rand()*.62),bend=(d:number)=>x0+lean*d*d/tall*.55;
      ctx.strokeStyle='#39401f';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x0,N);for(let d=0;d<=tall;d+=6)ctx.lineTo(bend(d),N-d);ctx.stroke();
      for(let d=0;d<tall;d+=3.4)leaf(ctx,bend(d)+(rand()-.5)*13*(1.1-d/tall),N-d+(rand()-.5)*5,(4+rand()*4)*(1.15-.5*d/tall),rand()*Math.PI*2,green(rand,17+rand()*19));
    }
    for(let k=0;k<120;k++){const u=rand()+rand()-1;leaf(ctx,cell*N+N*(.5+u*.46),N-rand()*rand()*N*.42*(1-u*u),5+rand()*4,rand()*6.3,green(rand,14+rand()*18))}
    ctx.restore();
  }
  tex.update(true);tex.hasAlpha=true;tex.wrapU=tex.wrapV=Texture.CLAMP_ADDRESSMODE;
  return tex;
}
function mudTexture(scene:Scene):DynamicTexture{
  const N=256,tex=new DynamicTexture('lane-mud',{width:N,height:N},scene,true),ctx=tex.getContext() as unknown as CanvasRenderingContext2D,rand=random(31);
  ctx.clearRect(0,0,N,N);
  // Two wheel tracks of it, clods between, thinning out to both ends.
  for(let k=0;k<2600;k++){
    const track=rand()<.75,x=track?N*((rand()<.5?.26:.74)+(rand()+rand()-1)*.15):rand()*N,y=rand()*N,end=Math.sin(Math.PI*y/N);
    if(rand()>end*1.25)continue;
    {const d=rand();ctx.fillStyle=`rgba(${50+d*24},${41+d*19},${29+d*14},${.35+rand()*.5})`}
    ctx.beginPath();ctx.ellipse(x,y,1.5+rand()*(track?8:4),1.5+rand()*6,rand()*3,0,7);ctx.fill();
  }
  tex.update(true);tex.hasAlpha=true;tex.wrapU=tex.wrapV=Texture.CLAMP_ADDRESSMODE;
  return tex;
}

/** Moss and grit down the middle, where no wheel goes. */
function mossTexture(scene:Scene):DynamicTexture{
  const N=256,tex=new DynamicTexture('lane-moss',{width:N,height:N*2},scene,true),ctx=tex.getContext() as unknown as CanvasRenderingContext2D,rand=random(77);
  ctx.clearRect(0,0,N,N*2);
  for(let k=0;k<2600;k++){
    const x=N*(.5+(rand()+rand()+rand()-1.5)*.5),y=rand()*N*2,r=1+rand()*4,g=rand();
    ctx.fillStyle=`rgba(${58+g*34},${62+g*34},${38+g*22},${.16+rand()*.34})`;
    for(const oy of [0,N*2,-N*2]){ctx.beginPath();ctx.ellipse(x,y+oy,r,r*(1+rand()),rand()*3,0,7);ctx.fill()}
  }
  tex.update(true);tex.hasAlpha=true;tex.wrapU=Texture.CLAMP_ADDRESSMODE;tex.wrapV=Texture.WRAP_ADDRESSMODE;tex.anisotropicFilteringLevel=8;
  return tex;
}

function material(scene:Scene,name:string,diffuse:Color3):StandardMaterial{
  const m=new StandardMaterial(name,scene);m.diffuseColor=diffuse;m.specularColor=new Color3(.02,.02,.02);return m;
}

/** A flat piece over the road between two lines along the way. */
function floor(f:Faces,way:LaneWay,from:number,to:number,left:(s:number)=>number,right:(s:number)=>number,y:number,repeat=to-from){
  const n=Math.max(1,Math.ceil((to-from)/1));let was:[number,number]|null=null;
  for(let k=0;k<=n;k++){
    const s=from+(to-from)*k/n,a=way.point(s,left(s)),b=way.point(s,right(s)),row:[number,number]=[f.point(a.x,y,a.z,0,(s-from)/repeat,LIT),f.point(b.x,y,b.z,1,(s-from)/repeat,LIT)];
    if(was)f.quad(was[0],was[1],row[1],row[0],false);
    was=row;
  }
}
const up=(f:Faces)=>f.p.map((_,i)=>i%3===1?1:0);

function gate(f:Faces,a:Vec2,b:Vec2){
  const l=Math.hypot(b.x-a.x,b.z-a.z)||1,d={x:(b.x-a.x)/l,z:(b.z-a.z)/l},o={x:-d.z,z:d.x};
  const box=(from:number,to:number,y0:number,y1:number,thick:number,c:RGB)=>{
    const at=(s:number,y:number,t:number)=>f.point(a.x+d.x*s+o.x*t,y,a.z+d.z*s+o.z*t,0,0,c);
    // (Each face its own corners: flat sides.)
    for(const [p,q,r,s] of [[[from,y0,-thick],[to,y0,-thick],[to,y1,-thick],[from,y1,-thick]],[[to,y0,thick],[from,y0,thick],[from,y1,thick],[to,y1,thick]],[[from,y1,-thick],[to,y1,-thick],[to,y1,thick],[from,y1,thick]],
      [[from,y0,thick],[from,y0,-thick],[from,y1,-thick],[from,y1,thick]],[[to,y0,-thick],[to,y0,thick],[to,y1,thick],[to,y1,-thick]]] as Array<Array<[number,number,number]>>){
      const i=[p,q,r,s].map(v=>at(...v!));f.quad(i[0]!,i[1]!,i[2]!,i[3]!,false);
    }
  };
  const POST:RGB=[.42,.36,.28],BAR:RGB=[.6,.62,.63];
  box(-.1,.12,-.05,1.45,.1,POST);box(l-.12,l+.1,-.05,1.45,.1,POST);
  for(const y of [.25,.45,.66,.88,1.1])box(.18,l-.18,y,y+.05,.022,BAR);
  for(const s of [.18,l/2-.02,l-.22])box(s,s+.05,.25,1.15,.024,BAR);
}

export interface BuiltLane{root:TransformNode;dispose():void}
/** A place's lane, drawn (null: it has none). */
export function buildLane(scene:Scene,location:Location,parent:TransformNode):BuiltLane|null{
  const way=laneWay(location);
  if(!way)return null;
  const root=new TransformNode('lane',scene);root.parent=parent;
  const earth=material(scene,'lane-bank',new Color3(1,1,1)),hedge=material(scene,'lane-hedge',new Color3(1,1,1)),leaves=material(scene,'lane-shoots',new Color3(1,1,1)),tarmac=material(scene,'lane-tarmac',new Color3(.24,.25,.27)),mud=material(scene,'lane-mud',new Color3(1,1,1)),timber=material(scene,'lane-gate',new Color3(1,1,1)),moss=material(scene,'lane-moss',new Color3(1,1,1));
  texture(earth,'grass');texture(tarmac,'asphalt');
  hedge.diffuseTexture=hedgeTexture(scene);
  leaves.diffuseTexture=shootTexture(scene);leaves.useAlphaFromDiffuseTexture=true;leaves.backFaceCulling=false;leaves.transparencyMode=1;leaves.alphaCutOff=.45;
  moss.diffuseTexture=mossTexture(scene);moss.useAlphaFromDiffuseTexture=true;moss.zOffset=-1;moss.zOffsetUnits=-3;
  mud.diffuseTexture=mudTexture(scene);mud.useAlphaFromDiffuseTexture=true;mud.zOffset=-1;mud.zOffsetUnits=-4;
  timber.backFaceCulling=tarmac.backFaceCulling=mud.backFaceCulling=moss.backFaceCulling=false;earth.backFaceCulling=hedge.backFaceCulling=false;
  const cells=new Map<string,{e:Faces;h:Faces;s:Faces;n:number[]}>();
  for(const run of laneBanks(location))for(let k=0;k+1<run.points.length;k+=PIECE){
    const to=Math.min(run.points.length-1,k+PIECE),at=run.points[(k+to)>>1]!.at,key=`${Math.floor(at.x/CELL)},${Math.floor(at.z/CELL)}`;
    let c=cells.get(key);
    if(!c)cells.set(key,c={e:new Faces(),h:new Faces(),s:new Faces(),n:[]});
    strip(c.e,run,k,to,BANK_SECTION,1.4);strip(c.h,run,k,to,HEDGE_SECTION,LEAVES);shoots(c.s,c.n,run,k,to);
  }
  for(const [key,c] of cells){c.e.mesh(`lane-bank-${key}`,scene,root,earth);c.h.mesh(`lane-hedge-${key}`,scene,root,hedge);c.s.mesh(`lane-shoots-${key}`,scene,root,leaves,c.n)}
  const wide=new Faces();
  for(const p of location.lane!.places){
    const from=p.at-p.length/2-TAPER,to=p.at+p.length/2+TAPER,edge=(s:number)=>way.edge(s,p.side)+.02;
    if(p.side==='left')floor(wide,way,from,to,s=>-edge(s),()=>-way.half+.1,.003);else floor(wide,way,from,to,()=>way.half-.1,edge,.003);
  }
  for(const g of location.lane!.gates)if(g.open){const sign=g.side==='left'?-1:1,near=sign*(way.half-.1),far=sign*(way.half+7);floor(wide,way,g.at-g.width/2+.3,g.at+g.width/2-.3,()=>Math.min(near,far),()=>Math.max(near,far),.003)}
  const t=wide.mesh('lane-places',scene,root,tarmac,up(wide));
  if(t)mapWorldUVs(t,'asphalt');
  for(let from=0;from<way.length;from+=120){const g=new Faces();floor(g,way,from,Math.min(way.length,from+120),()=>-.62,()=>.62,.005,2.5);g.mesh(`lane-moss-${from}`,scene,root,moss,up(g))}
  const m=new Faces();
  for(const q of location.lane!.mud)floor(m,way,q.at-q.length/2,q.at+q.length/2,()=>-way.half+.1,()=>way.half-.1,.006);
  m.mesh('lane-mud',scene,root,mud,up(m));
  const g=new Faces();
  for(const q of laneGates(location))if(!q.open)gate(g,q.a,q.b);
  g.mesh('lane-gates',scene,root,timber);
  return {root,dispose(){root.dispose(false,true)}};
}
