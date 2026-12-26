import {expect,it,vi} from 'vitest';
vi.mock('../../src/assets/models',()=>import('./shippedModels'));
// (No canvas here to write the sign on.)
vi.mock('../../src/engine/babylon',async real=>{
  const all=await real<typeof import('../../src/engine/babylon')>();
  const pen=new Proxy({},{get:()=>()=>{},set:()=>true});
  return {...all,DynamicTexture:class extends all.Texture{constructor(name:string,_:unknown,scene:InstanceType<typeof all.Scene>){super(null,scene);this.name=name}getContext(){return pen}update(){}}};
});
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '../../src/engine/babylon';
import {configureScene} from '../../src/engine/babylonAdapter';
import {parseLocation} from '../../src/contracts';
import {Patrol} from '../../src/world/peopleWith/patrol';
import {SchoolCrossing} from '../../src/world/peopleWith/schoolCrossing';
import {hasPatrols} from '../../src/world/peopleWith/schoolPatrols';

it('nothing of a lollipop person adds up, drive after drive, and each is whole',async()=>{
  const scene=new Scene(new NullEngine());configureScene(scene);
  const place=parseLocation({schemaVersion:1,id:'s',name:'S',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
    roads:[{id:'r',name:'R',centreline:[{x:-40,z:0},{x:40,z:0}],lanes:{count:2,width:3},pavementWidth:2.6}],spawn:{position:{x:-20,z:1.5},headingDeg:90,roadId:'r'}});
  const left=()=>({materials:scene.materials.length,textures:scene.textures.length,meshes:scene.meshes.length,nodes:scene.transformNodes.length,skeletons:scene.skeletons.length,geometries:scene.geometries.length,clips:scene.animationGroups.length});
  const drive=async()=>{
    const crossing=new SchoolCrossing({id:'p',road:place.roads[0]!,along:40,side:1,half:3,off:[9,9]},{safe:()=>true,vehicles:()=>[]});
    const two=await Promise.all([1,2].map(()=>Patrol.load(scene,crossing,()=>0)));
    for(let i=0;i<60;i++){crossing.fixedUpdate(1/60);for(const p of two)p!.update(i/60,{x:0,z:5})}
    expect(scene.meshes.filter(m=>m.isEnabled()&&m.getTotalIndices()>0).length).toBe(10);
    for(const p of two)p!.dispose();
  };
  await drive();const once=left();
  for(let i=0;i<4;i++)await drive();
  expect(left()).toEqual(once);
},60_000);

it('has them in a free drive by day only: never in a scenario set, whose scenario is called a free drive too',()=>{
  expect(hasPatrols({freeDrive:true,set:false,day:true})).toBe(true);
  expect(hasPatrols({freeDrive:true,set:true,day:true})).toBe(false);
  expect(hasPatrols({freeDrive:false,set:false,day:true})).toBe(false);
  expect(hasPatrols({freeDrive:true,set:false,day:false})).toBe(false);
});
