import {describe,expect,it} from 'vitest';
import {nearPlane} from '../../src/app/nearPlane';

const f=Math.fround;
/** The depth a graphics card gives a point (32-bit numbers throughout): seen by a camera at `eye`, looking north and a little down. */
function depth(p:readonly number[],eye:readonly number[],near:number,far=3000):number{
  const tilt=.4,c=Math.cos(tilt),s=Math.sin(tilt),row=[0,-s,-c],to=-(row[1]!*eye[1]!+row[2]!*eye[2]!);
  const k=far/(far-near),z=[row[1]!*k,row[2]!*k,(to-near)*k].map(f) as [number,number,number],w=[row[1]!,row[2]!,to].map(f) as [number,number,number];
  const at=(m:[number,number,number])=>f(f(f(m[0]*f(p[1]!))+f(m[1]*f(p[2]!)))+m[2]);
  return f(at(z)/at(w));
}

describe('what is drawn from behind the car',()=>{
  it('keeps a window 2 cm out from its wall in front of it, a mile from the middle of the place',()=>{
    let sunk=0;
    for(let i=0;i<400;i++){
      const z=-1900+i*.37,eye=[0,6,z],y=1+i%7*.8,wall=z-45-i%11;
      // (As a wall and a window meet on the screen: each corner its own height, the depth between them.)
      if(depth([0,y,wall+.02],eye,nearPlane(true))>=depth([0,y+1e-3*(i%5),wall],eye,nearPlane(true)))sunk++;
    }
    expect(sunk).toBe(0);
  });
  it('draws the dashboard from the seat',()=>expect(nearPlane(false)).toBeLessThan(.2));
});
