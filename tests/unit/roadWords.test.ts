import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {Vector3} from '@babylonjs/core/Maths/math.vector';
import {describe,expect,it} from 'vitest';
import {roadWords} from '../../src/world/roadWords';

describe('words painted on the road (SCHOOL KEEP CLEAR, STOP, the wheelchair of a bay)',()=>{
  for(const degrees of [0,90,200])it(`are read the right way round by a driver facing ${degrees}°`,()=>{
    const scene=new Scene(new NullEngine());scene.useRightHandedSystem=true;
    const h=degrees*Math.PI/180,ahead={x:Math.sin(h),z:-Math.cos(h)},right={x:-ahead.z,z:ahead.x};
    const g=roadWords('words',{width:2,height:6},{x:10,z:20},h,0,scene),world=g.computeWorldMatrix(true);
    const at=g.getVerticesData('position')!,uv=g.getVerticesData('uv')!;
    for(let i=0;i<at.length/3;i++){
      const p=Vector3.TransformCoordinates(new Vector3(at[i*3],at[i*3+1],at[i*3+2]),world),dx=p.x-10,dz=p.z-20;
      // (The drawing's right side to the driver's right; its top, v=1, away from them.)
      expect(dx*right.x+dz*right.z).toBeCloseTo(uv[i*2]===1?1:-1);
      expect(dx*ahead.x+dz*ahead.z).toBeCloseTo(uv[i*2+1]===1?3:-3);
    }
  });
});
