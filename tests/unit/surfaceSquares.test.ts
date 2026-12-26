import {expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {finishPlace} from '../../src/decision/finishPlace';
import {onOtherCarriageway,onRoad,pavementWidthAt,roadHalfWidth,sampleRoad,surfaceAt} from '../../src/world/roadGeometry';

const node=(m:string)=>import(/* @vite-ignore */ m);
async function place(at:string):Promise<Location>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs'),l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/${at}.json.gz`)).toString()).location);
  finishPlace(l,{});return l;
}
/** What a point is on, going by every road and every mini-roundabout in turn. */
const other=(l:Location,x:number,z:number,not:string,margin:number)=>l.junctions.some(j=>Math.hypot(x-j.position.x,z-j.position.z)<=j.radius+margin)||l.roads.some(r=>r.id!==not&&sampleRoad(r,x,z).distance<=roadHalfWidth(r)+margin);

// The roads near a point come from small squares, each with the few pieces a point of it can be nearest to. The answer is as if every road were measured.
it.each(['centres/lanark','centres/newton-abbot'])('what a point is on is the same as by measuring every road: %s',async at=>{
  const l=await place(at),seen={road:0,pavement:0,none:0};
  for(let k=0;k<3000;k++){
    // (By a road's edge, out past the pavement; and anywhere, off the roads and past their ends.)
    const r=l.roads[k*31%l.roads.length]!,p=r.centreline[k%r.centreline.length]!,a=k*2.399,d=roadHalfWidth(r)*(k%7)/3,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;
    for(const margin of [.4,2,6])expect(onOtherCarriageway(l,x,z,r.id,margin),`${x},${z} ${margin}`).toBe(other(l,x,z,r.id,margin));
    const on=surfaceAt(l,x,z),first=l.junctions.some(j=>Math.hypot(x-j.position.x,z-j.position.z)<=j.radius)?undefined:l.roads.find(o=>sampleRoad(o,x,z).distance<=roadHalfWidth(o));
    expect(onRoad(l,x,z),`${x},${z}`).toBe(on?.kind==='carriageway');
    if(on?.kind==='carriageway'&&first)expect(on.roadId).toBe(first.id);
    if(first)expect(on?.kind).not.toBe('pavement');
    if(!on)expect(l.roads.some(o=>{const s=sampleRoad(o,x,z);return s.distance<=roadHalfWidth(o)+Math.min(o.pavementWidth,pavementWidthAt(o,s.along,Math.sign(s.lateral)||1))})).toBe(false);
    seen[on?.kind==='carriageway'?'road':on?'pavement':'none']++;
  }
  expect(Math.min(...Object.values(seen))).toBeGreaterThan(50);
},60_000);
