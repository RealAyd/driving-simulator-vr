import {describe,expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Line,overMiddle} from '../../src/test/drivable';
import type {Vec2} from '../../src/contracts';
import {apartAtHalves,halvesOf} from '../../src/decision/halves';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';

/** A route's place and way, and how far over the middle line the car is at most within 14 m after its way goes by a point. */
async function goesBy(id:string,x:number,z:number){
  const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,line=new Line(path);
  let s0=0,near=Infinity;for(let s=0;s<line.length;s+=.25){const p=line.at(s),d=Math.hypot(p.x-x,p.z-z);if(d<near){near=d;s0=s}}
  let over=-Infinity;for(let s=s0;s<Math.min(line.length,s0+14);s+=.5)over=Math.max(over,overMiddle(place,line.at(s),line.dir(s),-9));
  return {place,path,keepClear,near,over};
}

describe('where a road parts into two halves, or they join',()=>{
  // Before, over the middle line: .85, .89, .99 m.
  for(const [id,x,z] of [['warrington-1',-250.6,467.1],['brentwood-1',1026.5,-1148.7],['cheetham-hill-manchester-1',256.7,-89.4]] as const)it(`the car comes out of its half on its own side (${id})`,async()=>{
    const {place,near,over}=await goesBy(id,x,z);
    expect(halvesOf(place).some(p=>Math.hypot(p.x-x,p.z-z)<1),'halves join there').toBe(true);
    expect(near).toBeLessThan(6);
    expect(over).toBeLessThan(.25);
  },60_000);
  // Before: 1.65 m over it as driven, 25 m along the road.
  it('the car is clear of the painted line once out of John Hall Way (High Wycombe 1)',async()=>{
    const route=ALL_ROUTES.find(r=>r.id==='high-wycombe-1')!,{place,keepClear}=await loadScene(route),line=new Line(decisionPath(place,route,keepClear)!);
    let near=0,over=-Infinity;for(let s=20;s<62;s+=.5){const p=line.at(s);if(p.x<30&&p.x>10){near++;over=Math.max(over,overMiddle(place,p,line.dir(s),-9))}}
    expect(near).toBeGreaterThan(10);
    expect(over).toBeLessThan(.1);
  },60_000);
  it('moves nothing a second time by more than a hand\'s breadth, and nothing where no road parts',async()=>{
    const {place,path,keepClear}=await goesBy('warrington-1',-250.6,467.1),again=new Line(apartAtHalves(place,path,keepClear)),line=new Line(path);
    let most=0;for(let s=0;s<line.length;s+=2){const p=line.at(s);let d=Infinity;for(let u=Math.max(0,s-3);u<=s+3;u+=.25){const q=again.at(u);d=Math.min(d,Math.hypot(q.x-p.x,q.z-p.z))}most=Math.max(most,d)}
    expect(most).toBeLessThan(.35);
    const short:Vec2[]=[{x:0,z:0},{x:0,z:-10},{x:0,z:-20}];
    expect(apartAtHalves({...place,roads:place.roads.filter(r=>!r.oneway)},short)).toBe(short);
  },60_000);
});
