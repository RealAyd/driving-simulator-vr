import {expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera';
import {Scene} from '@babylonjs/core/scene';
import {Vector3,type Mesh} from '../../src/engine/babylon';
import {parseLocation} from '../../src/contracts';
import {buildSignalLights,solidWidth} from '../../src/world/signalLights';
import {TrafficSignals} from '../../src/world/trafficSignals';

// "The lights are red", and in the picture on a phone a dot of two points: at 378 of the 838 questions that name a light's colour.
it('a lit lamp is four points across on a phone on its side, from near by to 60 m off, and no larger than itself near by',()=>{
  const point=2*Math.tan(95*Math.PI/360)/844;
  for(const far of [15,30,40,50,60])expect(solidWidth(far)/(far*point),`${far} m`).toBeGreaterThan(3.55);
  for(const far of [15,30,45])expect(solidWidth(far)/(far*point),`${far} m`).toBeGreaterThan(4);
  expect(solidWidth(8)).toBe(.22);
  expect(solidWidth(40,.1),'side on').toBe(.22);
});

it('the glow is one mesh, round the lit lamps that face the eye, in their colour, and goes with them',async()=>{
  const node=(m:string):Promise<any>=>import(/* @vite-ignore */ m),{readFileSync}=await node('node:fs'),{gunzipSync}=await node('node:zlib');
  const engine=new NullEngine(),scene=new Scene(engine),place=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/salisbury-route-1.json.gz')).toString()).location);
  const {stops}=new TrafficSignals(place),lights=buildSignalLights(scene,stops,()=>false),stop=stops[0]!,fx=Math.sin(stop.heading),fz=-Math.cos(stop.heading);
  const camera=new FreeCamera('eye',new Vector3(stop.x-fx*45,1.5,stop.z-fz*45),scene);scene.activeCamera=camera;
  const glow=scene.getMeshByName('signal-glow') as Mesh;
  const look=()=>{lights.update();camera.computeWorldMatrix();scene.render();return glow.isVisible?glow.thinInstanceCount:0};
  const tint=()=>(glow as unknown as {_userThinInstanceBuffersStorage:{data:Record<string,Float32Array>}})._userThinInstanceBuffersStorage.data.instanceColor!;
  // (Made ready to draw with none in it, it was drawn without their colours: white.)
  expect(glow.hasThinInstances).toBe(true);
  for(const s of stops)s.state='red';
  const red=look();
  expect(red).toBeGreaterThan(0);expect(red).toBeLessThanOrEqual(lights.lit(camera.position.x,camera.position.z,110).length);
  expect(tint()[0]!).toBeGreaterThan(.9);expect(tint()[1]!).toBeLessThan(.2);
  for(const s of stops)s.state='green';
  expect(look()).toBe(red);expect(tint()[1]!).toBeGreaterThan(.9);
  // Red with amber: two of a head, the red above, their solid parts not over one another.
  for(const s of stops)s.state='red-amber';
  expect(look()).toBe(red*2);
  const at=(glow as unknown as {_userThinInstanceBuffersStorage:{data:Record<string,Float32Array>}})._userThinInstanceBuffersStorage.data.matrix??glow._thinInstanceDataStorage.matrixData!,first=[0,1].map(i=>({y:at[i*16+13]!,wide:Math.hypot(at[i*16]!,at[i*16+1]!,at[i*16+2]!),red:tint()[i*4+1]!<.2})).sort((a,b)=>b.y-a.y);
  expect(first.map(l=>l.red)).toEqual([true,false]);
  expect(first[0]!.y-first[1]!.y).toBeGreaterThan(first[0]!.wide*.72-.02);
  camera.position.set(1e5,1.5,1e5);
  expect(look()).toBe(0);
  lights.dispose();expect(scene.getMeshByName('signal-glow')).toBeNull();
  scene.dispose();engine.dispose();
},60_000);
