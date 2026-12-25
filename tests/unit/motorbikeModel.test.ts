import {expect,it} from 'vitest';
import {Traffic} from '../../src/actors/traffic';

const node=(m:string)=>import(/* @vite-ignore */ m);
const {readFileSync}=await node('node:fs');
/** The motorbike's file (one mesh: places, normals, colours, faces), as tools/assets/build-motorbike.py writes it. */
const file=readFileSync('public/assets/models/road-users/uk-motorbike-rider.glb');
const jsonLength=file.readUInt32LE(12),gltf=JSON.parse(file.subarray(20,20+jsonLength).toString()),bin=file.subarray(28+jsonLength);
const {accessors,bufferViews}=gltf,[place,,colour,faces]=accessors;
const points=Array.from({length:place.count},(_,i)=>{
  const p=bufferViews[0].byteOffset+i*12,c=bufferViews[2].byteOffset+i*4;
  return {x:bin.readFloatLE(p),y:bin.readFloatLE(p+4),z:bin.readFloatLE(p+8),r:bin[c]!,g:bin[c+1]!,b:bin[c+2]!};
});

it('the motorbike fits the box traffic drives it in, stands on the ground, and a rider sits on it at a person\'s height',()=>{
  const {halfLength,halfWidth}=Traffic.motorbikeSize;
  expect(place.max[2]-place.min[2]).toBeCloseTo(2*halfLength,2);
  expect(Math.max(place.max[0],-place.min[0])).toBeLessThanOrEqual(halfWidth);
  expect(Math.abs(place.min[1])).toBeLessThan(.01);
  expect(place.max[1]).toBeGreaterThan(1.6);
  expect(place.max[1]).toBeLessThan(1.85);
});

it('forward is -z: the lamp in front, the yellow plate behind; and it is light enough for a phone',()=>{
  const lamp=points.filter(p=>p.r>250&&p.g>240&&p.b>210&&p.b<230),plate=points.filter(p=>p.r>230&&p.g>180&&p.b<40);
  expect(lamp.length).toBeGreaterThan(0);expect(plate.length).toBeGreaterThan(0);
  expect(Math.max(...lamp.map(p=>p.z))).toBeLessThan(-.4);
  expect(Math.min(...plate.map(p=>p.z))).toBeGreaterThan(.8);
  expect(faces.count/3).toBeLessThan(6000);
  expect(file.length).toBeLessThan(100_000);
  expect(colour.count).toBe(place.count);
});
