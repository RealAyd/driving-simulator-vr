import {describe,expect,it} from 'vitest';
import {MeshoptDecoder} from 'meshoptimizer';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {CreateBox,Scene,TransformNode,Vector3} from '../../src/engine/babylon';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import {outlineOf,plateFacing,roofBox} from '../../src/cockpit/lPlates';
import {CAR_MODELS} from '../../src/assets/carSpecs';

describe('L plates',()=>{
  it('go on the ends of the car whichever way it faces when its model loads',()=>{
    const scene=new Scene(new NullEngine());
    for(const heading of [0,.4,Math.PI/4,2.1,-1.2]){
      const car=new TransformNode('car',scene);
      car.position.set(120,3,-45);car.rotation.y=heading;
      const body=new TransformNode('body',scene);body.parent=car;
      const shell=CreateBox('shell',{width:1.8,height:1.4,depth:4.3},scene);shell.parent=body;shell.position=new Vector3(0,.9,.1);
      const {lo,hi}=outlineOf(body,car);
      expect([lo.x,lo.y,lo.z].map(v=>+v.toFixed(3))).toEqual([-.9,.2,-2.05]);
      expect([hi.x,hi.y,hi.z].map(v=>+v.toFixed(3))).toEqual([.9,1.6,2.25]);
    }
  });

  it('read the right way round from in front and from behind',()=>{
    const scene=new Scene(new NullEngine());scene.useRightHandedSystem=true;
    // (The car faces -Z: someone in front of it sees the car's left, -X, on their right.)
    for(const [end,out,right] of [['front',-1,-1],['back',1,1]] as const){
      const plate=plateFacing(end,'l-plate',.24,scene),world=plate.computeWorldMatrix(true);
      const at=plate.getVerticesData(VertexBuffer.PositionKind)!,normal=plate.getVerticesData(VertexBuffer.NormalKind)!,uv=plate.getVerticesData(VertexBuffer.UVKind)!;
      const seen=Array.from({length:at.length/3},(_,i)=>({x:Vector3.TransformCoordinates(Vector3.FromArray(at,i*3),world).x,z:Vector3.TransformNormal(Vector3.FromArray(normal,i*3),world).z,u:uv[i*2]!})).filter(v=>v.z*out>.5);
      expect(seen).toHaveLength(4);
      for(const v of seen)expect(Math.sign(v.x),`${end}, the picture's ${v.u?'right':'left'} edge`).toBe(v.u>.5?right:-right);
      // The roof box's picture on the same end.
      const box=roofBox(scene),p=box.getVerticesData(VertexBuffer.PositionKind)!,n=box.getVerticesData(VertexBuffer.NormalKind)!,t=box.getVerticesData(VertexBuffer.UVKind)!;
      const face=Array.from({length:p.length/3},(_,i)=>({x:p[i*3]!,y:p[i*3+1]!,z:n[i*3+2]!,u:t[i*2]!,v:t[i*2+1]!})).filter(v=>v.z*out>.5);
      expect(face).toHaveLength(4);
      for(const v of face){expect(Math.sign(v.x),`${end} of the roof box`).toBe(v.u>.5?right:-right);expect(Math.sign(v.y)).toBe(v.v>.5?1:-1);expect([0,1]).toContain(+v.u.toFixed(6))}
    }
  });
});

type Spot=[number,number,number];
/** A model's triangles with their material's name, in the car's own metres (still parts only). */
async function triangles(url:string):Promise<{material:string;at:[Spot,Spot,Spot]}[]>{
  const fs=await import(/* @vite-ignore */ 'node:fs' as string);await MeshoptDecoder.ready;
  const file:Uint8Array=fs.readFileSync(`public/${url}`),json=new DataView(file.buffer,file.byteOffset,file.byteLength).getUint32(12,true);
  const g=JSON.parse(new TextDecoder().decode(file.subarray(20,20+json))),bin=file.subarray(28+json);
  const read=(i:number):number[][]=>{
    const a=g.accessors[i],b=g.bufferViews[a.bufferView],m=b.extensions?.EXT_meshopt_compression,n=({SCALAR:1,VEC3:3} as Record<string,number>)[a.type]!;
    const bytes=m?new Uint8Array(m.count*m.byteStride):bin.subarray(b.byteOffset??0,(b.byteOffset??0)+b.byteLength);
    if(m)MeshoptDecoder.decodeGltfBuffer(bytes,m.count,m.byteStride,bin.subarray(m.byteOffset??0,(m.byteOffset??0)+m.byteLength),m.mode,m.filter);
    const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),size=({5121:1,5122:2,5123:2,5125:4,5126:4} as Record<number,number>)[a.componentType]!,stride=m?.byteStride??b.byteStride??n*size;
    const one=(at:number)=>a.componentType===5126?d.getFloat32(at,true):a.componentType===5122?Math.max(-1,d.getInt16(at,true)/32767):a.componentType===5125?d.getUint32(at,true):a.componentType===5123?d.getUint16(at,true)/(a.normalized?65535:1):d.getUint8(at);
    return Array.from({length:a.count},(_,k)=>Array.from({length:n},(_,c)=>one((a.byteOffset??0)+k*stride+c*size)));
  };
  return g.nodes.flatMap((node:{mesh?:number;translation?:number[];scale?:number[]})=>node.mesh===undefined?[]:g.meshes[node.mesh].primitives.flatMap((p:{material:number;indices:number;attributes:{POSITION:number}})=>{
    const at=read(p.attributes.POSITION).map(v=>v.map((x,k)=>x*(node.scale?.[k]??1)+(node.translation?.[k]??0)) as Spot),idx=read(p.indices).map(x=>x[0]!);
    return Array.from({length:idx.length/3},(_,t)=>({material:g.materials[p.material].name as string,at:[0,1,2].map(k=>at[idx[t*3+k]!]!) as [Spot,Spot,Spot]}));
  }));
}

describe('the learner\'s car',()=>{
  it('has one pane of glass for a back window',async()=>{
    const car=await triangles(CAR_MODELS['v2-peugeot-208'].url!);
    // What someone behind the car sees at each spot of the window: the nearest face to them.
    const behind=(x:number,y:number)=>{
      let z=-Infinity,material='';
      for(const {at:[a,b,c],material:m} of car){
        const d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(d)<1e-9)continue;
        const v=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/d,w=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/d;
        if(v<0||w<0||v+w>1)continue;
        const at=a[2]+v*(b[2]-a[2])+w*(c[2]-a[2]);if(at>z){z=at;material=m}
      }
      return material;
    };
    for(const y of [1.08,1.14,1.2,1.26])for(const x of [-.3,-.2,-.1,0,.1,.2,.3])expect(behind(x,y),`${x}, ${y}`).toBe('Screens');
  });
});
