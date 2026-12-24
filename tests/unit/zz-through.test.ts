import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {loadScene} from './decisionDrive';
import {insidePolygon,surfaceAt} from '../../src/world/roadGeometry';
// zz-through: where along its path a route's road user is inside a building, or touches one (all scenes): PART=i/n OUT=file
const env=(globalThis as any).process.env,node=(m:string)=>import(/* @vite-ignore */ m);
const [part,of]=(env.PART??'0/1').split('/').map(Number),ids=env.IDS?.split(',');
const routes=ALL_ROUTES.filter(r=>!ids||ids.includes(r.id)).filter((_,i)=>i%of===part);
it('through',async()=>{
  const fs=await node('node:fs');
  for(const route of routes){
    const {place}=await loadScene(route),out:any[]=[];
    const boxes=place.buildings.map(b=>{const xs=b.footprint.map(p=>p.x),zs=b.footprint.map(p=>p.z);return {b,x0:Math.min(...xs)-1,x1:Math.max(...xs)+1,z0:Math.min(...zs)-1,z1:Math.max(...zs)+1}});
    for(const a of route.actors){
      let total=0;for(let i=1;i<a.path.length;i++)total+=Math.hypot(a.path[i]!.x-a.path[i-1]!.x,a.path[i]!.z-a.path[i-1]!.z);
      const inside:number[]=[],who=new Set<string>();let s=0;
      for(let i=1;i<a.path.length;i++){const p=a.path[i-1]!,q=a.path[i]!,l=Math.hypot(q.x-p.x,q.z-p.z);
        for(let d=0;d<l;d+=.4){const c={x:p.x+(q.x-p.x)*d/l,z:p.z+(q.z-p.z)*d/l};
          for(const {b,x0,x1,z0,z1} of boxes)if(c.x>x0&&c.x<x1&&c.z>z0&&c.z<z1&&insidePolygon(c,b.footprint)){inside.push(+(s+d).toFixed(1));who.add(b.id);}}
        s+=l}
      if(inside.length)out.push({id:a.id,kind:a.kind,total:+total.toFixed(1),from:inside[0],to:inside.at(-1),n:inside.length,who:[...who]});
    }
    fs.appendFileSync(env.OUT,JSON.stringify({route:route.id,out})+'\n');
  }
},3600000);
