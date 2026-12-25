import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {giveWayWhereWaited,unlinedEntries,waitsOf,wrongLines} from '../../src/decision/giveWay';
import {ALL_ROUTES} from '../../src/decision/routes';
import {roadLines} from '../../src/decision/stopLines';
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
  for(const [id,own,main] of [['kettering-2','Pytchley Lane','Pytchley Road'],['norris-green-liverpool-1','Parthenon Drive','Townsend Avenue'],['mallaig-1','Loch Nevis Terrace','Mallaigvaig Road'],
    ['west-wickham-london-2','Rose Walk','Glebe Way'],['bedford-2','Warwick Avenue','Shakespeare Road'],['brentwood-1','King Edward Road','Kings Road']] as const)
    it(`${id}: a line at the end of ${own}, none on ${main} there`,async()=>{
      const route=ALL_ROUTES.find(r=>r.id===id)!,routes=ALL_ROUTES.filter(r=>r.scene===route.scene),l=await place(route.scene);
      const was=wrongLines(l,waitsOf(l,routes)).find(w=>w.route===id&&l.roads.find(r=>r.id===w.own.road)!.name===own)!;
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
  // On to a roundabout by a last piece a few metres long, and on to a mini-roundabout the map ends the road short of.
  for(const [id,challenge] of [['barnstaple-1','rolle-roundabout'],['medway-ambley-road-1','sovereign-roundabout'],['lochgilphead-1','a816-mini']] as const)
    it(`${id}: a line on to the roundabout where the car waits at one`,async()=>{
      const route=ALL_ROUTES.find(r=>r.id===id)!,routes=ALL_ROUTES.filter(r=>r.scene===route.scene),l=await place(route.scene);
      const at=Object.values(route.challenges.find(c=>c.id===challenge)!.place).find(p=>p.pause.kind==='stop')!.pause.at;
      const near=()=>roadLines({...l}).filter(x=>(x.kind==='give-way'||x.kind==='mini')&&Math.hypot(x.at.x-at.x,x.at.z-at.z)<9).length;
      expect(unlinedEntries(l,routes)).toHaveLength(1);
      const before=near();
      giveWayWhereWaited(l,routes);
      expect(near()).toBe(before+1);
      expect(unlinedEntries(l,routes)).toEqual([]);
    });
  it('no line is made up at a crossroads where the map does not say which is the main road',async()=>{
    const l=await place('lochgilphead-route-1'),routes=ALL_ROUTES.filter(r=>r.id==='lochgilphead-1');
    const w=wrongLines(l,waitsOf(l,routes)).find(w=>w.across)!,own=l.roads.find(r=>r.id===w.own.road)!;
    // (The two halves of the main road have two names there: made no wider than the side road, nothing tells them apart.)
    for(const m of w.main)l.roads.find(r=>r.id===m.road)!.lanes=structuredClone(own.lanes);
    giveWayWhereWaited(l,routes);
    expect(l.giveWay?.some(g=>g.road===own.id)??false).toBe(false);
    expect(wrongLines(l,waitsOf(l,routes)).map(x=>x.challenge)).toEqual([w.challenge]);
  });
  it('a crossroads has the line on both sides, and a scene with nothing to settle is left alone',async()=>{
    const l=await place('lochgilphead-route-1');giveWayWhereWaited(l,ALL_ROUTES.filter(r=>r.id==='lochgilphead-1'));
    expect(l.giveWay!.filter(g=>g.to.length)).toHaveLength(2);
    const bare=await place('lochgilphead-route-1'),roads=bare.roads.map(r=>r.id);giveWayWhereWaited(bare,[]);
    expect(bare.giveWay).toBeUndefined();expect(bare.roads.map(r=>r.id)).toEqual(roads);
  });
});
