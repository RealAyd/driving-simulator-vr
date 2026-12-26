import {expect,it,vi} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {parseLocation} from '../../src/contracts';
import {Scene} from '../../src/engine/babylon';
import {QUALITY_PROFILES} from '../../src/engine/quality';
import {buildWorld} from '../../src/world/buildWorld';
import {prepareRoundabouts} from '../../src/world/roundabouts';

// (Node has no canvas: whatever is painted is painted on this stand-in.)
const canvas=()=>{
  const context:unknown=new Proxy({},{get:(_,k)=>k==='createImageData'||k==='getImageData'?(...a:number[])=>({data:new Uint8ClampedArray(a.at(-2)!*a.at(-1)!*4),width:a.at(-2),height:a.at(-1)})
    :k==='measureText'?()=>({width:10}):()=>context,set:()=>true});
  return context;
};
vi.stubGlobal('OffscreenCanvas',class{constructor(public width:number,public height:number){}getContext(){return canvas()}});

// Paisley, Pegasus Avenue: a works' yard is mapped under the whole roundabout, and from some way off it showed through the island's grass.
it('the raised grass of an island is not pushed back in depth, as the flat ground under it is',async()=>{
  const node=(m:string):Promise<any>=>import(/* @vite-ignore */ m),{readFileSync}=await node('node:fs'),{gunzipSync}=await node('node:zlib');
  const location=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/paisley-route-1.json.gz')).toString()).location);prepareRoundabouts(location);
  const scene=new Scene(new NullEngine());
  buildWorld(scene,location,QUALITY_PROFILES.phone);
  const island=scene.meshes.filter(m=>/^merged-grass/.test(m.name));
  expect(island.length).toBeGreaterThan(0);
  for(const m of island)expect(m.material!.zOffset,m.name).toBe(0);
  expect(scene.getMeshByName('verge')!.material!.zOffset).toBeGreaterThan(0);
},60_000);
