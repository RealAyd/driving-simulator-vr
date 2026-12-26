import {describe,expect,it} from 'vitest';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';

// "Pull up on the left" at the end of a mock test, and the learner drives on round the next corner: once the route is over it stays
// over, however near an earlier part of it comes (Goodmayes: steered for that part, over the pavement and into a house).
describe('past the end of a route',()=>{
  const line=(...at:Array<[number,number]>)=>at.flatMap(([x,z],i)=>{if(!i)return [{x,z}];const [a,b]=at[i-1]!,n=Math.round(Math.hypot(x-a,z-b)/3);return Array.from({length:n},(_,k)=>({x:a+(x-a)*(k+1)/n,z:b+(z-b)*(k+1)/n}))});
  // Down a street at x = 150, back along z = 0, then down x = 0 to its end at z = 180. The corner after it leads along z = 200.
  const route=line([150,150],[150,0],[0,0],[0,180]);
  /** The route driven to its end, and on along z = 200 towards where it began. */
  const drive=(assist:SteeringAssist)=>{
    const seen:boolean[]=[];
    for(const p of route)assist.progress(p.x,p.z);
    for(const p of line([0,178],[0,200],[160,200]))seen.push(assist.ended(p.x,p.z));
    return seen;
  };
  it('it stays over round the next corner',()=>{
    const assist=new SteeringAssist(route,LEARNER_CAR);
    expect(assist.ended(150,150),'at its start').toBe(false);
    expect(drive(assist).every(Boolean)).toBe(true);
    // (What it was looked at by before: near its beginning again, the route seemed far from over.)
    expect(assist.length-assist.progress(150,170)).toBeGreaterThan(100);
  });
  it('until another way is set',()=>{
    const assist=new SteeringAssist(route,LEARNER_CAR);drive(assist);
    assist.setPath(line([150,200],[400,200]));
    expect(assist.ended(160,200)).toBe(false);
    for(const p of line([160,200],[390,200]))expect(assist.ended(p.x,p.z)).toBe(false);
    expect(assist.ended(398,200)).toBe(true);
    // (Put there across country, it is over once the car has gone on past it.)
    assist.setPath(line([0,0],[0,-200],[200,-200]));
    expect(assist.ended(199,-198)).toBe(false);
    expect(assist.ended(206,-200)).toBe(true);
  });
  it('a route that ends where it began is not over at its start, nor wherever a search of the whole of it names the end',()=>{
    const round=line([0,0],[0,-120],[120,-120],[120,0],[0,0]);
    const assist=new SteeringAssist(round,LEARNER_CAR);
    // (Standing there, just before the end by nearness alone; and off again along its first street.)
    expect(assist.ended(2.5,0),'put down by its end').toBe(false);
    for(const p of line([0,0],[0,-120],[120,-120],[120,0],[10,0]))expect(assist.ended(p.x,p.z),`${p.x}, ${p.z}`).toBe(false);
    expect(assist.ended(2,0),'come round to its end').toBe(true);
    expect(assist.ended(0,-60),'and on past it, along its first street again').toBe(true);
  });
  it('put back on it, it is not over',()=>{
    const assist=new SteeringAssist(route,LEARNER_CAR);drive(assist);
    assist.placedAt(20);
    expect(assist.ended(150,130)).toBe(false);
  });
});
