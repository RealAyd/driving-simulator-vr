import {describe,expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene,TransformNode,type Mesh} from '../../src/engine/babylon';
import {BayReferenceMarks} from '../../src/world/bayReferenceMesh';
import type {BayRef} from '../../src/test/bayCoach';

const ref=(id:BayRef['id'],x:number):BayRef=>({id,cue:'',marks:[[{x,z:0},{x,z:-5}]],carPoint:null});
/** The marks drawn now: their widths (m) and how opaque they are, cores (bright) and glows. */
function drawn(scene:Scene){
  const of=(kind:'core'|'glow')=>scene.meshes.filter(m=>m.name.startsWith('bay-ref-')&&m.isEnabled()&&(kind==='glow')===m.name.includes('glow'))
    .map(m=>({x:m.position.x,width:m.scaling.x,alpha:(m as Mesh).material!.alpha}));
  return {cores:of('core'),glows:of('glow')};
}

describe('the reference point marks',()=>{
  const scene=new Scene(new NullEngine());
  const marks=new BayReferenceMarks(scene,new TransformNode('car',scene));
  it('fade in; wider seen from further off (to read from the raised view), in a softer wider glow',()=>{
    marks.show(ref('stop-line',0),0);
    marks.update(0,{x:0,y:2,z:0});
    expect(drawn(scene).cores).toHaveLength(1);
    marks.update(.5,{x:0,y:2,z:0});
    const near=drawn(scene);
    expect(near.cores[0]!.alpha).toBeGreaterThan(.7);
    expect(near.glows[0]!.width).toBeGreaterThan(2*near.cores[0]!.width);
    expect(near.glows[0]!.alpha).toBeLessThan(near.cores[0]!.alpha);
    marks.update(.6,{x:20,y:12,z:0});
    expect(drawn(scene).cores[0]!.width).toBeGreaterThan(1.5*near.cores[0]!.width);
  });
  it('the point before fades out as the next fades in, then is gone',()=>{
    marks.show(ref('full-lock',3),1);
    marks.update(1.1,null);
    const both=drawn(scene).cores.sort((a,b)=>a.x-b.x);
    expect(both.map(c=>c.x)).toEqual([0,3]);
    marks.update(2,null);
    expect(drawn(scene).cores.map(c=>c.x)).toEqual([3]);
    marks.show(null,3);marks.update(4,null);
    expect(drawn(scene).cores).toEqual([]);
  });
});
