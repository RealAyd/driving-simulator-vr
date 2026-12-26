import {describe,expect,it} from 'vitest';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import type {Vec2} from '../../src/contracts';

/** Along `points`, a step every half metre. */
const along=(points:Vec2[],visit:(x:number,z:number)=>void)=>{
  for(let i=1;i<points.length;i++){
    const a=points[i-1]!,b=points[i]!,n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*2);
    for(let k=1;k<=n;k++)visit(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n);
  }
};

describe('past the end of a route',()=>{
  // North up one road, right, and south down the next, 60 m from the first.
  const route:Vec2[]=[{x:0,z:200},{x:0,z:0},{x:60,z:0},{x:60,z:120}];

  it('stays past it round the next corner, where an earlier part of the route is the nearest',()=>{
    const assist=new SteeringAssist(route,LEARNER_CAR),seen:boolean[]=[];
    along(route,(x,z)=>seen.push(assist.ended(x,z)));
    expect(seen.indexOf(true)).toBeGreaterThan(seen.length-12);
    // On from the end and right again, back towards the first road.
    along([{x:60,z:120},{x:60,z:150},{x:12,z:150}],(x,z)=>expect(assist.ended(x,z)).toBe(true));
    // (By nearness alone it would be on the first road again.)
    expect(assist.length-assist.progress(12,150)).toBeGreaterThan(200);
  });

  it('is not over for beginning beside its own end',()=>{
    // A round trip whose end lies nearer to where the car stands than its beginning.
    const round:Vec2[]=[{x:0,z:0},{x:0,z:-100},{x:80,z:-100},{x:80,z:3},{x:5,z:3}];
    const assist=new SteeringAssist(round,LEARNER_CAR);
    assist.ended(4.5,2.5);
    let at=0;
    along([{x:4.5,z:2.5},{x:0,z:-12},{x:0,z:-100},{x:80,z:-100},{x:80,z:0}],(x,z)=>{at++;if(at>40)expect(assist.ended(x,z)).toBe(false)});
    along([{x:80,z:0},{x:80,z:3},{x:5,z:3}],(x,z)=>assist.ended(x,z));
    expect(assist.ended(4,3)).toBe(true);
    expect(assist.ended(0,-50)).toBe(true);
  });

  it('stays past it when the car came back to the route only beside its end',()=>{
    // Off along another street, and out of that on to the last metres of the route; then on, and round the next corner.
    const assist=new SteeringAssist(route,LEARNER_CAR);
    along([{x:0,z:200},{x:0,z:60},{x:30,z:60},{x:30,z:118},{x:60,z:118}],(x,z)=>assist.ended(x,z));
    along([{x:60,z:118},{x:60,z:125}],(x,z)=>assist.ended(x,z));
    along([{x:60,z:125},{x:60,z:150},{x:12,z:150}],(x,z)=>expect(assist.ended(x,z)).toBe(true));
  });

  it('begins anew with another route, and when the car is put back',()=>{
    const assist=new SteeringAssist(route,LEARNER_CAR);
    along(route,(x,z)=>assist.ended(x,z));
    assist.placedAt(0);
    expect(assist.ended(0,190)).toBe(false);
    along(route,(x,z)=>assist.ended(x,z));
    assist.setPath(route.slice().reverse());
    expect(assist.ended(60,110)).toBe(false);
  });
});
