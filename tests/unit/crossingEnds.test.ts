import {expect,it} from 'vitest';
import {parseLocation,type Location,type Vec2} from '../../src/contracts';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {centralReservations} from '../../src/world/dualCarriageway';
import {crossingEnds} from '../../src/world/crossingEnds';
import {RoadGround} from '../../src/world/roadGround';
import {layoutRoundabouts} from '../../src/world/roundaboutLayout';
import {ISLAND_KERB,insidePolygon,onRoad,surfaceAt} from '../../src/world/roadGeometry';
import {trafficIslandAt} from '../../src/world/trafficIslands';

const node=(m:string)=>import(/* @vite-ignore */ m);
async function place(scene:string):Promise<Location>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location) as Location;
  prepareRoundabouts(l);centralReservations(l);return l;
}
const middle=(r:readonly Vec2[])=>({x:r.reduce((n,p)=>n+p.x,0)/r.length,z:r.reduce((n,p)=>n+p.z,0)/r.length});

it('the way over a dual carriageway is paved in the middle, level with the road, and never over a road',async()=>{
  // (Raynesway in Derby, York Road in Leeds, the Kingsway in Swansea: people went over bare grass.)
  for(const [scene,id] of [['derby-alvaston-route-2','signal-33624038'],['leeds-old-fire-station-route-1','signal-3166461959'],['swansea-route-1','signal-7900431526'],
    // (And York Road again, with only grass beyond and another road's edge beside it.)
    ['leeds-old-fire-station-route-1','signal-3636734379']] as const){
    const l=await place(scene),end=crossingEnds(l).find(e=>e.id===id)!;
    expect(end,scene).toBeDefined();
    // (Grass to `surfaceAt`, by which people and cars go: nobody's way knows of the paving.)
    expect(surfaceAt(l,end.at.x,end.at.z),scene).toBeNull();
    const ground=new RoadGround(l),laid=ground.of(end.road).patches.filter(p=>p.part==='pavement'&&p.y<end.road.surfaceHeight+.05);
    expect(laid.some(p=>insidePolygon(end.at,p.ring)),scene).toBe(true);
    // (Nor does the raised grass of the reservation lie over it.)
    const over=l.roads.flatMap(r=>ground.of(r).patches).filter(p=>p.y>end.road.surfaceHeight+.05&&insidePolygon(end.at,p.ring));
    expect(over.map(p=>p.part),scene).toEqual([]);
    for(const p of laid){const m=middle(p.ring);expect(onRoad(l,m.x,m.z),`${scene} ${m.x},${m.z}`).toBe(false)}
  }
},60_000);

it('a crossing that comes on to a traffic island\'s grass is paved there, as high as the grass and in its place',async()=>{
  // (Right over it to the crossing on the other side in Chesterfield; a landing in Sheffield; one piece round two landings in St Helens; a way aside in Wolverhampton.)
  for(const [scene,id,way,joined] of [['chesterfield-route-2','signal-7529362066',1,true],['sheffield-middlewood-road-route-1','signal-4313778388',1,false],['st-helens-liverpool-routes','signal-1662586521',1,true],['wolverhampton-route-1','signal-1635409844',3,true]] as const){
    const l=await place(scene),end=crossingEnds(l).find(e=>e.id===id&&e.raised)!;
    expect(end,scene).toBeDefined();
    expect(Math.min(end.rings.length,3),scene).toBe(way);
    expect(!!end.to,scene).toBe(joined);
    // (People walk there at the height of the grass, and so do they now.)
    expect(surfaceAt(l,end.at.x,end.at.z)?.kind,scene).toBe('island');
    const ground=new RoadGround(l),laid=l.roads.flatMap(r=>ground.of(r).patches).filter(p=>Math.hypot(p.ring[0]!.x-end.at.x,p.ring[0]!.z-end.at.z)<40),high=(p:Vec2)=>laid.filter(q=>(q.part==='grass'||q.part==='pavement')&&insidePolygon(p,q.ring));
    let paved=0,grass=0,odd=0;
    for(let x=-9.93;x<10;x+=.47)for(let z=-9.91;z<10;z+=.47){
      const p={x:end.at.x+x,z:end.at.z+z},t=trafficIslandAt(l,p.x,p.z);
      if(t?.part!=='grass'||surfaceAt(l,p.x,p.z)?.kind!=='island'||![[.1,0],[-.1,0],[0,.1],[0,-.1]].every(([a,b])=>surfaceAt(l,p.x+a!,p.z+b!)?.kind==='island'))continue;
      // One thing on top everywhere: no hole, and no grass over the paving.
      const on=high(p),slab=crossingEnds(l).some(e=>e.rings.some(r=>insidePolygon(p,r)));
      if(on.length!==1||on[0]!.part!==(slab?'pavement':'grass')){odd++;continue}
      expect(on[0]!.y).toBeCloseTo(t.road.surfaceHeight+t.road.kerbHeight,3);
      if(slab)paved++;else grass++;
    }
    // (A place right on the line between two pieces may be in both, or in neither.)
    expect(odd,scene).toBeLessThanOrEqual((paved+grass)/200);
    expect(paved,scene).toBeGreaterThan(5);expect(grass,scene).toBeGreaterThan(5);
  }
},120_000);

it('so is one that comes on to a roundabout\'s own middle (Barnsley)',async()=>{
  const l=await place('barnsley-route-1'),end=crossingEnds(l).find(e=>e.id==='signal-11033532961'&&e.raised&&!trafficIslandAt(l,e.at.x,e.at.z))!;
  expect(end).toBeDefined();
  expect(surfaceAt(l,end.at.x,end.at.z)?.kind).toBe('island');
  const ground=new RoadGround(l),on=layoutRoundabouts(l).islands.flatMap(i=>ground.island(i,ISLAND_KERB).patches).filter(p=>insidePolygon(end.at,p.ring));
  expect(on.map(p=>p.part)).toEqual(['pavement']);
},60_000);
