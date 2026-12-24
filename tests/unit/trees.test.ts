import {describe,expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene,TransformNode} from '../../src/engine/babylon';
import {farShape,kindOf,nearShape,plantTrees,type TreeKind} from '../../src/world/trees';
import type {Tree} from '../../src/world/streetscape';

const KINDS:TreeKind[]=['broad','fine','conifer'];
const wood=(n:number,more:Partial<Tree>={}):Tree[]=>Array.from({length:n},(_,i)=>({x:(i*37.7)%400-200,z:(i*61.3)%400-200,height:6+i%9,radius:1.4+i%3,y:0,...more}));

describe('trees',()=>{
  it('each kind is cheap to draw and as tall as it says',()=>{
    for(const [shape,most,tall] of [...KINDS.map(k=>[nearShape(k),130,k==='conifer'?10:8] as const),...KINDS.map(k=>[farShape(k),110,k==='conifer'?10:8] as const),[farShape('clump'),160,12] as const]){
      const n=shape.positions.length/3,ys=shape.positions.filter((_,i)=>i%3===1);
      expect(shape.indices.length/3).toBeLessThanOrEqual(most);
      expect([shape.normals.length/3,shape.uvs.length/2,shape.colors.length/4]).toEqual([n,n,n]);
      expect(Math.max(...shape.indices)).toBeLessThan(n);
      expect(shape.positions.every(Number.isFinite)).toBe(true);
      expect(Math.max(...ys)).toBeGreaterThan(tall*.85);expect(Math.max(...ys)).toBeLessThan(tall*1.25);
    }
  });
  it('conifers stand in gardens and woods, never beside a road',()=>{
    const kinds=(more:Partial<Tree>)=>new Set(wood(400,more).map(kindOf));
    expect(kinds({})).toEqual(new Set(KINDS));
    expect(kinds({street:true})).toEqual(new Set(['broad','fine']));
  });
  it('are drawn in full near the car and plainly further off, and changed over as it moves',()=>{
    const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode('root',scene),trees=wood(300);
    const all=plantTrees(scene,trees,[{x:150,z:150,r:6,h:12}],root,null,null);
    all.update(0,0);
    const at=(x:number,z:number)=>{all.update(x,z);return scene.meshes.filter(m=>m.isEnabled()&&m.name.startsWith('trees-near')).map(m=>m.name).sort().join()};
    const here=at(-180,-180),there=at(180,180);
    expect(here).not.toBe('');expect(there).not.toBe('');expect(there).not.toBe(here);
    // Every tree stands once in each of its two forms, and the clump once.
    const count=(start:string)=>scene.meshes.filter(m=>m.name.startsWith(start)).reduce((s,m)=>s+(m as unknown as {thinInstanceCount:number}).thinInstanceCount,0);
    expect(count('trees-near')).toBe(300);
    expect(count('trees-far-clump')).toBe(1);
    expect(count('trees-far')).toBe(301);
    scene.dispose();engine.dispose();
  });
});
