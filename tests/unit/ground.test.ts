import {describe,expect,it} from 'vitest';
import {baysOf,bayLines} from '../../src/world/carParks';
import {groundPieces} from '../../src/world/groundAreas';
import {clipToSquare} from '../../src/world/polygons';
import {insidePolygon} from '../../src/world/roadGeometry';
import type {Location,Vec2} from '../../src/contracts';

const size=(ring:readonly Vec2[])=>Math.abs(ring.reduce((s,p,i)=>{const q=ring[(i+1)%ring.length]!;return s+p.x*q.z-q.x*p.z},0)/2);
const area=(kind:Location['areas'][number]['kind'],polygon:Vec2[]):Location['areas'][number]=>({id:kind,kind,polygon,name:null} as unknown as Location['areas'][number]);
// An L-shaped car park, across the corner of four sections.
const ELL:Vec2[]=[{x:-40,z:-30},{x:60,z:-30},{x:60,z:10},{x:10,z:10},{x:10,z:50},{x:-40,z:50}];

describe('the ground',()=>{
  it('a piece is cut at the edge of its section',()=>{
    const part=clipToSquare([{x:-5,z:5},{x:5,z:5},{x:5,z:15},{x:-5,z:15}],0,0,10);
    expect(size(part)).toBeCloseTo(25);
    expect(clipToSquare(ELL,500,500,200)).toEqual([]);
  });
  it('covers each area once, whatever its shape and however many sections it lies in',()=>{
    const pieces=groundPieces([area('yard',ELL)],0,.001),all=[...pieces.values()].flatMap(s=>s.get('tarmac')??[]);
    expect(pieces.size).toBe(4);
    expect(all.reduce((s,p)=>s+size(p.ring),0)).toBeCloseTo(size(ELL),3);
  });
  it('a surface that lies on another is above it',()=>{
    const y=(kind:Location['areas'][number]['kind'])=>[...groundPieces([area(kind,ELL)],-.02,.001).values()].flatMap(s=>[...s.values()].flat())[0]!.y;
    expect(y('field')).toBeLessThan(y('yard'));expect(y('yard')).toBeLessThan(y('parking'));expect(y('parking')).toBeLessThan(y('paved'));
    expect(y('field')).toBeGreaterThan(-.02);
    // (Below the road's own surface.)
    expect(y('water')).toBeLessThan(0);
  });
});

describe('car parks',()=>{
  const bays=baysOf(ELL);
  it('the spaces are inside the outline and none on top of another',()=>{
    expect(bays.length).toBeGreaterThan(60);
    for(const b of bays)expect(insidePolygon(b,ELL)).toBe(true);
    for(const [i,a] of bays.entries())for(const b of bays.slice(i+1))expect(Math.hypot(a.x-b.x,a.z-b.z)).toBeGreaterThan(2.4);
  });
  it('none where something stands, and none in a strip too narrow for a car to turn in',()=>{
    expect(baysOf(ELL,p=>p.x<10).every(b=>b.x>10)).toBe(true);
    expect(baysOf([{x:0,z:0},{x:60,z:0},{x:60,z:6},{x:0,z:6}])).toEqual([]);
  });
  it('two spaces side by side share a line',()=>{
    expect(bayLines(bays).length).toBe(bays.length*2-bays.filter(b=>b.next).length);
  });
});
