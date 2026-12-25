import {describe,expect,it} from 'vitest';
import {decisionPath} from '../../src/decision/plan';
import {placeRoutePoints} from '../../src/decision/routePoints';
import {loadScene} from './decisionDrive';
import {routesWanted} from './routesWanted';

/**
 * The place a route gives for a question is on the way the car drives (tools/centres/markers.mjs, over every route). When the
 * car's way has been moved: node tools/centres/markers.mjs all --write, then npm run sets.
 */
describe('where a question is marked',()=>{
  for(const id of ['aylesbury-2','burton-on-trent-2'])it(`${id}: within a metre of the car's way`,async()=>{
    const [route]=routesWanted(id),{place,keepClear}=await loadScene(route!),path=decisionPath(place,route!,keepClear)!,points=placeRoutePoints(route!,path);
    const at=(s:number)=>{let run=0;for(let i=1;i<path.length;i++){const a=path[i-1]!,b=path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);if(l&&run+l>=s){const t=(s-run)/l;return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}}run+=l}return path.at(-1)!};
    const off=route!.challenges.flatMap(c=>c.stages.flatMap(st=>{const p=c.place[st.id]!.pause.at,q=at(points.get(p)!),d=Math.hypot(p.x-q.x,p.z-q.z);return d>1.05?[`${c.id}/${st.id}: ${d.toFixed(1)} m`]:[]}));
    expect(off).toEqual([]);
  },60_000);
});
