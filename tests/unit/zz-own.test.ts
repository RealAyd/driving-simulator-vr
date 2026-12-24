import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {loadScene} from './decisionDrive';
import {drivingView} from '../../src/world/roundabouts';
import {ownWays} from '../../src/actors/ownWays';
import {surfaceAt,sampleRoad,roadHalfWidth} from '../../src/world/roadGeometry';
import {decisionPath} from '../../src/decision/plan';
// zz-own: how far each scripted vehicle's way leaves the carriageway, or crosses to the wrong side: PART=i/n OUT=file
const env=(globalThis as any).process.env,node=(m:string)=>import(/* @vite-ignore */ m);
const [part,of]=(env.PART??'0/1').split('/').map(Number),ids=env.IDS?.split(',');
const routes=ALL_ROUTES.filter(r=>!ids||ids.includes(r.id)).filter((_,i)=>i%of===part);
it('own',async()=>{
  const fs=await node('node:fs');
  for(const route of routes){
    const {place,keepClear}=await loadScene(route),minis=drivingView(place).junctions,out:any[]=[],mine=decisionPath(place,route,keepClear)??[];
    for(const a of route.actors){
      if(a.kind==='pedestrian')continue;
      const path=ownWays(place,[{body:a.kind??'car',path:a.path as any}])[0]!.path;
      let gone=0,total=0;for(let i=1;i<path.length;i++)total+=Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z);
      const runs:Array<{from:number;to:number;at:number[];near:number}>=[];let open:any=null;
      for(let i=1;i<path.length;i++){const p=path[i-1]!,q=path[i]!,l=Math.hypot(q.x-p.x,q.z-p.z);
        for(let d=0;d<l;d+=1){const c={x:p.x+(q.x-p.x)*d/l,z:p.z+(q.z-p.z)*d/l},s=gone+d;
          const on=surfaceAt(place,c.x,c.z)?.kind==='carriageway';
          if(on){if(open){runs.push(open);open=null}}
          else{const off=Math.min(...place.roads.map(r=>{const q=sampleRoad(r,c.x,c.z);return q.distance-roadHalfWidth(r)}));open??={off:0,from:+s.toFixed(0),to:0,at:[+c.x.toFixed(0),+c.z.toFixed(0)],near:+Math.min(...mine.map(m=>Math.hypot(m.x-c.x,m.z-c.z))).toFixed(0)};open.to=+s.toFixed(0);if(off>open.off){open.off=+off.toFixed(1);open.at=[+c.x.toFixed(1),+c.z.toFixed(1)]}}
        }gone+=l}
      if(open)runs.push(open);
      const long=runs.filter(r=>r.to-r.from>=2);
      if(long.length)out.push({id:a.id,total:+total.toFixed(0),runs:long});
    }
    fs.appendFileSync(env.OUT,JSON.stringify({route:route.id,n:route.actors.filter(a=>a.kind!=='pedestrian').length,out})+'\n');
  }
},3600000);
