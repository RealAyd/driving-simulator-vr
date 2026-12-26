import {describe,expect,it} from 'vitest';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';

/** The point `s` metres along a way, found by going along it piece by piece from its start. */
function goneAlong(way:readonly {x:number;z:number}[],s:number){
  const lengths=[0];
  for(let i=1;i<way.length;i++)lengths.push(lengths[i-1]!+Math.hypot(way[i]!.x-way[i-1]!.x,way[i]!.z-way[i-1]!.z));
  const total=lengths[lengths.length-1]!,target=Math.max(0,s);
  let i=0;
  while(i<way.length-2&&lengths[i+1]!<Math.min(target,total))i++;
  const a=way[i]!,b=way[i+1]!,k=(target-lengths[i]!)/(lengths[i+1]!-lengths[i]!||1);
  return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,total};
}

describe('a point along the way',()=>{
  // (A long route: 3,000 pieces of .3 to 2.3 m, bending as it goes, with two points in one place here and there.)
  const way:{x:number;z:number}[]=[{x:0,z:0}];
  for(let i=1;i<3000;i++){
    const p=way[i-1]!,h=Math.sin(i/70)*2,d=i%97===0?0:.3+(i*7%21)/10;
    way.push({x:p.x+Math.sin(h)*d,z:p.z-Math.cos(h)*d});
  }
  const assist=new SteeringAssist(way,{} as ConstructorParameters<typeof SteeringAssist>[1]);

  it('is the very point reached by going along it from its start, anywhere on it, before it and past its end',()=>{
    const total=goneAlong(way,0).total;
    const at=[-20,-1e-9,0,1e-9,total-1e-9,total,total+1e-9,total+35];
    for(let s=0;s<total;s+=3.7)at.push(s);
    let s=0;
    // (And at each of its points, where one piece ends and the next begins.)
    for(let i=1;i<way.length;i++){s+=Math.hypot(way[i]!.x-way[i-1]!.x,way[i]!.z-way[i-1]!.z);at.push(s)}
    for(const d of at){
      const {x,z}=goneAlong(way,d);
      expect(assist.pointAt(d),`${d} m`).toEqual({x,z});
    }
  });

  it('is found in as many looks late in a long way as early in it',()=>{
    // (Counted, not timed: how often the way's lengths are read for one point.)
    let reads=0;
    const seen=assist as unknown as {lengths:number[]},real=seen.lengths;
    seen.lengths=new Proxy(real,{get:(t,k,r)=>{reads++;return Reflect.get(t,k,r)}});
    const looks=(s:number)=>{reads=0;assist.pointAt(s);return reads};
    const most=Math.max(...[.01,.25,.5,.75,.99].map(f=>looks(f*real[real.length-1]!)));
    seen.lengths=real;
    expect(most).toBeLessThan(40);
  });

  it('is found on a way of two points, and of one piece without length',()=>{
    const two=new SteeringAssist([{x:1,z:2},{x:1,z:-8}],{} as ConstructorParameters<typeof SteeringAssist>[1]);
    expect(two.pointAt(4)).toEqual({x:1,z:-2});
    expect(two.pointAt(-3)).toEqual({x:1,z:2});
    const none=new SteeringAssist([{x:3,z:4},{x:3,z:4}],{} as ConstructorParameters<typeof SteeringAssist>[1]);
    expect(none.pointAt(2)).toEqual({x:3,z:4});
  });
});
