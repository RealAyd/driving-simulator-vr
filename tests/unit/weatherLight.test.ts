import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {describe,expect,it,vi} from 'vitest';
import {DirectionalLight,FreeCamera,HemisphericLight,Scene,Vector3} from '../../src/engine/babylon';
import {QUALITY_PROFILES} from '../../src/engine/quality';
import {SUN_DIRECTION} from '../../src/world/buildWorld';
import {buildSky} from '../../src/world/surfaces';
import {Weather,conditionsFromName} from '../../src/world/weather';

// (Node has no canvas: the car's reflections are painted on this stand-in.)
vi.stubGlobal('OffscreenCanvas',class{
  constructor(public width:number,public height:number){}
  getContext(){return {createImageData:(w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:()=>{}}}
});

describe('the light in each condition',()=>{
  const scene=new Scene(new NullEngine());
  new FreeCamera('c',Vector3.Zero(),scene);
  const sky=new HemisphericLight('sky-light',Vector3.Up(),scene),sun=new DirectionalLight('sun',SUN_DIRECTION.clone(),scene);
  const weather=new Weather(scene,QUALITY_PROFILES.phone);
  const set=(name:string)=>weather.apply(conditionsFromName(name),[]);
  it('has the sun out only on a dry day: else soft light from overhead, and the sun back again after',()=>{
    for(const name of ['rain','dusk','night','night-rain']){set(name);expect(-sun.direction.y,name).toBeGreaterThan(.9)}
    set('day');
    expect(sun.direction.subtract(SUN_DIRECTION).length()).toBeLessThan(1e-6);
  });
  it('is not clamped on level ground by day (shade would no longer show), and falls from day to rain to dusk to night',()=>{
    const level=(name:string)=>{set(name);return sky.intensity+sun.intensity*-sun.direction.y};
    const l=['day','rain','dusk','night'].map(level);
    expect(l[0]!).toBeLessThanOrEqual(1);
    for(let i=1;i<l.length;i++)expect(l[i]!).toBeLessThan(l[i-1]!);
  });
  it('draws rain when it rains, and takes it away',()=>{
    set('rain');weather.update({x:0,y:1,z:0},1e6);expect(scene.getMeshByName('weather-rain')).not.toBeNull();
    set('day');expect(scene.getMeshByName('weather-rain')).toBeNull();
  });
});

it('the sky is behind the ground however far that is seen: nothing drawn later is hidden by it',()=>{
  // (The ground gives way in depth to what lies on it; far off it came to lie behind the dome, and Gairloch's houses stood on a white strip.)
  const scene=new Scene(new NullEngine()),sky=buildSky(scene);
  expect(sky.material!.disableDepthWrite).toBe(true);
});
