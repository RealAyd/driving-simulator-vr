import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {junctionMouths} from '../../src/world/junctionControls';
import {layoutSignage,type SignPanel} from '../../src/world/signage';
import {layoutStreetscape} from '../../src/world/streetscape';
import goodmayesJson from '../../content/locations/goodmayes.json';
import brookStreetJson from '../../content/locations/brook-street-roundabout.json';

/** A GB location as mapped, with a school by a road and a give way sign mapped at one mouth, in a country. */
function place(json:unknown,country?:'gb'|'ie'):Location{
  const location=parseLocation({...(json as object),...(country?{country}:{})});
  const m=junctionMouths(location).find(m=>!m.road.oneway&&m.road.name);
  if(m){const road=location.roads.find(r=>r.id===m.road.id)!;road.ends={...road.ends,[m.atEnd?'end':'start']:'give-way'}}
  const road=location.roads.find(r=>r.name&&r.centreline.length>=2&&Math.hypot(r.centreline[1]!.x-r.centreline[0]!.x,r.centreline[1]!.z-r.centreline[0]!.z)>1)!;
  const a=road.centreline[0]!,b=road.centreline[1]!,l=Math.hypot(b.x-a.x,b.z-a.z),d={x:(b.x-a.x)/l,z:(b.z-a.z)/l};
  const c={x:a.x+d.x*Math.min(l/2,40)+d.z*14,z:a.z+d.z*Math.min(l/2,40)-d.x*14};
  location.buildings.push({...location.buildings[0]!,id:'test-school',use:'school',
    footprint:[{x:c.x-6,z:c.z-6},{x:c.x+6,z:c.z-6},{x:c.x+6,z:c.z+6},{x:c.x-6,z:c.z+6}]});
  return location;
}
const panels=(l:Location)=>layoutSignage(l,layoutStreetscape(l)).panels;
const of=(ps:SignPanel[],kind:string)=>ps.filter(p=>p.face.kind===kind);

describe.each([['goodmayes',goodmayesJson],['brook-street-roundabout',brookStreetJson]])('sign set by country (%s)',(_name,json)=>{
  const gb=panels(place(json)),ie=panels(place(json,'ie'));

  it('Great Britain: no face carries a set, warnings are triangles, with or without a country',()=>{
    expect(panels(place(json,'gb'))).toEqual(gb);
    for(const p of gb){
      expect('set' in p.face,p.id).toBe(false);
      expect(p.shape,p.id).not.toBe('diamond');
    }
    for(const p of of(gb,'speed-limit'))expect(p.face).toMatchObject({units:'mph'});
  });

  it('Ireland: the same signs stand in the same places',()=>{
    expect(ie.map(p=>p.id)).toEqual(gb.map(p=>p.id));
    ie.forEach((p,i)=>{expect(p.x).toBeCloseTo(gb[i]!.x,6);expect(p.z).toBeCloseTo(gb[i]!.z,6)});
  });

  it('Ireland: speed limits in km/h with the unit on the face',()=>{
    const limits=of(ie,'speed-limit');
    expect(limits.length).toBe(of(gb,'speed-limit').length);
    for(const p of limits)expect(p.face).toMatchObject({units:'kmh',set:'ie'});
  });

  it('Ireland: warnings are yellow diamonds, the give way sign reads YIELD, STOP stays an octagon',()=>{
    for(const kind of ['school','roundabout-ahead']){
      expect(of(ie,kind).length,kind).toBe(of(gb,kind).length);
      for(const p of of(ie,kind)){expect(p.shape,p.id).toBe('diamond');expect(p.face).toMatchObject({set:'ie'})}
      for(const p of of(gb,kind))expect(p.shape,p.id).toBe('triangle-up');
    }
    for(const p of of(ie,'give-way')){expect(p.shape).toBe('triangle-down');expect(p.face).toEqual({kind:'give-way',set:'ie',wording:'YIELD'})}
    for(const p of of(ie,'chevrons'))expect(p.face).toEqual({kind:'chevrons',set:'ie'});
    for(const p of of(ie,'stop'))expect(p.shape).toBe('octagon');
    // Something of each kind is on show across the two places.
    expect(of(ie,'give-way').length+of(ie,'school').length).toBeGreaterThan(0);
  });
});

describe('sign set coverage',()=>{
  it('the roundabout has its warning and chevrons; Goodmayes has limit changes',()=>{
    const brook=panels(place(brookStreetJson,'ie')),good=panels(place(goodmayesJson,'ie'));
    expect(of(brook,'roundabout-ahead').length).toBeGreaterThan(0);
    expect(of(brook,'chevrons').length).toBeGreaterThan(0);
    expect(of(good,'speed-limit').length+of(brook,'speed-limit').length).toBeGreaterThan(0);
  });
});
