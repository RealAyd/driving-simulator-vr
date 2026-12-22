import {describe,expect,it} from 'vitest';
// (Node's modules, loaded so that the browser typecheck does not need their types.)
const node=(m:string)=>import(/* @vite-ignore */m);
const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
import {countryConfig,countryOf,parseLocation,roadLimitIn,roadLimitMps,kmhToMps} from '../../src/contracts';
import {TrafficSignals,type Aspect} from '../../src/world/trafficSignals';
import {layoutSignage} from '../../src/world/signage';
import {layoutStreetscape} from '../../src/world/streetscape';
import {placeLabel} from '../../src/world/placeLabel';

/** The first Irish scene: the streets round the Tallaght test centre (tools/scenes/build_scene.mjs … --country ie). */
const pack=JSON.parse(gunzipSync(readFileSync('public/scenes/ie-tallaght.json.gz')).toString());
const place=parseLocation(pack.location);

describe('the Tallaght scene (Ireland)',()=>{
  it('is an Irish location, pack and streets',()=>{
    expect(pack.country).toBe('ie');
    expect(countryOf(place)).toBe('ie');
    expect(countryConfig(countryOf(place)).units).toBe('kmh');
    expect(place.roads.length).toBeGreaterThan(30);
    expect(place.roads.some(r=>r.name==='Broomhill Road')).toBe(true);
  });

  it('reads its limits from the map in km/h, none in mph',()=>{
    const mapped=place.roads.filter(r=>r.speedLimitKmh);
    expect(mapped.length).toBeGreaterThan(place.roads.length*.8);
    for(const r of place.roads)expect(r.speedLimitMph,r.id).toBeUndefined();
    for(const r of mapped){
      expect([30,40,50,60,80,100],`${r.id}: ${r.speedLimitKmh}`).toContain(r.speedLimitKmh);
      expect(r.speedLimitSource,r.id).toMatch(/^OSM way \d+ maxspeed$/);
      expect(roadLimitMps(r)).toBeCloseTo(kmhToMps(r.speedLimitKmh!),9);
    }
    // More than one limit is mapped here (30 on the estates, 50 and 60 on the through roads).
    expect(new Set(mapped.map(r=>r.speedLimitKmh)).size).toBeGreaterThanOrEqual(2);
    const road=mapped.find(r=>r.name)!,mid=road.centreline[Math.floor(road.centreline.length/2)]!;
    const label=placeLabel(place,mid.x,mid.z);
    expect(label.units).toBe('kmh');
    if(label.road===road.name)expect(label.speedLimit).toBe(roadLimitIn(road,'kmh'));
  });

  it('classes its roads; the regional road has edge lines, the estates have none',()=>{
    for(const r of place.roads)expect(['local','regional','national'],r.id).toContain(r.roadClass);
    const regional=place.roads.filter(r=>r.roadClass==='regional');
    expect(regional.length).toBeGreaterThan(0);
    for(const r of place.roads)expect(r.markings.edges,r.id).toBe(r.roadClass!=='local');
  });

  it('has the Irish signs: km/h on the roundels, YIELD at the mapped give way signs, no GB faces',()=>{
    const panels=layoutSignage(place,layoutStreetscape(place)).panels;
    const limits=panels.filter(p=>p.face.kind==='speed-limit');
    expect(limits.length).toBeGreaterThan(0);
    for(const p of limits)expect(p.face).toMatchObject({units:'kmh',set:'ie'});
    const yields=panels.filter(p=>p.face.kind==='give-way');
    expect(yields.length).toBeGreaterThan(0);
    for(const p of yields)expect(p.face).toEqual({kind:'give-way',set:'ie',wording:'YIELD'});
    for(const p of panels){
      if(p.face.kind==='school'||p.face.kind==='roundabout-ahead'){expect(p.shape,p.id).toBe('diamond');expect(p.face).toMatchObject({set:'ie'})}
      expect(p.shape,p.id).not.toBe('triangle-up');
    }
  });

  it('runs its lights red, green, amber, with no red and amber',()=>{
    expect(place.signals.length).toBeGreaterThan(0);
    const signals=new TrafficSignals(place);
    const seen=new Map<string,Aspect[]>();
    for(let t=0;t<240;t+=.1){
      signals.fixedUpdate(.1);
      for(const s of signals.stops){const l=seen.get(s.id)??[];if(l.at(-1)!==s.state)l.push(s.state);seen.set(s.id,l)}
    }
    expect(seen.size).toBeGreaterThan(0);
    const order=['red','green','amber'];
    for(const [id,states] of seen){
      expect(states,id).not.toContain('red-amber');
      expect(states,id).toContain('green');
      for(let i=1;i<states.length;i++)expect(order.indexOf(states[i]!),`${id}: ${states.join(' ')}`).toBe((order.indexOf(states[i-1]!)+1)%3);
    }
  });
});
