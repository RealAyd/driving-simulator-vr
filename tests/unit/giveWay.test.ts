import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {giveWayWhereWaited,waitsOf,wrongLines} from '../../src/decision/giveWay';
import {ALL_ROUTES} from '../../src/decision/routes';
import {junctionMouths} from '../../src/world/junctionControls';
import {prepareRoundabouts} from '../../src/world/roundabouts';

const node=(m:string)=>import(/* @vite-ignore */ m);
async function place(scene:string){
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location);
  prepareRoundabouts(l);return l;
}
const lines=(l:Parameters<typeof junctionMouths>[0],name:string)=>junctionMouths(l).filter(m=>m.road.name===name);

describe('give way lines where scenarios wait (every route: tools/centres/give_way.mjs)',()=>{
  // The road the car comes out of; the road it waits for.
  for(const [id,own,main] of [['kettering-2','Pytchley Lane','Pytchley Road'],['pembroke-dock-3','Military Road','Ferry Road'],['southall-london-1','Mansell Road','Fermoy Road'],
    ['west-wickham-london-1','Rose Walk','Glebe Way'],['bedford-2','Warwick Avenue','Shakespeare Road'],['crieff-1','Commissioner Street','King Street']] as const)
    it(`${id}: a line at the end of ${own}, none on ${main} there`,async()=>{
      const route=ALL_ROUTES.find(r=>r.id===id)!,routes=ALL_ROUTES.filter(r=>r.scene===route.scene),l=await place(route.scene);
      const was=wrongLines(l,waitsOf(l,routes)).find(w=>w.route===id)!;
      expect(was.missing).toBe(true);
      const before=lines(l,own).length;
      giveWayWhereWaited(l,routes);
      expect(wrongLines(l,waitsOf(l,routes))).toEqual([]);
      expect(lines(l,own).length).toBeGreaterThan(before);
      const near=(m:ReturnType<typeof junctionMouths>[number])=>{const e=m.atEnd?m.road.centreline.at(-1)!:m.road.centreline[0]!;return Math.hypot(e.x-was.at.x,e.z-was.at.z)<1};
      expect(lines(l,main).filter(near)).toEqual([]);
      // (A sign only where the map has one: Kettering.)
      for(const m of junctionMouths(l).filter(m=>near(m)&&m.road.name===own))expect(m.signed).toBe(!!m.road.ends?.[m.atEnd?'end':'start']);
    });
  it('a crossroads has the line on both sides, and a scene with nothing to settle is left alone',async()=>{
    const l=await place('southall-london-route-1');giveWayWhereWaited(l,ALL_ROUTES.filter(r=>r.id==='southall-london-1'));
    expect(l.giveWay!.filter(g=>g.to.length)).toHaveLength(2);
    const bare=await place('southall-london-route-1'),roads=bare.roads.map(r=>r.id);giveWayWhereWaited(bare,[]);
    expect(bare.giveWay).toBeUndefined();expect(bare.roads.map(r=>r.id)).toEqual(roads);
  });
});
