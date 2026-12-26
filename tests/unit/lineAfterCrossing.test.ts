import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {routesWanted} from './routesWanted';
import {decisionPath} from '../../src/decision/plan';
import {behind,linesOn,STOP_BEHIND,Way,withStops} from '../../src/decision/stopLines';
import {placeRoutePoints} from '../../src/decision/routePoints';

/** Lights 12 m before a roundabout are its crossing's: nobody going round is stopped by them. The way on to it had no line for them. */
it('has a give way line on to a roundabout just past a crossing\'s lights, and the car waits at it (Loughborough 1, Forest Road)',async()=>{
  const written=routesWanted('loughborough-1',undefined)[0]!,{place,keepClear}=await loadScene(written),path=decisionPath(place,written,keepClear)!,way=new Way(path),route=withStops(place,written,path),at=placeRoutePoints(route,path);
  const line=linesOn(place,way).find(l=>l.line.id==='mouth-epinal-way-692161949-end');
  expect(line).toBeDefined();
  const c=route.challenges.find(c=>c.id==='forest-roundabout')!;
  for(const st of c.stages)expect(behind(way,at.get(c.place[st.id]!.pause.at)!,line!.line),st.id).toBeCloseTo(STOP_BEHIND,1);
},60_000);
