import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';

/**
 * The end of a road split round an island: on along the road, never round the nose of the island into its other half. Where the two
 * halves have different names (the A217 and Reigate Avenue, Morden) cars did go round, over 3 m to the side from one step to the next.
 */
type Way={road:{id:string};dir:1|-1};
const from=async(route:string,road:string)=>{
  const {place,kerb}=await loadScene(ALL_ROUTES.find(r=>r.id===route)!);
  const traffic=new Traffic(place,{count:0,buses:0,cycles:0,busStops:[],parked:kerb,learner:()=>({pose:{position:{x:0,y:0,z:0},heading:0},speed:0}),seed:1});
  const inside=traffic as unknown as {rand():number;location:{roads:Array<{id:string}>};legOf(r:unknown,dir:1,at:undefined,kind:string):unknown;waysOn(leg:unknown,kind:string):Way[]};
  const leg=inside.legOf(inside.location.roads.find(r=>r.id===road)!,1,undefined,'car'),rand=inside.rand.bind(inside);
  // (Chance has no part in it: the traffic of a place with no such road is as it was.)
  let chances=0;inside.rand=()=>{chances++;return rand()};
  const ways=inside.waysOn(leg,'car').map(w=>w.road.id);
  return {ways,chances};
};
it('off one half of a split road, on along the road and not back by the other half, whatever each is called',async()=>{
  expect(await from('morden-london-1','a217-1482610145')).toEqual({ways:['reigate-avenue-1482610143'],chances:0});
});
// (Chelmsford, Rectory Lane: west, a few metres north, and back east, each a piece of its own in one junction. A bus came round there on the spot.)
it('not right round within a junction drawn in short pieces, where another way goes on',async()=>{
  expect(await from('chelmsford-2','chelmer-valley-road-897643332')).toEqual({ways:['chelmer-valley-road-897643334'],chances:0});
});
