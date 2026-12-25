import {Color3,DynamicTexture,Texture,type Scene,type StandardMaterial} from '../engine/babylon';
import {FresnelParameters} from '@babylonjs/core/Materials/fresnelParameters';
import '@babylonjs/core/Materials/materialPluginManager';
import {MaterialPluginBase} from '@babylonjs/core/Materials/materialPluginBase';
import type {Material} from '@babylonjs/core/Materials/material';
import type {MaterialDefines} from '@babylonjs/core/Materials/materialDefines';

/**
 * The vehicles' finish: paint, glass and chrome that reflect the street and sky, as a car's do. The reflection is one
 * small picture of the surroundings (a street of houses under the sky, painted to the conditions: see setVehicleSky),
 * looked up once per pixel, not a live render: on a phone it costs about as much as the sun's highlight. Facing the
 * eye a panel shows little of it; towards its edges (Fresnel) more, so a car's shape reads in the reflections.
 */

/** How much each surface reflects: facing the eye, at a grazing angle, and how sharply it turns (smaller: later). */
export interface Finish{facing:number;edge:number;power:number}
export const FINISHES={
  // Clear-coated paint: a hint of the sky on the bonnet and roof, the street along the sides.
  paint:{facing:.06,edge:.78,power:.4},
  // Tinted glass: the sky and the houses opposite show in it.
  glass:{facing:.16,edge:.9,power:.45},
  // Alloy rims, chrome and bright metal.
  metal:{facing:.16,edge:.55,power:.6},
  // Lamp lenses (clear plastic over a reflector).
  lens:{facing:.25,edge:.8,power:.5},
  // Black plastic trim: a faint sheen at the edges.
  trim:{facing:.02,edge:.3,power:.35}
} as const satisfies Record<string,Finish>;
export type FinishKind=keyof typeof FINISHES;

/** The reflection picture's size: round the horizon by up and down (it is soft: reflections on a car are small). */
const W=256,H=128;
const skies=new WeakMap<Scene,DynamicTexture>();

/** The scene's shared reflection picture (made on first use, in the day's look until setVehicleSky). */
export function vehicleSky(scene:Scene):DynamicTexture{
  let tex=skies.get(scene);
  if(!tex){
    tex=new DynamicTexture('vehicle-sky',{width:W,height:H},scene,true);
    tex.coordinatesMode=Texture.EQUIRECTANGULAR_MODE;
    tex.wrapU=Texture.WRAP_ADDRESSMODE;tex.wrapV=Texture.CLAMP_ADDRESSMODE;
    skies.set(scene,tex);
    // Shared by every vehicle: a vehicle disposed with its materials and textures must not take it with it (the
    // others would lose their reflections); it goes with the scene.
    const dispose=tex.dispose.bind(tex);
    tex.dispose=()=>{};
    scene.onDisposeObservable.addOnce(dispose);
    paint(tex,DAY_SKY);
  }
  return tex;
}

/**
 * A material's copy with the same pictures. (Babylon's own `clone` copies those too: each copy's sky and cloth stayed when it
 * was thrown away, some twenty more every drive, and a copied sky was never repainted for the dark.)
 */
export function cloneSharing(material:StandardMaterial,name:string):StandardMaterial{
  const copy=material.clone(name);
  for(const k of ['diffuseTexture','ambientTexture','opacityTexture','reflectionTexture','emissiveTexture','specularTexture','bumpTexture','lightmapTexture','refractionTexture'] as const){
    const own=copy[k],shared=material[k];
    if(own!==shared){copy[k]=shared;own?.dispose()}
  }
  return copy;
}

/** What the reflection shows: the sky overhead and at the horizon, the houses' and the road's colours; lamps after dark. */
export interface SkyLook{zenith:Color3;horizon:Color3;houses:Color3;ground:Color3;lamps:boolean}
const DAY_SKY:SkyLook={zenith:new Color3(.42,.6,.84),horizon:new Color3(.86,.9,.93),houses:new Color3(.4,.33,.3),ground:new Color3(.3,.3,.31),lamps:false};

/** Repaints the reflection for the conditions (Weather calls this as the light changes). */
export function setVehicleSky(scene:Scene,look:SkyLook):void{paint(vehicleSky(scene),look)}

/**
 * The picture (equirectangular, top row straight up): sky from the zenith down to a bright haze at the horizon; a
 * street of houses standing up to about 20 degrees above it (rooflines and chimneys of varied heights, a little darker
 * at the top where the eaves are); the road below, lighter towards the horizon. After dark, street lamps as small warm
 * points along the rooflines.
 */
function paint(tex:DynamicTexture,look:SkyLook):void{
  const ctx=tex.getContext() as unknown as CanvasRenderingContext2D,img=ctx.createImageData(W,H),d=img.data;
  let seed=9173;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  // Each column's roofline (degrees above the horizon): houses 8 to 14 columns wide, the odd taller block.
  const roof=new Float32Array(W);
  for(let x=0;x<W;){
    const w=8+Math.floor(rand()*7),h=7+rand()*9+(rand()<.15?7:0),chimney=Math.floor(rand()*w);
    for(let i=0;i<w&&x+i<W;i++)roof[x+i]=h+(i===chimney||i===chimney+1?2.5:0);
    x+=w;
  }
  const lamp=new Set<number>();
  if(look.lamps)for(let x=6;x<W;x+=18+Math.floor(rand()*10))lamp.add(x);
  const mix=(a:Color3,b:Color3,t:number):[number,number,number]=>[a.r+(b.r-a.r)*t,a.g+(b.g-a.g)*t,a.b+(b.b-a.b)*t];
  for(let y=0;y<H;y++){
    // Degrees above the horizon (90 straight up, −90 straight down).
    const alt=90-(y+.5)/H*180;
    for(let x=0;x<W;x++){
      let c:[number,number,number];
      if(alt<0){
        // The road: the horizon's haze close to it, darker below.
        const t=Math.min(1,-alt/12);
        c=mix(look.horizon,look.ground,.55+.45*t);
      }else if(alt<roof[x]!){
        // A house front: windows a little darker in rows, the eaves darkest.
        const eave=alt>roof[x]!-1.2?.75:1,window=(Math.floor(alt/3.2)%2===1&&x%5>1)?.82:1;
        c=mix(look.houses,look.horizon,.25*(1-alt/30));
        c=[c[0]*eave*window,c[1]*eave*window,c[2]*eave*window];
      }else{
        const t=Math.pow(Math.min(1,alt/70),.6);
        c=mix(look.horizon,look.zenith,t);
      }
      // A street lamp's glow just above the roofline.
      for(const lx of lamp){const dx=x-lx,dy=alt-(roof[lx]!+3);const g=Math.exp(-(dx*dx+dy*dy*2)/5);if(g>.01)c=[c[0]+g*1,c[1]+g*.78,c[2]+g*.45]}
      const i=(y*W+x)*4;
      d[i]=Math.min(255,Math.round(c[0]*255));d[i+1]=Math.min(255,Math.round(c[1]*255));d[i+2]=Math.min(255,Math.round(c[2]*255));d[i+3]=255;
    }
  }
  ctx.putImageData(img,0,0);
  tex.update(true);
}

/** Gives a material its finish: the reflection picture, strongest at grazing angles. */
export function applyFinish(material:StandardMaterial,kind:FinishKind):void{
  const f=FINISHES[kind];
  material.reflectionTexture=vehicleSky(material.getScene());
  material.reflectionFresnelParameters=fresnel(f);
}

function fresnel(f:Finish):FresnelParameters{
  // Babylon's term is (bias + cos)^power, 1 facing the eye: the reflection is `facing` there and `edge` at grazing.
  return new FresnelParameters({bias:0,power:f.power,leftColor:new Color3(f.edge,f.edge,f.edge),rightColor:new Color3(f.facing,f.facing,f.facing)});
}

/**
 * Parked cars (all of a section in one mesh, one material): each vertex's alpha is how much it reflects (glass fully,
 * paint most, tyres not at all), so one material still gives each part its finish. The alpha is not blending: the
 * mesh stays opaque.
 */
export function applyParkedFinish(material:StandardMaterial):void{
  applyFinish(material,'paint');
  if(!material.pluginManager?.getPlugin(ReflectivityPlugin.Name))new ReflectivityPlugin(material);
}

/** How much a parked car's part reflects (its vertex alpha), by the finish it would have on a moving car. */
export function reflectivity(kind:FinishKind|null):number{
  if(!kind)return 0;
  // (Against the paint's finish, which the parked material has, at the same angles. Paint a little less than a moving
  // car's: the simplified parked bodies' small dents showed in a full reflection.)
  return kind==='glass'?1:kind==='paint'?.7:kind==='metal'||kind==='lens'?.6:.3;
}

class ReflectivityPlugin extends MaterialPluginBase{
  static readonly Name='VehicleReflectivity';
  constructor(material:Material){
    super(material,ReflectivityPlugin.Name,200,{VEHICLE_REFLECTIVITY:false});
    this._enable(true);
  }
  override prepareDefines(defines:MaterialDefines):void{defines['VEHICLE_REFLECTIVITY']=true}
  override getClassName():string{return 'ReflectivityPlugin'}
  override getCustomCode(shaderType:string):{[point:string]:string}|null{
    // (The vertex colour's alpha carried through without blending; the reflection, added to the colour, scaled by it.)
    if(shaderType==='vertex')return {CUSTOM_VERTEX_MAIN_END:'#if defined(VEHICLE_REFLECTIVITY) && defined(VERTEXCOLOR) && !defined(VERTEXALPHA)\nvColor.a=color.a;\n#endif'};
    return {CUSTOM_FRAGMENT_BEFORE_FOG:'#if defined(VEHICLE_REFLECTIVITY) && defined(VERTEXCOLOR) && defined(REFLECTION)\ncolor.rgb-=reflectionColor.rgb*(1.0-vColor.a);\n#endif'};
  }
}
