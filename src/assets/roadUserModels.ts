import {Color3,Mesh,StandardMaterial,Vector3,VertexData,type InstancedMesh,type Scene,type TransformNode} from '../engine/babylon';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import {loadModel} from './models';

/**
 * The owner's UK pack road users (public/assets/models/road-users, made by tools/assets/uk-pack/build_uk_assets.py):
 * simple vertex-coloured shapes with no normals and no animation. Each is loaded once and made into one flat-shaded
 * mesh (one draw call), kept out of the scene; every road user drawn with it is an instance of that mesh.
 */
export interface RoadUserSpec{
  id:string;
  url:string;
  /** Scale from the pack's units to the road user's size (x across, y up, z along). The pack's riders are tall for
   * their machines (a 2.06 m motorbike rider, a 2.3 m cyclist): brought to a real height. */
  scale:[number,number,number];
  /** Parts left out by name (drawn by the simulator instead: the delivery cyclist's legs pedal). */
  drop?:RegExp;
}

export const ROAD_USER_MODELS={
  // Pack: 2.18 m long, 2.06 m to the top of the helmet, a 1.12 m seat. Here 2.1 m long, the seat at 0.9 m, the helmet
  // at 1.65 m (Traffic's motorbike box is 2.1 m by 1 m).
  motorbike:{id:'uk-motorbike-rider',url:'assets/models/road-users/uk-motorbike-rider.glb',scale:[.96,.8,.96]},
  // Pack: 2.14 m long, 2.29 m to the top of the helmet. Here 1.75 m long, as the drawn cyclist (Traffic's cyclist box
  // is 1.8 m), and 1.88 m tall. Its static legs are left out: the drawn cyclist's pedalling legs are fitted to it.
  deliveryCyclist:{id:'uk-delivery-cyclist',url:'assets/models/road-users/uk-delivery-cyclist.glb',scale:[.82,.82,.82],drop:/-(9|10)$/}
} as const satisfies Record<string,RoadUserSpec>;

export class RoadUserModel{
  private count=0;
  private constructor(private readonly source:Mesh,readonly spec:RoadUserSpec){}

  /** Loads the model, or resolves null (callers draw the road user another way). */
  static async load(scene:Scene,spec:RoadUserSpec):Promise<RoadUserModel|null>{
    // (The pack's colours are the authored sRGB values, stored as they are: not converted from linear.)
    const container=await loadModel(scene,spec.url,undefined,{srgbColours:true});
    if(!container)return null;
    const [sx,sy,sz]=spec.scale;
    const positions:number[]=[],normals:number[]=[],colors:number[]=[];
    const a=new Vector3(),b=new Vector3(),c=new Vector3();
    for(const mesh of container.meshes){
      if(mesh.getTotalVertices()===0||spec.drop?.test(mesh.name))continue;
      const world=mesh.computeWorldMatrix(true);
      const p=mesh.getVerticesData(VertexBuffer.PositionKind),idx=mesh.getIndices();
      if(!p||!idx)continue;
      const col=mesh.getVerticesData(VertexBuffer.ColorKind),stride=mesh.getVertexBuffer(VertexBuffer.ColorKind)?.getSize()??4;
      // In the road user's frame (forward −z, metres, the ground at y = 0), scaled.
      const at=(i:number,out:Vector3)=>{Vector3.TransformCoordinatesFromFloatsToRef(p[i*3]!,p[i*3+1]!,p[i*3+2]!,world,out);out.set(out.x*sx,out.y*sy,out.z*sz);return out};
      // Each part is a closed shape (box, cylinder, ball): faces lit facing away from its middle.
      const mid=new Vector3();
      for(let i=0;i<p.length/3;i++)mid.addInPlace(at(i,a));
      mid.scaleInPlace(3/p.length);
      for(let t=0;t<idx.length;t+=3){
        at(idx[t]!,a);at(idx[t+1]!,b);at(idx[t+2]!,c);
        const n=Vector3.Cross(b.subtract(a),c.subtract(a));
        if(n.lengthSquared()<1e-12)continue;
        n.normalize();
        if(Vector3.Dot(n,a.add(b).add(c).scaleInPlace(1/3).subtractInPlace(mid))<0)n.scaleInPlace(-1);
        for(const [v,k] of [[a,idx[t]!],[b,idx[t+1]!],[c,idx[t+2]!]] as const){
          positions.push(v.x,v.y,v.z);normals.push(n.x,n.y,n.z);
          colors.push(col?col[k*stride]!:.5,col?col[k*stride+1]!:.5,col?col[k*stride+2]!:.5,1);
        }
      }
    }
    container.dispose();
    if(!positions.length)return null;
    const mesh=new Mesh(`road-user-${spec.id}`,scene);
    const data=new VertexData();
    data.positions=positions;data.normals=normals;data.colors=colors;data.indices=Array.from({length:positions.length/3},(_,i)=>i);
    data.applyToMesh(mesh,false);
    const m=new StandardMaterial(`road-user-${spec.id}`,scene);
    m.diffuseColor=new Color3(1,1,1);m.specularColor=new Color3(.1,.1,.1);
    // (Faces lit by their own normals, both sides drawn: the winding of the pack's parts is not relied on.)
    m.backFaceCulling=false;
    mesh.material=m;
    mesh.isPickable=false;
    // Kept out of the scene: only its instances are drawn (each draws it at its own place).
    scene.removeMesh(mesh);
    return new RoadUserModel(mesh,spec);
  }

  /** A copy (an instance) under `parent`, in the road user's frame. Dispose it with `release`. */
  instantiate(parent:TransformNode,id:string):InstancedMesh{
    const copy=this.source.createInstance(`${id}-${this.spec.id}-${++this.count}`);
    copy.parent=parent;
    copy.isPickable=false;
    return copy;
  }

  /** The scale from the pack's units (for parts drawn to fit the model). */
  get scale():readonly [number,number,number]{return this.spec.scale}
}

/** Disposes a copy without its (shared) material. */
export function release(copy:InstancedMesh):void{copy.dispose(false,false)}
