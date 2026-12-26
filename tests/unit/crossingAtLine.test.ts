import {expect,it} from 'vitest';
import {decisionPath} from '../../src/decision/plan';
import {asked} from '../../src/decision/plainGreen';
import {withPassedTraffic} from '../../src/decision/passing';
import {withStops} from '../../src/decision/stopLines';
import {CHELMSFORD_ROUTE_1} from '../../src/decision/routes/chelmsfordRoute1';
import {drive,loadScene} from './decisionDrive';

it('stands up to its line, not 7 m short of someone crossing beyond it: every question at Cromar Way comes',async()=>{
  const {place,keepClear}=await loadScene(CHELMSFORD_ROUTE_1),path=decisionPath(place,CHELMSFORD_ROUTE_1,keepClear);
  const route=withPassedTraffic(withStops(place,CHELMSFORD_ROUTE_1,path),()=>1,path),first=route.challenges[0]!;
  const run=await drive({},0,0,undefined,{...route,challenges:[first]});
  expect(run.pauses).toHaveLength(asked(first).length);
},300_000);
