import {it} from 'vitest';
import {gunzipSync} from 'node:zlib';
import {readFileSync,readdirSync,appendFileSync} from 'node:fs';
import {parseLocation,type Vec2} from '../../src/contracts';
import {drivingView,prepareRoundabouts} from '../../src/world/roundabouts';
const [k,n]=(process.env.PART??'0/1').split('/').map(Number),out=process.env.OUT!;
const all=readdirSync('public/scenes').filter(f=>f.endsWith('.json.gz')).sort().filter((_,i)=>(i%(n as number))===k);
const toLine=(p:Vec2,l:readonly Vec2[])=>{let d=Infinity;for(let i=0;i<l.length;i++){const a=l[i]!,b=l[(i+1)%l.length]!,dx=b.x-a.x,dz=b.z-a.z,q=dx*dx+dz*dz;if(q>60*60)continue;const t=q?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/q)):0;d=Math.min(d,Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t))}return d};
it('joins',()=>{
  for(const f of all){
    const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${f}`)).toString()).location);prepareRoundabouts(loc);
    const v=drivingView(loc);
    for(const j of v.junctions as any[]){if(!j.outline)continue;
      for(const r of v.roads){if(r.centreline.length<2)continue;
        for(const [w,p] of [['start',r.centreline[0]!],['end',r.centreline.at(-1)!]] as const){
          const c=Math.hypot(p.x-j.position.x,p.z-j.position.z);if(c>j.radius+8)continue;
          appendFileSync(out,JSON.stringify([f.replace('.json.gz',''),j.id,+j.radius.toFixed(1),r.id,w,r.level??0,r.oneway?1:0,+(c-j.radius).toFixed(1),+toLine(p,j.outline).toFixed(1)])+'\n');
        }}
    }
  }
},300_000);
