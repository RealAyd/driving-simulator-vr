import {expect,it,vi} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {parseLocation} from '../../src/contracts';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {buildSignalLights} from '../../src/world/signalLights';
import {lightId} from '../../src/world/leaveOut';

// A drive's lights are made anew each time it begins: the lamps not lit as it ended stayed behind, three more materials a drive.
it('traffic lights taken away leave nothing behind, lit or not',()=>{
  const engine=new NullEngine(),scene=new Scene(engine);
  const l=parseLocation({schemaVersion:1,id:'l',name:'l',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
    roads:[{id:'r',name:'High Street',centreline:[{x:-100,z:0},{x:100,z:0}],lanes:{count:2,width:3},pavementWidth:2}],
    signals:[{id:'s',kind:'crossing',position:{x:0,z:0},stops:[{roadId:'r',along:95,dir:1,line:true}],crossings:[]}],
    spawn:{position:{x:-90,z:1.5},headingDeg:90,roadId:'r'}});
  const before=scene.materials.length;
  buildSignalLights(scene,new TrafficSignals(l).stops,()=>false).dispose();
  expect(scene.materials.slice(before).map(m=>m.name)).toEqual([]);
  expect(scene.meshes).toEqual([]);
  scene.dispose();engine.dispose();
});

it('a pole left out of a picture goes with every head on it, and comes back',()=>{
  const engine=new NullEngine(),scene=new Scene(engine);
  const l=parseLocation({schemaVersion:1,id:'l',name:'l',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
    roads:[{id:'r',name:'High Street',centreline:[{x:10,z:20},{x:210,z:20}],lanes:{count:2,width:3},pavementWidth:2}],
    signals:[{id:'s',kind:'crossing',position:{x:110,z:20},stops:[{roadId:'r',along:95,dir:1,line:true},{roadId:'r',along:105,dir:-1,line:true}],crossings:[]}],
    spawn:{position:{x:20,z:21.5},headingDeg:90,roadId:'r'}});
  const lights=buildSignalLights(scene,new TrafficSignals(l).stops,()=>false);
  // (The poles, heads and hoods are one mesh, the lamps copies of one disc: what is left out has its numbers written over.)
  const written:Array<{at:number;values:Float32Array}>=[];
  vi.spyOn(engine,'updateDynamicVertexBuffer').mockImplementation((_,data,at)=>{const values=data as Float32Array;if(values.length%16)written.push({at:at!/4,values})});
  const lamps=()=>scene.meshes.filter(m=>m.name.startsWith('signal-lamps')).reduce((n,m)=>{
    const at=(m as unknown as {_thinInstanceDataStorage:{matrixData:Float32Array}})._thinInstanceDataStorage.matrixData;
    return n+Array.from({length:at.length/16},(_,i)=>at.slice(i*16,i*16+12)).filter(a=>a.some(v=>Math.abs(v)>.1)).length;
  },0);
  // (Two poles in one square, on each a head for either way, back to back, of three lamps.)
  expect(lights.poles.map(p=>p.faces.length)).toEqual([2,2]);
  expect(lamps()).toBe(12);
  const posts=scene.meshes.find(m=>m.name.startsWith('signal-posts'))!,places=posts.getVerticesData('position')!,{x,z}=lights.poles[0]!;
  lights.leaveOut(new Set([lightId(lights.poles[0]!.id)]));
  expect(lamps()).toBe(6);
  // A pole, two heads and six hoods, all at that pole, and nothing of the other.
  expect(written.length).toBe(9);
  for(const {at,values} of written){
    expect(new Set(values)).toEqual(new Set([-50]));
    for(let i=at;i<at+values.length;i+=3)expect(Math.hypot(places[i]!-x,places[i+2]!-z)).toBeLessThan(1);
  }
  expect(written.reduce((n,w)=>n+w.values.length,0)).toBe(places.length/2);
  const gone=written.splice(0);
  lights.leaveOut(new Set());
  expect(lamps()).toBe(12);
  expect(written.map(w=>[w.at,w.values.length])).toEqual(gone.map(w=>[w.at,w.values.length]));
  for(const {at,values} of written)values.forEach((v,i)=>expect(v).toBeCloseTo(places[at+i]!,5));
  lights.dispose();scene.dispose();engine.dispose();
});
