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

// It passes over the pieces of a road that are further than the nearest so far: the answer, to the last digit, is as if each were measured.
it('the nearest point of a road is the same as by measuring every piece of it',async()=>{
  const l=await place('centres/newton-abbot');
  for(let k=0;k<4000;k++){
    const r=l.roads[k*37%l.roads.length]!,from=l.roads[(k*37+k%5)%l.roads.length]!.centreline[0]!,x=from.x+(k*7.3%90)-45,z=from.z+(k*3.1%90)-45;
    let along=0,best:{along:number;distance:number;lateral:number}|null=null;
    r.centreline.slice(1).forEach((b,i)=>{
      const a=r.centreline[i]!,dx=b.x-a.x,dz=b.z-a.z,long=Math.hypot(dx,dz);if(!long)return;
      const ux=dx/long,uz=dz/long,t=Math.max(0,Math.min(long,(x-a.x)*ux+(z-a.z)*uz)),px=a.x+ux*t,pz=a.z+uz*t,distance=Math.hypot(x-px,z-pz);
      if(!best||distance<best.distance)best={along:along+t,distance,lateral:(x-px)*-uz+(z-pz)*ux};
      along+=long;
    });
    const {along:s,distance,lateral}=sampleRoad(r,x,z);
    expect({along:s,distance,lateral},`${r.id} ${x},${z}`).toEqual(best);
  }
},60_000);
