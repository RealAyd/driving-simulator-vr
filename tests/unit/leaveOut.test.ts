import {describe,expect,it} from 'vitest';
import {frameQuestion,leaveOut,lightsInTheWay,shotEye,type Free,type Lens,type Shot,type Subject,type Tall} from '../../src/decision/framing';
import {itemId,lampId,lightId,personId,signId,treeId} from '../../src/world/leaveOut';
import {tallThings} from '../../src/decision/framing';

/** On a phone on its side, the panel at the left. */
const free:Free={left:2*381/844-1,right:1,bottom:-1,top:1-120/390},lens:Lens={halfAcross:95*Math.PI/360,halfUp:Math.atan(Math.tan(95*Math.PI/360)*390/844)};
const subject:Subject={at:{x:32,z:-4},meets:{x:1,z:-5}},shot=frameQuestion({yaw:-70,pitch:26},subject,free,lens)!,eye=shotEye(shot);
const post=(p:{x:number;z:number},out:string|undefined):Tall=>({x:p.x,z:p.z,halfWidth:.2,halfDepth:.2,heading:0,height:6,from:0,thin:true,...(out?{out}:{})});
const on=(to:{x:number;z:number},k:number)=>({x:eye.x+(to.x-eye.x)*k,z:eye.z+(to.z-eye.z)*k});
const left=(...tall:Tall[])=>[...leaveOut(shot as Shot,subject,free,lens,tall)];

describe('what a question\'s picture is taken without',()=>{
  it('a post before the car or before whoever is asked about, not one behind them or well aside',()=>{
    expect(left(post(on({x:0,z:0},.6),lampId(3)))).toEqual([lampId(3)]);
    expect(left(post(on(subject.at,.8),itemId(1)))).toEqual([itemId(1)]);
    expect(left(post(on(subject.at,1.4),lampId(3)))).toEqual([]);
    expect(left(post({x:eye.x+(eye.x)*2,z:eye.z*2},lampId(3)))).toEqual([]);
  });
  it('a tree over the road the next one comes along, with its trunk, and a crown that takes much of the picture',()=>{
    const at=on({x:16,z:-4.5},.7),crown=(p:{x:number;z:number},r:number):Tall=>({...p,halfWidth:r,halfDepth:r,heading:0,height:8,from:1.5,leaves:true,out:treeId(7)});
    expect(left(crown(at,2),{...post(at,treeId(7)),halfWidth:.25,height:1.5})).toEqual([treeId(7)]);
  });
  it('someone of the crowd right before the car; never a road user, a sign or the lights',()=>{
    const p=on({x:0,z:0},.8),box={...p,halfWidth:.25,halfDepth:.25,heading:0,height:4,from:0,small:true};
    expect(left({...box,out:personId('walker-1')})).toEqual([personId('walker-1')]);
    expect(left(box,...lightsInTheWay([p]))).toEqual([]);
  });
  it('the back of a traffic light over the car, however far from the camera; not one showing its lamps, nor one well aside',()=>{
    // (Knaresborough 2, York Road: 16 m back, the light behind the car's own line stood over its boot.)
    const far:Shot={yaw:-50,pitch:20,back:16,look:{x:0,y:.6,z:-3}},e=shotEye(far),d=Math.hypot(e.x,e.z),away={x:-e.x/d,z:-e.z/d},to={x:e.x/d,z:e.z/d};
    const light=(x:number,z:number,face:{x:number;z:number})=>lightsInTheWay([{x,z,id:'l',faces:[face]}]),out=(t:Tall[])=>[...leaveOut(far,subject,free,lens,t)];
    const over={x:e.x*.4,z:e.z*.4};
    expect(Math.hypot(e.x-over.x,e.z-over.z)).toBeGreaterThan(7);
    expect(out(light(over.x,over.z,away))).toEqual([lightId('l')]);
    // (And where it stood there: between the places looked at when they were a metre apart.)
    expect(out(light(-3.4312,4.3043,{x:.763,z:-.647}).map(t=>({...t,heading:.837})))).toEqual([lightId('l')]);
    expect(out(light(over.x,over.z,to))).toEqual([]);
    expect(out(light(over.x+to.z*4,over.z-to.x*4,away))).toEqual([]);
  });
  it('the grey back of a sign over the car, with its post; not its face, nor a plate that reads from both sides',()=>{
    // (Brentwood 1, Wilson's Corner.)
    const p=on({x:0,z:0},.6),d=Math.hypot(eye.x,eye.z),sign=(way:1|-1,twoSided=false)=>tallThings({blocks:[]} as never,null,{shelters:[],panels:[
      {id:'limit',x:p.x,z:p.z,y:2.4,normal:{x:eye.x/d*way,z:eye.z/d*way},width:.6,height:.6,round:true,twoSided,posts:[{x:p.x,z:p.z,y:0,height:2.6,radius:.04}]}]} as never);
    expect(left(...sign(-1))).toEqual([signId('limit')]);
    expect(left(...sign(1))).toEqual([]);
    expect(left(...sign(-1,true))).toEqual([]);
  });
  it('only what is drawn by itself has a name: trees with their trunks, lamp posts with their arms, poles; no wall or building',()=>{
    const things=tallThings({blocks:[{id:'b',kind:'building',position:{x:0,z:0},headingDeg:0,size:{width:5,depth:5,height:6}}]} as never,
      {colliders:[],trees:[{x:3,z:4,height:10,radius:2,y:0}],lamps:[{x:9,z:0,heading:0,y:0}],items:[{kind:'bench',x:0,z:0},{kind:'pole',x:-3,z:4}],strips:[{kind:'wall',a:{x:0,z:0},b:{x:5,z:0},height:1,thickness:.2,y:0}]} as never);
    expect(things.map(t=>t.out).filter(Boolean).sort()).toEqual([itemId(1),lampId(0),lampId(0),treeId(0),treeId(0)]);
  });
});
