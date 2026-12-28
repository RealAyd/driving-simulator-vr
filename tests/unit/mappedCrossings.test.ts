import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {pointAtAlong} from '../../src/world/roadGeometry';
import {addMappedCrossings} from '../../src/contracts/mappedCrossings';
import {oneStopLine} from '../../src/world/signalLines';

const node=(m:string):Promise<any>=>import(/* @vite-ignore */ m);
const raw=async(scene:string):Promise<Location>=>{
  const {readFileSync}=await node('node:fs'),{gunzipSync}=await node('node:zlib');
  return JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location;
};

describe('signal crossings the map has near the end of a piece of road',()=>{
  it.each([
    ['barry-route-1','signal-4381103549','ffordd-y-mileniwm-1105136225'],
    ['melton-mowbray-route-1','signal-3923436474','norman-way-220038101'],
  ])('%s: the half on the way out of the junction is there, in the junction\'s set, with no stop line of its own',async(scene,id,road)=>{
    const place=await raw(scene),stops=place.signals.reduce((n,g)=>n+g.stops.filter(s=>s.roadId===road).length,0);
    expect(place.crossings.some(c=>c.id===id)).toBe(false);
    const l=parseLocation(place);
    expect(l.crossings.filter(c=>c.id===id).map(c=>c.roadId)).toEqual([road]);
    expect(l.signals.filter(g=>g.crossings.includes(id)).map(g=>g.kind)).toEqual(['junction']);
    expect(l.signals.reduce((n,g)=>n+g.stops.filter(s=>s.roadId===road).length,0)).toBe(stops);
  });
  it.each([
    ['birmingham-garretts-green-route-1','signal-2397543671','meadway-95017822',1],
    ['gillingham-route-1','signal-1024590601','beechings-way-1342445324',2],
  ])('%s: one in mid-street has lights and a line before it, with those of the other half where there are any',async(scene,id,road,together)=>{
    const l=parseLocation(await raw(scene)),c=l.crossings.find(c=>c.id===id)!,sets=l.signals.filter(g=>g.crossings.includes(id));
    expect(sets).toHaveLength(1);
    expect(sets[0]!.stops).toHaveLength(together);
    const s=sets[0]!.stops.find(s=>s.roadId===road)!,way=l.roads.find(r=>r.id===road)!,a=pointAtAlong(way,s.along),b=pointAtAlong(way,c.along);
    expect(s.dir).toBe(1);
    expect(c.along-s.along).toBeGreaterThan(2);
    expect((b.x-a.x)*a.direction.x+(b.z-a.z)*a.direction.z).toBeGreaterThan(2);
  });
  const on=(l:Location,road:string)=>l.signals.flatMap(g=>g.stops.filter(s=>s.roadId===road).map(s=>s.along));
  it('no stop line is made up on the way out, where a wide junction looks like one still to come (Melton Mowbray 1, Norman Way)',async()=>{
    const l=parseLocation(await raw('melton-mowbray-route-1')),c=l.crossings.find(c=>c.id==='signal-3923436474')!;
    oneStopLine(l);
    expect(on(l,c.roadId)).toEqual([]);
    const without=parseLocation(await raw('melton-mowbray-route-1'));
    delete without.crossings.find(o=>o.id===c.id)!.out;
    oneStopLine(without);
    expect(on(without,c.roadId)).toHaveLength(1);
  });
  it.each([
    ['tottenham-route-1','signal-8274235894'],
    ['wanstead-london-route-1','signal-2751086031'],
  ])('%s: one at a junction whose lights stand further off, or are put there from the map, is in their set and gets no line more',async(scene,id)=>{
    const l=parseLocation(await raw(scene)),sets=l.signals.filter(g=>g.crossings.includes(id)),road=l.crossings.find(c=>c.id===id)!.roadId;
    expect(sets.map(g=>g.kind)).toEqual(['junction']);
    const before=on(l,road).length;
    oneStopLine(l);
    expect(l.signals.filter(g=>g.crossings.includes(id))).toHaveLength(1);
    expect(on(l,road).length).toBeLessThanOrEqual(before);
  });
  it('is never there twice',async()=>{
    const once=parseLocation(await raw('gillingham-route-1')),twice=parseLocation(structuredClone(once));
    expect(twice.crossings.length).toBe(once.crossings.length);
    expect(twice.signals.map(g=>g.stops.length)).toEqual(once.signals.map(g=>g.stops.length));
  });
});

describe('more than one on a road',()=>{
  it('each is put where the road is as long as the map had it',async()=>{
    const {default:mapped}=await import('../../content/crossings.json'),two=Object.entries(mapped).find(([,v])=>Array.isArray(v)&&v.length>1);
    expect(two).toBeDefined();
    const [road,list]=two! as unknown as [string,Array<{node:number;along:number;long:number}>];
    const place=await raw('barry-route-1');
    // (Another place may have the road cut shorter: only those written for that length.)
    for(const long of new Set(list.map(c=>c.long))){
      place.roads=[{...place.roads[0]!,id:road,oneway:false,centreline:[{x:0,z:0},{x:long,z:0}]}];place.crossings=[];place.signals=[];
      expect(addMappedCrossings(place).crossings.map(c=>[c.id,c.along])).toEqual(list.filter(c=>Math.abs(c.long-long)<=.6).map(c=>[`signal-${c.node}`,c.along]));
    }
  });
});
