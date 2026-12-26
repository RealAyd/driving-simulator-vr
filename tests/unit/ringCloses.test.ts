import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {routesWanted} from './routesWanted';
import {decisionPath} from '../../src/decision/plan';
import {behind,linesOn,STOP_BEHIND,Way,withStops} from '../../src/decision/stopLines';
import {placeRoutePoints} from '../../src/decision/routePoints';
import {junctionMouths} from '../../src/world/junctionControls';
import {roundaboutRings} from '../../src/world/roundabouts';

/** A small roundabout mapped as one road going round to its own start: a line was drawn across the circle where it closes, as near the
 * written stop as the real one, and the car stood at it, beside the island. */
it('has no line across a roundabout where its ring closes, and the car stands at the way on to it (Cardiff Llanishen 4, Morrisons)',async()=>{
  const written=routesWanted('cardiff-llanishen-4',undefined)[0]!,{place,keepClear}=await loadScene(written),rings=roundaboutRings(place);
  expect(rings.length).toBeGreaterThan(0);
  expect(junctionMouths(place).filter(m=>m.edge?.length!==0&&rings.some(g=>g.roads.has(m.road))).map(m=>m.id)).toEqual([]);
  const path=decisionPath(place,written,keepClear)!,way=new Way(path),route=withStops(place,written,path),at=placeRoutePoints(route,path);
  const c=route.challenges.find(c=>c.id==='morrisons-roundabout')!,entry=linesOn(place,way).find(l=>l.line.id==='mouth-t-glas-road-4968831-end')!;
  for(const st of c.stages)expect(behind(way,at.get(c.place[st.id]!.pause.at)!,entry.line),st.id).toBeCloseTo(STOP_BEHIND,1);
},60_000);
