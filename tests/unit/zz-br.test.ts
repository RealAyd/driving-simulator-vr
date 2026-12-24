import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {parseLocation} from '../../src/contracts';
import {crossingOf} from '../../src/world/roadBridges';
const node=(m:string)=>import(/* @vite-ignore */ m);
const env=(globalThis as any).process.env;
it('x',async()=>{
  const {gunzipSync}=await node('node:zlib'),fs=await node('node:fs');
  const lines:any={};
  for(const g of 'abcde')for(let i=0;i<4;i++){const f=`${env.S}/paths/${g}${i}.txt`;if(fs.existsSync(f))for(const l of fs.readFileSync(f,'utf8').split('\n'))if(l){const j=JSON.parse(l);if(j.p)lines[j.id]=j.p.map((q:any)=>({x:q[0],z:q[1]}))}}
  const near=(p:any,line:any[])=>{let b=1e9;for(let i=1;i<line.length;i++){const a=line[i-1],c=line[i],dx=c.x-a.x,dz=c.z-a.z,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l)):0;b=Math.min(b,Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t))}return b};
  for(const id of env.IDS.split(',')){
    const r=ALL_ROUTES.find(r=>r.id===id)!,l=parseLocation(JSON.parse(gunzipSync(fs.readFileSync(`public/scenes/${r.scene}.json.gz`)).toString()).location),path=lines[id];
    for(const a of l.roads)for(const b of l.roads)if(a.id<b.id&&a.level!==b.level){const x=crossingOf(a,b);if(!x)continue;const d=near(x.at,path);if(d<15)console.log(id,a.id,a.level,b.id,b.level,x.at.x.toFixed(0),x.at.z.toFixed(0),'path',d.toFixed(1))}
  }
});
