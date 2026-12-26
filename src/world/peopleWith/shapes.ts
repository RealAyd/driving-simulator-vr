import {Mesh,VertexData,type Scene} from '../../engine/babylon';
import {CHAIR,PRAM,type V3} from './things';
import {add,cross,mul,sub,unit} from './rig';

type RGB=readonly [number,number,number];

/** Triangles with a colour and a normal at each corner. */
export class Shape{
  readonly positions:number[]=[];readonly normals:number[]=[];readonly colours:number[]=[];readonly indices:number[]=[];
  private corner(p:V3,n:V3,c:RGB):number{this.positions.push(...p);this.normals.push(...n);this.colours.push(c[0],c[1],c[2],1);return this.positions.length/3-1}
  get triangles(){return this.indices.length/3}

  /** A tube along points, round, its ends closed. */
  tube(path:readonly V3[],r:number,c:RGB,sides=6,closed=false):this{
    const rings=path.map((p,i)=>{
      const a=path[closed?(i+path.length-1)%path.length:Math.max(0,i-1)]!,b=path[closed?(i+1)%path.length:Math.min(path.length-1,i+1)]!,d=unit(sub(b,a));
      const u=unit(cross(d,Math.abs(d[1])>.9?[0,0,1]:[0,1,0])),v=cross(u,d);
      return Array.from({length:sides},(_,k)=>{const t=k/sides*Math.PI*2,n=add(mul(u,Math.cos(t)),mul(v,Math.sin(t)));return this.corner(add(p,mul(n,r)),n,c)});
    });
    const n=closed?rings.length:rings.length-1;
    for(let i=0;i<n;i++)for(let k=0;k<sides;k++){const a=rings[i]!,b=rings[(i+1)%rings.length]!,l=(k+1)%sides;this.indices.push(a[k]!,b[k]!,b[l]!,a[k]!,b[l]!,a[l]!)}
    if(!closed)for(const [i,s] of [[0,-1],[path.length-1,1]] as const){
      const d=unit(mul(sub(path[Math.max(1,i)]!,path[Math.max(1,i)-1]!),s)),m=this.corner(path[i]!,d,c),ring=rings[i]!.map(k=>this.corner(this.positions.slice(k*3,k*3+3) as V3,d,c));
      for(let k=0;k<sides;k++){const l=(k+1)%sides;if(s>0)this.indices.push(m,ring[l]!,ring[k]!);else this.indices.push(m,ring[k]!,ring[l]!)}
    }
    return this;
  }
  box(at:V3,size:V3,c:RGB):this{
    for(const axis of [0,1,2])for(const s of [-1,1]){
      const n:V3=[0,0,0],u:V3=[0,0,0],v:V3=[0,0,0];n[axis]=s;u[(axis+1)%3]=size[(axis+1)%3]!/2;v[(axis+2)%3]=size[(axis+2)%3]!/2*s;
      const m=add(at,mul(n,size[axis]!/2)),q=[sub(sub(m,u),v),sub(add(m,u),v),add(add(m,u),v),add(sub(m,u),v)].map(p=>this.corner(p,n,c));
      this.indices.push(q[0]!,q[1]!,q[2]!,q[0]!,q[2]!,q[3]!);
    }
    return this;
  }
  /** A smooth sheet through a grid of points (`rows` along it, `cols` across), seen from both sides if `both`; `c`: its colour, by place. */
  sheet(rows:number,cols:number,at:(i:number,j:number)=>V3,c:RGB|((i:number,j:number)=>RGB),both=false,inside=c):this{
    const grid=Array.from({length:rows+1},(_,i)=>Array.from({length:cols+1},(_,j)=>at(i/rows,j/cols))),e=1e-3;
    const normal=(i:number,j:number)=>{const s=i/rows,t=j/cols;return unit(cross(sub(at(Math.min(1,s+e),t),at(Math.max(0,s-e),t)),sub(at(s,Math.min(1,t+e)),at(s,Math.max(0,t-e)))))};
    for(const side of both?[1,-1]:[1]){
      const col=side>0?c:inside,of=(i:number,j:number)=>typeof col==='function'?col(i/rows,j/cols):col;
      const k=grid.map((r,i)=>r.map((p,j)=>this.corner(both&&side<0?add(p,mul(normal(i,j),-.004)):p,mul(normal(i,j),side),of(i,j))));
      for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const [a,b,d,f]=[k[i]![j]!,k[i+1]![j]!,k[i+1]![j+1]!,k[i]![j+1]!];if(side>0)this.indices.push(a,b,d,a,d,f);else this.indices.push(a,d,b,a,f,d)}
    }
    return this;
  }
  mesh(name:string,scene:Scene,updatable=false):Mesh{
    const m=new Mesh(name,scene),d=new VertexData();
    // (Wound as glTF's are, the other way from Babylon's own.)
    d.positions=this.positions;d.normals=this.normals;d.colors=this.colours;d.indices=this.indices;d.applyToMesh(m,updatable);m.isPickable=false;m.hasVertexAlpha=false;return m;
  }
}

const FRAME:RGB=[.2,.21,.23],GRIP:RGB=[.09,.09,.1],TYRE:RGB=[.1,.1,.105],METAL:RGB=[.6,.62,.65],SEAT:RGB=[.12,.13,.15];
/** The prams' cloth: quiet colours, none that a mirror check looks for. */
export const CLOTHS:readonly RGB[]=[[.15,.2,.31],[.33,.37,.31],[.2,.2,.23],[.52,.46,.37]];

/** The pram: a carrycot with its hood up and its apron on, on a folding frame. Its middle: between the back wheels, on the ground. `plain`: the light one, for far off. */
export function pramShape(cloth:RGB,plain=false):Shape{
  const s=new Shape(),{handle:h,back:b,front:f}=PRAM,n=plain?3:6,dark:RGB=[cloth[0]*.55,cloth[1]*.55,cloth[2]*.55];
  // The frame: from the handle down to the front wheels, and the back legs.
  for(const x of [-1,1] as const){
    s.tube([[x*h.half,h.y,h.z],[x*(h.half+.005),h.y-.07,h.z+.045],[x*.255,.62,.06],[x*f.x,.2,f.z-.02],[x*f.x,f.r,f.z]],.012,FRAME,n);
    s.tube([[x*.255,.62,.06],[x*(b.x-.03),b.r,0]],.012,FRAME,n);
  }
  s.tube([[-b.x,b.r,0],[b.x,b.r,0]],.009,METAL,plain?3:5);
  s.tube([[-f.x,.2,f.z-.02],[f.x,.2,f.z-.02]],.009,FRAME,plain?3:5);
  // The handle: a padded bar.
  s.tube([[-h.half,h.y,h.z],[-h.half*.5,h.y,h.z-.012],[h.half*.5,h.y,h.z-.012],[h.half,h.y,h.z]],.016,GRIP,plain?4:8);
  // The basket under it.
  const lay=(i:number,j:number,y0:number,y1:number):V3=>{const t=j*Math.PI*2;return [Math.sin(t)*.2*(.86+.14*i),y0+(y1-y0)*i,.24+Math.cos(t)*.24*(.86+.14*i)]};
  s.sheet(1,plain?6:12,(i,j)=>lay(i,j,.22,.37),[.16,.16,.18],true);
  s.sheet(1,plain?6:12,(i,j)=>{const t=j*Math.PI*2;return [Math.sin(t)*.17*(1-i),.22,.24+Math.cos(t)*.2*(1-i)]},[.14,.14,.16],true);
  // The carrycot: rounded ends, narrower at the bottom.
  const z0=-.1,z1=.68,mid=(z0+z1)/2,half=(z1-z0)/2,wide=.2,rim=.79,low=.55,cols=plain?10:24;
  const round=(j:number,k:number):[number,number]=>{const t=j*Math.PI*2,c=Math.cos(t),q=Math.sin(t),p=.55;return [Math.sign(q)*Math.abs(q)**p*wide*k,mid+Math.sign(c)*Math.abs(c)**p*half*k]};
  const wall=(i:number)=>.8+.2*Math.sin(i*Math.PI/2);
  s.sheet(plain?2:4,cols,(i,j)=>{const [x,z]=round(j,wall(i));return [x,low+(rim-low)*i,z]},(i)=>i>.95?dark:cloth);
  s.sheet(1,cols,(i,j)=>{const [x,z]=round(j,.8*i+.001);return [x,low,z]},dark);
  // Its apron: drawn over it, a little domed, as far as the hood.
  const at=.36;
  s.sheet(plain?3:6,plain?4:8,(i,j)=>{
    const z=z0+.004+(at-z0)*i,x=(j-.5)*2,near=Math.max(0,1-Math.abs((z-mid)/half)**(1/.55*2/2))**(.55),w=wide*1.015*Math.max(.18,near);
    return [x*w,rim+.005+.055*(1-x*x)*Math.sin(Math.min(1,i*2.2)*Math.PI/2),z];
  },(i)=>i<.12?dark:cloth);
  // The hood: ribbed cloth from the sides over the top, at the far end; its lining dark, open towards whoever pushes it.
  const ribs=plain?3:7,over=plain?6:12,tall=.31;
  s.sheet(ribs,over,(i,j)=>{
    const lean=-.12+i*1.62,a=j*Math.PI,r=1+(plain?0:.015*Math.sin(i*ribs*Math.PI));
    // (Each rib stands on the rim, and leans further forward than the last.)
    return [Math.cos(a)*(wide+.012)*r*(1-.16*i*i*Math.sin(a)),rim-.02+Math.sin(a)*Math.cos(lean)*tall*r+.02*Math.sin(a),at+.02+Math.sin(a)*Math.sin(lean)*(z1-at)*r];
  },(i)=>i<.08?dark:cloth,true,[.13,.13,.15]);
  return s;
}

/** The wheelchair without its wheels: middle between the big wheels, on the ground. */
export function chairShape(plain=false):Shape{
  const s=new Shape(),n=plain?3:6,{foot,caster}=CHAIR;
  for(const x of [-1,1] as const){
    s.tube([[x*.2,.9,-.27],[x*.2,.92,-.2],[x*.2,.9,-.16],[x*.2,.5,-.12],[x*.2,.3,-.1]],.0125,FRAME,n);
    s.tube([[x*.2,.9,-.28],[x*.2,.905,-.2]],.017,GRIP,n);
    s.tube([[x*.2,.485,-.12],[x*.2,.485,.31],[x*.18,.44,.37],[x*foot.x*1.2,foot.y-.01,foot.z-.02]],.0125,FRAME,n);
    s.tube([[x*.2,.3,-.1],[x*.2,.27,.28],[x*.2,.44,.36]],.0115,FRAME,n);
    s.tube([[x*caster.x,.27,.3],[x*caster.x,.15,.32]],.011,FRAME,n);
    // The guard that keeps clothes out of the wheel.
    s.sheet(1,plain?2:5,(i,j)=>[x*.222,.47+i*.16*Math.sin((.18+j*.75)*Math.PI),-.12+j*.34],SEAT,true);
    s.box([x*foot.x,foot.y-.02,foot.z+.02],[.14,.016,.2],FRAME);
  }
  s.tube([[-CHAIR.wheel.x,CHAIR.wheel.r,0],[CHAIR.wheel.x,CHAIR.wheel.r,0]],.012,METAL,plain?3:6);
  s.box([0,.492,.1],[.4,.045,.42],SEAT);
  s.sheet(plain?2:4,plain?2:6,(i,j)=>[(j-.5)*.4,.52+i*.36,-.145-.035*Math.sin(j*Math.PI)-i*.03],SEAT,true);
  return s;
}

/** How wide a wheelchair's big wheel is drawn (metres). */
export const WIDE=.028;
/** A wheel one metre in radius and one wide, turning about x: a tyre, a rim, and spokes (`fine`) or a plain hub. */
export function wheelShape(fine:boolean):Shape{
  const s=new Shape(),round=fine?24:14;
  // (Its width is scaled apart from its size: drawn flat, not round, across.)
  const disc=(r0:number,r1:number,x0:number,x1:number,c:RGB)=>s.sheet(1,round,(i,j)=>{const t=j*Math.PI*2,r=r0+(r1-r0)*i;return [x0+(x1-x0)*i,Math.cos(t)*r,Math.sin(t)*r]},c,false);
  if(fine){
    disc(.97,1,-.5,-.1,TYRE);disc(1,1,-.1,.1,TYRE);disc(1,.97,.1,.5,TYRE);disc(.97,.91,.5,.3,METAL);disc(.91,.97,-.3,-.5,METAL);disc(.91,.91,.3,-.3,METAL);
    for(let k=0;k<10;k++){const t=k/10*Math.PI*2,u=t+.35*(k%2?1:-1);s.tube([[k%2?.4:-.4,Math.cos(u)*.07,Math.sin(u)*.07],[0,Math.cos(t)*.92,Math.sin(t)*.92]],.006,METAL,3)}
    s.tube([[-.5,0,0],[.5,0,0]],.07,METAL,6);
    // The ring it is pushed by, standing off its outer side (+x).
    const {wheel,rim}=CHAIR,off=(rim.x-wheel.x)/WIDE,thick=.0085;
    s.sheet(18,4,(i,j)=>{const t=i*Math.PI*2,a=j*Math.PI*2,q=(rim.r+thick*Math.sin(a))/wheel.r;return [off+thick/WIDE*Math.cos(a),Math.cos(t)*q,Math.sin(t)*q]},METAL);
  }else{
    disc(.9,1,-.5,-.25,TYRE);disc(1,1,-.25,.25,TYRE);disc(1,.9,.25,.5,TYRE);disc(.9,.62,.5,.5,TYRE);disc(.62,.9,-.5,-.5,TYRE);
    // (A few light spokes: it can be seen to turn.)
    for(const x of [-.4,.4])for(let k=0;k<5;k++){const t=k/5*Math.PI*2;s.tube([[x,0,0],[x,Math.cos(t)*.68,Math.sin(t)*.68]],.07,METAL,3)}
    s.tube([[-.5,0,0],[.5,0,0]],.17,METAL,6);
  }
  return s;
}
/** The white cane: from its grip (0) down its length. */
export function caneShape(long:number):Shape{
  const s=new Shape();
  s.tube([[0,.06,0],[0,-.17,0]],.014,GRIP,6);s.tube([[0,-.17,0],[0,-long+.03,0]],.0085,[.95,.95,.94],5);s.tube([[0,-long+.03,0],[0,-long,0]],.017,[.93,.93,.92],6);
  return s;
}
