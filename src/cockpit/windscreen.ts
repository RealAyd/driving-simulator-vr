import {Color3,Matrix,Quaternion,Vector3,type Mesh,type Scene,type TransformNode} from '../engine/babylon';
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial';
import {Vector2} from '@babylonjs/core/Maths/math.vector';
import type {QualityProfile} from '../engine/quality';
import {quads,rolls,softMaterial,v4} from '../world/softShader';
import {CABIN} from './cockpitModel';
import {BLADES,INNER,SPINDLE_V,SWEEP,settleTime,type Wipers} from './wipers';

/**
 * Rain (or melting snow) on the windscreen from the driver's seat: drops that land, sit, now and then run down, and are wiped away along the
 * blades' arcs, with a few thin streaks of water left behind a blade for a moment. Each drop is a small quad on the glass whose place
 * and age the graphics chip works out from the wipers' timing (wipers.ts), so only the glass under a drop costs anything. A drop is a
 * small lens: the road shows at its top and the sky at its bottom. A few still ones sit on the door mirrors' glass.
 */
const HALF=.8,HIGH=.655;
/** Seconds after which the drops' own clock begins again (each drop's round fits into it a whole number of times). */
const ROUND=512;
const f=(v:number)=>v.toFixed(4);

/** `position`: chance (across, up, when it lands); `color`: chance (size, runs or not), what it is (0 drop, 1 streak behind a blade, 2 still, on a mirror), more chance. */
const VERTEX=`attribute vec3 position;attribute vec2 uv;attribute vec4 color;
uniform mat4 world,viewProjection;
uniform vec4 uWipe,uFall;uniform vec2 uMore;
varying vec2 vAt;varying vec4 vLook;
float hash(float n){return fract(sin(n)*43758.5453);}
// How long ago a blade went over it, and which pass that was; before.x below 0: no blade reaches it.
vec2 wiped(vec2 g,float bu,float len){
  vec2 d=vec2(bu-g.x,g.y-${f(SPINDLE_V)});float r=length(d),a=atan(d.y,d.x);
  if(r<${f(INNER)}||r>len||a<0.||a>${f(SWEEP)})return vec2(-1.,0.);
  float up=acos(clamp(1.-2.*a/${f(SWEEP)},-1.,1.))/6.2831853,down=1.-up;
  if(uWipe.x>=down*uWipe.z)return vec2(uWipe.x-down*uWipe.z,uMore.x*2.+1.);
  if(uWipe.x>=up*uWipe.z)return vec2(uWipe.x-up*uWipe.z,uMore.x*2.);
  return vec2(uWipe.y-down*uWipe.w,uMore.x*2.-1.);
}
void main(){
  vec2 g;vec2 size;float seen=1.,run=1.,kind=color.b,snow=uFall.w;
  if(kind>1.5){
    g=position.xy;size=vec2(color.r);
    gl_Position=viewProjection*world*vec4(g+uv*size,.003,1.);
    vAt=uv;vLook=vec4(1.,.8,color.a*6.28,kind);return;
  }
  if(kind>.5){
    // A streak: a thin piece of an arc about its spindle, seen for a moment after the blade went by.
    float right=step(.5,color.r),bu=mix(${f(BLADES[1].u)},${f(BLADES[0].u)},right),len=mix(${f(BLADES[1].length)},${f(BLADES[0].length)},right);
    float r=mix(.12,len-.01,position.x),a=(position.y+uv.x*.5*color.a)*${f(SWEEP)};
    g=vec2(bu-cos(a)*r,${f(SPINDLE_V)}+sin(a)*r);
    vec2 w=wiped(g,bu,len);
    float ago=w.x<0.?9.:w.x;
    // (Each pass leaves others.)
    seen=step(.35,hash(position.x*91.+w.y*3.7))*(1.-smoothstep(.05,.55,ago))*step(0.,uWipe.y);
    g+=vec2(-cos(a),sin(a))*uv.y*.0011;
    gl_Position=viewProjection*world*vec4(g,0.,1.);
    vAt=uv;vLook=vec4(seen*.5,1.,0.,kind);
    if(seen<.02)gl_Position=vec4(2.,2.,2.,1.);
    return;
  }
  g=vec2((position.x*2.-1.)*${f(HALF)},.012+position.y*${f(HIGH-.012)});
  vec2 a=wiped(g,${f(BLADES[0].u)},${f(BLADES[0].length)}),b=wiped(g,${f(BLADES[1].u)},${f(BLADES[1].length)});
  vec2 w=a.x<0.?b:b.x<0.?a:a.x<b.x?a:b;
  float age;
  if(w.x<0.){
    // Where no blade reaches: it stays till it has run off, and another lands.
    float turns=20.+floor(position.z*60.),at=uFall.x*turns/${ROUND}.+color.r*7.;
    age=fract(at)*${ROUND}./turns;seen=step(hash(position.z*57.+floor(at)),uFall.z*.75+.25);
    w.y=mod(floor(at),turns);
  }else{
    // Between wipes they land one by one, elsewhere each time.
    float land=-log(1.-.995*hash(position.z*217.+w.y*1.37))*uMore.y;
    age=w.x-land;seen=step(0.,age);
  }
  float h=hash(position.x*311.+w.y*2.11),h2=hash(position.y*173.+w.y*4.7);
  g+=(vec2(h,h2)-.5)*.05;
  // Many small, few large. (Snow: soft flakes going to water.)
  float r=mix(.0014,.0047,pow(h,2.4))*(.8+.5*color.r)*(1.+snow*.9);
  // It spreads as it lands, and draws together.
  r*=1.+.7*exp(-max(age,0.)*14.);
  // The larger run down once there is enough water in them; at speed the wind holds them, then pushes them up.
  float wind=1.-uFall.y/14.,runs=step(.62,h2)*step(.3,h)*(1.-snow),slide=runs*max(0.,age-.5-2.*color.a);
  slide=min(slide*slide*.02+slide*.012,.34)*wind;
  run=1.+abs(slide)*.5/r;
  g.y-=slide*.5;
  g.x+=sin(g.y*70.+h*40.)*.0022*runs*step(.004,abs(slide));
  float melt=mix(1.,1.-smoothstep(.6,3.2,age),snow*step(.35,h2));
  if(g.y<.004||g.y>${f(HIGH+.01)}||r*melt<.0004)seen=0.;
  gl_Position=seen<.5?vec4(2.,2.,2.,1.):viewProjection*world*vec4(g+uv*vec2(r,r*run)*melt,0.,1.);
  vAt=vec2(uv.x,uv.y*(slide<0.?-1.:1.));vLook=vec4(smoothstep(0.,.05,age),run,h*6.28+color.a,kind);
}`;
const FRAGMENT=`varying vec2 vAt;varying vec4 vLook;
uniform vec3 uSky,uRoad;uniform vec4 uSpark;uniform vec4 uFall;
void main(){
  if(vLook.w>.5&&vLook.w<1.5){float e=(1.-vAt.y*vAt.y)*(1.-vAt.x*vAt.x);gl_FragColor=vec4(mix(uRoad,uSky,.8),e*vLook.x);return;}
  // (A running drop: its head at the bottom, and the thin wet line it leaves above.)
  float y=(vAt.y+1.)*vLook.y-1.;
  vec2 p=vec2(vAt.x,min(y,0.)+max(0.,min(y,1.)));
  float turn=atan(p.y,p.x),r=length(p)*(1.+.09*sin(turn*2.+vLook.z)+.07*sin(turn*3.+vLook.z*2.3));
  if(vLook.y>1.3&&y>.35){
    float trail=(1.-smoothstep(.16,.34,abs(vAt.x)))*(1.-smoothstep(.2,1.,vAt.y));
    float head=1.-smoothstep(.75,1.,r);
    if(trail<.02&&head<.02)discard;
    gl_FragColor=vec4(mix(uRoad,uSky,.62),max(trail*.3,(y<1.?head:0.)*.5)*vLook.x);return;
  }
  float in_=1.-smoothstep(.74,1.,r);
  if(in_<.02)discard;
  if(uFall.w>.5&&vLook.w<.5){gl_FragColor=vec4(mix(uSky,vec3(1.),.35),in_*.62*vLook.x);return;}
  // The world upside down in it, squeezed: sky below, road above, dark at the rim.
  float up=smoothstep(-.55,.45,-p.y+.12*p.x);
  vec3 c=mix(uRoad,uSky,up)*(1.-.35*smoothstep(.55,1.,r));
  float spark=smoothstep(.2,.02,length(p-vec2(-.3,.38)));
  c+=uSpark.rgb*spark*uSpark.a;
  gl_FragColor=vec4(c,in_*(.5+.35*smoothstep(.3,.95,r)+.3*spark)*vLook.x);
}`;

export class Windscreen{
  private readonly drops:Mesh;
  private readonly mirrors:Mesh[]=[];
  private readonly material:ShaderMaterial;
  private time=0;
  private kind:'rain'|'heavy'|'snow'|null=null;

  /** `cockpit`: hidden with it when the car is seen from outside. `mirrorGlass`: the door mirrors' glass, with its size. */
  constructor(scene:Scene,cockpit:TransformNode,mirrorGlass:ReadonlyArray<{glass:Mesh;width:number;height:number}>,quality:QualityProfile){
    const phone=quality.id==='phone',drops=phone?760:1700,streaks=phone?20:36,roll=rolls(77);
    const m=this.material=softMaterial(scene,'weather-windscreen',{vertex:VERTEX,fragment:FRAGMENT,uniforms:['uWipe','uFall','uMore','uSky','uRoad','uSpark']});
    this.drops=quads(scene,'weather-windscreen',drops+streaks,()=>[roll(),roll(),roll()],i=>[roll(),roll(),i<drops?0:1,i<drops?roll():.25+roll()*.5]);
    const up=new Vector3(0,CABIN.screenTop.y-CABIN.screenBase.y,CABIN.screenTop.z-CABIN.screenBase.z).normalize(),out=Vector3.Cross(new Vector3(1,0,0),up);
    this.drops.parent=cockpit;
    this.drops.position.set(0,CABIN.screenBase.y,CABIN.screenBase.z);
    const turn=Matrix.Identity();Matrix.FromXYZAxesToRef(new Vector3(1,0,0),up,out,turn);
    this.drops.rotationQuaternion=Quaternion.FromRotationMatrix(turn);
    this.drops.material=m;
    for(const [k,{glass,width,height}] of mirrorGlass.entries()){
      // (Named as the mirrors' own parts are: no mirror shows them.)
      const mesh=quads(scene,`mirror-drops-${k}`,16,()=>[(roll()-.5)*width*.86,(roll()-.5)*height*.84,0],()=>[.0011+.0026*roll()**2,0,2,roll()]);
      mesh.alwaysSelectAsActiveMesh=false;
      mesh.parent=glass;mesh.material=m;this.mirrors.push(mesh);
    }
    this.look(new Color3(.8,.82,.84),new Color3(.3,.31,.32),false);
    this.fall(null);
  }

  /** What falls on it (null: nothing). */
  fall(kind:'rain'|'heavy'|'snow'|null):void{
    this.kind=kind;
    this.drops.setEnabled(!!kind);
    for(const m of this.mirrors)m.setEnabled(kind==='rain'||kind==='heavy');
  }
  /** What shows in the drops: the sky, the road, and after dark the glint of a lamp. */
  look(sky:Color3,road:Color3,dark:boolean):void{
    this.material.setColor3('uSky',sky);this.material.setColor3('uRoad',road);
    this.material.setVector4('uSpark',dark?v4(1,.82,.58,.55):v4(1,1,1,.22));
  }
  update(dt:number,wipers:Wipers,speed:number):void{
    if(!this.kind)return;
    this.time=(this.time+dt)%ROUND;
    const m=this.material,cap=(v:number)=>Math.min(v,900);
    m.setVector4('uWipe',v4(cap(wipers.since),cap(wipers.before),wipers.takes,wipers.took));
    m.setVector4('uFall',v4(this.time,Math.min(Math.abs(speed),24),this.kind==='heavy'?1:this.kind==='rain'?.6:.3,this.kind==='snow'?1:0));
    m.setVector2('uMore',new Vector2(wipers.count%97,settleTime(this.kind,speed)));
  }
  dispose():void{this.drops.dispose();for(const m of this.mirrors)m.dispose();this.material.dispose()}
}
