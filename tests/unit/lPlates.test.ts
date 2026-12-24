import {describe,expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {CreateBox,Scene,TransformNode,Vector3} from '../../src/engine/babylon';
import {outlineOf} from '../../src/cockpit/lPlates';

describe('L plates',()=>{
  it('go on the ends of the car whichever way it faces when its model loads',()=>{
    const scene=new Scene(new NullEngine());
    for(const heading of [0,.4,Math.PI/4,2.1,-1.2]){
      const car=new TransformNode('car',scene);
      car.position.set(120,3,-45);car.rotation.y=heading;
      const body=new TransformNode('body',scene);body.parent=car;
      const shell=CreateBox('shell',{width:1.8,height:1.4,depth:4.3},scene);shell.parent=body;shell.position=new Vector3(0,.9,.1);
      const {lo,hi}=outlineOf(body,car);
      expect([lo.x,lo.y,lo.z].map(v=>+v.toFixed(3))).toEqual([-.9,.2,-2.05]);
      expect([hi.x,hi.y,hi.z].map(v=>+v.toFixed(3))).toEqual([.9,1.6,2.25]);
    }
  });
});
