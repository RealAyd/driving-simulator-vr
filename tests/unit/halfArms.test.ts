import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {halfArms} from '../../src/world/roundabouts';

/**
 * The way in to a roundabout and the way out beside it, not said to be one way on the map (Worksop, Spinella Road). Traffic
 * drove both ways on each: a car and a bus went through each other there, and ten cars stood for good.
 */
const place=async(id:string)=>loadScene(ALL_ROUTES.find(r=>r.id===id)!);
const ARMS:Record<string,Record<string,1|-1>>={
  'worksop-2':{'unclassified-1284521709':1,'unclassified-1284521708':1},
  // (Its lines are drawn against the way they are driven.)
  'blackburn-with-darwen-1':{'ashwood-avenue-1348299689':-1,'ashwood-avenue-1348299687':-1},
  // (Two such arms on one ring.)
  'lerwick-1':{'north-loch-drive-837241324':1,'north-loch-drive-1139006766':-1,'north-lochside-1139006764':1,'north-lochside-1139006761':1},
  // (Every way in and out is one way on the map already.)
  'larne-1':{}
};
it.each(Object.entries(ARMS))('%s: the way in is on the left of the island, the way out on the right',async(id,ways)=>{
  expect(Object.fromEntries([...halfArms((await place(id)).place)].map(([r,dir])=>[r.id,dir]))).toEqual(ways);
});
it('traffic drives them one way each, for five minutes, and none stands there for good',async()=>{
  const {place:there,kerb}=await place('worksop-2'),learner={pose:{position:{x:470,y:0,z:540},heading:0},speed:0},ways=ARMS['worksop-2']!;
  for(const seed of [1]){
    const traffic=new Traffic(there,{count:30,buses:2,cycles:2,busStops:[],parked:kerb,learner:()=>learner,seed,range:300});
    const inside=traffic as unknown as {drivers:Array<{car:Traffic['cars'][number];leg:{road:{id:string}|null;dir:1|-1}}>};
    const against=new Set<string>(),stood=new Map<string,number>();let used=0,longest=0;
    for(let i=0;i<300*60;i++){
      traffic.fixedUpdate(1/60);
      for(const d of inside.drivers){
        const way=d.car.visible&&d.leg.road?ways[d.leg.road.id]:undefined;
        if(way===undefined){stood.set(d.car.id,0);continue}
        used++;if(d.leg.dir!==way)against.add(`${d.car.id} on ${d.leg.road!.id}`);
        const s=d.car.speed<.1?(stood.get(d.car.id)??0)+1/60:0;stood.set(d.car.id,s);longest=Math.max(longest,s);
      }
    }
    expect(used,'somebody drives them').toBeGreaterThan(600);
    expect([...against]).toEqual([]);
    expect(longest,`seed ${seed}`).toBeLessThan(60);
  }
},240_000);
