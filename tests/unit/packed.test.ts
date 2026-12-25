import {afterEach,expect,it,vi} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import {TransformNode,VertexData,type Mesh} from '../../src/engine/babylon';
import type {Location} from '../../src/contracts';
import {layAreas} from '../../src/world/groundAreas';
import {packed} from '../../src/world/packed';
import {plantTrees} from '../../src/world/trees';

/** A canvas that takes any drawing: textures are drawn on one. */
const pen:unknown=new Proxy(()=>pen,{get:(_t,k)=>k===Symbol.toPrimitive?()=>0:pen,set:()=>true,apply:()=>pen});
afterEach(()=>vi.unstubAllGlobals());

// Kept as a script's own numbers, a town's meshes took over a hundred megabytes more than their pictures need (Brentwood 1).
it('the scenery keeps its lists as the graphics card takes them',()=>{
  vi.stubGlobal('document',{addEventListener(){},removeEventListener(){},createElement:()=>({getContext:()=>pen,width:0,height:0,style:{}})});vi.stubGlobal('OffscreenCanvas',class{getContext(){return pen}});
  const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode('root',scene);
  layAreas(scene,[{kind:'meadow',polygon:[{x:0,z:0},{x:90,z:0},{x:90,z:70},{x:0,z:70}]}] as Location['areas'],root,{paved:false,hills:false},null);
  plantTrees(scene,Array.from({length:40},(_,i)=>({x:i*7,z:i%5*9,height:7,radius:2.4,y:0})),[{x:150,z:150,r:6,h:12}],root,null,null).update(0,0);
  expect(scene.meshes.length).toBeGreaterThan(3);
  for(const m of scene.meshes as Mesh[]){
    for(const kind of [VertexBuffer.PositionKind,VertexBuffer.NormalKind,VertexBuffer.ColorKind])expect(m.getVertexBuffer(kind)!.getData(),`${m.name} ${kind}`).toBeInstanceOf(Float32Array);
    expect(Array.isArray(m.getIndices()),m.name).toBe(false);
  }
  scene.dispose();engine.dispose();
});
it('two bytes to an index where they will do, four where not',()=>{
  const of=(n:number)=>{const d=new VertexData();d.positions=new Array<number>(n*3).fill(.5);d.indices=[0,1,n-1];return packed(d).indices!};
  expect(of(300)).toBeInstanceOf(Uint16Array);expect(of(70000)).toBeInstanceOf(Uint32Array);expect([...of(70000)]).toEqual([0,1,69999]);
});
