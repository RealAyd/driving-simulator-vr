import {expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {Frustum} from '@babylonjs/core/Maths/math.frustum';
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera';
import {CreateBox,TransformNode,Vector3} from '../../src/engine/babylon';
import {inViewTogether} from '../../src/actors/inView';

// Eight walkers and two cyclists came to fifty draw calls at every question, wherever the camera looked.
it('a figure is drawn whole when any of it may be in view, and not at all behind the camera',()=>{
  const engine=new NullEngine(),scene=new Scene(engine),camera=new FreeCamera('c',new Vector3(0,1.5,0),scene),node=new TransformNode('walker',scene);
  camera.setTarget(new Vector3(0,1.5,10));camera.minZ=.1;camera.fov=1;
  const parts=[0,1.7].map(y=>{const m=CreateBox(`part-${y}`,{size:.2},scene);m.position.y=y;m.parent=node;return m});
  inViewTogether(parts,node,1.7);
  const planes=()=>{camera.getViewMatrix(true);camera.getProjectionMatrix(true);return Frustum.GetPlanes(camera.getTransformationMatrix())};
  const at=(x:number,z:number)=>{node.position.set(x,0,z);node.computeWorldMatrix(true);return parts.map(p=>p.isInFrustum(planes()))};
  expect(at(0,12)).toEqual([true,true]);
  expect(at(0,-12)).toEqual([false,false]);
  expect(at(60,12)).toEqual([false,false]);
  // (At the edge of the picture, only an arm in it: still whole.)
  const half=Math.tan(.5)*12*engine.getAspectRatio(camera);
  expect(at(half+.6,12)).toEqual([true,true]);
  scene.dispose();engine.dispose();
});
