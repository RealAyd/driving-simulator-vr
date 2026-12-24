import {it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {surfaceAt,sampleRoad,roadHalfWidth} from '../../src/world/roadGeometry';
import {drivingView} from '../../src/world/roundabouts';
const env=(globalThis as any).process.env,node=(m:string)=>import(/* @vite-ignore */ m);
it('ringoff',async()=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const [id,x,z,r]=env.AT.split(',');
  const l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/centres/${id}.json.gz`)).toString()).location),v=drivingView(l);
  const X=+x,Z=+z,R=+r;
  for(const road of l.roads){const s=sampleRoad(road,X,Z);if(s.distance<R)console.log(road.id,road.name,road.oneway?'1way':'',`${road.lanes.count}x${road.lanes.width} half ${roadHalfWidth(road).toFixed(1)}`,'dist',s.distance.toFixed(1),'line',road.centreline.map(p=>`${p.x.toFixed(1)},${p.z.toFixed(1)}`).join(' ').slice(0,260))}
  for(const j of v.junctions)if(Math.hypot(j.position.x-X,j.position.z-Z)<60)console.log('junction',JSON.stringify(j).slice(0,300));
  for(const f of (l as any).islands??[])if(f.ring?.some((p:any)=>Math.hypot((p[0]??p.x)-X,(p[1]??p.z)-Z)<R))console.log('island',JSON.stringify(f).slice(0,300));
  let out='';
  for(let dz=-10;dz<=10;dz+=1){for(let dx=-14;dx<=14;dx+=1){const k=surfaceAt(l,X+dx,Z+dz)?.kind;out+=k==='carriageway'?'.':k?k[0]:'?'}out+=`  z ${Z+dz}\n`}
  console.log(out);
},60000);
