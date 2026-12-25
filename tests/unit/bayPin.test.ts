import {expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '../../src/engine/babylon';
import {BayHighlight} from '../../src/world/carParkMesh';
import type {Bay} from '../../src/contracts';

const bay={id:'b',position:{x:8,y:0,z:0},headingDeg:90,width:2.4,depth:4.8} as unknown as Bay,pin={x:0,z:-6};
/** The top of the learner's car (its roof box too), and its front from its middle (metres). */
const ROOF=1.75,FRONT=2.1;
const fresh=()=>{const h=new BayHighlight(new Scene(new NullEngine()));h.show(bay,pin);return h};

it('the green pin stands low where it is far off, and over the roof whenever the car is under it',()=>{
  const h=fresh();
  h.update({x:0,z:20},'approach');
  expect(h.pinPlace!.y).toBeLessThan(.7);
  for(let z=14;z>=-6;z-=.25){h.update({x:0,z},'approach');if(Math.abs(z-pin.z)<FRONT+.4)expect(h.pinPlace!.y,`car at ${z}`).toBeGreaterThan(ROOF)}
});

it('it is gone once the car reverses into the bay, and the bay is still marked',()=>{
  const h=fresh();
  h.update({x:0,z:-6},'approach');expect(h.pinPlace).not.toBeNull();
  h.update({x:0,z:-6},'reverse');expect(h.pinPlace).toBeNull();
  h.update({x:7,z:0},'after');expect(h.pinPlace).toBeNull();
  expect(h.enabled).toBe(true);
});

it('driving in, it is gone once the car has turned past it; asked again, it is back',()=>{
  const h=fresh();
  h.update({x:0,z:-5},'in');expect(h.pinPlace).not.toBeNull();
  h.update({x:3,z:-3},'in');expect(h.pinPlace).toBeNull();
  h.show(bay,pin);h.update({x:0,z:20},'in');expect(h.pinPlace).not.toBeNull();
});
