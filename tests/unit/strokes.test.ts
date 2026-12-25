import {expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {CreateGround,Scene,StandardMaterial,TransformNode,type Mesh} from '../../src/engine/babylon';
import {rotationYFromHeading} from '../../src/engine/babylonAdapter';
import {Strokes} from '../../src/world/buildWorld';

/** Each triangle of a mesh where it lies, its corners from the first by place, and which way it faces (up or down). */
function triangles(m:Mesh):string[]{
  const w=m.computeWorldMatrix(true).m,p=m.getVerticesData('position')!,i=m.getIndices()!,at=(k:number)=>[0,1,2].map(c=>p[k*3]!*w[c]!+p[k*3+1]!*w[4+c]!+p[k*3+2]!*w[8+c]!+w[12+c]!);
  return Array.from({length:i.length/3},(_,t)=>{
    const [a,b,c]=[0,1,2].map(k=>at(i[t*3+k]!)) as [number[],number[],number[]],up=(b[0]!-a[0]!)*(c[2]!-a[2]!)-(b[2]!-a[2]!)*(c[0]!-a[0]!);
    return `${up>0} ${[a,b,c].map(q=>q.map(v=>(Math.round(v*100)/100+0).toFixed(2)).join(',')).sort().join(' ')}`;
  });
}

// The paint of a town is one mesh a colour, made at once: it lies where a flat piece for each stroke, turned and put down, lay.
it('a stroke of paint lies where a flat rectangle turned along it would, facing up',()=>{
  const scene=new Scene(new NullEngine()),root=new TransformNode('root',scene),mat=new StandardMaterial('white',scene),paint=new Strokes(scene,root);
  const strokes=[0,.7,1.6,2.4,3.1,4.4,5.9].map((t,i)=>({a:{x:i*9,z:-i*4},b:{x:i*9+Math.cos(t)*(1+i),z:-i*4+Math.sin(t)*(1+i)},width:.1+i*.25}));
  strokes.forEach((s,i)=>paint.add(`s-${i}`,s,.006+i/100,mat));
  const made:Mesh[]=[];paint.into((m,...meshes)=>{expect(m).toBe(mat);made.push(...meshes)});
  expect(made).toHaveLength(1);
  const one=strokes.flatMap(({a,b,width},i)=>{
    const g=CreateGround(`g-${i}`,{width,height:Math.hypot(b.x-a.x,b.z-a.z)},scene);
    g.position.set((a.x+b.x)/2,.006+i/100,(a.z+b.z)/2);g.rotation.y=rotationYFromHeading(Math.atan2(b.x-a.x,-(b.z-a.z)));
    return triangles(g);
  });
  expect(triangles(made[0]!)).toHaveLength(14);
  // (Either way of cutting the rectangle in two is the same rectangle: its corners, and the way both halves face.)
  const whole=(t:string[])=>t.flatMap((_,k)=>k%2?[]:[[...new Set([t[k]!,t[k+1]!].flatMap(x=>x.split(' ').slice(1)))].sort().join(' ')+t[k]!.split(' ')[0]+t[k+1]!.split(' ')[0]]);
  expect(whole(triangles(made[0]!))).toEqual(whole(one));
  // (Nothing left over for the next.)
  paint.into(()=>{throw new Error('again')});
});
