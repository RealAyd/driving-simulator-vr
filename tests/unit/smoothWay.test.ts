import {describe,expect,it} from 'vitest';
import {parseLocation,type Vec2} from '../../src/contracts';
import {insideRoom,swings,withoutSwings} from '../../src/decision/smoothWay';
import {Line} from '../../src/test/drivable';

const place=()=>parseLocation({schemaVersion:1,id:'swing',name:'Swing',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
  roads:[{id:'street',name:'Street',centreline:[{x:0,z:200},{x:0,z:-200}],lanes:{count:2,width:3.5},pavementWidth:2}],crossings:[],buildings:[],spawn:{position:{x:-1.6,z:190},headingDeg:0,roadId:'street'}});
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

  it('knows how much road there is inside a sharp turn, which the car cuts',()=>{
    // (A street 7 m wide, .9 m from its left edge, turning left there, up to the turn; and gently.)
    const turn=(dx:number)=>new Line([{x:-2.6,z:20},{x:-2.6,z:0},{x:-2.6-dx,z:-8}]);
    expect(insideRoom(place(),turn(8),14,19.5)).toBeCloseTo(.9,0);expect(insideRoom(place(),turn(8),14,19.5)).toBeLessThan(1.1);
    expect(insideRoom(place(),turn(-8),14,26)).toBe(1.1);expect(insideRoom(place(),turn(1),14,26)).toBe(1.1);
  });
});
