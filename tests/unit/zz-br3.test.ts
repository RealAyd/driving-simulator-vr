import {it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {prepareRoundabouts,roundaboutRings} from '../../src/world/roundabouts';
import {passingRoads} from '../../src/world/passingRoads';
const node=(m:string)=>import(/* @vite-ignore */ m);
const env=(globalThis as any).process.env;
it('x',async()=>{
  const {gunzipSync}=await node('node:zlib'),fs=await node('node:fs');
  for(const id of env.SCENES.split(',')){
    const l=parseLocation(JSON.parse(gunzipSync(fs.readFileSync(`public/scenes/${id}.json.gz`)).toString()).location);
    const low=l.roads.filter(r=>r.level!==0).map(r=>`${r.id}(${r.level})`);
    console.log(id,'rings',roundaboutRings(l).length,'spawn',l.spawn.roadId,'other levels',low.join(' '));
    prepareRoundabouts(l);
    for(const s of passingRoads(l)){const r=l.roads.find(q=>q.id===s);if(!r){console.log('gone',s);continue}
      const L=r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i]!.x,p.z-r.centreline[i]!.z),0),f=(p:any)=>`${p.x.toFixed(0)},${p.z.toFixed(0)}`;
      console.log('  ',s,r.name??'-',r.level,L.toFixed(0)+' m',f(r.centreline[0]),'to',f(r.centreline.at(-1)))}
  }
});
