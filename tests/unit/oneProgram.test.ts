import {expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {CreateBox,Mesh,Scene,StandardMaterial} from '../../src/engine/babylon';
import {shareAlike} from '../../src/engine/oneProgram';

/** The programs asked for to draw one material on a small mesh and on one whose corners are counted in 32 bits. */
function programs(shared:boolean){
  const engine=new NullEngine();if(shared)shareAlike(engine);
  const scene=new Scene(engine),material=new StandardMaterial('road',scene),mesh=(name:string,big:boolean):Mesh=>{
    const m=CreateBox(name,{},scene);m.material=material;(m.geometry!.getIndexBuffer() as {is32Bits:boolean}).is32Bits=big;return m;
  };
  const effects=[mesh('small',false),mesh('big',true)].map(m=>{material.isReadyForSubMesh(m,m.subMeshes[0]!);return m.subMeshes[0]!.effect!});
  const out={effects,big:(scene.getMeshByName('big') as Mesh).geometry!.getIndexBuffer()!.is32Bits};
  return out;
}

it('a big mesh and a small one of the same material are drawn by one program, not by two alike',()=>{
  const before=programs(false),now=programs(true);
  expect(before.effects[0]).not.toBe(before.effects[1]);
  expect(now.effects[0]).toBeTruthy();expect(now.effects[0]).toBe(now.effects[1]);
  // (How it is drawn is as it was: its corners are still counted in 32 bits. And nothing else is left out.)
  expect(now.big).toBe(true);
  const bare=(e:{defines:string})=>e.defines.split('\n').filter(l=>l&&!/VERTEX_PULLING_/.test(l));
  expect(now.effects[0]!.defines).not.toMatch(/VERTEX_PULLING_/);expect(bare(now.effects[0]!)).toEqual(bare(before.effects[0]!));
});
const node=(m:string)=>import(/* @vite-ignore */ m);
it('nothing Babylon draws with in WebGL reads the settings left out',async()=>{
  const {readdirSync,readFileSync}=await node('node:fs') as {readdirSync(at:string,how:object):unknown[];readFileSync(at:string,as:string):string};
  const root='node_modules/@babylonjs/core/Shaders',files=readdirSync(root,{recursive:true}).map(String).filter(f=>f.endsWith('.js'));
  expect(files.length).toBeGreaterThan(200);
  expect(files.filter(f=>/VERTEX_PULLING_(?:INDEX_BUFFER_32BITS|USE_INDEX_BUFFER)/.test(readFileSync(`${root}/${f}`,'utf8')))).toEqual([]);
  expect(readFileSync('node_modules/@babylonjs/core/ShadersWGSL/ShadersInclude/vertexPullingDeclaration.js','utf8')).toMatch(/VERTEX_PULLING_INDEX_BUFFER_32BITS/);
});
