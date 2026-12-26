import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial';
import {Color3,Vector3,type Mesh,type Scene} from '../engine/babylon';
import {quads,softMaterial,v4} from './softShader';
import {boxOf,hidden,type Box,type Tall} from '../decision/framing';

/**
 * A low winter sun ahead: its glow in the sky, behind whatever stands in front of it, and the dazzle over the picture while the
 * sun itself is in sight. The dazzle is uncomfortable, never blinding: at its worst it lifts what is behind it by VEIL (of white), and by
 * a third of that where the road and all on it are, below the sun.
 */
export const HEIGHT_DEG=11.5,ASIDE_DEG=9,VEIL=.2;
/** Which way it shines when the drive starts facing `heading` (radians): ahead, a little to the left, and there for the whole drive. */
export function sunAhead(heading:number):Vector3{
  const up=HEIGHT_DEG*Math.PI/180,a=heading-ASIDE_DEG*Math.PI/180;
  return new Vector3(-Math.sin(a)*Math.cos(up),-Math.sin(up),Math.cos(a)*Math.cos(up)).normalize();
}
/** The dazzle `off` degrees from the sun: how much of white is added there. */
export const dazzle=(off:number)=>off>=RIM_DEG?0:VEIL*(1-off/RIM_DEG)**2.4;
export const RIM_DEG=34;

const VERTEX=`attribute vec3 position;attribute vec2 uv;uniform mat4 view,projection;uniform vec4 uTo;varying vec2 vAt;
void main(){
  // (As far off as the sky, whichever eye looks.)
  vec3 to=normalize(uTo.xyz),right=normalize(cross(vec3(0.,1.,0.),to)),up=cross(to,right);
  vec3 p=to*uTo.w+(right*uv.x+up*uv.y)*uTo.w*${Math.tan(RIM_DEG*Math.PI/180).toFixed(4)};
  vAt=uv;gl_Position=projection*vec4(mat3(view)*p,1.);
}`;
const GLOW=`varying vec2 vAt;uniform vec4 uTint;
void main(){float r=length(vAt);if(r>1.)discard;
  float off=atan(r*${Math.tan(RIM_DEG*Math.PI/180).toFixed(4)})*57.29578;
  float disc=1.-smoothstep(.55,1.1,off),near=exp(-off*.55)*.8,wide=pow(1.-r,2.2)*.34;
  gl_FragColor=vec4(uTint.rgb,min(1.,disc+near+wide)*uTint.a);}`;
const DAZZLE=`varying vec2 vAt;uniform vec4 uTint;
void main(){float r=length(vAt);if(r>1.)discard;gl_FragColor=vec4(uTint.rgb,pow(1.-atan(r*${Math.tan(RIM_DEG*Math.PI/180).toFixed(4)})/${(RIM_DEG*Math.PI/180).toFixed(5)},2.4)*uTint.a);}`;

export class LowSun{
  private readonly glow:Mesh;private readonly veil:Mesh;
  private readonly materials:ShaderMaterial[];
  private to=new Vector3(0,.2,-1);
  private near:Box[]=[];private at={x:Infinity,z:Infinity};private from:readonly Tall[]|null=null;private seen=0;
  constructor(scene:Scene){
    const make=(name:string,fragment:string)=>{
      const mesh=quads(scene,name,1,()=>[0,0,0],()=>[0,0,0,0]),m=softMaterial(scene,name,{vertex:VERTEX,fragment,uniforms:['uTo','uTint'],additive:true});
      mesh.material=m;return {mesh,m};
    };
    const glow=make('weather-sun',GLOW),veil=make('mirror-sun-dazzle',DAZZLE);
    // (The dazzle is in the driver's eyes: over everything, and, by its name, in no mirror.)
    veil.m.disableDepthWrite=true;veil.m.depthFunction=519;veil.mesh.alphaIndex=1e6;glow.mesh.alphaIndex=-1;
    this.glow=glow.mesh;this.veil=veil.mesh;this.materials=[glow.m,veil.m];
  }
  /** `shines`: the way its light goes. */
  aim(shines:Vector3):void{
    this.to=shines.scale(-1);this.seen=0;
    this.materials[0]!.setVector4('uTo',v4(this.to.x,this.to.y,this.to.z,540));this.materials[1]!.setVector4('uTo',v4(this.to.x,this.to.y,this.to.z,2));
    this.materials[0]!.setVector4('uTint',v4(1,.9,.7,.8));
  }
  /** The dazzle comes and goes as houses pass in front of the sun. */
  update(dt:number,eye:{x:number;y:number;z:number},tall:readonly Tall[]):void{
    if(tall!==this.from||Math.hypot(eye.x-this.at.x,eye.z-this.at.z)>30){
      this.from=tall;this.at={x:eye.x,z:eye.z};
      this.near=tall.filter(t=>!t.thin&&!t.small&&!t.low&&Math.hypot(t.x-eye.x,t.z-eye.z)<150).map(boxOf);
    }
    const far={x:eye.x+this.to.x*120,y:eye.y+this.to.y*120,z:eye.z+this.to.z*120},want=hidden(eye,far,this.near)?0:1;
    this.seen+=(want-this.seen)*Math.min(1,dt*5);
    this.veil.isVisible=this.seen>.02;
    this.materials[1]!.setVector4('uTint',v4(1,.93,.78,VEIL*this.seen));
  }
  dispose():void{this.glow.dispose(false,true);this.veil.dispose(false,true)}
}
export const SUNLIGHT=new Color3(1,.84,.62);
