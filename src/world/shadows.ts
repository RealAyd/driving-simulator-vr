import type {AbstractMesh,DirectionalLight,Scene,TransformNode} from '../engine/babylon';
import {ShadowGenerator} from '@babylonjs/core/Lights/Shadows/shadowGenerator';
import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent';
import type {QualityProfile} from '../engine/quality';

/**
 * Sun shadows near the car: one shadow map that follows the car (about 75 m across, redrawn every second frame), so buildings, trees,
 * parked cars, road users and people shade the road. Ground surfaces and markings only receive. Phones use a
 * smaller map; `?shadows=0` turns shadows off (to compare cost).
 */
const HALF=38;
/** How often the shadow map is redrawn (frames): every second frame, half the cost. */
const EVERY=2;

/**
 * Where the sun's shadow camera sits to centre the map on (x, z): moved only by whole shadow-map pixels across the
 * sun's view, so a shadow edge stays on the same pixels as the car moves instead of crawling along them.
 */
export function sunPosition(x:number,z:number,dir:{x:number;y:number;z:number},texel:number):{x:number;y:number;z:number}{
  const dl=Math.hypot(dir.x,dir.y,dir.z)||1,d={x:dir.x/dl,y:dir.y/dl,z:dir.z/dl};
  // The sun's view: across (right), up, and along its direction (straight overhead: any across will do).
  const rl=Math.hypot(d.z,d.x),r=rl>1e-6?{x:d.z/rl,y:0,z:-d.x/rl}:{x:1,y:0,z:0};
  const u={x:d.y*r.z-d.z*r.y,y:d.z*r.x-d.x*r.z,z:d.x*r.y-d.y*r.x};
  const dot=(a:{x:number;y:number;z:number})=>a.x*x+a.z*z;
  const a=Math.round(dot(r)/texel)*texel,b=Math.round(dot(u)/texel)*texel,t=dot(d)-130;
  return {x:r.x*a+u.x*b+d.x*t,y:r.y*a+u.y*b+d.y*t,z:r.z*a+u.z*b+d.z*t};
}
/** Never cast: flat ground surfaces and pads, markings, signs, sky, mirror glass (they would add draw calls for no visible shadow). */
const NO_CAST=/^(sky-dome|verge|streetscape-detail|town-area|signage|merged-(tarmac|pavement|kerb|road-white|grass)|carriageway-|pavement-|kerb-|marking-|mirror-|.*-giveway-|.*-stripe-|.*-zigzag-|.*-stud-|.*-stop-|rb\d-(surface|disc)|exercise-guide|.*-lamps-)/;

export class SunShadows{
  private readonly generator:ShadowGenerator;
  private sweep=0;
  private frame=0;
  private readonly texel:number;
  /** Parts that cast but never receive (the cockpit would otherwise sit in its own roof's shadow). */
  private readonly castOnly:TransformNode[]=[];

  constructor(private readonly scene:Scene,private readonly sun:DirectionalLight,quality:QualityProfile){
    const size=quality.id==='phone'?1024:2048;
    this.texel=2*HALF/size;
    sun.autoUpdateExtends=false;
    sun.orthoLeft=-HALF;sun.orthoRight=HALF;sun.orthoTop=HALF;sun.orthoBottom=-HALF;
    sun.shadowMinZ=1;sun.shadowMaxZ=260;
    this.generator=new ShadowGenerator(size,sun);
    // Poisson sampling: soft-edged and cheap, in one pass. (Hardware PCF drew no shadows at all in testing.)
    this.generator.usePoissonSampling=true;
    this.generator.bias=.0015;
    this.generator.normalBias=.02;
    // Shade keeps some of the sun's light too: soft daylight shadows, not black ones.
    this.generator.setDarkness(.3);
    const map=this.generator.getShadowMap()!;
    // Redrawn when the sun is moved (`follow`, every second frame): half the cost. The sun moves only then, so the
    // map and the sun's position always agree: moved between redraws, the shadows jumped back and forth each frame
    // (plain to see at a phone's 10 to 15 frames a second).
    map.refreshRate=0;
    map.renderListPredicate=(mesh:AbstractMesh)=>mesh.isEnabled()&&mesh.isVisible&&!NO_CAST.test(mesh.name);
  }

  /** Once a frame: centre the shadow map on the car; now and then, let new meshes receive shadows. */
  follow(x:number,z:number,dt:number):void{
    if(this.frame++%EVERY===0){
      const p=sunPosition(x,z,this.sun.direction,this.texel);
      this.sun.position.set(p.x,p.y,p.z);
      // (No map once the sun is gone, the place being rebuilt: nothing to redraw.)
      this.generator.getShadowMap()?.resetRefreshCounter();
    }
    if((this.sweep-=dt)>0)return;
    this.sweep=1;
    for(const m of this.scene.meshes)
      if(!m.receiveShadows&&m.name!=='sky-dome'&&!this.isCastOnly(m))m.receiveShadows=true;
  }

  castOnlyUnder(node:TransformNode):void{this.castOnly.push(node)}

  /**
   * Road users and people are never darkened by shade (they still cast): hazards stay as readable in the
   * mirrors and ahead as before. The cockpit is cast-only too.
   */
  private isCastOnly(m:AbstractMesh):boolean{
    for(let n:import('../engine/babylon').TransformNode|AbstractMesh|null=m;n;n=n.parent as typeof n)
      if(/^(actor-|people|animated-person|bus-)/.test(n.name))return true;
    return this.castOnly.some(c=>m.isDescendantOf(c));
  }

  /** Diagnostics: shadow casters drawn into the map last frame, and the map size. */
  get stats(){const m=this.generator.getShadowMap();return {mapSize:m?.getSize().width??0,casters:m?.renderList?.length??0}}

  dispose():void{this.generator.dispose()}
}

/**
 * Shadows are on with a graphics processor and off with software rendering (SwiftShader, llvmpipe: an extra
 * pass there halves the frame rate). `?shadows=1` or `?shadows=0` decides instead.
 */
export function shadowsWanted(search:string,renderer:string):boolean{
  const asked=new URLSearchParams(search).get('shadows');
  if(asked==='1'||asked==='0')return asked==='1';
  return !/swiftshader|llvmpipe|softpipe|software/i.test(renderer);
}

/** The graphics renderer's name, where the browser reports it. */
export function rendererName(gl:WebGLRenderingContext|null):string{
  const info=gl?.getExtension('WEBGL_debug_renderer_info');
  return info&&gl?String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)):'';
}

