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
/** Two of them are in black from head to foot (a robe, a suit), and read as a hole in the street whatever black it is: theirs is
 * dyed. By the cloth's own material (tools/assets/rocketbox-more.mjs: rb-woman-5, rb-woman-7). */
const DYES={NAVY:[.13,.18,.28],GREY:[.3,.3,.34]} as const;
const DYED:Readonly<Record<string,keyof typeof DYES>>={f201_body:'NAVY',f014_body:'GREY'};

export class ClothPlugin extends MaterialPluginBase{
  private readonly dye:keyof typeof DYES|undefined;

  constructor(material:StandardMaterial){
    super(material,'Cloth',195,{CLOTH:false,CLOTH_NAVY:false,CLOTH_GREY:false});
    this.dye=Object.entries(DYED).find(([name])=>material.name.includes(name))?.[1];
    this._enable(true);
  }
  override getClassName():string{return 'ClothPlugin'}
  // (Told apart by what is defined, so that one's drawing is not shared with another's.)
  override prepareDefines(defines:MaterialDefines):void{defines['CLOTH']=true;for(const dye of Object.keys(DYES))defines[`CLOTH_${dye}`]=dye===this.dye}
  override getCustomCode(shaderType:string):{[point:string]:string}|null{
    if(shaderType!=='fragment')return null;
    const dyes=Object.entries(DYES).map(([dye,rgb])=>`#ifdef CLOTH_${dye}\ncloth=vec3(${rgb.join(',')});\n#endif\n`).join('');
    return {CUSTOM_FRAGMENT_UPDATE_DIFFUSE:`vec3 cloth=vec3(${DARKEST});\n${dyes}baseColor.rgb+=cloth*max(0.,1.-dot(baseColor.rgb,vec3(.75)));`};
  }
}
// (A copy of a person's material, a rider's jacket in its own colour, makes its plugins again by this name.)
RegisterClass('BABYLON.ClothPlugin',ClothPlugin);
