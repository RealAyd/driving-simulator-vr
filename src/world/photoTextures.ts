import {Texture,type Scene,type StandardMaterial} from '../engine/babylon';
import type {BaseTexture} from '@babylonjs/core/Materials/Textures/baseTexture';
import {versioned} from '../assets/versioned';

/**
 * CC0 photo textures (public/assets/textures; sources and licence in its README; made by
 * tools/assets/textures/prepare_textures.py): a colour map and a normal map for each surface. Shipped with the app,
 * nothing fetched from elsewhere. A material shows its procedural texture until the photo has loaded (the first place
 * on a slow connection), and keeps it if the photo cannot load.
 */
export type PhotoName='asphalt'|'paving'|'kerb'|'grass'|'brick'|'roof';

const URL=(name:PhotoName,map:'colour'|'normal')=>versioned(`assets/textures/${name}${map==='normal'?'-normal':''}.webp`);
/** How strongly the normal maps shape the light (1: as photographed). */
const BUMP=.8;
const failed=new Set<PhotoName>();
/** Held for the app's life: each place's materials share their loaded pictures (Babylon keeps a texture by its address
 * while one holds it), so a new place shows them at once. */
const held:Texture[]=[];

/** Starts loading every photo (at start-up, so the first place usually has them by the time it is driven). */
export function preloadPhotos(scene:Scene):void{
  if(held.length)return;
  for(const name of ['asphalt','paving','kerb','grass','brick','roof'] as const)
    for(const map of ['colour','normal'] as const)
      held.push(new Texture(URL(name,map),scene,false,true,Texture.TRILINEAR_SAMPLINGMODE,null,()=>failed.add(name)));
}

/**
 * Puts photo `name` on `material` (its colour as the diffuse texture, its normal map as the bump texture), repeated
 * `scale` times per texture-coordinate unit (across and up, or both the same), as soon as both maps have loaded; until then (and for good, if either
 * cannot load) the material shows `fallback()`.
 */
export function applyPhoto(material:StandardMaterial,name:PhotoName,scale:number|readonly [number,number],fallback:()=>BaseTexture,options:{
  anisotropy?:number;
  /** The fallback is the material's own (not shared): disposed once the photo replaces it. */
  ownsFallback?:boolean}={}):void{
  if(failed.has(name)){edit(()=>{material.diffuseTexture=fallback()});return}
  const scene=material.getScene();
  let waiting=2,done=false,failedHere=false;
  const make=(map:'colour'|'normal')=>{
    const t=new Texture(URL(name,map),scene,false,true,Texture.TRILINEAR_SAMPLINGMODE,()=>{if(--waiting===0)show()},()=>fail());
    t.wrapU=t.wrapV=Texture.WRAP_ADDRESSMODE;
    [t.uScale,t.vScale]=typeof scale==='number'?[scale,scale]:scale;
    // (Roads and walls are seen at a slant: filtered for that, or they blur to a smear in the distance.)
    t.anisotropicFilteringLevel=options.anisotropy??8;
    return t;
  };
  const colour=make('colour'),normal=make('normal');
  normal.level=BUMP;
  // (Already loaded, a later place: shown at once, never the fallback.)
  if(waiting>0&&!(colour.isReady()&&normal.isReady()))edit(()=>{material.diffuseTexture=fallback()});
  else{waiting=0;show()}
  function edit(change:()=>void){
    // (A frozen material, as the houses' are, takes a change only while unfrozen.)
    const frozen=material.isFrozen;
    if(frozen)material.unfreeze();
    change();
    if(frozen)material.freeze();
  }
  function show(){
    if(done||material.getScene().isDisposed)return;
    done=true;
    const old=material.diffuseTexture;
    edit(()=>{
      material.diffuseTexture=colour;
      material.bumpTexture=normal;
      // The normal maps are OpenGL's convention (+y up the picture), as glTF's: Babylon's left-handed scene flips x.
      material.invertNormalMapX=true;
      material.invertNormalMapY=false;
    });
    if(options.ownsFallback&&old&&old!==colour)old.dispose();
  }
  function fail(){
    if(failedHere)return;
    failedHere=true;
    failed.add(name);
    if(done){
      // (Only if the photo had been shown: put the procedural texture back.)
      edit(()=>{material.diffuseTexture=fallback();material.bumpTexture=null});
    }
    done=true;
    colour.dispose();normal.dispose();
  }
}
