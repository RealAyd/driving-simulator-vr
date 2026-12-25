import {expect,it} from 'vitest';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {withStops} from '../../src/decision/stopLines';
import {roadHalfWidth,roadsNear,sampleRoad} from '../../src/world/roadGeometry';
import {loadScene} from './decisionDrive';

// Out past a car parked 9 to 12 m before the line, the learner's car was not back on its own side by it: it waited .4 to .9 m over the
// middle of the road. No car is parked there now. The others have none behind: turning right, it
// began to turn before it had stopped, at a line or, the last two, in the road.
it.each([['bury-manchester-1','kenyon-emerge'],['bedford-1','curlew-emerge'],['lairg-1','main-right'],
  ['tolworth-london-4','princes-emerge'],['belvedere-london-1','abbey-crescent-emerge'],['stafford-1','leave-test-centre'],
  ['bristol-avonmouth-1','merebank-right'],['yeovil-1','abbots-meade-right']])('%s, %s: the car waits on its own side of the road',async(id,scenario)=>{
  const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!;
  const at=Object.values(withStops(place,route,path).challenges.find(c=>c.id===scenario)!.place)[0]!.pause.at;
  const i=path.reduce((b,p,k)=>Math.hypot(p.x-at.x,p.z-at.z)<Math.hypot(path[b]!.x-at.x,path[b]!.z-at.z)?k:b,0),a=path[i-1]!,b=path[i+1]!;
  const [on]=roadsNear(place.roads,at.x,at.z).map(road=>({road,k:sampleRoad(road,at.x,at.z)})).filter(({road,k})=>k.distance<=roadHalfWidth(road)).sort((p,q)=>p.k.distance-q.k.distance);
  const way=Math.sign((b.x-a.x)*on!.k.direction.x+(b.z-a.z)*on!.k.direction.z);
  // (Half the car across is .875 m; from .1 m over_at_line.mjs counts it as over.)
  expect(way*on!.k.lateral+.875).toBeLessThan(.1);
},120_000);
