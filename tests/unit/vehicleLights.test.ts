import {describe,expect,it} from 'vitest';
import {BrakeWatch,clusterSpot} from '../../src/actors/vehicleLights';
import {PART_LOOK,vehiclePart} from '../../src/assets/carSpecs';

describe('brake lamps from speed',()=>{
  it('light while slowing and while stopped, not while cruising or pulling away',()=>{
    const b=new BrakeWatch();
    const at=(v:number,t:number)=>b.update(v,t);
    expect(at(13,0)).toBe(false);
    for(let t=.1;t<=1;t+=.1)expect(at(13,t)).toBe(false);
    // Braking at 3 m/s²: lit within a quarter of a second.
    let v=13,t=1;
    for(let i=0;i<3;i++){t+=.1;v-=.3;at(v,t)}
    expect(b.lit).toBe(true);
    while(v>0){t+=.1;v=Math.max(0,v-.3);at(v,t)}
    // Stopped: held on.
    for(let i=0;i<20;i++){t+=.1;expect(at(0,t)).toBe(true)}
    // Pulling away: off once moving and no longer slowing (not before the 0.4 s hold).
    for(let i=0;i<10;i++){t+=.1;v+=.2;at(v,t)}
    expect(b.lit).toBe(false);
  });
  it('a gentle lift off (under 0.9 m/s²) does not light them',()=>{
    const b=new BrakeWatch();
    let v=13;
    for(let t=0;t<3;t+=.1){v-=.04;expect(b.update(v,t)).toBe(false)}
  });
  it('hold their state while the simulation is paused',()=>{
    const b=new BrakeWatch();
    b.update(0,0);
    expect(b.update(10,0)).toBe(true);
  });
});

describe('lamp clusters',()=>{
  it('take the cluster at its main height (a reflector lower down is not part of it), on its outer face, at least 18 by 8 cm',()=>{
    const lamp:Array<[number,number,number]>=[[.6,1,1.8],[.72,1.05,1.85],[.66,1.02,1.9],[.7,.98,1.88]];
    const spot=clusterSpot([...lamp,[.1,.35,2.1],[.12,.36,2.1]],'rear')!;
    expect(spot.y).toBeCloseTo(1.015,2);
    expect(spot.z).toBeCloseTo(1.92,2);
    expect(spot.nz).toBe(1);
    expect(spot.w).toBeCloseTo(.18,2);
    expect(spot.h).toBeCloseTo(.08,2);
    expect(clusterSpot(lamp,'front')!.nz).toBe(-1);
    expect(clusterSpot(lamp.slice(0,2),'rear')).toBeNull();
  });
});

describe('vehicle parts',()=>{
  it('name each part of the earlier set from its material and mesh',()=>{
    expect(vehiclePart('Screens','Body_primitive0')).toBe('glass');
    expect(vehiclePart('Screens','traffic-3-Rear Lights_primitive2')).toBe('taillamp');
    expect(vehiclePart('Screens','Front light_primitive2')).toBe('headlamp');
    expect(vehiclePart('Screens','Font light_primitive0')).toBe('headlamp');
    expect(vehiclePart('Red light','Rear Lights_primitive3')).toBe('taillamp');
    expect(vehiclePart('Back light','Rear light')).toBe('taillamp');
    expect(vehiclePart('Light','Front light')).toBe('headlamp');
    expect(vehiclePart('Tyre','Front Left Wheel_MeshOffset_primitive1')).toBe('tyre');
    expect(vehiclePart('Tyre','Body_primitive1')).toBe('trim');
    expect(vehiclePart('corrected_charcoal_rubber_sidewalls','Rear Left Wheel')).toBe('sidewall');
    expect(vehiclePart('Wheels','Rear Right Wheel_MeshOffset_primitive0')).toBe('rim');
    expect(vehiclePart('Wheels','Rear Lights_primitive0')).toBe('metal');
    expect(vehiclePart('Exhaust','Body')).toBe('metal');
    expect(vehiclePart('Body','Body')).toBeNull();
  });
  it('tyres and glass are dark, tail lamps red',()=>{
    const lum=(c:readonly number[])=>(c[0]!+c[1]!+c[2]!)/3;
    expect(lum(PART_LOOK.tyre.colour)).toBeLessThan(.1);
    expect(lum(PART_LOOK.glass.colour)).toBeLessThan(.1);
    expect(PART_LOOK.taillamp.colour[0]).toBeGreaterThan(PART_LOOK.taillamp.colour[1]*5);
  });
});
