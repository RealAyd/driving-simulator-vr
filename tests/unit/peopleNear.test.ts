import {describe,expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Quaternion} from '@babylonjs/core/Maths/math.vector';
import {Scene,TransformNode,Vector3} from '../../src/engine/babylon';
import {needOf} from '../../src/world/peopleMesh';
import {AnimatedPeople,type AnimatedFigure} from '../../src/world/animatedPeople';

// Bromley 1, stepping out: walkers close before the question's camera were the plain figures, the full ones behind it.
describe('who is drawn as a full figure',()=>{
  const eye={x:0,z:0,fx:0,fz:-1};
  it('those nearest the camera, one behind it as if much further',()=>{
    expect(needOf({x:0,z:-20},eye)).toBe(20);
    expect(needOf({x:14,z:-14},eye)).toBeCloseTo(19.8,1);
    expect(needOf({x:0,z:12},eye)).toBe(30);
    const order=[{x:0,z:10},{x:2,z:-24},{x:-3,z:-8},{x:0,z:-34}].sort((a,b)=>needOf(a,eye)-needOf(b,eye));
    expect(order.map(p=>p.z)).toEqual([-8,-24,10,-34]);
  });
  it('someone who comes near takes the figure of whoever needs it least, and they do not take turns',()=>{
    // (The choice alone: the copies are stand-ins, with nothing drawn.)
    const slots=Array.from({length:4},(_,i)=>({model:i,child:false,height:1.75,owner:null as string|null,node:{setEnabled(){}}}));
    const people=Object.assign(Object.create(AnimatedPeople.prototype) as object,{slots,place(){}}) as unknown as AnimatedPeople;
    const of=(...ids:string[]):AnimatedFigure[]=>ids.map(id=>({id,height:1.75,pose:{} as AnimatedFigure['pose'],priority:false,child:false}));
    expect([...people.update(of('a','b','c','d','e','f'),0)].sort()).toEqual(['a','b','c','d']);
    const held=new Map(slots.map(s=>[s.owner,s.model]));
    // f comes to the front; d, now last but one, gives up its own.
    expect([...people.update(of('f','a','b','c','e','d'),1)].sort()).toEqual(['a','b','c','f']);
    for(const id of ['a','b','c'])expect(slots.find(s=>s.owner===id)!.model).toBe(held.get(id));
    // Two about as near as one another change places: nobody's figure changes.
    const before=slots.map(s=>s.owner).join();
    people.update(of('f','a','b','e','c','d'),2);expect(slots.map(s=>s.owner).join()).toBe(before);
  });
  it('never a child\'s figure for a grown-up, nor the other way about',()=>{
    const slots=[false,true].map((child,i)=>({model:i,child,height:1.75,owner:null as string|null,node:{setEnabled(){}}}));
    const people=Object.assign(Object.create(AnimatedPeople.prototype) as object,{slots,place(){}}) as unknown as AnimatedPeople;
    const one=(id:string,child=false):AnimatedFigure=>({id,height:1.75,pose:{} as AnimatedFigure['pose'],priority:false,child});
    people.update([one('a'),one('kid',true)],0);
    // The child is the furthest off of all, and keeps its own; the grown-up who came near has nobody's to take.
    expect([...people.update([one('b'),one('a'),one('c'),one('d'),one('e'),one('f'),one('kid',true)],1)].sort()).toEqual(['a','kid']);
    expect(slots.find(s=>s.owner==='kid')!.child).toBe(true);
  });
});

describe('looking along the road',()=>{
  // (Most of the models have no clip for it: they stood staring ahead at the kerb.)
  it.each([[1],[-1]])('someone whose model has no clip for looking turns their head, to the right and to the left (scaled %s across)',across=>{
    const scene=new Scene(new NullEngine()),of=(name:string,parent:TransformNode|null)=>{const n=new TransformNode(name,scene);n.parent=parent;return n};
    const node=of('node',null),inner=of('inner',node);inner.rotation.y=Math.PI;
    const root=of('root',inner);root.scaling.x=across;
    const neck=of('p-Neck',root),head=of('p-Head',neck),still=()=>{for(const b of [neck,head])b.rotationQuaternion=Quaternion.Identity()};
    const idle={from:0,to:60,targetedAnimations:[],start(){},pause(){},stop(){},goToFrame:still};
    const slot={model:0,child:false,height:1.75,walk:1.4,node,inner,clips:new Map([['Idle',idle]]),playing:null,owner:null,head:[neck,head],turned:0,at:0};
    const people=Object.assign(Object.create(AnimatedPeople.prototype) as object,{slots:[slot],modelFor:()=>0}) as unknown as AnimatedPeople;
    let t=0;const faces=(heading:number,look?:'left'|'right')=>{
      for(let i=0;i<60;i++)people.update([{id:'a',height:1.75,pose:{x:0,y:0,z:0,heading,stride:0,walking:false,...(look?{look}:{})},priority:true,child:false}],t+=1/60);
      return Vector3.TransformNormal(new Vector3(0,0,1),head.computeWorldMatrix(true)).normalize();
    };
    const right=faces(Math.PI/2),ahead=faces(0);
    expect(Math.abs(Vector3.Dot(ahead,right))).toBeLessThan(.01);
    expect(Vector3.Dot(faces(0,'right'),right)).toBeGreaterThan(.6);
    expect(Vector3.Dot(faces(0,'left'),right)).toBeLessThan(-.6);
    expect(Vector3.Dot(faces(0),ahead)).toBeGreaterThan(.99);
  });
});
