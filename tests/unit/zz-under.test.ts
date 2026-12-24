import {it} from 'vitest';
import {gunzipSync} from 'node:zlib';
import {readFileSync,readdirSync,appendFileSync} from 'node:fs';
import {parseLocation,type Vec2} from '../../src/contracts';
import {drivingView,prepareRoundabouts} from '../../src/world/roundabouts';
import {joinsJunction} from '../../src/world/miniRoundabout';
const [k,n]=(process.env.PART??'0/1').split('/').map(Number) as [number,number],out=process.env.OUT!;
const all=readdirSync('public/scenes').filter(f=>f.endsWith('.json.gz')).sort().filter((_,i)=>i%n===k);
const X=(a:Vec2,b:Vec2,c:Vec2,d:Vec2)=>{const rx=b.x-a.x,rz=b.z-a.z,sx=d.x-c.x,sz=d.z-c.z,den=rx*sz-rz*sx;if(Math.abs(den)<1e-9)return null;const t=((c.x-a.x)*sz-(c.z-a.z)*sx)/den,u=((c.x-a.x)*rz-(c.z-a.z)*rx)/den;return t>=0&&t<=1&&u>=0&&u<=1?{x:a.x+rx*t,z:a.z+rz*t}:null};
it('under',()=>{
  for(const f of all){
    const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${f}`)).toString()).location);prepareRoundabouts(loc);
    const v=drivingView(loc);
    for(const j of v.junctions as any[]){if(!j.outline)continue;
      const o=j.outline as Vec2[],hits:any[]=[];
      for(const r of v.roads){
        const c=r.centreline;
        for(let i=1;i<c.length;i++)for(let m=0;m<o.length;m++){
          const p=X(c[i-1]!,c[i]!,o[m]!,o[(m+1)%o.length]!);
          if(!p)continue;
          const e0=c[0]!,e1=c.at(-1)!,atEnd=[e0,e1].some(e=>Math.hypot(e.x-p.x,e.z-p.z)<4&&joinsJunction(j,e));
          if(!atEnd)hits.push([r.id,r.level??0,+p.x.toFixed(0),+p.z.toFixed(0),r.lanes.count,r.lanes.width]);
        }
      }
      if(hits.length)appendFileSync(out,JSON.stringify({id:f.replace('.json.gz',''),ring:j.id,at:[+j.position.x.toFixed(1),+j.position.z.toFixed(1)],radius:+j.radius.toFixed(1),outline:o.map(p=>[+p.x.toFixed(1),+p.z.toFixed(1)]),hits})+'\n');
    }
  }
},300_000);
