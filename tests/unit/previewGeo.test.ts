import {describe,expect,it} from 'vitest';
import {ecefToLocal,ecefToLocalMatrix,geodeticToEcef,placeToGeo,sceneScale} from '../../src/preview/geo';

const at={lat:51.5,lon:-0.12};
const apply=(m:number[],p:readonly [number,number,number])=>[0,1,2].map(c=>p[0]*m[c]!+p[1]*m[4+c]!+p[2]*m[8+c]!+m[12+c]!);

describe('preview geography',()=>{
  it('puts the point itself at the local origin, and 100 m up straight up',()=>{
    expect(ecefToLocal(geodeticToEcef(at.lat,at.lon,0),at).map(v=>Math.abs(v))).toEqual([expect.closeTo(0,6),expect.closeTo(0,6),expect.closeTo(0,6)]);
    const up=ecefToLocal(geodeticToEcef(at.lat,at.lon,100),at);
    expect(up[0]).toBeCloseTo(0,4);expect(up[1]).toBeCloseTo(100,4);expect(up[2]).toBeCloseTo(0,4);
  });
  it('north is -z and east is +x, about 111 km a degree north',()=>{
    const n=ecefToLocal(geodeticToEcef(at.lat+.001,at.lon,0),at);
    expect(n[2]).toBeCloseTo(-111.26,0);expect(Math.abs(n[0])).toBeLessThan(.01);
    const e=ecefToLocal(geodeticToEcef(at.lat,at.lon+.001,0),at);
    expect(e[0]).toBeGreaterThan(69);expect(e[0]).toBeLessThan(70);
  });
  it('the matrix does what ecefToLocal does',()=>{
    const p=geodeticToEcef(at.lat+.002,at.lon-.003,45);
    const a=ecefToLocal(p,at),b=apply(ecefToLocalMatrix(at),p);
    for(let i=0;i<3;i++)expect(b[i]).toBeCloseTo(a[i]!,3);
  });
  it('a place point back to latitude and longitude (the builder\'s metres per degree)',()=>{
    const g=placeToGeo(at,0,-111.32);
    expect(g.lat).toBeCloseTo(51.501,6);expect(g.lon).toBeCloseTo(-.12,9);
  });
  it('scene metres against true metres (a route line lands on the real road)',()=>{
    // 1000 scene metres east and south of the place, as the Earth has them.
    const k=sceneScale(at.lat),g=placeToGeo(at,1000,1000),e=ecefToLocal(geodeticToEcef(g.lat,g.lon,0),at);
    expect(1000/k.x).toBeCloseTo(e[0],0);expect(1000/k.z).toBeCloseTo(e[2],0);
  });
});
