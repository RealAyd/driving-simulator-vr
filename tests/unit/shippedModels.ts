import {MeshoptDecoder} from 'meshoptimizer';
import {LoadAssetContainerAsync} from '@babylonjs/core/Loading/sceneLoader';
import {MeshoptCompression} from '@babylonjs/core/Meshes/Compression/meshoptCompression';
import '@babylonjs/loaders/glTF/2.0/glTFLoader';
import '@babylonjs/loaders/glTF/2.0/Extensions/KHR_mesh_quantization';
import '@babylonjs/loaders/glTF/2.0/Extensions/EXT_meshopt_compression';
import '@babylonjs/loaders/glTF/2.0/Extensions/EXT_texture_webp';
import type {Scene} from '../../src/engine/babylon';

/** The app's own models (src/assets/models.ts), read from public/ with no screen and no server. Use with
 * `vi.mock('../../src/assets/models',()=>import('./shippedModels'))`. */
const node=(m:string)=>import(/* @vite-ignore */ m);
export async function loadModel(scene:Scene,url:string){
  await MeshoptDecoder.ready;
  // (The decoder by hand: the app fetches it by its address.)
  (MeshoptCompression as unknown as {_Default:unknown})._Default={dispose(){},decodeGltfBufferAsync:async(from:Uint8Array,count:number,stride:number,mode:'ATTRIBUTES',filter?:string)=>{
    const out=new Uint8Array(count*stride);MeshoptDecoder.decodeGltfBuffer(out,count,stride,new Uint8Array(from.buffer,from.byteOffset,from.byteLength),mode,filter);return out}};
  const {readFileSync}=await node('node:fs') as {readFileSync(f:string):{toString(k:'base64'):string}};
  return LoadAssetContainerAsync(`data:model/gltf-binary;base64,${readFileSync(`public/${url}`).toString('base64')}`,scene,{pluginExtension:'.glb'});
}

