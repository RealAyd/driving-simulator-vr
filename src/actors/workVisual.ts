import {applyPose} from '../engine/babylonAdapter';
import {TransformNode,type Scene} from '../engine/babylon';
import type {Pose} from '../contracts';
import type {CarModel} from '../assets/models';
import type {WorkVehicles} from '../assets/workVehicles';
import {WORK,type WorkId} from './vehicleKinds';
import {VehicleLights} from './vehicleLights';
import {lampDriver,vehicleVisual,type Lamps} from './actorVisuals';

/** A police car's paint (under its markings). */
export const POLICE_WHITE='#e9ecec';
/** The car a police car is: the big saloon. */
const POLICE_MODEL='batch-b-saloon';

/** A van, a lorry or an emergency vehicle: its own shape, its wheels turning, its lamps as a car's. A police car is a car (`cars`), marked. */
export function workVisual(scene:Scene,work:WorkVehicles,id:string,as:WorkId,look:()=>number,pose:()=>Pose,visible:()=>boolean,lamps:Lamps,cars:readonly CarModel[]=[]){
  if(as==='police-car'){
    const model=cars.find(m=>m.spec.id===POLICE_MODEL)??cars[0]??null;
    return vehicleVisual(scene,id,POLICE_WHITE,pose,'car',visible,model,WORK[as].halfLength*2,lamps,root=>{if(model)work.mark(root,id,model.spec.id,/-paint-\d+$/)});
  }
  const root=new TransformNode(`actor-${id}`,scene),copy=work.instantiate(root,id,as,look()),lights=new VehicleLights(scene,root,id,copy.lamps),drive=lampDriver(lights,lamps);
  let travelled=0,last=pose().position,worn=look();
  return {
    update(){
      const shown=visible(),p=pose();
      root.setEnabled(shown);
      travelled+=Math.hypot(p.position.x-last.x,p.position.z-last.z);last=p.position;
      if(!shown)return;
      if(look()!==worn)copy.wear(worn=look());
      applyPose(root,p);
      copy.roll(travelled);copy.update();drive();
    },
    dispose(){lights.dispose();copy.dispose();root.dispose(false,false)}
  };
}
