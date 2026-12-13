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
      const v=90+(broad(x,y)-.5)*14+(fine(x,y)-.5)*10+(rand()-.5)*16;
      put(img,x,y,v,v+1,v+3);
    }
    // Aggregate: light and dark stones a pixel or two across.
    for(let n=0;n<12000;n++){
      const x=Math.floor(rand()*SIZE),y=Math.floor(rand()*SIZE),light=rand()<.55,v=light?112+rand()*50:42+rand()*14;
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
      put(img,x,y,62+b*18+c*8+n*16+dry*22,92+b*20+c*18+n*22+dry*6,48+b*8+n*10);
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
function macroTexture(scene:Scene,kind:SurfaceKind):Texture{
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
    for(let i=0;i<N*N;i++){const v=Math.round(Math.min(1,shade[i]!)*255);img.data[i*4]=v;img.data[i*4+1]=v;img.data[i*4+2]=v;img.data[i*4+3]=255}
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

/**
 * The sky's picture, top row overhead to bottom row at the horizon (u once round): the gradient from the haze to blue,
 * with fair-weather cumulus, thickest a little above the horizon and thinning overhead (where the dome's texture
 * pinches) and into the haze. Tiles round (u).
 */
function skyTexture(scene:Scene,horizon:Color3,zenith:Color3):DynamicTexture{
  const W=1024,H=256,tex=new DynamicTexture('sky-dome',{width:W,height:H},scene,true);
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
  const o=[noise(9,3),noise(22,6),noise(50,12),noise(110,24)];
  for(let y=0;y<H;y++){
    // Height up the dome (0 horizon, 1 overhead), as the vertices' v (buildSky).
    const h=1-y/(H-1),t=Math.pow(h,.55);
    const r0=horizon.r+(zenith.r-horizon.r)*t,g0=horizon.g+(zenith.g-horizon.g)*t,b0=horizon.b+(zenith.b-horizon.b)*t;
    const band=Math.min(1,h/.05)*Math.max(0,1-Math.max(0,h-.35)/.4);
    for(let x=0;x<W;x++){
      // Clouds stretched along the horizon (perspective), soft-edged, a little grey underneath.
      const n=o[0]!(x,y)*.5+o[1]!(x,y)*.28+o[2]!(x,y)*.14+o[3]!(x,y)*.08;
      const c=Math.max(0,Math.min(1,(n-.49)/.16))*band;
      const shade=1-.16*Math.max(0,Math.min(1,(o[2]!(x,y+6)-.4)*2));
      const cr=.97*shade,cg=.97*shade,cb=.98*shade;
      const i=(y*W+x)*4;
      img.data[i]=Math.round((r0+(cr-r0)*c)*255);img.data[i+1]=Math.round((g0+(cg-g0)*c)*255);img.data[i+2]=Math.round((b0+(cb-b0)*c)*255);img.data[i+3]=255;
    }
  }
  ctx.putImageData(img,0,0);
  tex.update(true);
  tex.wrapU=Texture.WRAP_ADDRESSMODE;tex.wrapV=Texture.CLAMP_ADDRESSMODE;
  return tex;
}

/**
 * Sky: a dome that follows the camera (main view and mirrors), pale haze at the horizon to blue overhead, with clouds.
 * Radius inside the mirror cameras' far plane (600 m) so the mirrors see it too.
 */
export function buildSky(scene:Scene,horizon:Color3,zenith:Color3):Mesh{
  const sky=CreateSphere('sky-dome',{diameter:1100,segments:16,sideOrientation:Mesh.BACKSIDE},scene);
  const p=sky.getVerticesData(VertexBuffer.PositionKind)!,uv=sky.getVerticesData(VertexBuffer.UVKind)!;
  // Round the dome as made (u), and up it by height (v: 0 at the horizon and below, 1 overhead).
  const uvs=new Float32Array(p.length/3*2);
  for(let i=0,k=0;i<p.length;i+=3,k+=2){uvs[k]=uv[k]!;uvs[k+1]=Math.max(0,p[i+1]!/550)}
  sky.setVerticesData(VertexBuffer.UVKind,uvs);
  const m=new StandardMaterial('sky-dome',scene);
  m.disableLighting=true;
  m.diffuseTexture=skyTexture(scene,horizon,zenith);
  m.diffuseColor=Color3.Black();
  // (Unlit: the picture times this, which weather.ts dims and tints at dusk and night.)
  m.emissiveColor=Color3.White();
  m.backFaceCulling=false;
  m.fogEnabled=false;
  sky.material=m;
  sky.isPickable=false;
  sky.applyFog=false;
  // Centred on each camera as it renders (the main view and every mirror). (Babylon's infiniteDistance left it at the
  // place's middle: in a large area, everything over 550 m from there was hidden behind the dome, and roads seemed to
  // end in sky.)
  const follow=scene.onBeforeCameraRenderObservable.add(camera=>{sky.setAbsolutePosition(camera.globalPosition);sky.computeWorldMatrix(true)});
  sky.onDisposeObservable.add(()=>scene.onBeforeCameraRenderObservable.remove(follow));
  return sky;
}

/** Filmic tone mapping and a little contrast: brighter highlights, richer shade (cheap: one pass in the materials). */
export function configureTone(scene:Scene):void{
  const ip=scene.imageProcessingConfiguration;
  ip.toneMappingEnabled=true;
  // Khronos PBR Neutral: keeps colours and mid-tones as authored (ACES darkened brick and faces too much on phones).
  ip.toneMappingType=ImageProcessingConfiguration.TONEMAPPING_KHR_PBR_NEUTRAL;
  ip.exposure=1.16;
  ip.contrast=1;
}
