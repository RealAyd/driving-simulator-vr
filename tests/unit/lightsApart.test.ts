import {expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {headOf,hides,polesOf,lightWays} from '../../src/world/lightView';
import {onRoad,surfaceAt} from '../../src/world/roadGeometry';
import {planSignalPoles} from '../../src/world/signalLights';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {KERB_ROOM,onCrossing,roadWithin} from '../../src/world/zebraBeacons';
import {loadScene} from './decisionDrive';

// (The light in front is green when theirs is red: at Isleworth it stood before it from 40 m to 7 m. `eyes`: 25, 30 and 35 m before the line, as the road bends.)
it.each([
  ['isleworth-fleming-way-1','signals-1-3',[[-1055.23,-878.14],[-1056.81,-882.9],[-1058.41,-887.64]]],
  ['dumfries-1','signals-5-0',[[-847.61,347.83],[-845.92,343.12],[-843.89,338.51]]],
  ['bromley-london-1','signals-3-0',[[-428.77,647.03],[-433.6,645.75],[-437.24,641.04]]],
] as [string,string,[number,number][]][])('no light is behind one that is green at another time: %s',async(route,id,at)=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id===route)!),{primaries}=polesOf(place),light=primaries.find(p=>p.stop.id===id)!,eyes=at.map(([x,z])=>({x,z}));
  const others=primaries.filter(p=>p.stop.group===light.stop.group&&p.stop.stage!==light.stop.stage);
  expect(others.length).toBeGreaterThan(0);
  expect(others.filter(p=>hides({stop:light.stop,light,eyes},headOf(p))>0).map(p=>p.stop.id)).toEqual([]);
  // One pole made way, a step or two, and stands on its pavement, clear of the kerb.
  const was=planSignalPoles(new TrafficSignals(place).stops,(x,z)=>onRoad(place,x,z),onCrossing(place)).primaries,far=(i:number)=>Math.hypot(primaries[i]!.x-was[i]!.x,primaries[i]!.z-was[i]!.z);
  const moved=primaries.filter((_,i)=>far(i)>0);
  expect(moved).toHaveLength(1);
  expect(Math.max(...primaries.map((_,i)=>far(i)))).toBeLessThanOrEqual(1.5);
  expect(surfaceAt(place,moved[0]!.x,moved[0]!.z)?.kind).toBe('pavement');
  expect(roadWithin(place,moved[0]!,KERB_ROOM)).toBe(false);
},60_000);
it('the lights drawn stand where they are planned to, and two of one colour side by side stay as they are: chelmsford-2',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='chelmsford-2')!),stops=new TrafficSignals(place).stops,on=(x:number,z:number)=>surfaceAt(place,x,z)?.kind==='carriageway';
  const at=(p:{x:number;z:number}[])=>p.map(({x,z})=>[x,z]);
  expect(at(planSignalPoles(stops,on,onCrossing(place),lightWays(place)).primaries)).toEqual(at(planSignalPoles(stops,on,onCrossing(place)).primaries));
},60_000);
