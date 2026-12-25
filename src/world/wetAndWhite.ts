import '@babylonjs/core/Materials/materialPluginManager';
import {MaterialPluginBase} from '@babylonjs/core/Materials/materialPluginBase';
import {RegisterMaterialPlugin} from '@babylonjs/core/Materials/materialPluginManager';
import type {RawTexture} from '@babylonjs/core/Materials/Textures/rawTexture';
import type {MaterialDefines} from '@babylonjs/core/Materials/materialDefines';
import type {UniformBuffer} from '@babylonjs/core/Materials/uniformBuffer';
import type {AbstractEngine} from '@babylonjs/core/Engines/abstractEngine';
import type {SubMesh} from '@babylonjs/core/Meshes/subMesh';
import {Color3,StandardMaterial,type Scene} from '../engine/babylon';
import {REACH,type KerbMap} from './kerbMap';

/**
 * What rain and snow leave on the street, worked out in the materials' own shader:
 *  - puddles on the road, along the kerb and where it lies low, with the sky and the street soft in them and rings while it rains;
 *  - a thin cover of snow on what faces up (roofs, verges, pavements, parked cars), and on the road only where wheels do not go.
 * Nothing is added to the shaders in any other weather.
 */
const state={
  puddles:false,snow:false,/** A phone's: fewer looks at the patches for each dot. */simple:false,rings:0,time:0,
  map:null as KerbMap|null,patches:null as RawTexture|null,
  horizon:new Color3(),zenith:new Color3(),houses:new Color3()
};

/** How much of a surface that faces up snow covers (the rest shows through in patches). Not in the list: none. */
export function snowOn(material:string):number{
  if(/^(grass|ground-grass|ground-verge)$/.test(material))return .46;
  if(/^(pavement|ground-paving|ground-plain)$/.test(material))return .62;
  if(material==='kerb')return .66;
  if(material==='ground-tarmac')return .34;
  if(/^(scenery-|house-|street-kit)/.test(material))return .86;
  if(material==='parked-cars')return .84;
  if(material==='trees')return .38;
  return 0;
}
const ROAD='tarmac';

const DEFINITIONS=`#if defined(PUDDLES) || defined(SNOWED)
uniform sampler2D wwMap;
uniform sampler2D wwPatches;
uniform vec4 wwBox;
uniform vec4 wwNow;
#endif
#ifdef PUDDLES
uniform vec3 wwHorizon;
uniform vec3 wwZenith;
uniform vec3 wwHouses;
#endif`;

const SNOW=`#ifdef SNOWED
// (Nothing is looked up for a wall.)
if(normalW.y>wwNow.z){
#ifdef SNOWSIMPLE
  vec2 wwQ=texture2D(wwPatches,vPositionW.xz*.16).rg;float wwN=wwQ.r*.62+wwQ.g*.38,wwC;
#else
  vec2 wwP=texture2D(wwPatches,vPositionW.xz*.047).rg,wwQ=texture2D(wwPatches,vPositionW.xz*.31).rg;
  float wwN=wwP.r*.5+wwQ.g*.32+wwQ.r*.18,wwC;
#endif
#ifdef SNOWROAD
  // Metres in from the kerb: swept snow along it, two wheel tracks to a lane, a little left between them and along the middle.
  float wwD=texture2D(wwMap,(vPositionW.xz-wwBox.xy)*wwBox.z).r*${REACH.toFixed(1)};
  float wwLeft=(1.-smoothstep(.12,.55,wwD))*.8+(1.-smoothstep(.1,.42,abs(wwD-1.62)))*.42+smoothstep(2.75,3.1,wwD)*(1.-smoothstep(3.3,3.8,wwD))*.4;
  wwC=smoothstep(.62,.95,wwLeft*step(.02,wwD)+wwN*.9)*.72;
  vec3 wwWhite=vec3(.66,.68,.71);
#else
  wwC=smoothstep(1.-wwBox.w,1.18-wwBox.w,wwN+.16)*smoothstep(wwNow.z,wwNow.z+.3,normalW.y);
#ifdef SNOWDRAIN
  // (A drain in the road: warm, and driven over.)
  wwC*=1.-step(.02,texture2D(wwMap,(vPositionW.xz-wwBox.xy)*wwBox.z).r);
#endif
  vec3 wwWhite=vec3(.86,.885,.92)*(.93+.12*wwQ.r);
#endif
  baseColor.rgb=mix(baseColor.rgb,wwWhite,wwC);diffuseColor=mix(diffuseColor,vec3(1.),wwC);
}
#endif`;

const PUDDLE=`#ifdef PUDDLES
{
  vec4 wwM=texture2D(wwMap,(vPositionW.xz-wwBox.xy)*wwBox.z);
  float wwD=wwM.r*${REACH.toFixed(1)};
  vec2 wwP=texture2D(wwPatches,vPositionW.xz*.021).rg,wwQ=texture2D(wwPatches,vPositionW.xz*.083).rg;
  // Water stands along the kerb, where the road lies low, and in the odd hollow.
  float wwKerb=(1.-smoothstep(.2,1.,wwD))*smoothstep(.01,.06,wwD);
  float wwIn=smoothstep(.75,.835,wwKerb*.4+wwM.g*.35+wwP.r*.62+wwQ.g*.16);
  if(wwIn>.01){
    vec3 wwNormal=vec3(0.,1.,0.);
    float wwFar=length(vEyePosition.xyz-vPositionW);
    if(wwNow.y>0.&&wwFar<16.){
      // Rings: one drop at a time in each square, somewhere in it.
      vec2 wwCell=vPositionW.xz*3.2,wwId=floor(wwCell);
      float wwH=fract(sin(dot(mod(wwId,97.),vec2(12.9898,78.233)))*43758.5453),wwT=wwNow.x*(1.+floor(wwH*3.)*.25)+wwH*7.;
      float wwH2=fract(sin((wwH+floor(wwT))*91.7)*4375.5),wwAge=fract(wwT);
      vec2 wwTo=fract(wwCell)-.5-vec2(wwH2-.5,fract(wwH2*17.)-.5)*.4;
      float wwR=length(wwTo)+1e-4,wwOff=(wwR-wwAge*.32)*26.;
      float wwWave=sin(wwOff)*exp(-wwOff*wwOff*.12)*(1.-wwAge)*wwNow.y*(1.-smoothstep(9.,16.,wwFar));
      wwNormal=normalize(vec3(wwTo.x/wwR*wwWave*.3,1.,wwTo.y/wwR*wwWave*.3));
    }
    vec3 wwRay=reflect(-viewDirectionW,wwNormal);
    float wwCos=clamp(dot(viewDirectionW,wwNormal),0.,1.),wwF=min(.72,.03+.97*pow(1.-wwCos,4.2));
    // The street stands about this high along the road's sides, soft in rough water.
    float wwTop=.01+.05*texture2D(wwPatches,normalize(wwRay.xz)*.4).r;
    vec3 wwSeen=mix(wwHouses,mix(wwHorizon,wwZenith,smoothstep(0.,.7,wwRay.y)),smoothstep(wwTop-.03,wwTop+.07,wwRay.y)*.8+.2);
    color.rgb=mix(color.rgb,color.rgb*.74*(1.-wwF)+wwSeen*wwF,wwIn);
  }
}
#endif`;

class WetAndWhitePlugin extends MaterialPluginBase{
  static readonly Name='WetAndWhite';
  private readonly road:boolean;private readonly drains:boolean;
  constructor(private readonly owner:StandardMaterial,private readonly cover:number){
    super(owner,WetAndWhitePlugin.Name,195,{PUDDLES:false,SNOWED:false,SNOWROAD:false,SNOWDRAIN:false,SNOWSIMPLE:false});
    this.road=owner.name===ROAD;this.drains=owner.name==='scenery-detail';
    this.registerForExtraEvents=true;
    this._enable(true);
  }
  override getClassName():string{return 'WetAndWhitePlugin'}
  override prepareDefines(defines:MaterialDefines):void{
    const ready=!!state.map?.texture;
    defines['PUDDLES']=ready&&state.puddles&&this.road;
    defines['SNOWED']=ready&&state.snow;defines['SNOWROAD']=ready&&state.snow&&this.road;
    defines['SNOWDRAIN']=ready&&state.snow&&this.drains;
    defines['SNOWSIMPLE']=state.simple;
  }
  override getUniforms(){return {externalUniforms:['wwBox','wwNow','wwHorizon','wwZenith','wwHouses']}}
  override getSamplers(samplers:string[]):void{samplers.push('wwMap','wwPatches')}
  // (On every draw, frozen materials too: the map moves on with the car.)
  override hardBindForSubMesh(_ubo:UniformBuffer,_scene:Scene,_engine:AbstractEngine,subMesh:SubMesh):void{
    if(!(state.snow||state.puddles&&this.road)||!state.map?.texture)return;
    const e=subMesh.effect;
    if(!e)return;
    e.setTexture('wwMap',state.map.texture);e.setTexture('wwPatches',state.patches);
    e.setFloat4('wwBox',...state.map.box,this.cover);
    // (Leaves catch it on their upper half; elsewhere it lies on what is not steep.)
    e.setFloat4('wwNow',state.time,state.rings,this.owner.name==='trees'?.15:.45,0);
    if(state.puddles){e.setColor3('wwHorizon',state.horizon);e.setColor3('wwZenith',state.zenith);e.setColor3('wwHouses',state.houses)}
  }
  override getCustomCode(shaderType:string):{[point:string]:string}|null{
    return shaderType==='fragment'?{CUSTOM_FRAGMENT_DEFINITIONS:DEFINITIONS,CUSTOM_FRAGMENT_UPDATE_DIFFUSE:SNOW,CUSTOM_FRAGMENT_BEFORE_FOG:PUDDLE}:null;
  }
}

let installed=false;
/** The street's materials made from now on can be wet and white. (Call before any is made.) */
export function installWetAndWhite():void{
  if(installed)return;
  installed=true;
  RegisterMaterialPlugin(WetAndWhitePlugin.Name,m=>{
    if(!(m instanceof StandardMaterial))return null;
    const cover=snowOn(m.name);
    return cover>0||m.name===ROAD?new WetAndWhitePlugin(m,cover):null;
  });
}

/** What lies on the street now. `map` is made first (the shaders read it). */
export function setGroundWeather(scene:Scene,now:{puddles:boolean;snow:boolean;simple:boolean;rings:number;map:KerbMap|null;patches:RawTexture|null;horizon:Color3;zenith:Color3;houses:Color3}):void{
  const changed=state.puddles!==now.puddles||state.snow!==now.snow;
  Object.assign(state,now);
  if(!changed)return;
  for(const m of scene.materials){
    if(!(m instanceof StandardMaterial)||!(snowOn(m.name)>0||m.name===ROAD))continue;
    const frozen=m.isFrozen;
    if(frozen)m.unfreeze();
    m.markAsDirty(StandardMaterial.AllDirtyFlag);
    if(frozen)m.freeze();
  }
}
/** Once a frame (seconds; begins again every so often, on a whole number of rings). */
export function groundTime(t:number):void{state.time=t%240}
