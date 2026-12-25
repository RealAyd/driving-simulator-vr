import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {expect,it,vi} from 'vitest';
import {Scene,TransformNode,Vector3,type Texture,type StandardMaterial} from '../../src/engine/babylon';
import {configureScene} from '../../src/engine/babylonAdapter';
import {roadLegends} from '../../src/world/roadLegend';

// (Node has no canvas: the words are painted on this stand-in.)
const ctx={clearRect(){},save(){},restore(){},translate(){},scale(){},fillText(){},measureText:()=>({width:1})};
vi.stubGlobal('OffscreenCanvas',class{constructor(public width:number,public height:number){}getContext(){return ctx}});

it('paints words that read the right way round for traffic coming to them, not as mirror images',()=>{
  const scene=new Scene(new NullEngine());configureScene(scene);
  const legend=roadLegends(scene,new TransformNode('root',scene));
  for(const heading of [0,Math.PI/2,Math.PI,4]){
    const g=legend('STOP','#fff',{x:0,z:0},heading,0,2,3),tex=(g.material as StandardMaterial).diffuseTexture as Texture;
    const at=g.getVerticesData('position')!,uv=g.getVerticesData('uv')!,right=new Vector3(),top=new Vector3();
    for(let i=0;i<uv.length/2;i++){
      const p=Vector3.TransformCoordinates(Vector3.FromArray(at,i*3),g.computeWorldMatrix(true));
      right.addInPlace(p.scale(uv[2*i]!-.5));top.addInPlace(p.scale((uv[2*i+1]!-.5)*tex.vScale));
    }
    const ahead=new Vector3(Math.sin(heading),0,-Math.cos(heading)),toRight=new Vector3(Math.cos(heading),0,Math.sin(heading));
    expect(Vector3.Dot(top.normalize(),ahead),`tops of the letters, heading ${heading}`).toBeCloseTo(1);
    expect(Vector3.Dot(right.normalize(),toRight),`end of the word, heading ${heading}`).toBeCloseTo(1);
  }
});
