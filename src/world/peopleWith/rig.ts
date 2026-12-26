import type {TransformNode} from '../../engine/babylon';
import type {V3} from './things';

/** A little arithmetic on [x, y, z]. */
export const add=(a:V3,b:V3):V3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a:V3,b:V3):V3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a:V3,k:number):V3=>[a[0]*k,a[1]*k,a[2]*k];
export const dot=(a:V3,b:V3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=(a:V3)=>Math.hypot(a[0],a[1],a[2]),unit=(a:V3):V3=>mul(a,1/(len(a)||1));
export const cross=(a:V3,b:V3):V3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const mix=(a:V3,b:V3,k:number):V3=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];

/** A bone as it is now in the figure's own frame: where, and which way its three axes point. */
export interface Bone{name:string;node:TransformNode;parent:Bone|null;p:V3;x:V3;y:V3;z:V3}
type Axes=[V3,V3,V3];

/**
 * Some of a figure's bones, turned by where their ends are to be: a hand on a handle, a foot kept where it was put down. All in the
 * figure's own frame (its model's root), whatever that is scaled or mirrored by; written back to the bones' own rotations.
 */
export class Rig{
  /** Each bone after the one it hangs from. */
  readonly bones:Bone[]=[];
  private readonly by=new Map<string,Bone>();

  /** `root`: the node whose frame this is; `ends`: the bones wanted, by name (all those between come too). */
  constructor(root:TransformNode,ends:readonly string[],named:(node:TransformNode)=>string){
    const all=new Map(root.getChildTransformNodes().map(n=>[named(n),n]));
    const take=(node:TransformNode):Bone|null=>{
      if(node===root)return null;
      const name=named(node),had=this.by.get(name);if(had)return had;
      const parent=node.parent?take(node.parent as TransformNode):null,bone:Bone={name,node,parent,p:[0,0,0],x:[1,0,0],y:[0,1,0],z:[0,0,1]};
      this.bones.push(bone);this.by.set(name,bone);return bone;
    };
    for(const n of ends){const node=all.get(n);if(node)take(node)}
  }
  has(name:string):boolean{return this.by.has(name)}
  get(name:string):Bone{const b=this.by.get(name);if(!b)throw new Error(`no bone ${name}`);return b}

  /** A bone and all that hang from it, in order. */
  private readonly under=new Map<Bone,Bone[]>();
  private hanging(b:Bone):Bone[]{
    let l=this.under.get(b);
    if(!l){const all=new Set([b]);for(const q of this.bones)if(q.parent&&all.has(q.parent))all.add(q);l=this.bones.filter(q=>all.has(q));this.under.set(b,l)}
    return l;
  }

  /** Reads where they are from the nodes: all of them, or those that hang from `below`. */
  read(below?:Bone):void{
    for(const b of below?this.hanging(below):this.bones){
      const n=b.node,q=n.rotationQuaternion,t=n.position,s=n.scaling;
      let r:Axes;
      if(q)r=axesOf(q.x,q.y,q.z,q.w);
      else{const e=n.rotation,k=e.toQuaternion();r=axesOf(k.x,k.y,k.z,k.w)}
      const u=b.parent,to=(v:V3):V3=>u?[u.x[0]*v[0]+u.y[0]*v[1]+u.z[0]*v[2],u.x[1]*v[0]+u.y[1]*v[1]+u.z[1]*v[2],u.x[2]*v[0]+u.y[2]*v[1]+u.z[2]*v[2]]:v;
      const at=to([t.x,t.y,t.z]);
      b.p=u?add(u.p,at):at;
      b.x=mul(to(r[0]),s.x);b.y=mul(to(r[1]),s.y);b.z=mul(to(r[2]),s.z);
    }
  }

  /** Points a bone's axes these ways (each of length one), and moves all that hangs from it. */
  aim(b:Bone,x:V3,y:V3,z:V3):void{
    const u=b.parent,s=b.node.scaling,on=(v:V3):V3=>u?[dot(v,u.x)/dot(u.x,u.x),dot(v,u.y)/dot(u.y,u.y),dot(v,u.z)/dot(u.z,u.z)]:v;
    const a=unit(mul(on(x),Math.sign(s.x))),c=unit(mul(on(y),Math.sign(s.y))),d=unit(mul(on(z),Math.sign(s.z)));
    const q=b.node.rotationQuaternion??=b.node.rotation.toQuaternion();
    q.copyFromFloats(...quaternion(a,c,d));
    this.read(b);
  }

  /** Turns a bone, as it is, by a turn that takes the directions `d0`, `n0` to `d1`, `n1` (each pair square to each other). */
  turn(b:Bone,d0:V3,n0:V3,d1:V3,n1:V3):void{
    const e0=cross(d0,n0),e1=cross(d1,n1),on=(v:V3):V3=>{const i=dot(v,d0),j=dot(v,n0),k=dot(v,e0);return [d1[0]*i+n1[0]*j+e1[0]*k,d1[1]*i+n1[1]*j+e1[1]*k,d1[2]*i+n1[2]*j+e1[2]*k]};
    this.aim(b,on(unit(b.x)),on(unit(b.y)),on(unit(b.z)));
  }
  /** Turns a bone about a direction (radians, right-handed). */
  spin(b:Bone,axis:V3,by:number):void{
    const c=Math.cos(by),s=Math.sin(by),on=(v:V3):V3=>{const k=dot(axis,v)*(1-c),w=cross(axis,v);return [v[0]*c+w[0]*s+axis[0]*k,v[1]*c+w[1]*s+axis[1]*k,v[2]*c+w[2]*s+axis[2]*k]};
    this.aim(b,on(unit(b.x)),on(unit(b.y)),on(unit(b.z)));
  }

  /**
   * An arm or a leg (`upper`, `lower`, and `end`, each hanging from the one before; each bends about its own z) bent so that its end is at `to`, the elbow or knee towards
   * `pole`. Never quite straight. Returns how far short of `to` it came (metres).
   */
  reach(upper:Bone,lower:Bone,end:Bone,to:V3,pole:V3):number{
    const a=upper.p,la=len(sub(lower.p,a)),lb=len(sub(end.p,lower.p)),way=sub(to,a),d=Math.max(Math.abs(la-lb)+.01,Math.min(len(way),(la+lb)*STRAIGHT)),u=unit(way);
    const cos=(la*la+d*d-lb*lb)/(2*la*d),sin=Math.sqrt(Math.max(0,1-cos*cos)),side=unit(sub(pole,mul(u,dot(pole,u)))),mid=add(a,add(mul(u,la*cos),mul(side,la*sin))),target=add(a,mul(u,d));
    // (Which way about its z it bends: the other way in a mirrored figure.)
    const hand=dot(cross(upper.x,upper.y),upper.z)>0?-1:1,n1=mul(unit(cross(sub(mid,a),sub(target,mid))),hand);
    this.swing(upper,lower.p,mid,n1);
    this.swing(lower,end.p,target,n1);
    return Math.max(0,len(way)-d);
  }
  private swing(b:Bone,from:V3,to:V3,n1:V3):void{
    const d0=unit(sub(from,b.p)),d1=unit(sub(to,b.p)),z=unit(b.z),n0=unit(sub(z,mul(d0,dot(z,d0))));
    this.turn(b,d0,n0,d1,unit(sub(n1,mul(d1,dot(n1,d1)))));
  }
}
/** An arm or a leg is at most this much of its full length: a straight one looks stiff, and snaps. */
export const STRAIGHT=.992;

/** The axes a quaternion turns x, y and z to. */
function axesOf(x:number,y:number,z:number,w:number):Axes{
  const l=Math.hypot(x,y,z,w)||1;x/=l;y/=l;z/=l;w/=l;
  return [[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w)],[2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w)],[2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)]];
}
/** The quaternion whose axes these are. */
export function quaternion(a:V3,b:V3,c:V3):[number,number,number,number]{
  const t=a[0]+b[1]+c[2];
  if(t>0){const s=Math.sqrt(t+1)*2;return [(b[2]-c[1])/s,(c[0]-a[2])/s,(a[1]-b[0])/s,s/4]}
  if(a[0]>b[1]&&a[0]>c[2]){const s=Math.sqrt(1+a[0]-b[1]-c[2])*2;return [s/4,(b[0]+a[1])/s,(c[0]+a[2])/s,(b[2]-c[1])/s]}
  if(b[1]>c[2]){const s=Math.sqrt(1+b[1]-a[0]-c[2])*2;return [(b[0]+a[1])/s,s/4,(c[1]+b[2])/s,(c[0]-a[2])/s]}
  const s=Math.sqrt(1+c[2]-a[0]-b[1])*2;return [(c[0]+a[2])/s,(c[1]+b[2])/s,s/4,(a[1]-b[0])/s];
}
