import '@babylonjs/core/Materials/materialPluginManager';
import {MaterialPluginBase} from '@babylonjs/core/Materials/materialPluginBase';
import {RegisterMaterialPlugin} from '@babylonjs/core/Materials/materialPluginManager';
import {RawTexture} from '@babylonjs/core/Materials/Textures/rawTexture';
import {Color3,StandardMaterial,Texture,type Scene} from '../engine/babylon';
import type {Material} from '@babylonjs/core/Materials/material';
import type {MaterialDefines} from '@babylonjs/core/Materials/materialDefines';
import type {UniformBuffer} from '@babylonjs/core/Materials/uniformBuffer';
import type {AbstractEngine} from '@babylonjs/core/Engines/abstractEngine';
import type {SubMesh} from '@babylonjs/core/Meshes/subMesh';
import type {Lamp} from './streetscape';

/**
 * Light after dark and in the wet, worked out in the materials' own shader so it falls on everything (road, walls,
 * cars, people, signs) and not only on the ground:
 *  - every street lamp's light, from one picture of the streets seen from above, round the car (`LampMap`): a single
 *    look-up per pixel however many lamps there are;
 *  - the car's own headlights: dipped (cut off at the height of the lamps, reaching up on the kerb side) or main beam;
 *  - a wet road's shine: the sky in it by day, the lamps in it at night.
 * Nothing is added to the shaders on a dry day.
 */
const SIZE=512;
/** The lamp picture covers this square (metres), moved on when the car is this far from its middle. */
const SPAN=512,MOVE=56;
/** A lantern's light on the road: metres across it and along it at which it has fallen to about a third. */
const ACROSS=7,ALONG=11.5,REACH=30;
/** Ground heights are kept in the picture too, in steps, up to this far above and below the car's (metres). */
const RISE=64;

/** How bright the street lamps' light is (a lit road at night is well short of the same road by day). */
const LAMPLIGHT=.9;
/** How much of the sky a wet road shows seen along it; how many of the nearest lanterns shine in it, how far off (metres),
 * and how narrow their streaks are (larger: narrower). */
const SKY_IN_ROAD=.36,LANTERNS=6,SHINE_REACH=95,STREAK=420;

/** What the light is now (shared by every material). */
const state={
  dark:false,wet:false,
  map:null as RawTexture|null,box:[0,0,1/SPAN,0] as [number,number,number,number],
  /** The ground's height the picture's heights are measured from. */
  base:0,
  car:{x:0,y:0,z:0,fx:0,fz:-1},
  beam:0,main:0,lamps:1,
  /** The lanterns that shine in a wet road: where each is, and how strongly (it fades in as it comes near enough). */
  lanterns:new Float32Array(LANTERNS*4),
  sky:new Color3(0,0,0),lampColour:new Color3(1,.86,.66)
};

/** How wet each surface shows (0: not at all). A car park or a square less than the road: it is seen from the side, all
 * of it at once, and shining like a road it looked snowed on. */
const WET:Readonly<Record<string,number>>={tarmac:.8,'ground-tarmac':.3,pavement:.5,'ground-paving':.22,kerb:.4,'road-white':.5,'road-yellow':.5};
/** How much of the lamps' light reaches a part (the car's inside: what comes in through the glass). */
const INSIDE=/^(cockpit|dashboard|roof-lining|gloss-black|driver-|steering|instrument|seat)/;

const DEFINITIONS=`#if defined(NIGHTLIGHT) || defined(WETROAD)
uniform sampler2D nlMap;
uniform vec4 nlBox;
uniform vec4 nlCar;
uniform vec4 nlInfo;
uniform vec4 nlLamp;
uniform vec4 nlSky;
#endif
#if defined(NIGHTLIGHT) && defined(WETROAD)
uniform vec4 nlLanterns[${LANTERNS}];
#endif`;
const LIGHT=`vec3 emissiveColor=vEmissiveColor;
#if defined(NIGHTLIGHT) || defined(WETROAD)
vec3 nlShine=vec3(0.);
#endif
#ifdef NIGHTLIGHT
{
  vec2 nlUv=(vPositionW.xz-nlBox.xy)*nlBox.z;
  vec2 nlOff=abs(nlUv-.5);
  vec4 nlL=texture2D(nlMap,nlUv)*(1.-smoothstep(.44,.5,max(nlOff.x,nlOff.y)));
  float nlAbove=vPositionW.y-(nlInfo.x+(nlL.g-.5)*${(2*RISE).toFixed(1)});
  float nlFace=clamp(.55+.45*normalW.y,.05,1.);
  diffuseBase+=nlLamp.rgb*(nlL.r*nlFace*(1.-smoothstep(5.5,11.,nlAbove))*nlLamp.a);
  // The headlights: along and across the car's own line, from the front bumper.
  vec2 nlD=vPositionW.xz-nlCar.xy;
  float nlAh=dot(nlD,nlCar.zw)-2.1,nlAc=dot(nlD,vec2(-nlCar.w,nlCar.z)),nlUp=vPositionW.y-nlInfo.y;
  if(nlInfo.z>0.&&nlAh>.3){
    float nlW=1.1+nlAh*.21+max(0.,-nlAc)*.18,nlM=nlInfo.w;
    float nlB=exp(-nlAc*nlAc/(nlW*nlW))*smoothstep(.3,8.,nlAh)*exp(-nlAh/mix(21.,55.,nlM))*1.2;
    nlB*=mix(1.-.9*smoothstep(-.05,.55,nlUp-.7-max(0.,-nlAc-1.2)*.16),1.-.7*smoothstep(2.5,7.,nlUp),nlM);
    vec3 nlTo=normalize(vec3(nlCar.x-vPositionW.x,.7-nlUp,nlCar.y-vPositionW.z));
    nlB*=max(0.,dot(normalW,nlTo))*.95+max(0.,normalW.y)*.62;
    diffuseBase+=vec3(1.,.97,.9)*(nlB*nlInfo.z);
  }
}
#endif
#ifdef WETROAD
{
  // (A road is rough: seen along it, it shows about a third of the sky, not all of it as a pool would.)
  float nlG=1.-abs(dot(viewDirectionW,normalW)),nlF=nlSky.a*(.03+${SKY_IN_ROAD}*nlG*nlG*nlG*nlG);
  nlShine=nlSky.rgb*nlF;
#ifdef NIGHTLIGHT
  // The nearest lanterns in the wet: drawn out towards the eye in long streaks, as a rough wet road does by itself.
  float nlS=0.;
  for(int i=0;i<${LANTERNS};i++){
    vec3 nlTo=nlLanterns[i].xyz-vPositionW;
    float nlH=max(0.,dot(normalW,normalize(normalize(nlTo)+viewDirectionW)));
    nlS+=nlLanterns[i].w*exp2((nlH-1.)*${STREAK}.);
  }
  nlShine+=nlLamp.rgb*(nlS*nlSky.a*(.12+.88*nlG*nlG)*.75);
#endif
}
#endif`;

class NightLightPlugin extends MaterialPluginBase{
  static readonly Name='NightLight';
  private readonly wet:number;
  private readonly share:number;
  constructor(private readonly owner:StandardMaterial){
    super(owner,NightLightPlugin.Name,190,{NIGHTLIGHT:false,WETROAD:false});
    this.wet=WET[owner.name]??0;
    this.share=INSIDE.test(owner.name)?.3:1;
    // (Asked for on every draw: `hardBindForSubMesh`.)
    this.registerForExtraEvents=true;
    this._enable(true);
  }
  override getClassName():string{return 'NightLightPlugin'}
  override prepareDefines(defines:MaterialDefines):void{
    defines['NIGHTLIGHT']=state.dark&&!!state.map&&!this.owner.disableLighting;
    defines['WETROAD']=state.wet&&!!state.map&&this.wet>0;
  }
  override getUniforms(){return {externalUniforms:['nlBox','nlCar','nlInfo','nlLamp','nlSky','nlLanterns']}}
  override getSamplers(samplers:string[]):void{samplers.push('nlMap')}
  // (On every draw, frozen materials too: the car moves on every frame.)
  override hardBindForSubMesh(_ubo:UniformBuffer,_scene:Scene,_engine:AbstractEngine,subMesh:SubMesh):void{
    if(!(state.dark||state.wet)||!state.map)return;
    const e=subMesh.effect;
    if(!e)return;
    e.setTexture('nlMap',state.map);
    e.setFloat4('nlBox',...state.box);
    e.setFloat4('nlCar',state.car.x,state.car.z,state.car.fx,state.car.fz);
    e.setFloat4('nlInfo',state.base,state.car.y,state.beam*state.lamps*(this.wet&&state.wet?.6:1),state.main);
    e.setFloat4('nlLamp',state.lampColour.r,state.lampColour.g,state.lampColour.b,LAMPLIGHT*state.lamps*this.share*(this.wet&&state.wet?.75:1));
    e.setFloat4('nlSky',state.sky.r,state.sky.g,state.sky.b,this.wet);
    if(state.dark&&state.wet&&this.wet>0)e.setFloatArray4('nlLanterns',state.lanterns);
  }
  override getCustomCode(shaderType:string):{[point:string]:string}|null{
    if(shaderType!=='fragment')return null;
    return {CUSTOM_FRAGMENT_DEFINITIONS:DEFINITIONS,'!vec3 emissiveColor=vEmissiveColor;':LIGHT,
      CUSTOM_FRAGMENT_BEFORE_FOG:'#if defined(NIGHTLIGHT) || defined(WETROAD)\ncolor.rgb+=nlShine;\n#endif'};
  }
}

/** After dark (windows are lit, lamps on). */
export const isDark=()=>state.dark;

let installed=false;
/** Every standard material made from now on takes the lamps' and headlights' light. (Call before any is made.) */
export function installNightLight():void{
  if(installed)return;
  installed=true;
  RegisterMaterialPlugin(NightLightPlugin.Name,material=>material instanceof StandardMaterial?new NightLightPlugin(material):null);
}

/** One lantern's light on the ground for each of 16 ways it can face (0 to 255, REACH metres each way). */
const TURNS=16,HALF=Math.round(REACH*SIZE/SPAN),WIDE=2*HALF+1;
let kernels:Uint8Array[]|null=null;
function kernel(turn:number):Uint8Array{
  kernels??=Array.from({length:TURNS},(_,k)=>{
    const out=new Uint8Array(WIDE*WIDE),a=k/TURNS*Math.PI,f={x:Math.sin(a),z:-Math.cos(a)},m=SPAN/SIZE;
    for(let j=0;j<WIDE;j++)for(let i=0;i<WIDE;i++){
      const x=(i-HALF)*m,z=(j-HALF)*m,over=x*f.x+z*f.z,along=x*-f.z+z*f.x,r2=(over/ACROSS)**2+(along/ALONG)**2,edge=Math.hypot(x,z)/REACH;
      out[j*WIDE+i]=Math.round(215/Math.pow(1+r2,1.6)*Math.max(0,1-edge*edge*edge));
    }
    return out;
  });
  return kernels[turn]!;
}

/** The lamps' light round the car, as a picture: red the light on the ground, green its height. */
export class LampMap{
  private lamps:readonly Lamp[]=[];
  private readonly data=new Uint8Array(SIZE*SIZE*4);
  private at:{x:number;z:number}|null=null;

  constructor(private readonly scene:Scene,private readonly heightAt:(x:number,z:number)=>number){}

  /** The place's lamps and the conditions; `sky`: the colour a wet road shows of it; `strength`: the lamps' and
   * headlights' share of the light (less while some daylight is left). */
  set(lamps:readonly Lamp[],dark:boolean,wet:boolean,sky:Color3,strength=1):void{
    const was=state.dark,wasWet=state.wet,had=!!state.map;
    this.lamps=dark?lamps:[];
    state.dark=dark;state.wet=wet;state.sky.copyFrom(sky);state.lamps=strength;
    this.at=null;
    if(!dark&&!wet){if(was||wasWet)this.changed();return}
    this.paint(state.car.x,state.car.z);
    if(was!==dark||wasWet!==wet||!had)this.changed();
  }

  /** Once a frame: where the car is and which lights are on. */
  update(car:{x:number;y:number;z:number;heading:number},beam:'off'|'dipped'|'main'):void{
    const c=state.car;c.x=car.x;c.y=car.y;c.z=car.z;c.fx=Math.sin(car.heading);c.fz=-Math.cos(car.heading);
    state.beam=beam==='off'?0:beam==='main'?1.5:1.05;state.main=beam==='main'?1:0;
    if((state.dark||state.wet)&&(!this.at||Math.max(Math.abs(car.x-this.at.x),Math.abs(car.z-this.at.z))>MOVE))this.paint(car.x,car.z);
    if(state.dark&&state.wet)this.shine();
  }

  /** The lanterns nearest a little ahead of the car, for a wet road to shine with. */
  private shine():void{
    const c=state.car,x=c.x+c.fx*28,z=c.z+c.fz*28,out=state.lanterns,far:number[]=new Array(LANTERNS).fill(SHINE_REACH);
    out.fill(0);
    for(const l of this.lamps){
      const lx=l.x+Math.sin(l.heading)*.8,lz=l.z-Math.cos(l.heading)*.8,d=Math.hypot(lx-x,lz-z);
      let k=LANTERNS;
      while(k>0&&d<far[k-1]!)k--;
      if(k===LANTERNS)continue;
      far.splice(k,0,d);far.pop();
      out.copyWithin((k+1)*4,k*4,(LANTERNS-1)*4);
      out.set([lx,this.heightAt(lx,lz)+l.y+5.7,lz,1],k*4);
    }
    // (Fainter towards the first one left out, so none comes or goes at once.)
    const last=far[LANTERNS-1]!;
    for(let k=0;k<LANTERNS;k++)if(out[k*4+3]!>0)out[k*4+3]=Math.min(1,Math.max(0,(last-far[k]!)/18));
  }

  private paint(cx:number,cz:number):void{
    const d=this.data,m=SPAN/SIZE;
    // (On whole pixels: the picture does not shimmer as it moves on.)
    const x=Math.round(cx/m)*m,z=Math.round(cz/m)*m,x0=x-SPAN/2,z0=z-SPAN/2;
    this.at={x,z};
    state.base=this.heightAt(x,z);
    // Heights in blocks of 8 pixels: only used to tell a wall above the lanterns from one below.
    for(let j=0;j<SIZE;j+=8)for(let i=0;i<SIZE;i+=8){
      const h=Math.max(0,Math.min(255,Math.round(((this.heightAt(x0+(i+4)*m,z0+(j+4)*m)-state.base)/(2*RISE)+.5)*255)));
      for(let b=0;b<8;b++)for(let a=0,o=((j+b)*SIZE+i)*4;a<8;a++,o+=4){d[o]=0;d[o+1]=h;d[o+2]=0;d[o+3]=255}
    }
    for(const l of this.lamps){
      const f={x:Math.sin(l.heading),z:-Math.cos(l.heading)},i=Math.round((l.x+f.x*1.6-x0)/m-.5),j=Math.round((l.z+f.z*1.6-z0)/m-.5);
      if(i<-HALF||j<-HALF||i>=SIZE+HALF||j>=SIZE+HALF)continue;
      const k=kernel(((Math.round(l.heading/Math.PI*TURNS)%TURNS)+TURNS)%TURNS);
      for(let q=Math.max(0,HALF-j),e=Math.min(WIDE,SIZE-j+HALF);q<e;q++){
        let o=((j-HALF+q)*SIZE+Math.max(0,i-HALF))*4,s=q*WIDE+Math.max(0,HALF-i);
        for(const end=q*WIDE+Math.min(WIDE,SIZE-i+HALF);s<end;s++,o+=4)d[o]=Math.min(255,d[o]!+k[s]!);
      }
    }
    if(state.map?.getInternalTexture()&&state.map.getScene()===this.scene)state.map.update(d);
    else{
      state.map=RawTexture.CreateRGBATexture(d,SIZE,SIZE,this.scene,false,false,Texture.BILINEAR_SAMPLINGMODE);
      state.map.name='lamp-map';state.map.wrapU=state.map.wrapV=Texture.CLAMP_ADDRESSMODE;
    }
    state.box=[x0,z0,1/SPAN,0];
  }

  /** The materials' shaders change with the conditions: each looks again (frozen ones too). */
  private changed():void{
    for(const m of this.scene.meshes)if(m.name.startsWith('streetscape-lights-'))m.isVisible=state.dark;
    for(const m of this.scene.materials){
      if(!(m instanceof StandardMaterial))continue;
      const frozen=m.isFrozen;
      if(frozen)m.unfreeze();
      m.markAsDirty(StandardMaterial.AllDirtyFlag);
      if(frozen)m.freeze();
    }
  }

  dispose():void{state.dark=state.wet=false;state.map?.dispose();state.map=null}
}
