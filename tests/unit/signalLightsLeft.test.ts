import {expect,it} from 'vitest';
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
    roads:[{id:'r',name:'High Street',centreline:[{x:-100,z:0},{x:100,z:0}],lanes:{count:2,width:3},pavementWidth:2}],
    signals:[{id:'s',kind:'crossing',position:{x:0,z:0},stops:[{roadId:'r',along:95,dir:1,line:true},{roadId:'r',along:105,dir:-1,line:true}],crossings:[]}],
    spawn:{position:{x:-90,z:1.5},headingDeg:90,roadId:'r'}});
  const lights=buildSignalLights(scene,new TrafficSignals(l).stops,()=>false),seen=()=>scene.meshes.filter(m=>/-(head|pole)$/.test(m.name)&&m.isEnabled()).length,all=seen();
  // (Back to back on one pole: a head for each way.)
  expect(lights.poles.map(p=>p.faces.length)).toEqual([2,2]);
  lights.leaveOut(new Set([lightId(lights.poles[0]!.id)]));expect(seen()).toBe(all-3);
  lights.leaveOut(new Set());expect(seen()).toBe(all);
  lights.dispose();scene.dispose();engine.dispose();
});
