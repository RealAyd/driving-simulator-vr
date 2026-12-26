import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {routesWanted} from './routesWanted';
import {decisionPath} from '../../src/decision/plan';
import {behind,linesOn,STOP_BEHIND,Way,withStops} from '../../src/decision/stopLines';
import {placeRoutePoints} from '../../src/decision/routePoints';

/** Someone crossed in front of the car on its way to the line, and it was asked about them there: once they are over, nothing keeps it
 * from its line. It stood back from where they had walked, 6 m short of the line it was said to be at. */
it.each([
  ['chelmsford-2','primrose-emerge',['line','clear']],
  // (Turning left just at a mini-roundabout, only its front goes over the line: it was taken to come to none, and stood 2.5 m short.)
  ['llanelli-1','goffa-mini',['approach','clear']]
] as const)('goes up to the line it is said to be at (%s, %s)',async(id,challenge,stages)=>{
  const written=routesWanted(id,undefined)[0]!,{place,keepClear}=await loadScene(written),path=decisionPath(place,written,keepClear)!,way=new Way(path),route=withStops(place,written,path),at=placeRoutePoints(route,path);
  const c=route.challenges.find(c=>c.id===challenge)!,lines=linesOn(place,way);
  for(const st of stages){
    const s=at.get(c.place[st]!.pause.at)!,next=lines.find(l=>l.s>s)!;
    expect(behind(way,s,next.line),st).toBeCloseTo(STOP_BEHIND,1);
  }
},60_000);
