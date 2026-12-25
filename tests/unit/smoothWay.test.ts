import {describe,expect,it} from 'vitest';
import type {Location,Road,Vec2} from '../../src/contracts';
import {swings,withoutSwings} from '../../src/decision/smoothWay';
import {Line} from '../../src/test/drivable';

const road=(id:string,centreline:Vec2[])=>({id,name:id,centreline,lanes:{count:2,width:3.5},pavementWidth:2,oneway:false,surfaceHeight:.02}) as unknown as Road;
const place=():Location=>({id:'swing',roads:[road('street',[{x:0,z:200},{x:0,z:-200}])],junctions:[],blocks:[],controls:[],crossings:[],signals:[]}) as unknown as Location;
/** Down the left of a street, and `out` metres across to the left and back over 8 m. */
const way=(out:number)=>[...Array.from({length:30},(_,i)=>({x:-1.6,z:120-i*4})),{x:-1.6,z:3.5},{x:-1.6-out,z:0},{x:-1.6,z:-3.5},...Array.from({length:30},(_,i)=>({x:-1.6,z:-4-i*4}))];
const across=(path:readonly Vec2[])=>Math.max(...path.filter(p=>Math.abs(p.z)<30).map(p=>Math.abs(p.x+1.6)));

describe('a way without its swings',()=>{
  it('goes straight by where it swung out and back, with nothing in the way',()=>{
    const was=way(-1.5);
    expect(swings(new Line(was)).length).toBeGreaterThan(0);
    const now=withoutSwings(place(),was);
    expect(swings(new Line(now))).toEqual([]);expect(across(now)).toBeLessThan(.3);
  });

  it('is the same where it does not swing',()=>{const was=way(0);expect(withoutSwings(place(),was)).toBe(was)});

  it('still goes out round something parked',()=>{
    const was=way(-1.5);
    expect(withoutSwings(place(),was,[{x:-2.4,z:0,heading:0,halfWidth:.9,halfLength:2.2}])).toBe(was);
  });

  it('is left as it is before a line',()=>{const was=way(-1.5),s=new Line(was).length/2;expect(withoutSwings(place(),was,[],()=>[[s-2,s+2]])).toBe(was)});
});
