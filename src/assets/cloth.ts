import '@babylonjs/core/Materials/materialPluginManager';
import {MaterialPluginBase} from '@babylonjs/core/Materials/materialPluginBase';
import type {MaterialDefines} from '@babylonjs/core/Materials/materialDefines';
import {RegisterClass} from '@babylonjs/core/Misc/typeStore';
import type {StandardMaterial} from '../engine/babylon';

/**
 * People's clothes: no cloth is truly black. The darkest, a black coat, still throws back about a thirtieth of the
 * light; the people's pictures go down to nothing, and are black round their edges too, which spreads over the whole
 * person as the picture is drawn small. So people were black cut-outs, near by and more so far off. Their darkest parts
 * are lifted to a real black cloth's; everything lighter (faces, most clothes) stays as it is.
 */
const DARKEST=.17;

export class ClothPlugin extends MaterialPluginBase{
  constructor(material:StandardMaterial){
    super(material,'Cloth',195,{CLOTH:false});
    this._enable(true);
  }
  override getClassName():string{return 'ClothPlugin'}
  override prepareDefines(defines:MaterialDefines):void{defines['CLOTH']=true}
  override getCustomCode(shaderType:string):{[point:string]:string}|null{
    if(shaderType!=='fragment')return null;
    return {CUSTOM_FRAGMENT_UPDATE_DIFFUSE:`baseColor.rgb+=${DARKEST}*max(0.,1.-dot(baseColor.rgb,vec3(.75)));`};
  }
}
// (A copy of a person's material, a rider's jacket in its own colour, makes its plugins again by this name.)
RegisterClass('BABYLON.ClothPlugin',ClothPlugin);
