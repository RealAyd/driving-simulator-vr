import {expect,it} from 'vitest';
import landmarks from '../../content/landmarks.json';
import roadLanes from '../../content/roadLanes.json';
import {parseLocation} from '../../src/contracts';
import {useVehicleSet} from '../../src/assets/carSpecs';
import {finishPlace} from '../../src/decision/finishPlace';
import {routeBlocks} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {layoutCrowd} from '../../src/world/crowd';
import {rightBuildings,type Landmarks} from '../../src/world/rightBuildings';
import {giveLanes} from '../../src/world/roadLanes';
import {settleSpawn} from '../../src/world/settleSpawn';
import {layoutSignage} from '../../src/world/signage';
import {layoutTownscape} from '../../src/world/townscape';

const node=(m:string)=>import(/* @vite-ignore */ m);
/**
 * How much there is to work out before a large set opens, which is most of the wait on a slow phone. Counted, not timed, so that it says
 * the same on every machine: how many distances (Math.hypot) are worked out, in millions. Each limit is about a fifth over what it takes.
 * Over one: something is asked of the whole town, or again and again, where what is near, or once, would do (spots.ts, `Boxes`).
 */
const MOST={finishing:8,streets:14,signs:3,people:3.4};
it('a large set is laid out without more sums than it needs',async()=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs'),scene='salisbury-route-1',routes=ALL_ROUTES.filter(r=>r.scene===scene);
  useVehicleSet('traffic');
  const place=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location),real=Math.hypot,took:Record<string,number>={};
  let sums=0;
  const count=<T>(what:string,work:()=>T):T=>{sums=0;const out=work();took[what]=sums/1e6;return out};
  Math.hypot=(...of:number[])=>{sums++;return real(...of)};
  try{
    count('finishing',()=>{
      rightBuildings(place,landmarks as unknown as Landmarks);giveLanes(place,roadLanes);place.blocks.push(...routeBlocks(routes[0]!));
      finishPlace(place,{scene,routes});settleSpawn(place);
    });
    const layout=count('streets',()=>layoutTownscape(place)),signs=count('signs',()=>layoutSignage(place,layout));
    count('people',()=>layoutCrowd(place,layout,signs));
  }finally{Math.hypot=real}
  for(const [what,most] of Object.entries(MOST)){
    expect(took[what],`millions of distances: ${what}`).toBeLessThan(most);
    // (And it is counted at all.)
    expect(took[what],what).toBeGreaterThan(most/3);
  }
},60_000);
