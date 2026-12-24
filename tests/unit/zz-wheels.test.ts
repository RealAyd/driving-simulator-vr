import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {loadScene} from './decisionDrive';
import {ownWays} from '../../src/actors/ownWays';
import {surfaceAt} from '../../src/world/roadGeometry';
// zz-wheels: how far each scripted vehicle's wheels run off the carriageway: PART=i/n OUT=file [IDS=]
const env=(globalThis as any).process.env,node=(m:string)=>import(/* @vite-ignore */ m);
const [part,of]=(env.PART??'0/1').split('/').map(Number),ids=env.IDS?.split(',');
const routes=ALL_ROUTES.filter(r=>!ids||ids.includes(r.id)).filter((_,i)=>i%of===part);
it('wheels',async()=>{
  const fs=await node('node:fs');
  for(const route of routes){
    const {place}=await loadScene(route),out:any[]=[],on=(x:number,z:number)=>surfaceAt(place,x,z)?.kind==='carriageway';
    for(const a of route.actors){
      if(a.kind==='pedestrian')continue;
      const path=ownWays(place,[{body:a.kind??'car',path:a.path as any}])[0]!.path,half=a.kind==='cyclist'?.1:.8;
      let gone=0,total=0;for(let i=1;i<path.length;i++)total+=Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z);
      const runs:any[]=[];let open:any=null;
      for(let i=1;i<path.length;i++){const p=path[i-1]!,q=path[i]!,l=Math.hypot(q.x-p.x,q.z-p.z)||1e-9,ux=(q.x-p.x)/l,uz=(q.z-p.z)/l;
        for(let d=0;d<l;d+=1){const x=p.x+ux*d,z=p.z+uz*d,s=gone+d;let worst=0;
          for(const side of [-1,1]){let w=half;if(on(x-uz*side*w,z+ux*side*w))continue;let off=0;while(off<6&&!on(x-uz*side*(w-off),z+ux*side*(w-off)))off+=.1;if(off>Math.abs(worst))worst=off*side}
          if(Math.abs(worst)<=.25){if(open){runs.push(open);open=null}}
          else{open??={from:+s.toFixed(0),to:0,off:0,at:[]};open.to=+s.toFixed(0);if(Math.abs(worst)>Math.abs(open.off)){open.off=+worst.toFixed(1);open.at=[+x.toFixed(1),+z.toFixed(1)]}}
        }gone+=l}
      if(open)runs.push(open);
      const long=runs.filter(r=>r.to-r.from>=2);
      if(long.length)out.push({id:a.id,kind:a.kind??'car',total:+total.toFixed(0),runs:long});
    }
    fs.appendFileSync(env.OUT,JSON.stringify({route:route.id,n:route.actors.filter(a=>a.kind!=='pedestrian').length,out})+'\n');
  }
},3600000);
