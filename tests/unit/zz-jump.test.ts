import {it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import goodmayesJson from '../../content/locations/goodmayes.json';
// zz-jump: detail of sideways jumps. PLACE=goodmayes
const env=(globalThis as any).process.env,node=(m:string)=>import(/* @vite-ignore */ m);
it('jump',async()=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const id=env.PLACE??'goodmayes';
  const l=id==='goodmayes'?parseLocation(goodmayesJson):parseLocation(JSON.parse(gunzipSync(readFileSync(`public/centres/${id}.json.gz`)).toString()).location);
  const sp=l.spawn.position,learner={pose:{position:{x:sp.x,y:0,z:sp.z},heading:l.spawn.headingDeg*Math.PI/180},speed:0};
  let n=0;
  for(const seed of [1,2,3]){
    const t=new Traffic(l,{count:20,buses:1,cycles:2,busStops:l.furniture.map(f=>f.position),parked:kerbFootprints(layoutTownscape(l)!),learner:()=>learner,seed});
    const last=new Map<string,any>();
    for(let s=0;s<120;s+=1/30){
      t.fixedUpdate(1/30);
      for(const d of (t as any).drivers){
        const c=d.car;if(!c.visible){last.delete(c.id);continue}
        const p=c.pose,q=last.get(c.id);
        const now={x:p.position.x,z:p.position.z,h:p.heading,lat:d.lat,lane:d.leg.lane,ss:d.leg.splitStart,se:d.leg.splitEnd,s:d.s,end:d.leg.lengths.at(-1),name:d.leg.road?.id??(d.leg.ring?'ring':d.leg.inLane?'mini':'middle'),ow:d.leg.road?.oneway,bend:!!d.bend,why:d.why,v:c.speed};
        if(q){const dp=Math.hypot(now.x-q.x,now.z-q.z);if(dp<20&&dp>c.speed/30+.6&&n++<+(env.N??12)){const f=(o:any)=>`${o.name}${o.ow?'(1way)':''} s ${o.s.toFixed(1)}/${o.end.toFixed(1)} lat ${o.lat.toFixed(2)} lane ${o.lane.toFixed(2)} split ${o.ss?.toFixed(2)??'-'}/${o.se?.toFixed(2)??'-'} h ${(o.h*57.3).toFixed(0)} bend ${o.bend} v ${o.v.toFixed(1)} ${o.why??''}`;console.log(`#${c.kind} ${dp.toFixed(2)}m\n   ${f(q)}\n   ${f(now)}`)}}
        last.set(c.id,now);
      }
    }
  }
},900000);
