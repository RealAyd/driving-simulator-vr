import {Color3,CreateSphere,DynamicTexture,Mesh,StandardMaterial,Texture,type Scene} from '../engine/babylon';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import {ImageProcessingConfiguration} from '@babylonjs/core/Materials/imageProcessingConfiguration';
import {applyPhoto} from './photoTextures';

/**
 * Ground surfaces and sky: asphalt, 600 mm paving slabs, kerb blocks and grass as tiling textures (CC0 photos:
 * photoTextures.ts; drawn procedurally here until they load, or if they cannot), mapped in world space so every road
 * piece lines up, with broad variation over them so the repeat does not show; a gradient sky dome that meets the
 * distance haze; filmic tone mapping.
 */

/** Metres covered by one repeat of each texture. */
export const SURFACE_REPEAT={asphalt:4,paving:2.4,kerb:1.8,grass:3} as const;
export type SurfaceKind=keyof typeof SURFACE_REPEAT;

const SIZE=512;

/** Small deterministic generator so the textures are the same on every load. */
function random(seed:number):()=>number{
  let s=seed>>>0;
  return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
}

/** Smooth tiling value noise in 0..1 with `cells` cells across the texture. */
function valueNoise(rand:()=>number,cells:number):(x:number,y:number)=>number{
  const g=Array.from({length:cells*cells},()=>rand());
  const at=(i:number,j:number)=>g[((j%cells+cells)%cells)*cells+((i%cells+cells)%cells)]!;
  const s=(t:number)=>t*t*(3-2*t);
  return (x,y)=>{
    const fx=x/SIZE*cells,fy=y/SIZE*cells,i=Math.floor(fx),j=Math.floor(fy),u=s(fx-i),v=s(fy-j);
    return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v;
  };
}

type Painter=(img:ImageData,rand:()=>number)=>void;

const put=(img:ImageData,x:number,y:number,r:number,g:number,b:number)=>{
  const i=((y&(SIZE-1))*SIZE+(x&(SIZE-1)))*4;
  img.data[i]=r;img.data[i+1]=g;img.data[i+2]=b;img.data[i+3]=255;
};

const PAINT:Record<SurfaceKind,Painter>={
  asphalt(img,rand){
    const broad=valueNoise(rand,6),fine=valueNoise(rand,48);
    for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
      const v=108+(broad(x,y)-.5)*14+(fine(x,y)-.5)*10+(rand()-.5)*16;
      put(img,x,y,v,v,v-1);
    }
    // Aggregate: light and dark stones a pixel or two across.
    for(let n=0;n<12000;n++){
      const x=Math.floor(rand()*SIZE),y=Math.floor(rand()*SIZE),light=rand()<.55,v=light?130+rand()*46:62+rand()*16;
      put(img,x,y,v,v,v+2);
      if(rand()<.4)put(img,x+1,y,v,v,v+2);
    }
  },
  paving(img,rand){
    const fine=valueNoise(rand,64),SLAB=SIZE/4;
    const tint=Array.from({length:16},()=>(rand()-.5)*14);
    for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
      const joint=x%SLAB<2||y%SLAB<2;
      const t=tint[Math.floor(y/SLAB)*4+Math.floor(x/SLAB)]!;
      const v=joint?104:150+t+(fine(x,y)-.5)*14+(rand()-.5)*10;
      put(img,x,y,v,v-2,v-6);
    }
  },
  kerb(img,rand){
    const fine=valueNoise(rand,40),BLOCK=SIZE/2;
    for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
      const joint=x%BLOCK<3;
      const v=joint?120:176+(fine(x,y)-.5)*16+(rand()-.5)*26;
      put(img,x,y,v,v,v-3);
    }
  },
  grass(img,rand){
    const broad=valueNoise(rand,5),clumps=valueNoise(rand,30);
    for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
      const b=broad(x,y),c=clumps(x,y),n=rand();
      // Mown grass as it looks from a car: olive green, darker clumps, a little dry yellow (bright lime read as plastic).
      const dry=Math.max(0,b-.6)*1.6;
      put(img,x,y,80+b*18+c*8+n*16+dry*22,86+b*20+c*18+n*22+dry*6,60+b*8+n*10);
    }
  }
};

const cache=new WeakMap<Scene,Map<SurfaceKind,Texture>>();

/** The tiling texture for a surface (made once per scene). */
export function surfaceTexture(scene:Scene,kind:SurfaceKind):Texture{
  let m=cache.get(scene);
  if(!m){m=new Map();cache.set(scene,m)}
  let t=m.get(kind);
  // A world's materials and textures are disposed with it when the location changes: make a new one then.
  if(!t||!t.getInternalTexture()){
    const tex=new DynamicTexture(`surface-${kind}`,{width:SIZE,height:SIZE},scene,true);
    const ctx=tex.getContext() as unknown as CanvasRenderingContext2D;
    const img=ctx.createImageData(SIZE,SIZE);
    PAINT[kind](img,random(kind.length*7919+kind.charCodeAt(0)));
    ctx.putImageData(img,0,0);
    tex.update(true);
    tex.wrapU=tex.wrapV=Texture.WRAP_ADDRESSMODE;
    // Roads are seen at grazing angles: anisotropic filtering keeps them sharp into the distance.
    tex.anisotropicFilteringLevel=8;
    t=tex;
    m.set(kind,t);
  }
  return t;
}

/**
 * Broad light and shade across a surface, multiplied over its texture at a much larger scale (so a road does not look
 * like one small tile repeated): soft blotches, and on roads darker rectangles where it has been patched. One small
 * texture per kind, sampled once more per pixel.
 */
const MACRO_SIZE=256;
/** Metres covered by one repeat of each surface's broad variation (not a multiple of its texture's repeat). */
export const MACRO_REPEAT:Record<SurfaceKind,number>={asphalt:29.3,paving:21.7,kerb:13.1,grass:26.9};
const macroCache=new WeakMap<Scene,Map<SurfaceKind,Texture>>();
export function macroTexture(scene:Scene,kind:SurfaceKind):Texture{
  let m=macroCache.get(scene);
  if(!m){m=new Map();macroCache.set(scene,m)}
  let t=m.get(kind);
  if(!t||!t.getInternalTexture()){
    const N=MACRO_SIZE,tex=new DynamicTexture(`surface-macro-${kind}`,{width:N,height:N},scene,true);
    const ctx=tex.getContext() as unknown as CanvasRenderingContext2D;
    const img=ctx.createImageData(N,N),rand=random(kind.length*104729+7);
    // (valueNoise works on SIZE-pixel coordinates: scaled to this texture.)
    const k=SIZE/N,a=valueNoise(rand,4),b=valueNoise(rand,11),depth=kind==='grass'?.2:kind==='asphalt'?.13:.1;
    const shade=new Float32Array(N*N);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++)shade[y*N+x]=1-depth*(a(x*k,y*k)*.65+b(x*k,y*k)*.35);
    if(kind==='asphalt'){
      // Patch repairs: rectangles of newer, darker surfacing with a slightly darker seam.
      for(let i=0;i<5;i++){
        const w=8+Math.floor(rand()*40),h=6+Math.floor(rand()*24),x0=Math.floor(rand()*N),y0=Math.floor(rand()*N),d=.86+rand()*.06;
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const edge=x===0||y===0||x===w-1||y===h-1,i2=((y0+y)%N)*N+(x0+x)%N;
          shade[i2]=shade[i2]!*(edge?d-.05:d);
        }
      }
    }
    // (Grass is never one green: drier, yellower patches and lusher ones.)
    const dry=kind==='grass'?valueNoise(rand,7):null;
    for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){
      const v=Math.min(1,shade[i]!)*255,w=dry?dry(x*k,y*k)-.5:0;
      img.data[i*4]=Math.min(255,Math.round(v*(1+w*.2)));img.data[i*4+1]=Math.round(v);img.data[i*4+2]=Math.min(255,Math.round(v*(1-w*.3)));img.data[i*4+3]=255;
    }
    ctx.putImageData(img,0,0);
    tex.update(true);
    tex.wrapU=tex.wrapV=Texture.WRAP_ADDRESSMODE;
    tex.uScale=tex.vScale=SURFACE_REPEAT[kind]/MACRO_REPEAT[kind];
    t=tex;
    m.set(kind,t);
  }
  return t;
}

/** Metres covered by one repeat of each surface's photo (photoTextures.ts): 600 mm paving slabs, three to a repeat;
 * kerb blocks 0.9 m long, two to a repeat. */
const PHOTO_METRES:Record<SurfaceKind,number>={asphalt:2.08,paving:1.8,kerb:1.8,grass:1.4};

/** Puts a surface texture on a material: the texture carries the colour, the material only tints it. The photo
 * (photoTextures.ts), with the procedural texture until it has loaded or if it cannot. */
export function texture(material:StandardMaterial,kind:SurfaceKind,tint=new Color3(1,1,1)):void{
  applyPhoto(material,kind,SURFACE_REPEAT[kind]/PHOTO_METRES[kind],()=>surfaceTexture(material.getScene(),kind));
  // (The ambient texture multiplies the lit colour in the standard material: broad variation at no light cost.)
  material.ambientTexture=macroTexture(material.getScene(),kind);
  material.diffuseColor=tint;
}

/**
 * World-space texture coordinates (mesh vertices already in world space, as merged static meshes are):
 * horizontal surfaces from x and z; steep faces (kerb faces) along the face and up it.
 */
export function mapWorldUVs(mesh:Mesh,kind:SurfaceKind):void{
  const p=mesh.getVerticesData(VertexBuffer.PositionKind),n=mesh.getVerticesData(VertexBuffer.NormalKind);
  if(!p)return;
  const world=mesh.computeWorldMatrix(true).m,repeat=SURFACE_REPEAT[kind];
  const uv=new Float32Array(p.length/3*2);
  for(let i=0,k=0;i<p.length;i+=3,k+=2){
    const lx=p[i]!,ly=p[i+1]!,lz=p[i+2]!;
    const x=lx*world[0]!+ly*world[4]!+lz*world[8]!+world[12]!;
    const y=lx*world[1]!+ly*world[5]!+lz*world[9]!+world[13]!;
    const z=lx*world[2]!+ly*world[6]!+lz*world[10]!+world[14]!;
    const steep=n?Math.abs(n[i+1]!)<.5:false;
    uv[k]=(steep?x+z:x)/repeat;
    uv[k+1]=(steep?y*3:z)/repeat;
  }
  mesh.setVerticesData(VertexBuffer.UVKind,uv,false,2);
}

/** How a sky looks (colours as they are shown on screen). */
export interface SkyLook{
  horizon:Color3;zenith:Color3;
  /** The clouds' lit and shaded sides. */
  cloud:Color3;shade:Color3;
  /** How much of the sky they cover (0 none, 1 all of it) and how far up they reach (0 horizon, 1 overhead). */
  cover:number;top:number;
  /** Colour carried a little way up from the horizon (a sunset, a town's lights): how strongly and how far. */
  band?:{colour:Color3;strength:number;height:number};
}
const c3=(r:number,g:number,b:number)=>new Color3(r,g,b);
export type SkyKind='day'|'rain'|'dusk'|'dusk-rain'|'night'|'night-rain';
/** A bright day with fair-weather cloud; full grey cloud for rain; the last light in the west; a town's sky at night. */
export const SKIES:Record<SkyKind,SkyLook>={
  day:{horizon:c3(.83,.875,.905),zenith:c3(.4,.6,.84),cloud:c3(.965,.965,.97),shade:c3(.8,.82,.85),cover:.52,top:.75},
  rain:{horizon:c3(.755,.775,.795),zenith:c3(.62,.645,.675),cloud:c3(.77,.785,.8),shade:c3(.56,.585,.615),cover:1,top:1.4},
  dusk:{horizon:c3(.79,.69,.65),zenith:c3(.235,.315,.5),cloud:c3(.62,.53,.56),shade:c3(.36,.38,.5),cover:.5,top:.8,band:{colour:c3(.93,.7,.52),strength:.75,height:.16}},
  'dusk-rain':{horizon:c3(.47,.485,.53),zenith:c3(.27,.295,.36),cloud:c3(.44,.455,.505),shade:c3(.26,.28,.345),cover:1,top:1.4},
  night:{horizon:c3(.155,.145,.15),zenith:c3(.028,.04,.078),cloud:c3(.13,.122,.125),shade:c3(.055,.06,.085),cover:.5,top:.9,band:{colour:c3(.26,.205,.155),strength:.6,height:.1}},
  'night-rain':{horizon:c3(.165,.152,.145),zenith:c3(.075,.075,.085),cloud:c3(.15,.138,.13),shade:c3(.07,.07,.08),cover:1,top:1.4}
};

/**
 * A sky's picture, top row overhead to bottom row at the horizon (u once round): the gradient from the haze up, with
 * clouds, thickest a little above the horizon and thinning overhead (where the dome's texture pinches) and into the
 * haze. Tiles round (u).
 */
function skyTexture(scene:Scene,kind:SkyKind):DynamicTexture{
  const look=SKIES[kind],W=kind==='day'?1024:512,H=kind==='day'?256:128,tex=new DynamicTexture(`sky-${kind}`,{width:W,height:H},scene,true);
  const ctx=tex.getContext() as unknown as CanvasRenderingContext2D,img=ctx.createImageData(W,H),rand=random(4721);
  // Tiling value noise on a W x H grid: `cx` cells round, `cy` up.
  const noise=(cx:number,cy:number)=>{
    const g=Array.from({length:cx*(cy+1)},()=>rand()),s=(t:number)=>t*t*(3-2*t);
    return (x:number,y:number)=>{
      const fx=x/W*cx,fy=y/H*cy,i=Math.floor(fx),j=Math.floor(fy),u=s(fx-i),v=s(fy-j);
      const at=(a:number,b:number)=>g[Math.min(cy,b)*cx+((a%cx)+cx)%cx]!;
      return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v;
    };
  };
  const o=[noise(9,3),noise(22,6),noise(50,12),noise(110,24)],below=H/42,from=.76-.52*look.cover;
  const unit=(v:number)=>Math.max(0,Math.min(1,v)),{horizon,zenith,cloud,shade,band}=look;
  for(let y=0;y<H;y++){
    // Height up the dome (0 horizon, 1 overhead), as the vertices' v (buildSky).
    const h=1-y/(H-1),t=Math.pow(h,.55),glow=band?band.strength*Math.exp(-h/band.height):0;
    const base=[horizon.r+(zenith.r-horizon.r)*t,horizon.g+(zenith.g-horizon.g)*t,horizon.b+(zenith.b-horizon.b)*t] as const;
    const g=[band?band.colour.r:0,band?band.colour.g:0,band?band.colour.b:0] as const;
    // (Full cloud has no edge overhead; fair-weather cloud thins out.)
    const reach=Math.min(1,h/.05)*Math.max(0,1-Math.max(0,h-.35)/Math.max(.1,look.top-.35));
    for(let x=0;x<W;x++){
      // Clouds stretched along the horizon (perspective), soft-edged, a little grey underneath.
      const n=o[0]!(x,y)*.5+o[1]!(x,y)*.28+o[2]!(x,y)*.14+o[3]!(x,y)*.08;
      const c=unit((n-from)/.17)*reach*(look.cover>=1?.8:1);
      const k=look.cover>=1?unit((o[1]!(x,y+below)*.6+o[0]!(x,y)*.4-.3)*1.7):unit((o[2]!(x,y+below)-.38)*1.4);
      const i=(y*W+x)*4,lit=[cloud.r+(shade.r-cloud.r)*k,cloud.g+(shade.g-cloud.g)*k,cloud.b+(shade.b-cloud.b)*k];
      for(let q=0;q<3;q++){
        const sky=base[q]!+(g[q]!-base[q]!)*glow,over=lit[q]!+(g[q]!-lit[q]!)*glow*.6;
        img.data[i+q]=Math.round(unit(sky+(over-sky)*c)*255);
      }
      img.data[i+3]=255;
    }
  }
  ctx.putImageData(img,0,0);
  tex.update(true);
  tex.wrapU=Texture.WRAP_ADDRESSMODE;tex.wrapV=Texture.CLAMP_ADDRESSMODE;
  return tex;
}
const skyPictures=new WeakMap<Scene,Map<SkyKind,DynamicTexture>>();
/** Puts a sky on the dome (each painted once, when first wanted). */
export function setSky(scene:Scene,kind:SkyKind):void{
  const m=scene.getMaterialByName('sky-dome') as StandardMaterial|null;
  if(!m)return;
  let made=skyPictures.get(scene);
  if(!made){made=new Map();skyPictures.set(scene,made)}
  let t=made.get(kind);
  if(!t||!t.getInternalTexture()){t=skyTexture(scene,kind);made.set(kind,t)}
  m.diffuseTexture=t;
}

/**
 * Sky: a dome that follows the camera (main view and mirrors), pale haze at the horizon to blue overhead, with clouds.
 * Radius inside the mirror cameras' far plane (600 m) so the mirrors see it too.
 */
export function buildSky(scene:Scene):Mesh{
  const sky=CreateSphere('sky-dome',{diameter:1100,segments:16,sideOrientation:Mesh.BACKSIDE},scene);
  const p=sky.getVerticesData(VertexBuffer.PositionKind)!,uv=sky.getVerticesData(VertexBuffer.UVKind)!;
  // Round the dome as made (u), and up it by height (v: 0 at the horizon and below, 1 overhead).
  const uvs=new Float32Array(p.length/3*2);
  for(let i=0,k=0;i<p.length;i+=3,k+=2){uvs[k]=uv[k]!;uvs[k+1]=Math.max(0,p[i+1]!/550)}
  sky.setVerticesData(VertexBuffer.UVKind,uvs);
  const m=new StandardMaterial('sky-dome',scene);
  m.disableLighting=true;
  m.diffuseColor=Color3.Black();
  // (Unlit, and shown as painted: no exposure or tone on top.)
  m.emissiveColor=Color3.White();
  showAsIs(m);
  m.backFaceCulling=false;
  m.fogEnabled=false;
  sky.material=m;
  setSky(scene,'day');
  sky.isPickable=false;
  sky.applyFog=false;
  // Centred on each camera as it renders (the main view and every mirror). (Babylon's infiniteDistance left it at the
  // place's middle: in a large area, everything over 550 m from there was hidden behind the dome, and roads seemed to
  // end in sky.)
  const follow=scene.onBeforeCameraRenderObservable.add(camera=>{sky.setAbsolutePosition(camera.globalPosition);sky.computeWorldMatrix(true)});
  sky.onDisposeObservable.add(()=>scene.onBeforeCameraRenderObservable.remove(follow));
  return sky;
}

/**
 * Filmic tone: bright things roll off softly, dark ones stay as they are. (The one before, made for photographs of
 * products, took a fixed amount off every dark tone: wet roads and night streets went nearly black, and grass and
 * brick garish.) Cheap: one step in the materials.
 */
const TONE=1.590579;
export function configureTone(scene:Scene):void{
  const ip=scene.imageProcessingConfiguration;
  ip.toneMappingEnabled=true;
  ip.toneMappingType=ImageProcessingConfiguration.TONEMAPPING_STANDARD;
  ip.exposure=1.4;
  ip.contrast=1;
}
/** Shows a material's colours as they are, with no exposure or tone (a picture that already has them: the sky, a mirror). */
export function showAsIs(material:StandardMaterial):void{
  material.imageProcessingConfiguration=new ImageProcessingConfiguration();
  material.imageProcessingConfiguration.isEnabled=false;
}
/** The colour a material must have to be shown as `c` at this exposure (the haze, which has to end up the sky's own). */
export function beforeTone(c:Color3,exposure:number):Color3{
  const f=(v:number)=>Math.pow(-Math.log2(1-Math.min(.97,Math.pow(v,2.2)))/TONE/exposure,1/2.2);
  return new Color3(f(c.r),f(c.g),f(c.b));
}
