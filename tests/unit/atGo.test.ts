import {describe,expect,it} from 'vitest';
// @ts-expect-error a tool, in plain JavaScript
import {driver,follower,gone,inTheWay,touch} from '../../tools/looks/atgo.mjs';
import * as roadGeometry from '../../src/world/roadGeometry';

interface V{id:string;kind:string;x:number;z:number;heading:number;speed:number;why?:string}
const EAST=Math.PI/2,WEST=-Math.PI/2;
/** The learner goes north from the origin; others drive straight on. */
const ask=(traffic:V[],off=false)=>inTheWay({speed:0,off,traffic,me:(s:number)=>({x:0,z:-s,heading:0}),other:(v:V,t:number)=>({x:v.x+Math.sin(v.heading)*v.speed*t,z:v.z-Math.cos(v.heading)*v.speed*t,heading:v.heading})}) as {who:string;kind:string;serious:boolean}[];
const car=(x:number,z:number,heading:number,speed:number,kind='car'):V=>({id:'traffic-1',kind,x,z,heading,speed});

describe('everyday traffic in the way at a question to go at (tools/looks/atgo.mjs)',()=>{
  it('finds one that stands across the way in front of the nose',()=>{
    expect(ask([car(2,-7,WEST,0,'bus')])).toMatchObject([{kind:'nose',serious:true}]);
  });
  it('leaves out one ahead that goes the same way, and one that stands at the side',()=>{
    expect(ask([car(0,-9,0,0),car(0,-20,0,8),car(6,-6,WEST,0)])).toEqual([]);
  });
  it('finds one that crosses the way within five seconds, serious where the two would meet',()=>{
    expect(ask([car(20,-7,WEST,8)])).toMatchObject([{kind:'way',serious:true}]);
    expect(ask([car(20,-25,WEST,8)])).toMatchObject([{kind:'way',serious:false}]);
    expect(ask([car(80,-7,WEST,8)])).toEqual([]);
  });
  it('minds one from behind only at a moving off',()=>{
    const behind=car(0,30,0,9);
    expect(ask([behind])).toEqual([]);
    expect(ask([behind],true)).toMatchObject([{kind:'behind',serious:true}]);
    expect(ask([car(0,70,0,9)],true)).toEqual([]);
  });
  it('drives others on along their road, on their side, no further than its end or the one in front',()=>{
    const road={id:'r',centreline:[{x:0,z:0},{x:50,z:0},{x:50,z:50}],lanes:{count:2,width:3},oneway:false};
    const other=driver([road],roadGeometry),v={id:'traffic-1',kind:'car',x:40,z:-1.5,heading:EAST,speed:10};
    const on=other(v,2,[v]);
    expect(on.x).toBeCloseTo(51.5,1);expect(on.z).toBeCloseTo(10,1);
    expect(other(v,30,[v]).z).toBeCloseTo(50,1);
    const link={id:'l',centreline:[{x:0,z:0},{x:50,z:0}],lanes:{count:1,width:3.4},oneway:true},street={id:'s',centreline:[{x:100,z:0},{x:50,z:0}],lanes:{count:2,width:3},oneway:false};
    expect(driver([link,street],roadGeometry)({...v,z:0},2,[]).z).toBeCloseTo(-1.5,1);
    const against={...street,centreline:[{x:100,z:0},{x:50,z:0}],oneway:true};
    expect(driver([link,against],roadGeometry)({...v,z:0},2,[]).x).toBeCloseTo(50,1);
    expect(other({...v,why:'behind traffic-2'},5,[{id:'traffic-2',kind:'car',x:48,z:-1.5,heading:EAST,speed:0}]).x).toBeCloseTo(42,1);
  });
  it('drives a question\'s own road user on along its path, and has it gone from the path\'s end',()=>{
    const other=follower([{x:0,z:0},{x:50,z:0},{x:50,z:50}]),v={x:40,z:.5,heading:EAST,speed:10};
    expect(other(v,2)).toMatchObject({x:50,heading:Math.PI});expect(other(v,2).z).toBeCloseTo(10,1);
    expect(other(v,7)).toBeNull();
  });
  it('knows two bodies near one another, and how far a learner gets',()=>{
    expect(touch({x:0,z:0,heading:0,halfWidth:1,halfLength:2},{x:2.3,z:0,heading:0,halfWidth:1,halfLength:2})).toBe(false);
    expect(touch({x:0,z:0,heading:0,halfWidth:1,halfLength:2},{x:2.3,z:0,heading:0,halfWidth:1,halfLength:2},.4)).toBe(true);
    expect(gone(0,2)).toBeCloseTo(3);expect(gone(12,2)).toBeCloseTo(24);
  });
});
