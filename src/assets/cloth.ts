import '@babylonjs/core/Materials/materialPluginManager';
import {MaterialPluginBase} from '@babylonjs/core/Materials/materialPluginBase';
import type {MaterialDefines} from '@babylonjs/core/Materials/materialDefines';
import type {UniformBuffer} from '@babylonjs/core/Materials/uniformBuffer';
import {RegisterClass} from '@babylonjs/core/Misc/typeStore';
import type {StandardMaterial} from '../engine/babylon';

/**
 * People's clothes: no cloth is truly black. The darkest, a black coat, still throws back about a thirtieth of the
 * light; the people's pictures go down to nothing, and are black round their edges too, which spreads over the whole
 * person as the picture is drawn small. So people were black cut-outs, near by and more so far off. Their darkest parts
 * are lifted to a real black cloth's; everything lighter (faces, most clothes) stays as it is.
 */
const DARKEST=[.17,.17,.17] as const;
/** Two of them are in black from head to foot (a robe, a suit), and read as a hole in the street whatever black it is: theirs is
 * dyed. By the cloth's own material (tools/assets/rocketbox-more.mjs: rb-woman-5, rb-woman-7). */
const NAVY=[.13,.18,.28] as const,GREY=[.3,.3,.34] as const,DYED:Readonly<Record<string,readonly [number,number,number]>>={f201_body:NAVY,f014_body:GREY};

export class ClothPlugin extends MaterialPluginBase{
  private readonly cloth:readonly [number,number,number];

  constructor(material:StandardMaterial){
    super(material,'Cloth',195,{CLOTH:false});
    this.cloth=Object.entries(DYED).find(([name])=>material.name.includes(name))?.[1]??DARKEST;
    this._enable(true);
  }
  override getClassName():string{return 'ClothPlugin'}
  // (How dark is given to it as a value: one program for everybody's clothes. Each dye had its own, made and first drawn behind the
  // loading screen.)
  override prepareDefines(defines:MaterialDefines):void{defines['CLOTH']=true}
  override getUniforms(){return {ubo:[{name:'clothDarkest',size:3,type:'vec3'}],fragment:'uniform vec3 clothDarkest;'}}
  override bindForSubMesh(ubo:UniformBuffer):void{ubo.updateFloat3('clothDarkest',...this.cloth)}
  override getCustomCode(shaderType:string):{[point:string]:string}|null{
    if(shaderType!=='fragment')return null;
    return {CUSTOM_FRAGMENT_UPDATE_DIFFUSE:'baseColor.rgb+=clothDarkest*max(0.,1.-dot(baseColor.rgb,vec3(.75)));'};
  }
}
// (A copy of a person's material, a rider's jacket in its own colour, makes its plugins again by this name.)
RegisterClass('BABYLON.ClothPlugin',ClothPlugin);
