import {
  Color3,Color4,Mesh,StandardMaterial,Vector3,VertexData,
  Scene,type DirectionalLight,type HemisphericLight
} from '../engine/babylon';
import type {QualityProfile} from '../engine/quality';
import type {Lamp} from './streetscape';
import {groundAt} from '../engine/babylonAdapter';
import {setVehicleSky,type SkyLook} from '../assets/vehicleFinish';
import {SKIES,beforeTone,setSky,type SkyKind} from './surfaces';
import {LampMap} from './nightLight';
import {SUN_DIRECTION} from './buildWorld';
import {Rain} from './rain';
import {setWaterSky} from './water';
import {SUNLIGHT} from './lowSun';
import {DAY,SIGHT,falls,type Conditions,type TimeOfDay} from './weatherChoice';

/**
 * Driving conditions: day or night, dry or rain (driving tests run in both), fog, low sun or snow (extraWeather.ts has what they bring besides
 * the light). Cheap enough for any phone: the light
 * levels, sky and haze change; after dark the street lamps' and headlights' light is worked out in the materials
 * (nightLight.ts), the lanterns glow (one mesh) and traffic's lamps shine; rain is one mesh of streaks round
 * the camera (rain.ts), with a wet road (darker, the sky and lamps shining in it).
 */
export {DAY,conditionsFrom,conditionsFromName,conditionsName} from './weatherChoice';
export type {Conditions,TimeOfDay} from './weatherChoice';

interface Look{fogStart:number;fogEnd:number;hemi:number;hemiColour:Color3;ground:Color3;sun:number;sunColour:Color3;exposure:number}
/**
 * The light in each condition. A wall in the shade gets the sky and what the street throws back: over half of
 * a sunlit one's light on a bright day, as in life (a third, as it was, looked like the Moon). The sun is held to what
 * keeps the learner's car the owner's blue on its sunlit side (tools/looks). Rain is flat,
 * even light from the whole sky: duller than sunshine, not dark. (By day sky and sun add up to just under 1 on level
 * ground: more is clamped away, and shadows no longer show.)
 */
const LOOKS:Record<SkyKind,Look>={
  day:{fogStart:180,fogEnd:650,hemi:.62,hemiColour:new Color3(.93,.965,1),ground:new Color3(.84,.81,.76),sun:.58,sunColour:new Color3(1,.965,.89),exposure:1.4},
  rain:{fogStart:60,fogEnd:380,hemi:.68,hemiColour:new Color3(.95,.97,1),ground:new Color3(.8,.81,.82),sun:.22,sunColour:new Color3(.95,.97,1),exposure:1.3},
  // (Fog: how far is seen is in SIGHT; as light as an overcast day, no sun, no shade.)
  fog:{fogStart:0,fogEnd:300,hemi:.7,hemiColour:new Color3(.97,.98,1),ground:new Color3(.86,.87,.88),sun:.12,sunColour:new Color3(.97,.98,1),exposure:1.3},
  // (A low winter sun: level ground gets little of it, walls that face it nearly all.)
  'low-sun':{fogStart:110,fogEnd:600,hemi:.5,hemiColour:new Color3(.86,.92,1),ground:new Color3(.76,.72,.68),sun:1.2,sunColour:SUNLIGHT,exposure:1.4},
  // (Snow on the ground throws light back up.)
  snow:{fogStart:35,fogEnd:300,hemi:.7,hemiColour:new Color3(.95,.97,1),ground:new Color3(.88,.9,.93),sun:.14,sunColour:new Color3(.95,.97,1),exposure:1.25},
  dusk:{fogStart:120,fogEnd:520,hemi:.46,hemiColour:new Color3(.8,.86,1),ground:new Color3(.64,.6,.62),sun:.16,sunColour:new Color3(1,.78,.62),exposure:1.35},
  'dusk-rain':{fogStart:50,fogEnd:300,hemi:.4,hemiColour:new Color3(.85,.89,1),ground:new Color3(.62,.62,.65),sun:.12,sunColour:new Color3(.9,.93,1),exposure:1.3},
  night:{fogStart:60,fogEnd:380,hemi:.22,hemiColour:new Color3(.82,.86,1),ground:new Color3(.66,.6,.54),sun:.05,sunColour:new Color3(.9,.9,1),exposure:1.4},
  'night-rain':{fogStart:35,fogEnd:240,hemi:.22,hemiColour:new Color3(.88,.89,1),ground:new Color3(.66,.61,.56),sun:.05,sunColour:new Color3(1,.95,.9),exposure:1.4}
};
/** With no sun out, the light comes from the whole sky: from overhead, more than from any side. It puts the soft shade
 * under cars, people and trees that keeps them on the ground, and none of the sun's long shadows. */
const OVERHEAD=new Vector3(.2,-1,-.24).normalize();
export const skyOf=(c:Conditions):SkyKind=>c.time==='day'?c.air==='thick-fog'?'fog':c.air??(c.rain?'rain':'day'):c.rain||c.air?`${c.time}-rain`:c.time;

/**
 * Soft round glows as one mesh: discs whose light fades from the middle to nothing at the rim, in the vertex colours
 * (no texture: a glow texture sampled on an iPhone came out as coloured speckles). Each disc is centre (x, z), radii
 * across and along, turned by `heading`, its height at each point given by `height` (on the ground: following it, so
 * no part sinks into a sloping road and flickers). Added to what is under it (additive), unlit.
 */
interface Glow{x:number;z:number;rx:number;rz:number;heading:number;height:(x:number,z:number)=>number}
function glows(name:string,scene:Scene,list:readonly Glow[],colour:Color3):Mesh{
  const positions:number[]=[],colours:number[]=[],indices:number[]=[];
  const SEG=20,RINGS:Array<[number,number]>=[[0,1],[.45,.55],[.75,.22],[1,0]];
  for(const g of list){
    const base=positions.length/3,c=Math.cos(g.heading),sn=Math.sin(g.heading);
    for(const [k,[r,a]] of RINGS.entries())for(let i=0;i<(k===0?1:SEG);i++){
      const t=i/SEG*Math.PI*2,lx=Math.cos(t)*g.rx*r,lz=Math.sin(t)*g.rz*r;
      const x=g.x+lx*c-lz*sn,z=g.z+lx*sn+lz*c;
      positions.push(x,g.height(x,z),z);colours.push(1,1,1,a);
    }
    // Centre fan, then quads between rings.
    for(let i=0;i<SEG;i++)indices.push(base,base+1+(i+1)%SEG,base+1+i);
    for(let k=1;k<RINGS.length-1;k++){
      const r0=base+1+(k-1)*SEG,r1=base+1+k*SEG;
      for(let i=0;i<SEG;i++){const j=(i+1)%SEG;indices.push(r0+i,r0+j,r1+j,r0+i,r1+j,r1+i)}
    }
  }
  const mesh=new Mesh(name,scene),data=new VertexData();
  data.positions=positions;data.colors=colours;data.indices=indices;
  const normals:number[]=[];VertexData.ComputeNormals(positions,indices,normals);data.normals=normals;
  data.applyToMesh(mesh);
  mesh.hasVertexAlpha=true;
  const m=new StandardMaterial(name,scene);
  // Unlit: the glow colour, faded to nothing at the edge by the vertex alpha.
  m.disableLighting=true;m.diffuseColor=Color3.Black();m.emissiveColor=colour;
  m.alphaMode=1; // additive: light added to what is under it
  // (Blended: the material on its own looks opaque, and the vertex alpha would not fade the edge.)
  m.transparencyMode=2;
  m.backFaceCulling=false;m.fogEnabled=true;m.zOffset=-6;m.disableDepthWrite=true;
  mesh.material=m;mesh.isPickable=false;mesh.freezeWorldMatrix();
  return mesh;
}

/** The sky and street the vehicles' paint and glass reflect, by the time of day (vehicleFinish). */
const VEHICLE_SKY:Record<TimeOfDay,SkyLook>={
  day:{zenith:new Color3(.42,.6,.84),horizon:new Color3(.86,.9,.93),houses:new Color3(.42,.34,.3),ground:new Color3(.3,.3,.31),lamps:false},
  dusk:{zenith:new Color3(.33,.31,.45),horizon:new Color3(.74,.6,.55),houses:new Color3(.2,.17,.17),ground:new Color3(.15,.14,.15),lamps:true},
  night:{zenith:new Color3(.015,.02,.04),horizon:new Color3(.05,.055,.08),houses:new Color3(.025,.025,.03),ground:new Color3(.025,.025,.03),lamps:true}
};

export class Weather{
  private conditions:Conditions=DAY;
  private lanterns:Mesh|null=null;
  private readonly lampMap:LampMap;
  private rain:Rain|null=null;private heavy=false;
  /** Which way a low sun shines (lowSun.ts `sunAhead`). */
  lowSun=SUN_DIRECTION.clone();
  /** Each material's own look (the day's), kept to go back to. */
  private readonly saved=new Map<StandardMaterial,{diffuse:Color3;specular:Color3;power:number;emissive:Color3}>();

  constructor(private readonly scene:Scene,private readonly quality:QualityProfile){
    this.lampMap=new LampMap(scene,groundAt);
  }

  get current():Conditions{return this.conditions}

  /**
   * The conditions for the place now built (call again after a new place is built, or to change them): `lamps` are
   * its street lamps.
   */
  apply(conditions:Conditions,lamps:readonly Lamp[]):void{
    this.conditions=conditions;
    const scene=this.scene,kind=skyOf(conditions),look=LOOKS[kind],sky=SKIES[kind];
    const wet=falls(conditions),foggy=conditions.air==='fog'||conditions.air==='thick-fog',grey=(c:Color3,k:number)=>{const l=(c.r+c.g+c.b)/3;return new Color3(c.r+(l-c.r)*k,c.g+(l-c.g)*k,c.b+(l-c.b)*k)};
    setSky(scene,kind);
    // (Far things fade into the sky's own colour at the horizon.)
    scene.clearColor=new Color4(sky.horizon.r,sky.horizon.g,sky.horizon.b,1);
    scene.fogColor=beforeTone(sky.horizon,look.exposure);
    scene.fogMode=foggy?Scene.FOGMODE_EXP:Scene.FOGMODE_LINEAR;
    scene.fogStart=look.fogStart;scene.fogEnd=conditions.heavy?look.fogEnd*.65:look.fogEnd;
    // (At the distance seen, a twentieth of a thing's contrast is left: what "seen" means in fog. Nothing is by twice that.)
    if(foggy){const sight=SIGHT[conditions.air as 'fog'|'thick-fog'];scene.fogDensity=3/sight;scene.fogEnd=sight*2}
    const hemi=scene.getLightByName('sky-light') as HemisphericLight|null,sun=scene.getLightByName('sun') as DirectionalLight|null;
    if(hemi){hemi.intensity=look.hemi;hemi.diffuse=look.hemiColour;hemi.groundColor=look.ground}
    if(sun){sun.intensity=look.sun;sun.diffuse=look.sunColour;sun.direction=(kind==='day'?SUN_DIRECTION:kind==='low-sun'?this.lowSun:OVERHEAD).clone()}
    scene.imageProcessingConfiguration.exposure=look.exposure;
    // (Rain flattens the water and takes the glitter off it.)
    setWaterSky({horizon:beforeTone(sky.horizon,look.exposure),zenith:beforeTone(sky.zenith,look.exposure),light:Math.min(1,look.hemi+look.sun*.6)**1.3,
      sun:look.sunColour.scale(look.sun*1.6),waves:wet?.75:1},sun?.direction);
    // What the vehicles' paint and glass reflect: this sky over the street (overcast and darker in rain).
    const reflected=VEHICLE_SKY[conditions.time];
    setVehicleSky(scene,wet||foggy?{...reflected,zenith:grey(reflected.zenith,.85).scale(conditions.time==='day'?1.1:1),horizon:grey(reflected.horizon,.7).scale(.9)}:reflected);
    // A wet road: darker, and the sky and the lamps shine in it (nightLight.ts); pavements a little less so.
    for(const [name,dark] of [['tarmac',.7],['ground-tarmac',.7],['pavement',.8],['ground-paving',.8],['kerb',.85]] as const){
      const m=scene.getMaterialByName(name) as StandardMaterial|null;
      if(!m)continue;
      const base=this.remember(m);
      m.diffuseColor=wet?base.diffuse.scale(dark):base.diffuse.clone();
      // (Looked at towards a low sun, a road gleams, and the long shadows show in the gleam.)
      m.specularColor=kind==='low-sun'?new Color3(.3,.27,.22):base.specular.clone();m.specularPower=kind==='low-sun'?9:base.power;
    }
    // Traffic's head and tail lamps glow after dark (their own colours; the lamps' glow round them is drawn by each
    // vehicle's VehicleLights).
    for(const m of scene.materials){
      if(!(m instanceof StandardMaterial)||!/^(Light|Red light|Back light|vehicle-part-headlamp|vehicle-part-taillamp|vehicle-destination)$/.test(m.name))continue;
      const base=this.remember(m);
      m.emissiveColor=conditions.time==='day'?base.emissive.clone():base.diffuse.scale(conditions.time==='night'?.95:.5);
    }
    const dark=conditions.time!=='day';
    this.lampMap.set(lamps,dark,wet,beforeTone(sky.horizon,look.exposure).scale(.85),conditions.time==='dusk'?.6:1);
    this.setLanterns(dark?lamps:[]);
    const windows=scene.getMaterialByName('window-lights') as StandardMaterial|null;
    if(windows)windows.emissiveColor=Color3.White().scale(conditions.time==='dusk'?.7:1);
    this.setRain(conditions.rain,dark,!!conditions.heavy);
  }

  /** Keeps the rain round the camera; call once per frame. */
  update(camera:{x:number;y:number;z:number},time:number):void{this.rain?.update(camera,time)}

  private remember(m:StandardMaterial){
    let s=this.saved.get(m);
    if(!s){s={diffuse:m.diffuseColor.clone(),specular:m.specularColor.clone(),power:m.specularPower,emissive:m.emissiveColor.clone()};this.saved.set(m,s)}
    return s;
  }

  /** The lanterns' own glow, high over the kerb. */
  private setLanterns(lamps:readonly Lamp[]):void{
    this.lanterns?.dispose();this.lanterns=null;
    if(lamps.length===0)return;
    this.lanterns=glows('weather-lanterns',this.scene,lamps.map(l=>{
      const f={x:Math.sin(l.heading),z:-Math.cos(l.heading)};
      return {x:l.x+f.x*.8,z:l.z+f.z*.8,rx:.75,rz:.75,heading:0,height:(x:number,z:number)=>groundAt(x,z)+l.y+5.7};
    }),new Color3(1,.9,.72));
  }

  /** Once a frame: the car's place (the lamps' light is kept round it) and the headlights that are on. */
  follow(car:{x:number;z:number;heading:number},lights:'off'|'dipped'|'main'):void{
    this.lampMap.update({x:car.x,y:groundAt(car.x,car.z),z:car.z,heading:car.heading},lights);
  }

  private setRain(on:boolean,dark=false,heavy=false):void{
    if(heavy!==this.heavy){this.rain?.dispose();this.rain=null;this.heavy=heavy}
    if(!on){this.rain?.dispose();this.rain=null;return}
    this.rain??=new Rain(this.scene,(this.quality.id==='phone'?1600:4000)*(heavy?1.6:1));
    this.rain.look(dark);
  }

  dispose():void{this.lampMap.dispose();this.lanterns?.dispose();this.rain?.dispose()}
}
