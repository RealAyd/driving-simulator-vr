import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Vec2} from '../../src/contracts';
import {useVehicleSet} from '../../src/assets/carSpecs';
import {centralReservations} from '../../src/world/dualCarriageway';
import {closeRoadEnds} from '../../src/world/roadEnds';
import {choosePassing} from '../../src/world/roadBridges';
import {pointAtAlong,sampleRoad,surfaceAt} from '../../src/world/roadGeometry';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {settleSpawn} from '../../src/world/settleSpawn';
import {oneStopLine} from '../../src/world/signalLines';
import {layoutTownscape} from '../../src/world/townscape';

/** Free-drive centres where something solid stood in the road or across a pavement. tools/centres/lay_out.mjs --solid looks at all of them. */
const node=(m:string)=>import(/* @vite-ignore */ m);
async function centre(name:string):Promise<Location>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  return parseLocation(JSON.parse(gunzipSync(readFileSync(`public/centres/${name}.json.gz`)).toString()).location);
}
async function laidOut(name:string){
  useVehicleSet('traffic');
  const l=await centre(name);
  choosePassing(l);prepareRoundabouts(l);centralReservations(l);oneStopLine(l);closeRoadEnds(l);settleSpawn(l);
  return {l,layout:layoutTownscape(l)!};
}
/** Places along a wall, its ends too. */
const along=(a:Vec2,b:Vec2):Vec2[]=>{const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.5));return Array.from({length:n+1},(_,k)=>({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n}))};

describe('nothing solid stands in the road or across a pavement',()=>{
  it('no front garden wall runs across a side road (Melton Mowbray, Jarvis Drive)',async()=>{
    const {l,layout}=await laidOut('melton-mowbray'),near=layout.strips.filter(s=>Math.hypot((s.a.x+s.b.x)/2+292,(s.a.z+s.b.z)/2+284)<25);
    expect(near.length).toBeGreaterThan(0);
    expect(near.flatMap(s=>along(s.a,s.b)).filter(p=>surfaceAt(l,p.x,p.z)?.kind==='carriageway')).toEqual([]);
  },60_000);

  it('no part of a container is on a road (Hinckley, by the mini-roundabout)',async()=>{
    const {l,layout}=await laidOut('hinckley'),boxes=layout.colliders.filter(c=>c.id.startsWith('container-'));
    expect(boxes.length).toBeGreaterThan(0);
    for(const {position:c,headingDeg,size} of boxes){
      const h=headingDeg*Math.PI/180;
      for(const a of [-1,-.5,0,.5,1])for(const b of [-1,0,1]){
        const f=a*size.depth/2,r=b*size.width/2;
        expect(surfaceAt(l,c.x+Math.sin(h)*f+Math.cos(h)*r,c.z-Math.cos(h)*f+Math.sin(h)*r)?.kind).not.toBe('carriageway');
      }
    }
  },60_000);

  it('no garden wall of the map cuts across a pavement (Crawley)',async()=>{
    const {l,layout}=await laidOut('crawley'),across=layout.strips.filter(s=>!s.rail).filter(s=>{
      const len=Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z),u={x:(s.b.x-s.a.x)/len,z:(s.b.z-s.a.z)/len};
      return along(s.a,s.b).filter(p=>{
        const on=surfaceAt(l,p.x,p.z),road=on?.kind==='pavement'&&l.roads.find(r=>r.id===on.roadId);
        if(!road)return false;
        const {direction:d}=sampleRoad(road,p.x,p.z);
        return Math.abs(d.x*u.x+d.z*u.z)<.7;
      }).length>=3;
    });
    expect(across).toEqual([]);
  },60_000);
});

it('a road whose last point the map has twice still has a way on past its end (Hereford, Grandstand Road)',async()=>{
  const road=(await centre('hereford')).roads.find(r=>r.id==='grandstand-road-219831549-0')!,[a,b]=[road.centreline.at(-2)!,road.centreline.at(-1)!];
  expect(a).toEqual(b);
  const end=sampleRoad(road,b.x,b.z).along,p=pointAtAlong(road,end+1e-9),on=pointAtAlong(road,end+1);
  expect(p.x).toBeCloseTo(b.x,3);expect(p.z).toBeCloseTo(b.z,3);
  expect(Math.hypot(p.direction.x,p.direction.z)).toBeCloseTo(1,6);
  expect(Math.hypot(on.x-b.x,on.z-b.z)).toBeCloseTo(1,3);
});
