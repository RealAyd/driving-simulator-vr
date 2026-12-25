import {describe,expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {Texture} from '@babylonjs/core/Materials/Textures/texture';
import {FINISHES,cloneSharing,reflectivity} from '../../src/assets/vehicleFinish';

describe('vehicle finish',()=>{
  it('reflects more at grazing angles than facing the eye, glass more than paint',()=>{
    for(const f of Object.values(FINISHES))expect(f.edge).toBeGreaterThan(f.facing);
    expect(FINISHES.glass.facing).toBeGreaterThan(FINISHES.paint.facing);
  });

  it('parked cars: glass reflects fully, paint most, tyres not at all',()=>{
    expect(reflectivity('glass')).toBe(1);
    expect(reflectivity('paint')).toBeGreaterThan(.5);
    expect(reflectivity(null)).toBe(0);
    expect(reflectivity('trim')).toBeLessThan(reflectivity('metal'));
  });

  it('a copied material has the same pictures, and leaves none behind when it is thrown away',()=>{
    const scene=new Scene(new NullEngine()),m=new StandardMaterial('lens',scene);
    m.diffuseTexture=new Texture(null,scene);m.reflectionTexture=new Texture(null,scene);
    const before=scene.textures.length,copy=cloneSharing(m,'lens-2');
    expect(copy.name).toBe('lens-2');
    expect(copy.diffuseTexture).toBe(m.diffuseTexture);expect(copy.reflectionTexture).toBe(m.reflectionTexture);
    copy.dispose(false,false);
    expect(scene.textures.length).toBe(before);
    scene.getEngine().dispose();
  });
});
