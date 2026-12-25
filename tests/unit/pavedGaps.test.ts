import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {pavedGaps,closePavedGaps,underPavements} from '../../src/world/pavedGaps';
import {insidePolygon} from '../../src/world/roadGeometry';

// A straight street north to south, 6 m wide with 2 m pavements: the back of the east one is at x = 5.
const street=(...areas:Location['areas']):Location=>parseLocation({schemaVersion:2,id:'street',name:'Street',fidelity:'representative',drivingSide:'left',description:'',
  sources:[],reviewStatus:'unreviewed',roads:[{id:'r',name:'Street',centreline:[{x:0,z:40},{x:0,z:-40}],lanes:{count:2,width:3},pavementWidth:2}],areas,spawn:{position:{x:-1.5,z:30},headingDeg:0,roadId:'r'}});
const paved=(...polygon:Array<[number,number]>):Location['areas'][number]=>({kind:'paved',polygon:polygon.map(([x,z])=>({x,z}))});
const at=(l:Location,x:number,z:number)=>l.areas.some(a=>insidePolygon({x,z},a.polygon));

describe('wedges of grass in the middle of paving',()=>{
  it('one between a pavement and a forecourt with a corner cut off is closed, with the forecourt\'s own paving',()=>{
    // (The forecourt comes up to the pavement either side of a notch 1.5 m deep and 3 m long.)
    const l=street(paved([5,20],[20,20],[20,-20],[5,-20],[5,-1.5],[6.5,0],[5,1.5]));
    expect(at(l,5.4,0)).toBe(false);
    const gaps=pavedGaps(l);
    expect(gaps).toHaveLength(1);expect(gaps[0]!.kind).toBe('paved');
    closePavedGaps(l);
    for(const z of [-1,-.5,0,.5,1])expect(at(l,5.2,z),`${z}`).toBe(true);
    expect(pavedGaps(l)).toEqual([]);
  });
  it('a strip of grass that runs on beside the road is a verge: it stays',()=>{
    expect(pavedGaps(street(paved([5,20],[20,20],[20,-20],[5,-20],[5,-15],[6.5,-15],[6.5,15],[5,15])))).toEqual([]);
    expect(pavedGaps(street(paved([6.5,20],[20,20],[20,-20],[6.5,-20])))).toEqual([]);
  });
  it('a gap that opens on to grass stays, and so does grass the map draws there',()=>{
    expect(pavedGaps(street(paved([5,20],[20,20],[20,-3],[9,-3],[5,0])))).toEqual([]);
    const notch=paved([5,20],[20,20],[20,-20],[5,-20],[5,-1.5],[6.5,0],[5,1.5]);
    expect(pavedGaps(street(notch,{kind:'grass',polygon:[{x:4.9,z:-1.6},{x:6.6,z:-1.6},{x:6.6,z:1.6},{x:4.9,z:1.6}]}))).toEqual([]);
  });
});

describe('paving that meets a pavement',()=>{
  it('goes on under it, coloured as the area it belongs to; not where it meets grass',()=>{
    const l=street(paved([5,20],[20,20],[20,-20],[5,-20])),strips=underPavements(l);
    expect(strips.length).toBeGreaterThan(0);
    closePavedGaps(l);
    for(const z of [-19,-5,0,7,19]){
      expect(at(l,4.5,z),`${z}`).toBe(true);
      // (Never as far as the kerb, nor out over the grass behind.)
      expect(at(l,4,z),`${z}`).toBe(false);expect(at(l,20.3,z),`${z}`).toBe(false);
    }
    for(const s of strips)expect(s.like).toEqual({x:5,z:20});
  });
  it('stops where the pavement does, to within a hand: not a metre short, and not out on the grass past it',()=>{
    // (The street ends at z = -40, its pavement round the end: .2 m in from its back that is z = -41.4. The forecourt runs on.)
    const l=street(paved([5,20.4],[20,20.4],[20,-60.3],[5,-60.3]));
    closePavedGaps(l);
    expect(at(l,4.5,-41.1)).toBe(true);
    for(const z of [-41.7,-42.5,-50])expect(at(l,4.5,z),`${z}`).toBe(false);
  });
});
