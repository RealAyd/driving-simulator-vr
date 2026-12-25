import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import {CAR_MODELS,parkedSize} from '../../src/assets/carSpecs';
import {homeUnits} from '../../src/world/houseModels';
import {surfaceAt} from '../../src/world/roadGeometry';

/** What stands between a mapped home and the pavement (frontGardens.ts). */
describe('front gardens of mapped homes',()=>{
  const box=(x0:number,x1:number,z0:number,z1:number)=>[{x:x0,z:z0},{x:x1,z:z0},{x:x1,z:z1},{x:x0,z:z1}];
  const place=(gap:number)=>parseLocation({schemaVersion:1,id:'gardens',name:'Gardens',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
    roads:[{id:'street',name:'Mill Lane',centreline:[{x:-100,z:0},{x:100,z:0}],lanes:{count:2,width:3},pavementWidth:2}],
    buildings:Array.from({length:12},(_,i)=>({id:`home-${i}`,footprint:box(-90+i*15,-79+i*15,-(5+gap+8),-(5+gap)),height:6,use:'residential',levels:2})),
    spawn:{position:{x:-90,z:1.5},headingDeg:90,roadId:'street'}});

  it('gives every home a path to each front door, clear of the road and the pavement',()=>{
    const l=place(6),out=layoutTownscape(l)!;
    const paths=out.pads.filter(p=>p.kind==='path');
    expect(paths).toHaveLength(out.town!.buildings.flatMap(b=>homeUnits(b,11)).length);
    // (The far end is the front wall; the near end the back of the pavement.)
    for(const p of paths){expect(Math.min(...p.corners.map(c=>c.z))).toBeCloseTo(-11,0);expect(Math.max(...p.corners.map(c=>c.z))).toBeCloseTo(-5,0)}
    expect(out.strips.length).toBeGreaterThan(0);
    for(const s of out.strips)for(const c of [s.a,s.b])expect(surfaceAt(l,c.x,c.z)).toBeNull();
    // Never across a front door: each path meets a gap.
    for(const p of paths){const x=(p.corners[0].x+p.corners[1].x)/2;for(const s of out.strips)expect(x>Math.min(s.a.x,s.b.x)&&x<Math.max(s.a.x,s.b.x)).toBe(false)}
  });

  it('parks a car on most drives, clear of the pavement and the house, never counted as one at the kerb',()=>{
    const l=place(6),out=layoutTownscape(l)!,drives=out.pads.filter(p=>p.kind==='drive'),cars=out.cars.filter(c=>c.id.startsWith('drive-car'));
    expect(cars.length).toBeGreaterThan(drives.length*.3);expect(cars.length).toBeLessThanOrEqual(drives.length);
    for(const c of cars){
      const s=parkedSize(CAR_MODELS[c.model]),box=out.colliders.find(k=>k.id===c.id)!;
      // (The house's front wall at z -11, the back of the pavement at -5.)
      expect(c.z-s.length/2).toBeGreaterThan(-11);expect(c.z+s.length/2).toBeLessThan(-5);
      expect(drives.some(d=>c.x>Math.min(...d.corners.map(q=>q.x))&&c.x<Math.max(...d.corners.map(q=>q.x)))).toBe(true);
      expect(box.size.depth).toBeCloseTo(s.length,2);
    }
    expect(kerbFootprints(out).some(k=>k.z<-5)).toBe(false);
  });

  it('leaves out a garden with no room for one, and one too deep to be one',()=>{
    for(const gap of [.4,40])expect(layoutTownscape(place(gap))!.pads.filter(p=>p.kind==='path')).toEqual([]);
  });

  // Elgin 1, the Haugh Road mini-roundabout: the paths of the houses on the corner ran on across the road under the learner's car.
  it('ends a path at the first road or pavement it comes to',async()=>{
    const [{gunzipSync},{readFileSync}]=await Promise.all([import('node:zlib'),import('node:fs')]);
    const scene=JSON.parse(gunzipSync(readFileSync('public/scenes/elgin-route-1.json.gz')).toString()),l=parseLocation(scene.location??scene);
    const on=layoutTownscape(l)!.pads.filter(p=>p.kind==='path').filter(p=>{
      const [a,b,c,d]=p.corners,mid=(k:number)=>({x:((a.x+b.x)*(1-k)+(c.x+d.x)*k)/2,z:((a.z+b.z)*(1-k)+(c.z+d.z)*k)/2});
      return [.1,.3,.5,.7].some(k=>surfaceAt(l,mid(k).x,mid(k).z)?.kind==='carriageway');
    });
    expect(on.map(p=>`${p.corners[0].x.toFixed(0)},${p.corners[0].z.toFixed(0)}`)).toEqual([]);
  },60_000);
});
