import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {HOME_GAP,layoutTownscape} from '../../src/world/townscape';
import {pavementWidthAt,roadHalfWidth,sampleRoad} from '../../src/world/roadGeometry';
import goodmayes from '../../content/locations/goodmayes.json';

// Homes face their street: the wall towards the nearest road is the front (front doors drawn on it, a garden before it),
// one per home; a corner house has one front, not two; walls that face no road (backs, sides) are never fronts.
describe('house fronts (Goodmayes)',()=>{
  const place=parseLocation(goodmayes),town=layoutTownscape(place)!.town!;
  /** Metres from a point to the back of the nearest pavement. */
  const toStreet=(x:number,z:number)=>Math.min(...place.roads.map(r=>{
    const s=sampleRoad(r,x,z);return s.distance-roadHalfWidth(r)-pavementWidthAt(r,s.along,Math.sign(s.lateral)||1);
  }));
  const homes=town.buildings.filter(b=>b.use==='residential');
  it('each home facing a road has exactly one front, on a wall that faces a road',()=>{
    let facing=0;
    for(const b of homes){
      const fronts=b.walls.filter(w=>w.front);
      expect(fronts.length,b.id).toBeLessThanOrEqual(1);
      for(const {a,b:c,out,facesRoad} of fronts)if(!facesRoad){
        const x=(a.x+c.x)/2,z=(a.z+c.z)/2,gap=toStreet(x,z);
        expect(gap,b.id).toBeLessThanOrEqual(HOME_GAP);
        expect(toStreet(x+out.x,z+out.z),b.id).toBeLessThan(gap);
      }
      if(b.walls.some(w=>w.facesRoad&&Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z)>=2.5)){facing++;expect(fronts.length,b.id).toBe(1)}
    }
    expect(facing).toBeGreaterThan(500);
  });
  it('only homes have fronts, and each has a door colour',()=>{
    for(const b of town.buildings){
      if(b.use!=='residential')expect(b.walls.some(w=>w.front),b.id).toBe(false);
      expect(b.doorColour).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});
