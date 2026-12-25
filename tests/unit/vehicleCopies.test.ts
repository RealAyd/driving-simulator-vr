import {describe,expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {AssetContainer} from '@babylonjs/core/assetContainer';
import {RawTexture} from '@babylonjs/core/Materials/Textures/rawTexture';
import {CreateBox,Scene,StandardMaterial,type Mesh} from '../../src/engine/babylon';
import {busVisual,vehicleVisual} from '../../src/actors/actorVisuals';
import {CAR_MODELS,partMaterialName} from '../../src/assets/carSpecs';
import {CarModel} from '../../src/assets/models';

/** A loaded model as loadModel leaves one: a body with its detail in a picture, glass, wheels and tail lamp lenses. */
function carModel(scene:Scene):CarModel{
  const spec=CAR_MODELS['batch-b-saloon'],container=new AssetContainer(scene);
  const part=(name:string,material:string,picture=false)=>{
    const mesh=CreateBox(name,{size:1},scene),m=new StandardMaterial(material,scene);
    if(picture)m.diffuseTexture=RawTexture.CreateRGBATexture(new Uint8Array(4).fill(200),1,1,scene,false);
    mesh.material=m;
    container.meshes.push(mesh);container.materials.push(m);container.geometries.push(mesh.geometry!);
  };
  part('body',spec.paintMaterial,true);part('windows',partMaterialName('glass'));part('badge','badge',true);
  part('tyres',partMaterialName('tyre'));part('lamps',partMaterialName('taillamp'));
  container.removeAllFromScene();
  return new (CarModel as unknown as new(c:AssetContainer,s:typeof spec)=>CarModel)(container,spec);
}

const at=()=>({position:{x:0,y:0,z:0},heading:0});
const lamps={side:()=>'left' as const,time:()=>0,speed:()=>0,dark:()=>true};
const SIZE={halfWidth:1.25,halfLength:5.5,height:3};
/** Somewhere to paint the sky the paintwork reflects (vehicleSky): there is no canvas here, and nobody looks at it. */
const canvas=(width:number,height:number)=>{
  const context={createImageData:(w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}};
  return {width,height,getContext:()=>context} as unknown as ReturnType<NullEngine['createCanvas']>;
};
/** Whatever is drawn, and what it is drawn with: a mesh with no material shows white, a missing picture nothing. */
function drawn(scene:Scene){
  const parts=scene.meshes.filter(m=>m.getTotalVertices()>0) as Mesh[];
  return {parts:parts.length,bare:parts.filter(m=>!m.material||!scene.materials.includes(m.material)).map(m=>m.name),
    noPicture:parts.filter(m=>{const t=(m.material as StandardMaterial|null)?.diffuseTexture;return !!t&&!t.getInternalTexture()}).map(m=>m.name)};
}

describe('a drive after the first',()=>{
  const kinds:Record<string,(scene:Scene,model:CarModel)=>{update():void;dispose():void}>={
    'cars of a model':(scene,model)=>vehicleVisual(scene,'car','#2878d8',at,'car',()=>true,model,4.3,lamps),
    'buses of a model':(scene,model)=>busVisual(scene,{id:'bus',pose:at(),visible:true,indicating:'left',def:{colour:'#c02020'}},SIZE,lamps,model),
    'cars of simple shapes':scene=>vehicleVisual(scene,'car','#2878d8',at,'car',()=>true,null,4.3,lamps),
    'buses of simple shapes':scene=>busVisual(scene,{id:'bus',pose:at(),visible:true,indicating:'left',def:{colour:'#c02020'}},SIZE,lamps,null)
  };
  for(const [name,make] of Object.entries(kinds))it(`draws ${name} as the first did, the first drive's taken away`,()=>{
    const engine=new NullEngine();engine.createCanvas=canvas;
    const scene=new Scene(engine),model=carModel(scene);
    const materials=()=>scene.materials.length,groups=()=>scene.animationGroups.length;
    const drive=()=>{const cars=[make(scene,model),make(scene,model)];for(const c of cars)c.update();return cars};
    let cars=drive();
    const first=drawn(scene);
    expect(first).toMatchObject({bare:[],noPicture:[]});
    expect(first.parts).toBeGreaterThan(3);
    for(const c of cars)c.dispose();
    // (And nothing left behind: what each had of its own goes with it.)
    expect(drawn(scene).parts).toBe(0);
    const left=[materials(),groups()];
    for(let k=0;k<2;k++){
      cars=drive();
      expect(drawn(scene),`drive ${k+2}`).toEqual(first);
      for(const c of cars)c.dispose();
      expect([materials(),groups()]).toEqual(left);
    }
  });
});
