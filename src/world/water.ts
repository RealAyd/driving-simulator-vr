import {MaterialPluginBase} from '@babylonjs/core/Materials/materialPluginBase';
import {Color3,StandardMaterial,type Scene} from '../engine/babylon';
import type {MaterialDefines} from '@babylonjs/core/Materials/materialDefines';
import type {UniformBuffer} from '@babylonjs/core/Materials/uniformBuffer';
import type {AbstractEngine} from '@babylonjs/core/Engines/abstractEngine';
import type {SubMesh} from '@babylonjs/core/Meshes/subMesh';

/**
 * Water: the sea, rivers and lakes. Grey-green, with the sky of the hour in it (more the flatter it is looked along), the
 * sun's glitter, and small waves that move. All worked out per pixel in the material: no pictures, no extra passes.
 */
export interface WaterSky{
  /** The sky at the horizon and overhead, as the materials must have them (surfaces.ts beforeTone). */
  horizon:Color3;zenith:Color3;
  /** How much light falls on the water itself (1: a bright day), and the sun's glitter on it. */
  light:number;sun:Color3;
  /** How rough the water is (1: a light breeze). */
  waves:number;
}
const state:WaterSky={horizon:new Color3(.7,.75,.8),zenith:new Color3(.3,.45,.7),light:1,sun:new Color3(.9,.85,.75),waves:1};
const towardsSun={x:0,y:1,z:0};

/** The sky the water shows, by the conditions (weather.ts); `direction`: the way the sun shines. */
export function setWaterSky(sky:WaterSky,direction?:{x:number;y:number;z:number}):void{
  Object.assign(state,sky);
  if(direction){const l=Math.hypot(direction.x,direction.y,direction.z)||1;towardsSun.x=-direction.x/l;towardsSun.y=-direction.y/l;towardsSun.z=-direction.z/l}
}

/** The waves go round once in this time (seconds), so the clock stays small enough for a phone's arithmetic. */
const ROUND=120;
/** Each: which way it runs (radians), its length (metres), how steep, and how often it passes in ROUND. */
const WAVES=[[.35,8.3,.016,43],[1.5,5.1,.02,56],[-.75,3.3,.024,72],[2.6,2.1,.026,91],[.9,1.3,.028,115]] as const;
const f=(v:number)=>v.toFixed(5);
const RIPPLE=WAVES.map(([a,l,s,n])=>{
  const k=2*Math.PI/l,x=Math.cos(a),z=Math.sin(a);
  // (Each fades out where it would be finer than the picture.)
  return `seaS+=vec2(${f(x)},${f(z)})*(cos(dot(seaQ,vec2(${f(x*k)},${f(z*k)}))+seaTime.x*${f(2*Math.PI*n)})*${f(s)}*(1.-smoothstep(${f(l*.18)},${f(l*.5)},seaPx)));`;
}).join('\n  ');

class WaterPlugin extends MaterialPluginBase{
  constructor(material:StandardMaterial){
    super(material,'Water',200,{WATER:true});
    this.registerForExtraEvents=true;
    this._enable(true);
  }
  override getClassName():string{return 'WaterPlugin'}
  override prepareDefines(defines:MaterialDefines):void{defines['WATER']=true}
  override getUniforms(){return {externalUniforms:['seaTime','seaHorizon','seaZenith','seaSun','seaTo']}}
  override hardBindForSubMesh(_ubo:UniformBuffer,_scene:Scene,_engine:AbstractEngine,subMesh:SubMesh):void{
    const e=subMesh.effect;
    if(!e)return;
    e.setFloat4('seaTime',performance.now()/1000/ROUND%1,state.light,state.waves,0);
    e.setFloat4('seaHorizon',state.horizon.r,state.horizon.g,state.horizon.b,1);
    e.setFloat4('seaZenith',state.zenith.r,state.zenith.g,state.zenith.b,1);
    e.setFloat4('seaSun',state.sun.r,state.sun.g,state.sun.b,1);
    e.setFloat4('seaTo',towardsSun.x,towardsSun.y,towardsSun.z,0);
  }
  override getCustomCode(shaderType:string):{[point:string]:string}|null{
    if(shaderType!=='fragment')return null;
    return {CUSTOM_FRAGMENT_DEFINITIONS:'uniform vec4 seaTime;uniform vec4 seaHorizon;uniform vec4 seaZenith;uniform vec4 seaSun;uniform vec4 seaTo;',
      CUSTOM_FRAGMENT_BEFORE_FOG:`{
  vec2 seaP=vPositionW.xz,seaS=vec2(0.);
  vec3 seaE=vEyePosition.xyz-vPositionW;
  float seaD=length(seaE);vec3 seaV=seaE/seaD;
  // Metres of water to a pixel, along the line of sight.
  float seaPx=seaD*.0016/max(abs(seaV.y),.012);
  // (Bent a little, this way and that, so that no line of waves runs on for ever.)
  vec2 seaQ=seaP+vec2(sin(seaP.y*.11+sin(seaP.x*.043)*2.),sin(seaP.x*.13+sin(seaP.y*.037)*2.))*1.9;
  ${RIPPLE}
  // Wide, slow light and dark: cat's paws of wind.
  float seaW=sin(dot(seaP,vec2(.021,.034))+2.*sin(seaP.x*.013))*sin(dot(seaP,vec2(-.047,.029))+1.3*sin(seaP.y*.019));
  seaS*=seaTime.z*(1.+.35*seaW);
  vec3 seaN=normalize(vec3(-seaS.x,1.,-seaS.y));
  float seaC=max(dot(seaN,seaV),0.);
  // (Far off no wave is seen on its own, but all of them tilt the water: it shows sky from higher up, and less of it.)
  float seaF=.02+.98*pow(1.-min(1.,seaC+.1),5.);
  vec3 seaR=reflect(-seaV,seaN);
  float seaUp=pow(clamp(abs(seaR.y)+.1+.05*seaW,0.,1.),.55);
  vec3 seaSky=mix(seaHorizon.rgb,seaZenith.rgb,seaUp);
  vec3 seaBody=mix(vec3(.24,.34,.35),vec3(.29,.4,.39),.5+.5*seaW)*seaTime.y;
  color.rgb=mix(seaBody,seaSky,seaF);
  color.rgb+=seaSun.rgb*(pow(max(dot(seaR,seaTo.xyz),0.),90.)*.45);
}`};
  }
}

export function waterMaterial(scene:Scene,name:string):StandardMaterial{
  const m=new StandardMaterial(name,scene);
  // (Its colour is all its own: none of the lamps' and shadows' arithmetic is made ready, or done, for it.)
  m.disableLighting=true;
  new WaterPlugin(m);
  return m;
}
