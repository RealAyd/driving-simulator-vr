import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {Scene} from '@babylonjs/core/scene';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {lampId,NONE,signId,treeId} from '../../src/world/leaveOut';
import type {SignPlan} from '../../src/world/signage';
import {signageMeshSteps} from '../../src/world/signageMesh';
import {all} from '../../src/world/steps';
import {buildStreetscape} from '../../src/world/streetscapeMesh';
import type {StreetLayout,Tree} from '../../src/world/streetscape';
import {plantTrees} from '../../src/world/trees';

/** What is written over the buffers the graphics card has. */
/** A canvas that takes any drawing: textures are drawn on one. */
const pen:unknown=new Proxy(()=>pen,{get:(_t,k)=>k===Symbol.toPrimitive?()=>0:pen,set:()=>true,apply:()=>pen});
const watch=()=>{vi.stubGlobal('document',{addEventListener(){},removeEventListener(){},createElement:()=>({getContext:()=>pen,width:0,height:0,style:{}})});vi.stubGlobal('OffscreenCanvas',class{getContext(){return pen}});
  const engine=new NullEngine(),scene=new Scene(engine),wrote:Array<{at:number;values:number[]}>=[];
  vi.spyOn(engine,'updateDynamicVertexBuffer').mockImplementation((_b,data,at)=>{wrote.push({at:at??0,values:[...(data as Float32Array)]})});
  return {engine,scene,wrote,parent:new TransformNode('p',scene)}};
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals()});

describe('scenery left out of a picture and put back',()=>{
  it('a tree has no size while it is left out, and is back where it stood after',()=>{
    const {engine,scene,wrote,parent}=watch(),trees:Tree[]=[0,1,2].map(i=>({x:10*i+1,z:2,height:9,radius:2,y:0}));
    const woods=plantTrees(scene,trees,[],parent,null,null);
    woods.leaveOut(new Set([treeId(1)]));
    // (In the full drawing and in the plain one for far off.)
    expect(wrote).toHaveLength(2);
    for(const w of wrote)expect(w.values.slice(0,12).every(v=>v===0)).toBe(true);
    const at=wrote.map(w=>w.at);wrote.length=0;
    woods.leaveOut(NONE);
    expect(wrote.map(w=>w.at)).toEqual(at);
    for(const w of wrote)expect([w.values[12],w.values[14]]).toEqual([11,2]);
    wrote.length=0;woods.leaveOut(NONE);expect(wrote).toEqual([]);
    engine.dispose();
  });
  it('a lamp post: its own numbers only, and the same ones back',()=>{
    const {engine,scene,wrote,parent}=watch(),lamps=[0,1].map(i=>({x:20+i*30,z:5,heading:0,y:0}));
    const street=buildStreetscape(scene,{houses:[],strips:[],pads:[],lamps,trees:[],items:[],bins:[],drains:[],cars:[],colliders:[]} as StreetLayout,parent,[]);
    street.leaveOut(new Set([lampId(1)]));
    expect(wrote).toHaveLength(1);
    const {at,values}=wrote[0]!;expect(at).toBeGreaterThan(0);expect(new Set(values)).toEqual(new Set([-50]));
    street.leaveOut(NONE);
    const back=wrote[1]!;expect(back.at).toBe(at);expect(back.values).toHaveLength(values.length);
    for(let i=0;i<back.values.length;i+=3)expect(Math.hypot(back.values[i]!-50,back.values[i+2]!-5)).toBeLessThan(1.3);
    engine.dispose();
  });
  it('a sign with its post: its own numbers only, and the same ones back',()=>{
    const {engine,scene,wrote,parent}=watch(),panel=(id:string,x:number)=>({id,face:{kind:'speed-limit',mph:30},x,z:5,y:2.4,normal:{x:0,z:1},width:.6,height:.6,round:true,twoSided:false,placement:'',posts:[{x,z:5,y:0,height:2.6,radius:.04}]});
    const signs=all(signageMeshSteps(scene,{panels:[panel('a',20),panel('b',50)],shelters:[],canopies:[],colliders:[]} as SignPlan,parent));
    signs.leaveOut(new Set([signId('b')]));
    expect(wrote).toHaveLength(1);
    const {at,values}=wrote[0]!;expect(at).toBeGreaterThan(0);expect(new Set(values)).toEqual(new Set([-50]));
    signs.leaveOut(NONE);
    const back=wrote[1]!;expect(back.at).toBe(at);expect(back.values).toHaveLength(values.length);
    for(let i=0;i<back.values.length;i+=3)expect(Math.hypot(back.values[i]!-50,back.values[i+2]!-5)).toBeLessThan(.5);
    engine.dispose();
  });
});
