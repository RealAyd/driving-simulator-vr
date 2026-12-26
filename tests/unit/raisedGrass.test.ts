import {expect,it,vi} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {parseLocation} from '../../src/contracts';
import {Scene} from '../../src/engine/babylon';
import {QUALITY_PROFILES} from '../../src/engine/quality';
import {buildWorld} from '../../src/world/buildWorld';
import {insidePolygon} from '../../src/world/roadGeometry';
import {RoadGround} from '../../src/world/roadGround';
import {layoutRoundabouts} from '../../src/world/roundaboutLayout';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {layoutTownscape} from '../../src/world/townscape';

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

// Farnborough 2: a works' car park is inside one roundabout, and a yard is mapped over another.
it('a car park inside a roundabout is left free of its grass, and no parked car stands on the grass of any',async()=>{
  const node=(m:string):Promise<any>=>import(/* @vite-ignore */ m),{readFileSync}=await node('node:fs'),{gunzipSync}=await node('node:zlib');
  const location=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/farnborough-route-2.json.gz')).toString()).location);prepareRoundabouts(location);
  const islands=layoutRoundabouts(location).islands,by=(x:number,z:number)=>islands.find(i=>Math.hypot(i.centre.x-x,i.centre.z-z)<30)!,ground=new RoadGround(location);
  const grass=(i:(typeof islands)[number],p:{x:number;z:number})=>ground.island(i,.12).patches.some(q=>q.part==='grass'&&insidePolygon(p,q.ring));
  const cars=layoutTownscape(location)!.cars,on=(i:(typeof islands)[number])=>cars.filter(c=>insidePolygon(c,i.outline)),park=by(196,-807),plain=by(595,-861);
  expect(on(park).length).toBeGreaterThan(20);
  for(const c of on(park))expect(grass(park,c),`${c.x} ${c.z}`).toBe(false);
  expect(grass(park,{x:park.outline[0]!.x*.97+park.centre.x*.03,z:park.outline[0]!.z*.97+park.centre.z*.03})).toBe(true);
  expect(on(plain)).toEqual([]);expect(grass(plain,plain.centre)).toBe(true);
},60_000);
