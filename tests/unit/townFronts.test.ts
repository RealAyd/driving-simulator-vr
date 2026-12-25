import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {HOME_GAP,layoutTownscape,rollerDoors} from '../../src/world/townscape';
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
  it('only homes and big stores have fronts, and each building has a door colour',()=>{
    for(const b of town.buildings){
      if(b.use!=='residential'&&!b.store)expect(b.walls.some(w=>w.front),b.id).toBe(false);
      expect(b.doorColour).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});

// A shop behind a forecourt was a plain wall with a small name board; a supermarket behind its car park, three storeys of
// office windows.
describe('shops that stand back from the street',()=>{
  const real=parseLocation(goodmayes),road=real.roads.find(r=>r.id==='ashgrove-road-17704762')!;
  /** One straight road along x, and one shop: `back` metres behind the pavement, `wide` along the road and `deep`. */
  const shop=(back:number,wide:number,deep:number)=>{
    const {name:_,...plain}=real.buildings.find(b=>b.use==='shop'&&b.heightSource==='estimated')!;
    const z=roadHalfWidth(road)+road.pavementWidth+back,at=(x:number,z:number)=>({x,z});
    const place={...real,roads:[{...road,centreline:[at(-200,0),at(200,0)]}],junctions:[],crossings:[],signals:[],zones:[],
      buildings:[{...plain,id:'shop',levels:3,height:9.6,footprint:[at(-wide/2,z),at(wide/2,z),at(wide/2,z+deep),at(-wide/2,z+deep)]}]} as typeof real;
    return layoutTownscape(place)!.town!.buildings[0]!;
  };
  const towardsRoad=(w:{out:{z:number}})=>w.out.z<-.9;
  it('one behind a wide pavement or a few parking spaces has its shop front towards the road, and none elsewhere',()=>{
    for(const back of [0,12,25]){
      const b=shop(back,9,12),fronts=b.walls.filter(w=>w.shopfront);
      expect(fronts.length,`${back} m back`).toBe(1);
      expect(towardsRoad(fronts[0]!),`${back} m back`).toBe(true);
      expect(b.store,`${back} m back`).toBeUndefined();
    }
    expect(shop(45,9,12).walls.some(w=>w.shopfront)).toBe(false);
  });
  it('a supermarket behind its car park is one storey, with its way in towards the road and no shop front',()=>{
    const b=shop(60,40,30);
    expect(b.store).toBe(true);
    expect(b.levels).toBe(1);
    expect(b.height).toBeLessThan(8);
    expect(b.walls.filter(w=>w.front).map(towardsRoad)).toEqual([true]);
    expect(b.walls.some(w=>w.shopfront)).toBe(false);
  });
});

describe('the roller doors of a works building',()=>{
  it('fit side by side along its wall, more on a longer one, and none on a wall too short or low for one',()=>{
    for(let length=7;length<90;length+=1.5){
      const {at,wide}=rollerDoors(length,6);
      expect(at.length,`${length} m`).toBeGreaterThan(0);
      expect(at[0]!-wide/2,`${length} m`).toBeGreaterThan(0);
      expect(at.at(-1)!+wide/2,`${length} m`).toBeLessThan(length);
      at.slice(1).forEach((s,i)=>expect(s-at[i]!,`${length} m`).toBeGreaterThan(wide+.5));
    }
    expect(rollerDoors(50,6).at.length).toBeGreaterThan(rollerDoors(12,6).at.length);
    expect(rollerDoors(5,6).at).toEqual([]);
    expect(rollerDoors(20,3).at).toEqual([]);
  });
});
