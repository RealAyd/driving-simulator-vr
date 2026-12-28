import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {centralReservations} from '../../src/world/dualCarriageway';
import {junctionMouths,mouthLine} from '../../src/world/junctionControls';
import {roadHalfWidth,sampleRoad} from '../../src/world/roadGeometry';
import {prepareRoundabouts} from '../../src/world/roundabouts';

const node=(m:string)=>import(/* @vite-ignore */ m);
async function place(file:string):Promise<Location>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/${file}.json.gz`)).toString()).location);
  prepareRoundabouts(l);centralReservations(l);return l;
}
const lined=(l:Location)=>new Map(junctionMouths(l).filter(m=>m.edge?.length!==0).map(m=>[m.id,m]));

describe('a side road that comes out on another just by where the map cuts that one gives way',()=>{
  it('Goodmayes, Holly Lane on to Goodmayes Lane: on its scenario map and in the free drive',async()=>{
    for(const file of ['scenes/goodmayes-london-route-1','centres/goodmayes-london']){
      const m=lined(await place(file)).get('mouth-holly-lane-673004856-end');
      expect(m?.kind,file).toBe('give-way');expect(m?.main.name,file).toBe('Goodmayes Lane');
    }
  });
  it('not where that one only starts there: a street that takes another name round a corner (Bletchley, Jemima Way); it does where that one goes on over a bridge (South Yardley, Yardley Road)',async()=>{
    expect(lined(await place('scenes/bletchley-route-1')).has('mouth-tiltman-lane-627877548-start')).toBe(false);
    expect(lined(await place('scenes/birmingham-south-yardley-route-1')).get('mouth-wynford-road-8009870-start')?.main.name).toBe('Yardley Road');
  });
  it('not the way out of a roundabout, whose traffic goes on (Folkestone, Bouverie Road West)',async()=>{
    for(const file of ['scenes/folkestone-route-1','centres/folkestone'])expect(lined(await place(file)).has('mouth-bouverie-road-west-1431674618-end'),file).toBe(false);
  });
  it('its line runs along the main road as that goes on past the cut, across nobody\'s way there (Stirling, Park Avenue)',async()=>{
    const l=await place('centres/stirling'),m=lined(l).get('mouth-park-avenue-106331560-end')!,line=mouthLine(m,0,1,0,40).flat();
    expect(line.length).toBeGreaterThan(2);expect(m.main2).toBeTruthy();
    for(const r of [m.main,m.main2!])for(const q of line)expect(sampleRoad(r,q.x,q.z).distance,r.name).toBeGreaterThan(roadHalfWidth(r)-.3);
  });
  it('none is painted on a lane one car wide for both ways, though its traffic gives way (Penzance, Abbey Slip)',async()=>{
    expect(junctionMouths(await place('scenes/penzance-route-1')).find(m=>m.id==='mouth-abbey-slip-43581089-start')?.edge).toEqual([]);
  });
  it('none beside a roundabout cut off by the edge of the map (Eastbourne, Lottbridge Drove)',async()=>{
    expect(lined(await place('centres/eastbourne')).has('mouth-lottbridge-drove-150275278-end')).toBe(false);
  });
  it('not where both are one street (a turning head, a bend), nor where the road it meets has lights there',async()=>{
    const l=await place('scenes/goodmayes-london-route-1'),id='mouth-holly-lane-673004856-end',main=lined(l).get(id)!.main,end=l.roads.find(r=>r.id==='holly-lane-673004856')!.centreline.at(-1)!;
    expect(lined({...l,roads:l.roads.map(r=>r.id==='holly-lane-673004856'?{...r,name:main.name!}:r)}).has(id)).toBe(false);
    const along=Math.hypot(end.x-main.centreline[0]!.x,end.z-main.centreline[0]!.z);
    expect(lined({...l,signals:[...l.signals,{...l.signals[0]!,id:'lights-by-holly-lane',crossings:[],position:end,stops:[{roadId:main.id,along,dir:1,line:true}]}]}).has(id)).toBe(false);
  });
});
