import '@babylonjs/core/Materials/materialPluginManager';
import {MaterialPluginBase} from '@babylonjs/core/Materials/materialPluginBase';
import type {MaterialDefines} from '@babylonjs/core/Materials/materialDefines';
import type {UniformBuffer} from '@babylonjs/core/Materials/uniformBuffer';
import {Color3,Mesh,StandardMaterial,VertexData,type Scene} from '../engine/babylon';

/**
 * Falling rain: fine streaks standing still in the world (driven through, not carried along with the car), in a box that
 * wraps round the camera. Where each drop is, is worked out by the graphics chip from the time: nothing is computed or
 * sent to it for each drop. A streak is a flat strip turned to the eye, about a dot wide however far off (thinner ones
 * break up into dashes) and fainter instead, fading out at both ends.
 */
const ACROSS=36,TALL=14;
/** Metres a second; and how far the wind carries a drop to the side for each metre it falls: a whole number of boxes in
 * ROUND metres, so the time can begin again there with every drop where it was (the numbers stay small, and exact on a phone). */
const FALL=8.5,ROUND=560,WIND_X=(ACROSS*2/ROUND).toFixed(6),WIND_Z=(ACROSS/ROUND).toFixed(6);
/** Metres a drop falls while the eye takes it in. */
const LENGTH=.62;
/** No nearer the eye than this (metres): inside the car, or flying past as thick white bars. */
const NEAR=3.2;

/** A streak's four corners (along it, across it): its two faint ends, and its middle, where it is widest. */
const CORNERS=[[0,.5],[.5,0],[.5,1],[1,.5]] as const;

const DEFINITIONS='uniform vec4 rnAt;uniform float rnTime;';
const WORLD=`{
  vec3 rnBox=vec3(${ACROSS}.,${TALL}.,${ACROSS}.);
  vec3 rnWay=vec3(${WIND_X},-1.,${WIND_Z});
  vec3 rnP=position*rnBox+rnWay*rnTime-rnAt.xyz;
  rnP=mod(rnP,rnBox)-rnBox*.5;
  float rnD=length(rnP);
  vec3 rnSide=normalize(cross(rnWay,rnP));
  float rnWide=max(.0045,rnAt.w*rnD),rnThin=clamp(.0095/rnWide,.3,1.);
  rnP+=rnWay*(color.g-.5)*${LENGTH}*(.7+.6*color.r)+rnSide*(color.b-.5)*rnWide;
  worldPos=vec4(rnAt.xyz+rnP,1.);
  colorUpdated=vec4(1.,1.,1.,(1.-abs(color.g*2.-1.))*rnThin*smoothstep(${NEAR.toFixed(1)},${(NEAR+1.6).toFixed(1)},rnD));
}`;

class RainPlugin extends MaterialPluginBase{
  at={x:0,y:0,z:0};time=0;
  constructor(owner:StandardMaterial,private readonly dot:()=>number){
    super(owner,'Rain',210,{RAIN:false});
    this._enable(true);
  }
  override getClassName():string{return 'RainPlugin'}
  override prepareDefines(defines:MaterialDefines):void{defines['RAIN']=true}
  override getUniforms(){return {externalUniforms:['rnAt','rnTime']}}
  override bindForSubMesh(_ubo:UniformBuffer,_scene:Scene,_engine:unknown,subMesh:import('@babylonjs/core/Meshes/subMesh').SubMesh):void{
    const e=subMesh.effect;
    if(!e)return;
    e.setFloat4('rnAt',this.at.x,this.at.y,this.at.z,this.dot());
    e.setFloat('rnTime',this.time);
  }
  override getCustomCode(shaderType:string):{[point:string]:string}|null{
    // (Its place in the box is the corner's position; how long it is and which corner, its colour.)
    return shaderType==='vertex'?{CUSTOM_VERTEX_DEFINITIONS:DEFINITIONS,CUSTOM_VERTEX_UPDATE_WORLDPOS:WORLD}:null;
  }
}

export class Rain{
  private readonly mesh:Mesh;
  private readonly material:StandardMaterial;
  private readonly plugin:RainPlugin;

  constructor(scene:Scene,drops:number){
    const mesh=new Mesh('weather-rain',scene),d=new VertexData();
    const p=new Float32Array(drops*12),c=new Float32Array(drops*16),index=new Uint16Array(drops*6);
    for(let i=0;i<drops;i++){
      const at=[Math.random(),Math.random(),Math.random()],long=Math.random();
      for(let k=0;k<4;k++){p.set(at,i*12+k*3);c.set([long,...CORNERS[k]!,1],i*16+k*4)}
      const b=i*4;index.set([b,b+1,b+2,b+1,b+3,b+2],i*6);
    }
    d.positions=p;d.colors=c;d.indices=index;
    d.applyToMesh(mesh);
    mesh.hasVertexAlpha=true;
    const m=this.material=new StandardMaterial('weather-rain',scene);
    m.disableLighting=true;m.fogEnabled=false;m.backFaceCulling=false;m.disableDepthWrite=true;m.transparencyMode=2;
    m.diffuseColor=Color3.Black();
    this.plugin=new RainPlugin(m,()=>{
      const camera=scene.activeCamera,high=scene.getEngine().getRenderHeight();
      return 2*Math.tan((camera?.fov??.8)/2)/Math.max(1,high);
    });
    mesh.material=m;mesh.isPickable=false;mesh.applyFog=false;
    // (Round the camera wherever it is: never culled.)
    mesh.alwaysSelectAsActiveMesh=true;
    this.mesh=mesh;
  }

  /** By day the streaks catch the sky; after dark only the lamps' light. */
  look(dark:boolean):void{
    this.material.emissiveColor=dark?new Color3(.62,.6,.57):new Color3(.88,.9,.93);
    this.material.alpha=dark?.4:.62;
  }

  /** Once a frame: round the camera, at `time` (seconds). */
  update(camera:{x:number;y:number;z:number},time:number):void{
    this.plugin.at.x=camera.x;this.plugin.at.y=camera.y;this.plugin.at.z=camera.z;
    this.plugin.time=(time*FALL)%ROUND;
  }

  dispose():void{this.mesh.dispose(false,true)}
}
