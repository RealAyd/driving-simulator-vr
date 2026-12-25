import {expect,it} from 'vitest';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {withStops} from '../../src/decision/stopLines';
import {surfaceAt} from '../../src/world/roadGeometry';
import {loadScene} from './decisionDrive';

// "Someone was stepping off the kerb": they stood 4 to 5 m back from it, one of them behind a fence (src/decision/onFootAt.ts).
it.each([['inverness-longman-drive-1','longman-pedestrian'],['inverness-longman-drive-1','henderson-pedestrian'],['macclesfield-1','hibel-crossing']])('%s, %s: whoever is stepping off the kerb has just left it',async(id,scenario)=>{
  const written=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(written);
  const app=withStops(place,written,decisionPath(place,written,keepClear)),find=(r:typeof written)=>r.challenges.find(c=>c.id===scenario)!.place.approach!;
  const at=find(app).when!.at,was=find(written).when!.at,on=(p:{x:number;z:number})=>surfaceAt(place,p.x,p.z)?.kind;
  // (A step out in the road, further along their way than where the route has them.)
  expect(on(at)).toBe('carriageway');
  expect(Array.from({length:16},(_,k)=>k*Math.PI/8).some(t=>on({x:at.x+2*Math.cos(t),z:at.z+2*Math.sin(t)})!=='carriageway')).toBe(true);
  expect(Math.hypot(at.x-was.x,at.z-was.z)).toBeGreaterThan(3);
},120_000);
