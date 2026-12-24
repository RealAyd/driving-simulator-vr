import {it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {crossingOf,roadBridges} from '../../src/world/roadBridges';
import {prepareRoundabouts,roundaboutRings} from '../../src/world/roundabouts';
import {passingRoads} from '../../src/world/passingRoads';
const node=(m:string)=>import(/* @vite-ignore */ m);
const env=(globalThis as any).process.env;
it('x',async()=>{
  const {gunzipSync}=await node('node:zlib'),fs=await node('node:fs');
  for(const id of env.SCENES.split(',')){
    const l=parseLocation(JSON.parse(gunzipSync(fs.readFileSync(`public/scenes/${id}.json.gz`)).toString()).location);
    const rings=roundaboutRings(l),named=new Set([l.spawn.roadId,...l.junctions.flatMap(j=>j.entries)]);
    for(const r of l.roads)if(r.passes)console.log(id,'P',r.id,'lvl',r.level,'len',r.centreline.length,'named',named.has(r.id),'ring',rings.some(g=>g.roads.has(r)),'entry of',l.junctions.filter(j=>j.entries.includes(r.id)).map(j=>j.id+' '+j.position.x.toFixed(0)+','+j.position.z.toFixed(0)).join(' '));
    prepareRoundabouts(l);
    for(const b of roadBridges(l))console.log(id,'bridge deck',b.deck.map(p=>`${p.x.toFixed(0)},${p.z.toFixed(0)}`).join(' '),'ramps',b.ramps.map(r=>`${r.rows.length*5-5}m bank ${r.bank.left}/${r.bank.right}`).join(' | '),'rails',b.rails);
    console.log(id,'shut',[...passingRoads(l)].join(' '),'parapets',l.blocks.filter(b=>b.id.startsWith('bridge-parapet')).length);
    for(const a of l.roads)if(a.passes)for(const b of l.roads)if(a.level!==b.level&&!b.passes){const x=crossingOf(a,b);if(x)console.log(id,'STILL',a.id,b.id,x.at.x.toFixed(0),x.at.z.toFixed(0))}
  }
});
