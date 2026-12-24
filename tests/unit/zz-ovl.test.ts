import {it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import goodmayesJson from '../../content/locations/goodmayes.json';
// zz-ovl: background cars that overlap at Goodmayes. SEEDS=3
const env=(globalThis as any).process.env,g=parseLocation(goodmayesJson);
type B={x:number;z:number;h:number;hw:number;hl:number};
const box=(c:any):B=>({x:c.pose.position.x,z:c.pose.position.z,h:c.pose.heading,hw:c.halfWidth,hl:c.halfLength});
const overlap=(a:B,b:B)=>{for(const [p,q] of [[a,b],[b,a]] as const)for(const [ax,az,half] of [[Math.sin(p.h),-Math.cos(p.h),p.hl],[Math.cos(p.h),Math.sin(p.h),p.hw]] as const){
  const d=Math.abs((q.x-p.x)*ax+(q.z-p.z)*az),fx=Math.sin(q.h),fz=-Math.cos(q.h);if(d>half+Math.abs(fx*ax+fz*az)*q.hl+Math.abs(fz*ax-fx*az)*q.hw)return false}return true};
it('ovl',()=>{
  const sp=g.spawn.position,learner={pose:{position:{x:sp.x,y:0,z:sp.z},heading:g.spawn.headingDeg*Math.PI/180},speed:0};
  for(const seed of (env.SEEDS??'3').split(',').map(Number)){
    const t=new Traffic(g,{count:12,buses:2,busStops:g.furniture.map(f=>f.position),parked:kerbFootprints(layoutTownscape(g)!),learner:()=>learner,seed});
    const on=new Map<string,number>(),tr=env.TRACE?env.TRACE.split(':'):null;
    for(let s=0;s<120;s+=1/30){
      t.fixedUpdate(1/30);const v=t.cars.filter(c=>c.visible);
      if(tr&&s>=+tr[1]&&s<=+tr[2]&&Math.round(s*30)%15===0)console.log(s.toFixed(1),tr[0].split('+').map((id:string)=>{const c=t.cars.find(c=>c.id===id)!,w:any=t.reasons().find((r:any)=>r.id===id);const d=(t as any).drivers.find((d:any)=>d.car.id===id);return `${id} (${c.pose.position.x.toFixed(1)},${c.pose.position.z.toFixed(1)}) h${(c.pose.heading*57.3).toFixed(0)} v${c.speed.toFixed(1)} on ${d.leg.road?.id??'turn'} ${JSON.stringify(w).slice(0,120)}`}).join(' || '));
      for(const a of v)for(const b of v)if(a.id<b.id){const k=a.id+'+'+b.id,o=overlap(box(a),box(b));
        if(o&&!on.has(k)){on.set(k,s);const w=(id:string)=>t.reasons().find((r:any)=>r.id===id);console.log(seed,s.toFixed(1),'START',k,[a,b].map(c=>`${c.kind} (${c.pose.position.x.toFixed(1)},${c.pose.position.z.toFixed(1)}) h${(c.pose.heading*57.3).toFixed(0)} v${c.speed.toFixed(1)} ${JSON.stringify(w(c.id))?.slice(0,160)}`).join(' || '))}
        if(!o&&on.has(k)){console.log(seed,s.toFixed(1),'END',k,(s-on.get(k)!).toFixed(1),'s');on.delete(k)}}
    }
    console.log(seed,'still on',[...on]);
  }
},300000);
