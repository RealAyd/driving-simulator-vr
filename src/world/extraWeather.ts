import {Color3,type Mesh,type Scene,type TransformNode,type Vector3} from '../engine/babylon';
import type {QualityProfile} from '../engine/quality';
import {groundAt} from '../engine/babylonAdapter';
import type {Location} from '../contracts';
import type {Tall} from '../decision/framing';
import {Windscreen} from '../cockpit/windscreen';
import {Wipers} from '../cockpit/wipers';
import {Halos,Snowfall,Spray,lampHalos,type Halo,type OnRoad} from './falling';
import {KerbMap,patches} from './kerbMap';
import {LowSun} from './lowSun';
import {SKIES,beforeTone} from './surfaces';
import {skyOf} from './weather';
import {groundTime,setGroundWeather} from './wetAndWhite';
import {SIGHT,falls,type Conditions} from './weatherChoice';

/**
 * What weather brings besides the sky and the light (weather.ts): rain and snow on the windscreen and its wipers, puddles, spray,
 * lamps' halos in fog, falling and lying snow, and the low sun's dazzle. Each is made when first wanted and thrown away with the weather;
 * on a dry day there is none of it. One mesh each, so a phone draws a handful more of them at most.
 */
export interface Now{
  dt:number;time:number;
  /** The camera (rain and snow are round it), and the driver's eye over flat ground (what hides the sun is). */
  camera:Vector3;eye:{x:number;y:number;z:number};
  car:{x:number;z:number;speed:number};
  wipers:{on:boolean;washing:boolean};
  vehicles:()=>readonly OnRoad[];
  /** The traffic lights' lit lamps and, after dark, the street's. */
  lamps:()=>readonly Halo[];
  tall:readonly Tall[];
}

export class ExtraWeather{
  readonly wipers=new Wipers();
  private conditions:Conditions={time:'day',rain:false};
  private place:Pick<Location,'roads'|'junctions'>|null=null;
  private map:KerbMap|null=null;
  private noise:ReturnType<typeof patches>|null=null;
  private windscreen:Windscreen|null=null;private spray:Spray|null=null;private halos:Halos|null=null;private snow:Snowfall|null=null;private sun:LowSun|null=null;
  constructor(private readonly scene:Scene,private readonly quality:QualityProfile,private readonly cockpit:TransformNode,
    private readonly doorMirrors:ReadonlyArray<{glass:Mesh;width:number;height:number}>){}

  /** The conditions for the place now built, with its roads; `sun`: which way a low sun shines. */
  apply(c:Conditions,place:Pick<Location,'roads'|'junctions'>,car:{x:number;z:number},sun:Vector3):void{
    this.conditions=c;this.place=place;
    const scene=this.scene,phone=this.quality.id==='phone',dark=c.time==='night',sky=SKIES[skyOf(c)],white=c.air==='snow',wet=falls(c),foggy=c.air==='fog'||c.air==='thick-fog';
    const keep=<T extends {dispose():void}>(on:boolean,now:T|null,make:()=>T):T|null=>{if(on)return now??make();now?.dispose();return null};
    if(wet){this.map??=new KerbMap(scene,groundAt);this.noise??=patches(scene);this.map.forget();this.map.follow(place,car.x,car.z)}
    const exposure=scene.imageProcessingConfiguration.exposure;
    setGroundWeather(scene,{puddles:c.rain,snow:white,simple:phone,rings:c.rain?c.heavy?1:.75:0,map:wet?this.map:null,patches:this.noise,
      horizon:beforeTone(sky.horizon,exposure),zenith:beforeTone(sky.zenith,exposure),houses:beforeTone(dark?new Color3(.05,.045,.045):c.time==='dusk'?new Color3(.2,.18,.19):new Color3(.36,.34,.33),exposure)});
    if(!wet){this.map?.dispose();this.map=null;this.noise?.dispose();this.noise=null}
    this.windscreen=keep(wet,this.windscreen,()=>new Windscreen(scene,this.cockpit,this.doorMirrors,this.quality));
    this.windscreen?.fall(white?'snow':c.heavy?'heavy':'rain');
    this.windscreen?.look(dark?new Color3(.3,.27,.23):sky.horizon,dark?new Color3(.15,.135,.12):c.time==='dusk'?new Color3(.16,.16,.18):new Color3(.27,.28,.29),c.time!=='day');
    // (Snow is driven slower in, and slush is not thrown as high: no spray.)
    this.spray=keep(c.rain,this.spray,()=>phone?new Spray(scene,5,16):new Spray(scene,8,30));
    this.spray?.look(dark?new Color3(.24,.23,.22):sky.horizon.scale(1.02));
    this.halos=keep(foggy,this.halos,()=>new Halos(scene,phone?20:32));
    this.snow=keep(white,this.snow,()=>new Snowfall(scene,phone?550:1900));
    this.snow?.look(dark?new Color3(.5,.5,.52):new Color3(.95,.96,.98));
    this.sun=keep(c.air==='low-sun',this.sun,()=>new LowSun(scene));
    this.sun?.aim(sun);
  }

  /** Once a frame. Gives the wipers' angle (radians up from lying along the bottom of the windscreen). */
  update(now:Now):number{
    const c=this.conditions,w=now.wipers;
    this.wipers.update(now.dt,w.washing&&!c.heavy?'wash':!w.on?'off':c.heavy?'heavy':c.air==='snow'?'snow':'rain',now.car.speed);
    if(this.map&&this.place){this.map.follow(this.place,now.car.x,now.car.z);groundTime(now.time)}
    this.windscreen?.update(now.dt,this.wipers,now.car.speed);
    this.snow?.update(now.camera,now.time);
    this.spray?.update(now.vehicles(),now.camera,now.time);
    if(this.halos){
      const thick=c.air==='thick-fog';
      this.halos.update([...lampHalos(now.vehicles(),now.camera,thick),...now.lamps()],now.camera,SIGHT[thick?'thick-fog':'fog']);
    }
    this.sun?.update(now.dt,now.eye,now.tall);
    return this.wipers.angle;
  }
  /** Diagnostics: what of it there is now. */
  get parts():string[]{return Object.entries({windscreen:this.windscreen,spray:this.spray,halos:this.halos,snow:this.snow,sun:this.sun,puddles:this.conditions.rain?this.map:null}).filter(([,v])=>v).map(([k])=>k)}
}
