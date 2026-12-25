import {expect,it} from 'vitest';
import type {Vec2} from '../../src/contracts';
import {signedArea,triangulate} from '../../src/world/polygons';
import {groundPieces} from '../../src/world/groundAreas';

const node=(m:string)=>import(/* @vite-ignore */ m);
const covered=(ring:readonly Vec2[],t:readonly number[])=>t.reduce((n,_,i)=>i%3?n:n+Math.abs(signedArea([ring[t[i]!]!,ring[t[i+1]!]!,ring[t[i+2]!]!])),0);

it('a yard mapped round a building, in and out along one line, is filled but for the building',()=>{
  const p=(x:number,z:number)=>({x,z}),ring=[p(0,0),p(40,0),p(40,30),p(20,30),p(20,20),p(28,20),p(28,10),p(12,10),p(12,20),p(20,20),p(20,30),p(0,30)];
  expect(covered(ring,triangulate(ring,true))).toBeCloseTo(40*30-16*10,3);
});

// (627 of its 2,886 square metres were grass: the map has one of its corners twice.)
it('no ground the map gives is laid with a hole in it (Cambridge, Brookmount Court)',async()=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const {areas}=JSON.parse(gunzipSync(readFileSync('public/centres/cambridge-brookmount-court.json.gz')).toString()).location as {areas:Parameters<typeof groundPieces>[0]};
  for(const a of areas.filter(a=>a.kind==='yard')){
    let laid=0;
    for(const here of groundPieces([a],0,.001).values())for(const pieces of here.values())for(const q of pieces)laid+=Math.abs(signedArea(q.ring));
    const area=Math.abs(signedArea(a.polygon));
    expect(laid).toBeGreaterThan(area*.97);expect(laid).toBeLessThan(area*1.03);
  }
});
