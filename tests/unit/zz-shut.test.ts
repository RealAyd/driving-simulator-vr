import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {loadScene} from './decisionDrive';
import {decisionPath} from '../../src/decision/plan';
import {passingRoads} from '../../src/world/passingRoads';
import {sampleRoad} from '../../src/world/roadGeometry';
const env=(globalThis as any).process.env;
it('x',async()=>{
  for(const id of env.IDS.split(',')){
    const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),shut=passingRoads(place);
    if(!shut.size){console.log(id,'none shut');continue}
    const path=decisionPath(place,route,keepClear)!,on=new Map<string,number>();
    for(const p of path){let best={d:9,id:''};for(const r of place.roads){if(r.centreline.length<2)continue;const s=sampleRoad(r,p.x,p.z);if(s.distance<best.d)best={d:s.distance,id:r.id}}if(shut.has(best.id))on.set(best.id,(on.get(best.id)??0)+1)}
    console.log(id,'shut',shut.size,'on the way:',[...on].map(([k,n])=>`${k} ${n} points (${place.roads.find(r=>r.id===k)?.name??''})`).join(', ')||'none');
  }
},600000);
