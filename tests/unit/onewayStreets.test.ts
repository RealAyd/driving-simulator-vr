import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {buildCentre} from '../../src/generator/buildCentre';
import {Traffic} from '../../src/actors/traffic';
import {pointAtAlong} from '../../src/world/roadGeometry';
import {giveLanes} from '../../src/world/roadLanes';

const node=(m:string)=>import(/* @vite-ignore */ m);
const mapped=async(file:string):Promise<Location>=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  return parseLocation(JSON.parse(gunzipSync(readFileSync(`public/${file}.json.gz`)).toString()).location);
};
const road=(l:Location,id:string)=>l.roads.find(r=>r.id===id)!;

describe('a street the map has as one-way against the way it is drawn',()=>{
  it('is one-way, turned round (Newtown, Frankwell Street), and everyday cars go no other way along it',async()=>{
    const was=await mapped('scenes/newtown-route-1'),l=await mapped('scenes/newtown-route-1');giveLanes(l,null);
    const id='frankwell-street-266826645',a=road(was,id).centreline,r=road(l,id);
    expect(road(was,id).oneway).toBe(false);expect(r.oneway).toBe(true);expect(r.centreline).toEqual([...a].reverse());
    const t=new Traffic(l,{count:0,parked:[],learner:()=>({pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0})}) as unknown as {location:Location;waysAlong(r:unknown):number[]};
    expect(t.waysAlong(road(t.location,id))).toEqual([1]);
    // (Once only: opened again, it stays as it is.)
    giveLanes(l,null);expect(road(l,id).centreline).toEqual([...a].reverse());
  });
  it('has its crossings and lights where they were, and none for traffic that cannot come (Glasgow Shieldhall, Moss Road; Portsmouth, Northern Road)',async()=>{
    for(const [scene,ids] of [['glasgow-shieldhall-route-1',['417885425','475101399','475111169']],['portsmouth-route-1',['1211919313']]] as const){
      const was=await mapped(`scenes/${scene}`),l=await mapped(`scenes/${scene}`);giveLanes(l,null);
      const on=(id:string)=>ids.some(w=>id.endsWith(`-${w}`)),at=(l:Location,q:{roadId:string;along:number})=>{const p=pointAtAlong(road(l,q.roadId),q.along);return [Math.round(p.x*10)/10,Math.round(p.z*10)/10]};
      const crossings=(l:Location)=>l.crossings.filter(c=>on(c.roadId)).map(c=>[c.id,...at(l,c)]);
      expect(crossings(was).length).toBeGreaterThan(0);expect(crossings(l)).toEqual(crossings(was));
      const stops=(l:Location,dir:1|-1)=>l.signals.flatMap(g=>g.stops.filter(s=>on(s.roadId)&&s.dir===dir).map(s=>at(l,s)));
      expect(stops(l,1)).toEqual(stops(was,-1));expect(stops(l,-1)).toEqual([]);
    }
  });
  it('stays two-way where our map has its two halves as one road (Fort William 1, Carmichael Way), not in the free drive, which has both',async()=>{
    const set=await mapped('scenes/fort-william-route-1'),free=await mapped('centres/fort-william');giveLanes(set,null);giveLanes(free,null);
    expect(road(set,'carmichael-way-320722095').oneway).toBe(false);
    for(const id of ['carmichael-way-320722095','carmichael-way-91339247'])expect(road(free,id).oneway,id).toBe(true);
  });
  it('is made so by the generator (oneway=-1)',()=>{
    const at=(id:number,lat:number,lon:number,tags='')=>`<node id="${id}" lat="${lat}" lon="${lon}">${tags}</node>`;
    const xml=`<osm>${at(1,52,-1.002)}${at(2,52,-1)}${at(3,52,-.998)}${at(4,52.001,-1)}<way id="50001"><nd ref="1"/><nd ref="2"/><nd ref="3"/><tag k="highway" v="residential"/><tag k="name" v="Wide Street"/></way>`
      +`<way id="50002"><nd ref="2"/><nd ref="4"/><tag k="highway" v="residential"/><tag k="name" v="Back Street"/><tag k="oneway" v="-1"/></way></osm>`;
    const {location}=buildCentre({xml,id:'x',name:'X',lat:52,lon:-1,half:300} as Parameters<typeof buildCentre>[0]) as {location:{roads:Array<{id:string;oneway:boolean;centreline:Array<{x:number;z:number}>}>}};
    const r=location.roads.find(r=>r.id==='back-street-50002')!;
    expect(r.oneway).toBe(true);expect(r.centreline.at(-1)).toEqual({x:0,z:0});expect(Object.keys(r).filter(k=>k.startsWith('_'))).toEqual([]);
  });
});
