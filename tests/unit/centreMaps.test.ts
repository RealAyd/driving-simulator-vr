import {describe,expect,it} from 'vitest';
import {parseLocation,degToRad} from '../../src/contracts';
import {finishPlace} from '../../src/decision/finishPlace';
import {buildArea} from '../../src/generator/area';
import {MAPPED_CENTRES,centreMap} from '../../src/generator/centreMaps';
import {planMock} from '../../src/test/examiner';
import {RoadNetwork} from '../../src/test/route';
import {TEST_CENTRES,centreRequest} from '../../src/ui/areaSearch';
import {clearStart,standsClear} from '../../src/world/settleSpawn';
import {openFreeDrive} from './freeDrivePlace';
import {auditStart} from '../stress/freeDriveAudit';

// A mock test and a free drive at a centre whose own map is too small are on the map of one of its scenario sets
// (src/generator/centreMaps.ts; `node tools/centres/centre_maps.mjs` after changing one).
const node=(m:string)=>import(/* @vite-ignore */ m);
const files=async(missing='')=>{
  const {readFileSync,existsSync}=await node('node:fs');
  return (async(url:string)=>{
    const file=`public/${String(url).split('?')[0]!}`;
    return existsSync(file)&&!(missing&&file.includes(missing))?new Response(new Uint8Array(readFileSync(file))):new Response(null,{status:404});
  }) as unknown as typeof fetch;
};
const requestFor=(name:string)=>centreRequest(TEST_CENTRES.find(c=>c.name===name)!);
/** Every fourth, so that four can be looked at at once. */
const quarter=(k:number)=>MAPPED_CENTRES.filter((_,i)=>i%4===k);

describe('test centres driven on a bigger map',()=>{
  it('are on the list, each once with a scene there is, or only a start on their own map (Mallusk)',async()=>{
    const {existsSync}=await node('node:fs');
    for(const c of MAPPED_CENTRES){
      expect(TEST_CENTRES.some(t=>t.name===c),c).toBe(true);
      const {scene}=centreMap(c)!;if(scene)expect(existsSync(`public/scenes/${scene}.json.gz`),c).toBe(true);
    }
    expect(centreMap('Brentwood (London)')).toBeUndefined();
    expect(centreMap(undefined)).toBeUndefined();
  });
  for(const k of [0,1,2,3])it(`a whole mock test from a start that is clear and stays where it is kept (${k+1} of 4)`,async()=>{
    const fetcher=await files();
    for(const c of quarter(k)){
      const map=centreMap(c)!,{location:l,mockTest,onMap}=await buildArea({...requestFor(c),map},()=>{},fetcher);
      expect([onMap,l.id,l.name,l.placeName],c).toEqual([!!map.scene,mockTest.locationId,`${c} test centre`,c]);
      finishPlace(l,{passing:onMap});clearStart(l);
      const {position:{x,z},headingDeg,roadId}=l.spawn,heading=degToRad(headingDeg);
      expect([Math.hypot(x-map.start[0],z-map.start[1])<.1,roadId],c).toEqual([true,map.start[3]]);
      expect(standsClear(l,l.roads.find(r=>r.id===roadId)!,{position:{x,y:0,z},heading}),c).toBe(true);
      const net=new RoadNetwork(l),at=net.locate(x,z,heading)!;
      for(const seed of [1,2,3]){
        const way=planMock(net,at,2500,seed);
        expect(way.length,`${c} ${seed}`).toBeGreaterThanOrEqual(2000);
        expect(way.steps.length,`${c} ${seed}`).toBeGreaterThanOrEqual(5);
      }
    }
  },240_000);
  for(const k of [0,1,2,3])it(`the car stands in its lane, clear of junctions, posts and parked cars (${k+1} of 4)`,async()=>{
    for(const c of quarter(k))expect(auditStart(await openFreeDrive(c,centreMap(c))),c).toEqual([]);
  },240_000);
  it('with no scene, its own streets from the start kept for it, and the lessons from its own (Mallusk)',async()=>{
    const fetcher=await files(),map=centreMap('Mallusk')!,own=await buildArea(requestFor('Mallusk'),()=>{},fetcher),from=await buildArea({...requestFor('Mallusk'),map},()=>{},fetcher);
    expect([map.scene,from.onMap]).toEqual([undefined,false]);
    expect([from.location.spawn.position.x,from.location.spawn.position.z,from.location.spawn.headingDeg,from.location.spawn.roadId]).toEqual(map.start);
    expect({...from.location,spawn:null}).toEqual({...own.location,spawn:null});
    expect(own.location.spawn).not.toEqual(from.location.spawn);
  });
  it('has its own streets, start and all, where the bigger map does not come',async()=>{
    const own=await buildArea(requestFor('Chester'),()=>{},await files()),without=await buildArea({...requestFor('Chester'),map:centreMap('Chester')!},()=>{},await files('scenes/'));
    expect(without.onMap).toBe(false);
    expect(without.location).toEqual(own.location);
    expect(parseLocation(without.location).roads.length).toBeLessThan(100);
  });
});
