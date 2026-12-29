import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {InternalTexture,InternalTextureSource} from '@babylonjs/core/Materials/Textures/internalTexture';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {ViewerHud} from '../../src/xr/viewerHud';

/** A canvas that takes any drawing. */
class Canvas{
  constructor(public width:number,public height:number){}
  getContext(){return new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:10}):()=>undefined,set:()=>true})}
}
beforeEach(()=>{vi.stubGlobal('OffscreenCanvas',Canvas)});
afterEach(()=>{vi.unstubAllGlobals()});

it('the phone viewer\'s empty panels are not waited for: a drive\'s start waits for all there is in the scene',async()=>{
  const engine=new NullEngine(),scene=new Scene(engine);
  // (As in a browser: a texture is ready once something has been drawn in it.)
  Object.assign(engine,{
    createDynamicTexture:()=>new InternalTexture(engine,InternalTextureSource.Dynamic),
    updateDynamicTexture:(t:InternalTexture)=>{t.isReady=true}
  });
  const hud=new ViewerHud(scene,new TransformNode('car',scene),{x:0,y:1.2,z:0});
  const waited=()=>scene.meshes.filter(m=>m.subMeshes?.length&&!m.isReady(true)).map(m=>m.name);
  expect(scene.meshes.map(m=>m.name)).toEqual(expect.arrayContaining(['viewer-panel','viewer-menu']));
  await vi.waitFor(()=>expect(waited()).toEqual([]));
  // Shown with a text, each has the picture it was drawn in.
  hud.setVisible(true);hud.setStatus(['30 mph']);hud.setMenu(['Paused','Look at a button']);
  for(const name of ['viewer-panel','viewer-menu']){
    const mesh=scene.getMeshByName(name)!;
    expect(mesh.isEnabled(),name).toBe(true);
    expect(mesh.material!.getActiveTextures().map(t=>t.name),name).toContain(name);
  }
  await vi.waitFor(()=>expect(waited()).toEqual([]));
  scene.dispose();engine.dispose();
});
