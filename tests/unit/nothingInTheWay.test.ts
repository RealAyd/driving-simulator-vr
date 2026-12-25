import {expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {pointAtAlong,sampleRoad} from '../../src/world/roadGeometry';

const node=(m:string)=>import(/* @vite-ignore */ m);
async function centre(name:string):Promise<Location>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  return parseLocation(JSON.parse(gunzipSync(readFileSync(`public/centres/${name}.json.gz`)).toString()).location);
}

it('a road whose last point the map has twice still has a way on past its end (Hereford, Grandstand Road)',async()=>{
  const road=(await centre('hereford')).roads.find(r=>r.id==='grandstand-road-219831549-0')!,[a,b]=[road.centreline.at(-2)!,road.centreline.at(-1)!];
  expect(a).toEqual(b);
  const end=sampleRoad(road,b.x,b.z).along,p=pointAtAlong(road,end+1e-9),on=pointAtAlong(road,end+1);
  expect(p.x).toBeCloseTo(b.x,3);expect(p.z).toBeCloseTo(b.z,3);
  expect(Math.hypot(p.direction.x,p.direction.z)).toBeCloseTo(1,6);
  expect(Math.hypot(on.x-b.x,on.z-b.z)).toBeCloseTo(1,3);
});
