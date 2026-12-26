import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial';
import {Vector3,type Color3,type Mesh,type Scene} from '../engine/babylon';
import {quads,rolls,softMaterial,v4} from './softShader';

/** Falling snow: soft flakes standing in the world (driven through), in a box that wraps round the camera, as the rain is (rain.ts). */
const ACROSS=30,TALL=12,ROUND=480;
const VERTEX=`attribute vec3 position;attribute vec2 uv;attribute vec4 color;
uniform mat4 view,viewProjection;uniform vec4 uAt;uniform float uDot;
varying vec2 vAt;varying float vSeen;
void main(){
  vec3 box=vec3(${ACROSS}.,${TALL}.,${ACROSS}.);
  // (Each falls and drifts a whole number of boxes in the time after which the clock begins again.)
  float turns=${(1.15*ROUND/TALL).toFixed(0)}.+floor(color.r*22.);
  vec3 p=position*box+vec3(${(ACROSS*8/ROUND).toFixed(5)},0.,${(ACROSS*5/ROUND).toFixed(5)})*uAt.w;
  p.y-=turns*${TALL}.*uAt.w/${ROUND}.;
  float w=6.2831853*(uAt.w*(120.+floor(color.g*90.))/${ROUND}.+color.b);
  p.x+=sin(w)*.22;p.z+=cos(w*1.+color.r*6.)*.22;
  p=mod(p-uAt.xyz,box)-box*.5;
  float d=length(p),r=max(mix(.0045,.0105,color.a*color.a),uDot*d*.75);
  vSeen=smoothstep(1.9,3.4,d)*(1.-smoothstep(${(ACROSS*.36).toFixed(1)},${(ACROSS*.5).toFixed(1)},d))*clamp(.011/r,.3,1.);
  vec3 right=vec3(view[0][0],view[1][0],view[2][0]),up=vec3(view[0][1],view[1][1],view[2][1]);
  vAt=uv;
  gl_Position=viewProjection*vec4(uAt.xyz+p+(right*uv.x+up*uv.y)*r,1.);
}`;
const FRAGMENT=`varying vec2 vAt;varying float vSeen;uniform vec3 uTone;
void main(){float a=1.-smoothstep(.25,1.,dot(vAt,vAt));if(a<.02)discard;gl_FragColor=vec4(uTone,a*vSeen*.85);}`;

export class Snowfall{
  private readonly mesh:Mesh;private readonly material:ShaderMaterial;
  constructor(private readonly scene:Scene,flakes:number){
    const roll=rolls(5);
    this.mesh=quads(scene,'weather-snow',flakes,()=>[roll(),roll(),roll()],()=>[roll(),roll(),roll(),roll()]);
    this.mesh.material=this.material=softMaterial(scene,'weather-snow',{vertex:VERTEX,fragment:FRAGMENT,uniforms:['uAt','uDot','uTone']});
  }
  look(tone:Color3):void{this.material.setColor3('uTone',tone)}
  update(at:{x:number;y:number;z:number},time:number):void{
    this.material.setVector4('uAt',v4(at.x,at.y,at.z,time%ROUND));
    const c=this.scene.activeCamera;
    this.material.setFloat('uDot',2*Math.tan((c?.fov??.8)/2)/Math.max(1,this.scene.getEngine().getRenderHeight()));
  }
  dispose():void{this.mesh.dispose(false,true)}
}

/** A vehicle, for its spray and its lamps in fog. `head`, `tail`: its lamps are lit; `heading` and `speed` as it drives. */
export interface OnRoad{x:number;y:number;z:number;heading:number;speed:number;halfLength:number;halfWidth:number;tall:number;lamps:boolean;own?:boolean}

/** From this speed a wet road is thrown up behind the wheels (m/s), and at this one as thick as it gets. */
const SPRAY_FROM=5,SPRAY_FULL=16,LIFE=1.1;
export const sprayOf=(speed:number)=>Math.max(0,Math.min(1,(Math.abs(speed)-SPRAY_FROM)/(SPRAY_FULL-SPRAY_FROM)));
const sprayVertex=(cars:number)=>`attribute vec3 position;attribute vec2 uv;attribute vec4 color;
uniform mat4 view,viewProjection;uniform vec4 uCar[${cars}],uGo[${cars}];uniform float uTime;
varying vec2 vAt;varying float vSeen;
void main(){
  int n=int(position.x+.5);vec4 car=uCar[n],go=uGo[n];
  float age=fract(uTime*(1.+floor(color.r*3.)*.25)/${LIFE.toFixed(2)}+color.g),s=age*${LIFE.toFixed(2)};
  vec2 ahead=vec2(sin(car.w),-cos(car.w)),side=vec2(-ahead.y,ahead.x);
  // Thrown up behind each back wheel, carried a little way after the car, left hanging as it goes on.
  float back=go.y*.62+go.x*s*(1.-.42*(1.-.4*s));
  vec3 p=vec3(car.x,car.y,car.z);
  p.xz+=side*(position.y*go.z*.78+(color.b-.5)*(.25+s*.7))-ahead*back;
  p.y+=.1+s*(.35+.75*color.a)*(.6+.6*go.w);
  float r=.14+s*(.55+.45*color.b);
  vSeen=go.w*smoothstep(0.,.08,age)*pow(1.-age,1.5)*.34;
  vec3 right=vec3(view[0][0],view[1][0],view[2][0]),up=vec3(view[0][1],view[1][1],view[2][1]);
  vAt=uv;
  gl_Position=vSeen<.002?vec4(2.,2.,2.,1.):viewProjection*vec4(p+(right*uv.x+up*uv.y)*r,1.);
}`;
const SPRAY=`varying vec2 vAt;varying float vSeen;uniform vec3 uTone;
void main(){float a=1.-dot(vAt,vAt);if(a<.02)discard;gl_FragColor=vec4(uTone,a*a*vSeen);}`;

export class Spray{
  private readonly mesh:Mesh;private readonly material:ShaderMaterial;
  private readonly car:Float32Array;private readonly go:Float32Array;
  constructor(scene:Scene,private readonly cars:number,puffs:number){
    const roll=rolls(9);
    this.car=new Float32Array(cars*4);this.go=new Float32Array(cars*4);
    this.mesh=quads(scene,'weather-spray',cars*puffs,i=>[i%cars,i&1?1:-1,0].map((v,k)=>k===1?(Math.floor(i/cars)&1?1:-1):v) as [number,number,number],()=>[roll(),roll(),roll(),roll()]);
    this.mesh.material=this.material=softMaterial(scene,'weather-spray',{vertex:sprayVertex(cars),fragment:SPRAY,uniforms:['uCar','uGo','uTime','uTone']});
  }
  look(tone:Color3):void{this.material.setColor3('uTone',tone)}
  update(vehicles:readonly OnRoad[],from:{x:number;z:number},time:number):void{
    const near=vehicles.filter(v=>sprayOf(v.speed)>0).map(v=>({v,d:Math.hypot(v.x-from.x,v.z-from.z)})).filter(n=>n.d<110).sort((a,b)=>a.d-b.d).slice(0,this.cars);
    this.mesh.isVisible=near.length>0;
    if(!near.length)return;
    this.go.fill(0);
    near.forEach(({v,d},i)=>{
      this.car.set([v.x,v.y,v.z,v.heading],i*4);
      this.go.set([Math.abs(v.speed),v.halfLength,v.halfWidth,sprayOf(v.speed)*Math.min(1,(110-d)/25)],i*4);
    });
    this.material.setArray4('uCar',Array.from(this.car));this.material.setArray4('uGo',Array.from(this.go));
    this.material.setFloat('uTime',time%528);
  }
  dispose():void{this.mesh.dispose(false,true)}
}

/** A lit lamp in fog: where, its colour, how strong, and how wide its halo is (metres). */
export interface Halo{x:number;y:number;z:number;r:number;g:number;b:number;strength:number;size:number}
const haloVertex=(n:number)=>`attribute vec3 position;attribute vec2 uv;attribute vec4 color;
uniform mat4 view,viewProjection;uniform vec4 uAt[${n}],uTint[${n}];varying vec2 vAt;varying vec4 vTint;
void main(){
  int n=int(position.x+.5);vec4 at=uAt[n];vTint=uTint[n];vAt=uv;
  vec3 right=vec3(view[0][0],view[1][0],view[2][0]),up=vec3(view[0][1],view[1][1],view[2][1]);
  vec4 p=view*vec4(at.xyz,1.);
  // (A little towards the eye: the lamp's own body does not cut it.)
  vec3 to=normalize(vec3(view[0][2],view[1][2],view[2][2]));
  gl_Position=vTint.a<.003?vec4(2.,2.,2.,1.):viewProjection*vec4(at.xyz+to*.35+(right*uv.x+up*uv.y)*at.w,1.);
}`;
const HALO=`varying vec2 vAt;varying vec4 vTint;
void main(){float r=length(vAt);if(r>1.)discard;float a=pow(1.-r,2.6)*.8+exp(-r*r*90.);gl_FragColor=vec4(vTint.rgb,a*vTint.a);}`;

export class Halos{
  private readonly mesh:Mesh;private readonly material:ShaderMaterial;
  private readonly at:Float32Array;private readonly tint:Float32Array;
  constructor(scene:Scene,private readonly most:number){
    this.at=new Float32Array(most*4);this.tint=new Float32Array(most*4);
    this.mesh=quads(scene,'weather-halos',most,i=>[i,0,0],()=>[0,0,0,0]);
    this.mesh.material=this.material=softMaterial(scene,'weather-halos',{vertex:haloVertex(most),fragment:HALO,uniforms:['uAt','uTint'],additive:true});
  }
  /** `sight`: how far is seen (metres). A lamp shows from about twice as far. */
  update(list:readonly Halo[],eye:Vector3,sight:number):void{
    const near=list.map(h=>({h,d:Math.hypot(h.x-eye.x,h.z-eye.z)})).filter(n=>n.d<sight*2).sort((a,b)=>a.d-b.d).slice(0,this.most);
    this.mesh.isVisible=near.length>0;
    if(!near.length)return;
    this.tint.fill(0);
    near.forEach(({h,d},i)=>{
      // (Wider with distance: the light is spread by all the fog on its way.)
      this.at.set([h.x,h.y,h.z,h.size*(.6+Math.min(1.2,d/sight))],i*4);
      this.tint.set([h.r,h.g,h.b,h.strength*Math.exp(-1.6*d/sight)*Math.min(1,d/5)],i*4);
    });
    this.material.setArray4('uAt',Array.from(this.at));this.material.setArray4('uTint',Array.from(this.tint));
  }
  dispose():void{this.mesh.dispose(false,true)}
}

/** The lit lamps of the vehicles about, facing the eye: headlamps from ahead, tail lamps from behind. */
export function lampHalos(vehicles:readonly OnRoad[],eye:{x:number;z:number},thick:boolean):Halo[]{
  const out:Halo[]=[];
  for(const v of vehicles){
    if(!v.lamps||v.own)continue;
    const fx=Math.sin(v.heading),fz=-Math.cos(v.heading),d=Math.hypot(eye.x-v.x,eye.z-v.z)||1,facing=((eye.x-v.x)*fx+(eye.z-v.z)*fz)/d;
    if(Math.abs(facing)<.12)continue;
    const front=facing>0,along=v.halfLength*(front?1:-1),y=v.y+(v.tall>2?.95:.7),turned=Math.min(1,(Math.abs(facing)-.12)*2);
    for(const side of [-1,1]){
      const w=v.halfWidth*.72*side;
      out.push({x:v.x+fx*along-fz*w,y,z:v.z+fz*along+fx*w,...(front?{r:1,g:.95,b:.84,strength:.75*turned,size:1.05}:{r:1,g:.12,b:.07,strength:(thick?.8:.5)*turned,size:thick?.8:.6})});
    }
  }
  return out;
}
