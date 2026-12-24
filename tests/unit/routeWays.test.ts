import {describe,expect,it} from 'vitest';
import {inTheOpen,ownWays} from '../../src/actors/ownWays';
import {inTheWay,withGateways} from '../../src/world/routeWays';
import {layoutTownscape} from '../../src/world/townscape';
import {layoutSignage} from '../../src/world/signage';
import {parseLocation,type Vec2} from '../../src/contracts';
import goodmayes from '../../content/locations/goodmayes.json';

const length=(way:readonly Vec2[])=>way.slice(1).reduce((s,q,i)=>s+Math.hypot(q.x-way[i]!.x,q.z-way[i]!.z),0);

describe('the ways of a route\'s own road users',()=>{
  const inWay=inTheWay({gather:{at:[],clear:[[{x:0,z:-7},{x:0,z:7}]],driven:[[{x:-50,z:20},{x:50,z:20}]]}});
  it('are nearer than so many metres, on foot and in a car',()=>{
    expect(inWay({x:.6,z:3.3},.7,1)).toBe(true);
    expect(inWay({x:.8,z:3.3},.7,1)).toBe(false);
    expect(inWay({x:31.3,z:20.9},.7,1)).toBe(true);
    expect(inWay({x:31.3,z:21.1},.7,1)).toBe(false);
    expect(inTheWay({})({x:0,z:0},2,2)).toBe(false);
  });
  it('a hedge has a gateway where someone walks through it, and is left whole elsewhere',()=>{
    const [left,right]=withGateways({x:-6,z:5},{x:6,z:5},inWay);
    expect(left![1].x).toBeLessThan(-.6);expect(left![1].x).toBeGreaterThan(-1);
    expect(right![0].x).toBeGreaterThan(.6);expect(right![0].x).toBeLessThan(1);
    const a={x:-6,z:9},b={x:6,z:9};
    expect(withGateways(a,b,inWay)).toEqual([[a,b]]);
    // (Too short to be worth leaving beside the gateway: none.)
    expect(withGateways({x:-.9,z:5},{x:.9,z:5},inWay)).toEqual([]);
  });
  it('someone whose way ends inside a shop stops at its wall, and one in the open walks all of theirs',()=>{
    const way=[{x:0,z:0},{x:0,z:14}],short=inTheOpen(way,p=>p.z>12);
    expect(short[0]).toEqual(way[0]);
    expect(short.at(-1)!.z).toBeGreaterThan(11.5);expect(short.at(-1)!.z).toBeLessThanOrEqual(12);
    expect(inTheOpen(way,()=>false)).toEqual(way);
    // A building in the middle: the longer part.
    expect(length(inTheOpen(way,p=>p.z>4&&p.z<6))).toBeCloseTo(8,0);
    expect(inTheOpen(way,()=>true)).toEqual(way);
  });
  it('in a real street, nothing solid is left in them',()=>{
    const place=parseLocation(goodmayes),before=layoutTownscape(place)!,strip=before.strips.find(s=>Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)>5)!,lamp=before.lamps[20]!;
    const mid={x:(strip.a.x+strip.b.x)/2,z:(strip.a.z+strip.b.z)/2},l=Math.hypot(strip.b.x-strip.a.x,strip.b.z-strip.a.z),n={x:-(strip.b.z-strip.a.z)/l,z:(strip.b.x-strip.a.x)/l};
    place.gather={at:[],clear:[[{x:mid.x-n.x*4,z:mid.z-n.z*4},{x:mid.x+n.x*4,z:mid.z+n.z*4}]],driven:[[{x:lamp.x-3,z:lamp.z},{x:lamp.x+3,z:lamp.z}]]};
    const layout=layoutTownscape(place)!,signs=layoutSignage(place,layout),near=(p:Vec2,q:Vec2,d:number)=>Math.hypot(p.x-q.x,p.z-q.z)<d;
    expect(before.lamps.some(q=>near(q,lamp,1))).toBe(true);
    expect(layout.lamps.some(q=>near(q,lamp,1))).toBe(false);
    expect(before.colliders.some(c=>c.kind==='hedge'&&near(c.position,mid,.4))).toBe(true);
    expect(layout.colliders.some(c=>c.kind==='hedge'&&near(c.position,mid,.4))).toBe(false);
    expect(signs.panels.flatMap(p=>p.posts).some(q=>near(q,lamp,1))).toBe(false);
    // And everything else stands as it did.
    expect(layout.lamps.length).toBeGreaterThan(before.lamps.length-4);
    expect(ownWays(place,[{body:'cyclist',path:[{x:0,z:0},{x:1,z:0}]}])[0]!.path).toHaveLength(2);
  });
});
