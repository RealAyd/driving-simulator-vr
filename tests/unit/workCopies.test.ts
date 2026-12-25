import {expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '../../src/engine/babylon';
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera';
import {Vector3} from '../../src/engine/babylon';
import {WORK_IDS} from '../../src/actors/vehicleKinds';
import {workVisual} from '../../src/actors/workVisual';
import {NEAR_TO,WorkVehicles} from '../../src/assets/workVehicles';

/** A canvas nobody looks at (there is none here). */
const canvas=(width:number,height:number)=>{
  const context=new Proxy({},{get:(_,k)=>k==='createImageData'?(w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4)}):()=>undefined,set:()=>true});
  return {width,height,getContext:()=>context} as unknown as ReturnType<NullEngine['createCanvas']>;
};

it('vans, lorries and the rest: one light mesh far off, body and axles near by, another colour when asked, and nothing left behind',()=>{
  const engine=new NullEngine();engine.createCanvas=canvas;
  const scene=new Scene(engine);scene.useRightHandedSystem=true;
  const camera=new FreeCamera('c',new Vector3(0,2,0),scene),work=new WorkVehicles(scene);
  const pose={position:{x:0,y:0,z:-10},heading:0},drive=()=>{
    let look=0;
    const all=WORK_IDS.map(id=>workVisual(scene,work,`t-${id}`,id,()=>look,()=>pose,()=>true,{side:()=>'left',time:()=>0,speed:()=>0,simTime:()=>0,lightsOn:()=>true}));
    const shown=(id:string)=>scene.getTransformNodeByName(`actor-t-${id}`)!.getChildMeshes(false).filter(m=>m.isVisible&&!/lamps-/.test(m.name)).map(m=>m.name.replace(/^t-[a-z-]*?-work/,'work'));
    const update=()=>{camera.computeWorldMatrix();for(const v of all)v.update()};
    update();
    expect(shown('van-medium')).toEqual(['work','work-axle-0','work-axle-1']);
    look=1;update();expect(shown('van-medium')).toHaveLength(3);
    pose.position.z=-NEAR_TO-20;update();
    for(const id of WORK_IDS)if(id!=='police-car')expect(shown(id),id).toEqual(['work-far']);
    pose.position.z=-10;
    for(const v of all)v.dispose();
    return [scene.meshes.length,scene.materials.length,scene.textures.length,scene.transformNodes.length];
  };
  const first=drive();
  expect(first[0]).toBe(0);
  for(let k=0;k<3;k++)expect(drive()).toEqual(first);
});
