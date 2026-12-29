import {expect,it,vi} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import {DirectionalLight,HemisphericLight,Scene,Vector3,type Mesh,type StandardMaterial} from '../../src/engine/babylon';
import {dressed} from '../../src/assets/models';
import {shareAlike} from '../../src/engine/oneProgram';
import {loadModel} from './shippedModels';

// Every shader program is made and first drawn behind the loading screen, a tenth of a second each without a graphics card, and the
// people's were six where two draw them all: clothes and skin, and hair (cut out by its picture). A model that comes with something of
// its own, white colours at its corners say, brings its own program with it.
const node=(m:string)=>import(/* @vite-ignore */ m);
vi.setConfig({testTimeout:120_000});

it('everybody is drawn by two programs, one for clothes and skin and one for hair; the crossing patrol\'s coat by its own',async()=>{
  const {readdirSync}=await node('node:fs') as {readdirSync(at:string):string[]},folder='assets/models/people/',files=readdirSync(`public/${folder}`).filter(f=>f.endsWith('.glb'));
  expect(files.length).toBeGreaterThan(20);
  const engine=new NullEngine();shareAlike(engine);
  // (The bones kept in a picture, as every screen the app runs on can: else each number of bones is a program.)
  Object.assign(engine.getCaps(),{textureFloat:true,maxVertexTextureImageUnits:16});
  const scene=new Scene(engine);scene.fogMode=Scene.FOGMODE_LINEAR;new HemisphericLight('sky',Vector3.Up(),scene);new DirectionalLight('sun',Vector3.Down(),scene);
  const kinds=new Map<string,string[]>(),coloured:string[]=[],dark=new Map<string,number[]>();
  for(const file of files){
    const model=dressed(scene,await loadModel(scene,folder+file),undefined,{person:true});
    for(const mesh of model.meshes as Mesh[]){
      if(!mesh.material||!mesh.getTotalVertices())continue;
      const m=mesh.material as StandardMaterial,who=`${file} ${m.name}`;
      if(mesh.isVerticesDataPresent(VertexBuffer.ColorKind))coloured.push(who);
      expect(mesh.hasVertexAlpha,who).toBe(false);
      await vi.waitFor(()=>expect(m.isReadyForSubMesh(mesh,mesh.subMeshes[0]!),who).toBe(true),{timeout:5000});
      const program=mesh.subMeshes[0]!.effect!.defines;
      expect(program,who).toMatch(/^#define CLOTH$/m);
      kinds.set(program,[...kinds.get(program)??[],who]);
      const asked:Array<[string,number[]]>=[];m.pluginManager!.getPlugin('Cloth')!.bindForSubMesh({updateFloat3:(name:string,...v:number[])=>{asked.push([name,v])}} as never,scene,engine,mesh.subMeshes[0]!);
      dark.set(m.name,asked[0]![1]);
    }
  }
  expect(coloured).toEqual(['patrol.glb patrol_coat']);
  const by=[...kinds.values()].sort((a,b)=>b.length-a.length);
  expect(by.length,by.map(k=>k.join(', ')).join('\n')).toBe(3);
  expect(by[1]!.every(w=>/opacity$/.test(w)),by[1]!.join()).toBe(true);expect(by[0]!.some(w=>/opacity$/.test(w))).toBe(false);
  expect(by[2]).toEqual(['patrol.glb patrol_coat']);
  // (The two dressed in black from head to foot keep their dyes; everybody else the black of cloth.)
  expect(dark.get('f201_body')).toEqual([.13,.18,.28]);expect(dark.get('f014_body')).toEqual([.3,.3,.34]);
  expect([...dark].filter(([n])=>!/^f(?:201|014)_body$/.test(n)).every(([,v])=>v.join()==='0.17,0.17,0.17')).toBe(true);
});
