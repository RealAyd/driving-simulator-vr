import {expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {CreateDisc} from '@babylonjs/core/Meshes/Builders/discBuilder';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import {mapWorldUVs} from '../../src/world/surfaces';

// A scene with one mini-roundabout: its surface is a disc turned to lie flat and merged with nothing. Taken for a wall, its
// texture was drawn out into ribs (Grantham 1, Harrowby Lane).
it('a disc turned to lie flat is textured as ground, both ways across it',()=>{
  const engine=new NullEngine(),scene=new Scene(engine);
  const disc=CreateDisc('mini',{radius:7,tessellation:48},scene);
  disc.rotation.x=Math.PI/2;disc.position.set(-716,.001,-1289);
  mapWorldUVs(disc,'asphalt');
  const uv=[...disc.getVerticesData(VertexBuffer.UVKind)!],spread=(k:number)=>{const v=uv.filter((_,i)=>i%2===k);return Math.max(...v)-Math.min(...v)};
  expect(spread(0)).toBeGreaterThan(0);
  expect(spread(1)).toBeCloseTo(spread(0),1);
  scene.dispose();engine.dispose();
});
