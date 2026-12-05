/**
 * Experiment (?tiles=1): one map, seen from above, of the strip of ground the built world keeps (the route and what
 * stands beside it). Built-world materials are drawn only inside it; Google's 3D tiles only outside it. Nothing is
 * changed unless the experiment is on: the plug-in is only registered then.
 */
import '@babylonjs/core/Materials/materialPluginManager';
import {MaterialPluginBase} from '@babylonjs/core/Materials/materialPluginBase';
import {RegisterMaterialPlugin} from '@babylonjs/core/Materials/materialPluginManager';
import type {Material} from '@babylonjs/core/Materials/material';
import type {MaterialDefines} from '@babylonjs/core/Materials/materialDefines';
import type {UniformBuffer} from '@babylonjs/core/Materials/uniformBuffer';
import type {BaseTexture} from '@babylonjs/core/Materials/Textures/baseTexture';
import type {Scene} from '@babylonjs/core/scene';

export const CORRIDOR_OFF=0,CORRIDOR_BUILT=1,CORRIDOR_TILES=2;

/** The map now in use: its texture and the ground it covers (x0, z0, width, depth in scene metres). */
export const corridor:{mask:BaseTexture|null;box:[number,number,number,number]}={mask:null,box:[0,0,1,1]};

const plugins=new WeakMap<Material,CorridorPlugin>();

class CorridorPlugin extends MaterialPluginBase{
  static readonly Name='Corridor';
  mode=CORRIDOR_OFF;
  constructor(material:Material){
    super(material,CorridorPlugin.Name,210,{CORRIDOR:false});
    this._enable(true);
    plugins.set(material,this);
  }
  override prepareDefines(defines:MaterialDefines):void{defines['CORRIDOR']=true}
  override getClassName():string{return 'CorridorPlugin'}
  override getUniforms(){
    return {ubo:[{name:'corridorBox',size:4,type:'vec4'},{name:'corridorMode',size:1,type:'float'}],
      fragment:'#ifdef CORRIDOR\nuniform vec4 corridorBox;\nuniform float corridorMode;\n#endif'};
  }
  override getSamplers(samplers:string[]):void{samplers.push('corridorMask')}
  override bindForSubMesh(ubo:UniformBuffer,scene:Scene):void{
    // (Mirrors and the reversing camera show the built world whole: the tiles are not drawn in them.)
    const name=scene.activeCamera?.name??'';
    const whole=this.mode===CORRIDOR_BUILT&&(name.startsWith('mirror-camera')||name==='rear-camera');
    ubo.updateFloat('corridorMode',corridor.mask&&!whole?this.mode:CORRIDOR_OFF);
    ubo.updateFloat4('corridorBox',...corridor.box);
    if(corridor.mask)ubo.setTexture('corridorMask',corridor.mask);
  }
  override getCustomCode(shaderType:string):{[point:string]:string}|null{
    if(shaderType!=='fragment')return null;
    return {
      CUSTOM_FRAGMENT_DEFINITIONS:'#ifdef CORRIDOR\nuniform sampler2D corridorMask;\n#endif',
      CUSTOM_FRAGMENT_MAIN_BEGIN:`#ifdef CORRIDOR
if(corridorMode>0.5){
  vec2 cuv=(vPositionW.xz-corridorBox.xy)/corridorBox.zw;
  float inside=(cuv.x<0.0||cuv.x>1.0||cuv.y<0.0||cuv.y>1.0)?0.0:texture2D(corridorMask,cuv).r;
  if(corridorMode<1.5?inside<0.5:inside>=0.5)discard;
}
#endif`
    };
  }
}

/** Every standard and PBR material made from now on can be cut by the map (until a mode is set, it is not). */
export function registerCorridor():void{
  RegisterMaterialPlugin(CorridorPlugin.Name,material=>{
    const kind=material.getClassName();
    return kind==='StandardMaterial'||kind==='PBRMaterial'?new CorridorPlugin(material):null;
  });
}

export function setCorridorMode(material:Material|null|undefined,mode:number):void{
  if(!material)return;
  const p=plugins.get(material);
  if(p)p.mode=mode;
  const subs=(material as {subMaterials?:(Material|null)[]}).subMaterials;
  if(subs)for(const s of subs)setCorridorMode(s,mode);
}
