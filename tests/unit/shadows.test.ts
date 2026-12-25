import {describe,expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {ShadowGenerator} from '@babylonjs/core/Lights/Shadows/shadowGenerator';
import {CreateGround} from '@babylonjs/core/Meshes/Builders/groundBuilder';
import {CreateBox} from '@babylonjs/core/Meshes/Builders/boxBuilder';
import {DirectionalLight,FreeCamera,Scene,StandardMaterial,Vector3} from '../../src/engine/babylon';
import {QUALITY_PROFILES} from '../../src/engine/quality';
import {SunShadows,sunPosition} from '../../src/world/shadows';

const sun={x:-.4,y:-1,z:-.35};
const unit=(()=>{const l=Math.hypot(sun.x,sun.y,sun.z);return {x:sun.x/l,y:sun.y/l,z:sun.z/l}})();
const across={x:unit.z/Math.hypot(unit.x,unit.z),y:0,z:-unit.x/Math.hypot(unit.x,unit.z)};
const up={x:unit.y*across.z-unit.z*across.y,y:unit.z*across.x-unit.x*across.z,z:unit.x*across.y-unit.y*across.x};
const dot=(a:{x:number;y:number;z:number},b:{x:number;y:number;z:number})=>a.x*b.x+a.y*b.y+a.z*b.z;
const TEXEL=76/1024;

describe('the sun\'s shadow camera follows the car',()=>{
  it('130 m back along the sun\'s direction from the car, as before (with pixels too small to matter)',()=>{
    for(const [x,z] of [[0,0],[12.3,-40.7],[-310,95]]){
      const p=sunPosition(x!,z!,sun,1e-9);
      expect(p.x).toBeCloseTo(x!-unit.x*130,5);expect(p.y).toBeCloseTo(-unit.y*130,5);expect(p.z).toBeCloseTo(z!-unit.z*130,5);
    }
  });
  it('moves only by whole shadow-map pixels across the sun\'s view, so shadow edges do not crawl',()=>{
    for(let i=0;i<200;i++){
      const p=sunPosition(i*.137-9,i*-.071+4,sun,TEXEL);
      for(const axis of [across,up]){const k=dot(p,axis)/TEXEL;expect(Math.abs(k-Math.round(k))).toBeLessThan(1e-6)}
    }
  });
  it('stays put for movements under half a pixel, and the map stays centred within one pixel of the car',()=>{
    const a=sunPosition(5,5,sun,TEXEL),b=sunPosition(5+TEXEL*.2,5,sun,TEXEL);
    // (Along the sun's own direction it may slide: that moves nothing on the map.)
    for(const axis of [across,up])expect(dot(b,axis)).toBeCloseTo(dot(a,axis),9);
    for(const [x,z] of [[3.21,-7.7],[100.05,42.9]]){
      const p=sunPosition(x!,z!,sun,TEXEL),c={x:x!,y:0,z:z!};
      for(const axis of [across,up])expect(Math.abs(dot(p,axis)-dot(c,axis))).toBeLessThanOrEqual(TEXEL/2+1e-9);
    }
  });
  it('a sun straight overhead still gives a position',()=>{
    const p=sunPosition(2,3,{x:0,y:-1,z:0},TEXEL);
    expect(Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z)).toBe(true);
    expect(p.y).toBeCloseTo(130,5);
  });
});

// (For three weeks no shadow of the sun was seen: the map was drawn, but Babylon shades by a map only when its own list of
// meshes holds something, and it had been left empty.)
describe('the sun casts shadows',()=>{
  it('a surface that receives them is drawn with the sun\'s shadow map',()=>{
    const engine=new NullEngine(),scene=new Scene(engine);
    new FreeCamera('c',new Vector3(0,3,-8),scene);
    const light=new DirectionalLight('sun',new Vector3(-.4,-1,-.35),scene);
    const ground=CreateGround('carriageway-1',{width:20,height:20},scene),box=CreateBox('house',{size:2},scene);
    const material=new StandardMaterial('road',scene);ground.material=material;box.material=material;
    const shadows=new SunShadows(scene,light,QUALITY_PROFILES.phone);
    shadows.follow(0,0,1/30,0);
    expect(ground.receiveShadows).toBe(true);
    ground.subMeshes[0]!.materialDefines=null as never;
    material.isReadyForSubMesh(ground,ground.subMeshes[0]!);
    expect((ground.subMeshes[0]!.materialDefines as unknown as Record<string,unknown>)['SHADOW0']).toBe(true);
    shadows.dispose();engine.dispose();
  });
});

// (Whole map pixels weighed at the edge of a shade drew a long edge near the car as a staircase: Warley Hill, Brentwood.)
describe('the edge of a shadow',()=>{
  it('is blended between the map\'s pixels by the graphics processor, with as many reads as before (four)',()=>{
    const engine=new NullEngine(),scene=new Scene(engine);
    engine._features.supportShadowSamplers=true;
    const light=new DirectionalLight('sun',new Vector3(-.4,-1,-.35),scene);
    for(const quality of Object.values(QUALITY_PROFILES)){
      const shadows=new SunShadows(scene,light,quality),generator=light.getShadowGenerator() as ShadowGenerator;
      expect(generator.filter).toBe(ShadowGenerator.FILTER_PCF);
      expect(generator.filteringQuality).toBe(ShadowGenerator.QUALITY_MEDIUM);
      shadows.dispose();
    }
    engine.dispose();
  });
});
