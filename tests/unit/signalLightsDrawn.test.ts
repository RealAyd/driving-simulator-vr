import {expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import type {Mesh} from '../../src/engine/babylon';
import {parseLocation} from '../../src/contracts';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {buildSignalLights} from '../../src/world/signalLights';

// Every lamp, hood and pole was drawn by itself: 511 draw calls at one question of Salisbury 1, for the lights alone.
it('Salisbury: the traffic lights are a few meshes a square, each lamp lit as its light says',async()=>{
  const node=(m:string):Promise<any>=>import(/* @vite-ignore */ m),{readFileSync}=await node('node:fs'),{gunzipSync}=await node('node:zlib');
  const engine=new NullEngine(),scene=new Scene(engine),place=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/salisbury-route-1.json.gz')).toString()).location);
  const {stops}=new TrafficSignals(place),lights=buildSignalLights(scene,stops,()=>false),squares=new Set(lights.poles.map(p=>`${Math.floor(p.x/300)},${Math.floor(p.z/300)}`)).size;
  expect(stops.length).toBeGreaterThan(20);
  expect(scene.meshes.filter(m=>m.isVisible).length).toBeLessThanOrEqual(squares*4+4);
  const placed=(m:unknown):Float32Array=>(m as {_thinInstanceDataStorage:{matrixData:Float32Array}})._thinInstanceDataStorage.matrixData;
  /** How many lamps a set shows: those not made small as a point. */
  const shown=(name:string)=>scene.meshes.filter(m=>m.name.startsWith(name)).reduce((n,m)=>n+Array.from({length:(m as Mesh).thinInstanceCount},(_,i)=>placed(m).slice(i*16,i*16+12)).filter(a=>a.some(v=>Math.abs(v)>.1)).length,0);
  const lit=(state:string)=>state==='red-amber'?2:1,heads=(shown('signal-lamps-on')+shown('signal-lamps-off'))/3;
  expect(heads).toBeGreaterThanOrEqual(stops.length);expect(heads%1).toBe(0);
  for(const s of stops)s.state='green';
  lights.update();expect(shown('signal-lamps-on')).toBe(heads);
  for(const s of stops)s.state='red-amber';
  lights.update();expect(shown('signal-lamps-on')).toBe(heads*lit('red-amber'));expect(shown('signal-lamps-off')).toBe(heads);
  lights.dispose();expect(scene.meshes).toEqual([]);
  scene.dispose();engine.dispose();
});
