import {expect,it} from 'vitest';
import {parseLocation,type Location,type Vec2} from '../../src/contracts';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {centralReservations} from '../../src/world/dualCarriageway';
import {crossingEnds} from '../../src/world/crossingEnds';
import {RoadGround} from '../../src/world/roadGround';
import {insidePolygon,onRoad,surfaceAt} from '../../src/world/roadGeometry';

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
