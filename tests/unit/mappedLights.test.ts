import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {addMappedLights} from '../../src/contracts/mappedLights';
import {locationFromMap} from '../../src/generator/area';
import {pointAtAlong} from '../../src/world/roadGeometry';

const node=(m:string):Promise<any>=>import(/* @vite-ignore */ m);
const raw=async(scene:string):Promise<Location>=>{
  const {readFileSync}=await node('node:fs'),{gunzipSync}=await node('node:zlib');
  return JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location;
};
/** The stops of a place's lights within 2 m of a point, for traffic going that way. */
const lit=(l:Location,x:number,z:number)=>l.signals.flatMap(g=>g.stops.filter(s=>{
  const road=l.roads.find(r=>r.id===s.roadId),p=road&&pointAtAlong(road,s.along);return p&&Math.hypot(p.x-x,p.z-z)<2}).map(s=>({road:s.roadId,dir:s.dir,set:g})));

describe('lights the map has where a road is split in two',()=>{
  it.each([
    ['preston-route-2','riversway-512689918',-12.5,-41.4,1],
    ['preston-route-2','watery-lane-1308675996',24,-28.5,1],
    ['boston-route-1','south-square-1225531509',474.9,-518.8,1],
    ['grantham-somerby-route-3','springfield-road-388298195',151.4,279.4,-1],
  ])('%s: %s has its own',async(scene,road,x,z,dir)=>{
    const place=await raw(scene);
    expect(lit(place,x,z).some(s=>s.road===road)).toBe(false);
    expect(lit(parseLocation(place),x,z).filter(s=>s.road===road).map(s=>s.dir)).toEqual([dir]);
  });
  it('joins the set beside it, or is one of its own, and is never there twice',async()=>{
    const boston=parseLocation(await raw('boston-route-1')),again=parseLocation(structuredClone(boston));
    expect(lit(boston,474.9,-518.8)[0]!.set.stops.length).toBeGreaterThan(1);
    expect(again.signals.map(g=>g.stops.length)).toEqual(boston.signals.map(g=>g.stops.length));
    const grantham=parseLocation(await raw('grantham-somerby-route-3')),own=lit(grantham,151.4,279.4)[0]!.set;
    expect(own.id).toMatch(/^lights-\d+$/);
    expect(own.stops.every(s=>s.roadId.includes('springfield-road'))).toBe(true);
  });
  it('makes two sets for one junction one, so that they never let two streets go at once',async()=>{
    const place=await raw('durham-route-3'),before=place.signals.length,at=lit(parseLocation(place),1264.9,-1480.3)[0]!.set;
    expect(at.kind).toBe('junction');
    expect(at.stops.map(s=>s.roadId).sort()).toEqual(['church-street-head-4800919','quarryheads-lane-377494912','south-road-377392192','stockton-road-1340343228']);
    expect(place.signals.length).toBe(before);
  });
  it('leaves a crossing in mid-street its own lights, with others 30 m off for a road that is not for its junction',()=>{
    const road=(id:string,line:number[][],oneway=true)=>({id,name:'',speedLimitMph:30,oneway,centreline:line.map(([x,z])=>({x,z})),lanes:{count:1,width:3},surfaceHeight:0,pavementWidth:2,kerbHeight:.12,markings:{centre:'none',centreFrom:0,edges:false}});
    const place={signals:[{id:'signals-0',kind:'crossing',position:{x:30,z:0},stops:[{roadId:'side-10000001',along:50,dir:1,line:true}],crossings:['signal-1']}],
      roads:[road('riversway-512689918',[[-60,0],[0,0]]),road('riversway-1308675998',[[0,0],[60,0]]),road('side-10000001',[[30,-50],[30,50]])]} as unknown as Location;
    addMappedLights(place);
    expect(place.signals.map(g=>[g.kind,g.stops.length])).toEqual([['crossing',1],['crossing',1]]);
  });
  it('keeps one apart from the next junction\'s where a question holds those red: the car would never get past it (Trowbridge 1)',async()=>{
    const place=parseLocation(await raw('trowbridge-route-1')),own=lit(place,-58.5,139).find(s=>s.road==='longfield-road-1500300484')!.set;
    expect(own.stops.map(s=>s.roadId)).toEqual(['longfield-road-1500300484']);
    expect(lit(place,-68.4,101.7).some(s=>s.set===own)).toBe(false);
  });
  it('none on side roads that end on a road the light is for, in the middle of it (Maidstone 1, Hayle Road)',async()=>{
    const l=parseLocation(await raw('maidstone-route-1'));
    expect(l.signals.flatMap(g=>g.stops).filter(s=>/-(28354975|305618656)$/.test(s.roadId))).toEqual([]);
    expect(lit(l,-143.7,-344.4).map(s=>s.road)).toEqual(['hayle-road-28354960']);
  });
  it('leaves alone a road that does not go on there',async()=>{
    const place=await raw('preston-route-2');place.roads=place.roads.filter(r=>!r.id.endsWith('-1308675998'));
    for(const g of place.signals)g.stops=g.stops.filter(s=>place.roads.some(r=>r.id===s.roadId));
    expect(lit(parseLocation(place),-12.5,-41.4)).toEqual([]);
  });
});

describe('the area builder keeps them',()=>{
  const at=(x:number)=>`lat="51.5" lon="${x/111320/Math.cos(51.5*Math.PI/180)}"`;
  const stops=(direction:string|null,oneway:boolean,mid=0)=>{
    const tags=`<tag k="highway" v="primary"/><tag k="name" v="Mill Lane"/>${oneway?'<tag k="oneway" v="yes"/>':''}`;
    const xml=`<osm><node id="1" ${at(-90)}/><node id="2" ${at(mid)}><tag k="highway" v="traffic_signals"/>${direction?`<tag k="traffic_signals:direction" v="${direction}"/>`:''}</node><node id="3" ${at(90)}/>
      <way id="10001"><nd ref="1"/><nd ref="2"/>${tags}</way><way id="10002"><nd ref="2"/><nd ref="3"/>${tags}</way></osm>`;
    const l=locationFromMap({label:'Test',lat:51.5,lon:0},xml,180).location as Location;
    return l.signals.flatMap(g=>g.stops).map(s=>{const p=pointAtAlong(l.roads.find(r=>r.id===s.roadId)!,s.along);return [s.roadId.split('-').at(-1),s.dir,Math.round(p.x)]});
  };
  it('one that faces one way: on the piece that comes to it, just inside its end',()=>{
    expect(stops('forward',true)).toEqual([['10001',1,-1]]);
    expect(stops('forward',false)).toEqual([['10001',1,-1]]);
    expect(stops('backward',false)).toEqual([['10002',-1,1]]);
  });
  it('one that says no way, on a piece too short for a line 10 m back: at its end',()=>{
    expect(stops(null,true,-82)).toEqual([['10001',1,-83]]);
    expect(stops(null,true)).toEqual([['10001',1,-10]]);
  });
});
