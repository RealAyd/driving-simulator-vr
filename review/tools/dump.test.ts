// Review helper (not part of the suite): dumps a route's scenarios with the nearest mapped roads at each point.
// RID=kettering-1 npx vitest run review/tools/dump.test.ts --root . --dir review/tools
import {it} from 'vitest';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {DECISION_ROUTES} from '../../src/decision/routes';
type P={x:number;z:number};
const seg=(a:P,b:P,p:P)=>{const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1;let t=((p.x-a.x)*dx+(p.z-a.z)*dz)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(a.x+t*dx-p.x,a.z+t*dz-p.z)};
it('dump',()=>{
  for(const rid of (process.env.RID??'').split(',').filter(Boolean)){
    const r=DECISION_ROUTES.find(x=>x.id===rid)!;
    const L=JSON.parse(gunzipSync(readFileSync(`public/scenes/${r.scene}.json.gz`)).toString()).location;
    const near=(p:P)=>{const out:{n:string;d:number;s?:number}[]=[];for(const rd of L.roads){let d=1e9;const c=rd.centreline;for(let i=1;i<c.length;i++)d=Math.min(d,seg(c[i-1],c[i],p));out.push({n:(rd.name??rd.id)+(rd.oneway?'(1way)':''),d,s:rd.speedLimitMph})}
      out.sort((a,b)=>a.d-b.d);const seen=new Set<string>();return out.filter(o=>!seen.has(o.n)&&seen.add(o.n)).slice(0,3).map(o=>`${o.n}${o.s?` ${o.s}mph`:''} ${o.d.toFixed(0)}m`).join('; ')};
    const fmt=(p?:P)=>p?`(${p.x.toFixed(0)},${p.z.toFixed(0)}) [${near(p)}]`:'-';
    let s=`# ${r.id}: ${r.title}\nstart ${fmt(r.start)}\nactors: ${r.actors.map((a:any)=>`${a.id}=${a.name} ${a.kind??'car'} ${a.speed}m/s from ${fmt(a.path[0])} to ${fmt(a.path[a.path.length-1])}`).join('\n  ')}\n`;
    const feat=(k:string,list:any[])=>list.map(f=>`${k} ${f.id} ${f.kind??''} ${f.position?fmt(f.position):`${f.roadId}@${f.along}`}`).join('\n');
    for(const c of r.challenges){
      s+=`\n## ${c.id} turn=${c.turn??'-'} "${c.title}" where="${c.where}"\ninstruction: "${c.instruction}" at ${fmt(c.instructAt)}\nendAt ${fmt(c.endAt)}\n`;
      for(const [k,v] of Object.entries(c.place??{}))s+=`place.${k}: ${(v as any).pause.kind} at ${fmt((v as any).pause.at)} state="${(v as any).state??''}" lights=${(v as any).lights??''}${(v as any).when?` when ${(v as any).when.actor} at ${fmt((v as any).when.at)}`:''}\n`;
      for(const st of c.stages as any[]){
        s+=`stage ${st.id}: safe=${st.safe} go=${st.go??''} wait=${st.wait??''} buttons=[${st.buttons.join(',')}] neutral=[${(st.neutral??[]).join(',')}]\n  accepted: ${st.accepted.map((a:string[])=>a.join(' > ')).join(' | ')}\n`;
        for(const ru of st.rules)s+=`  rule ${ru.kind} ${ru.id} ${ru.action??''}${ru.anyOf?' anyOf='+ru.anyOf.join('/'):''}${ru.needs?' needs='+ru.needs.join('/'):''}${ru.when?' when='+ru.when:''}: ${ru.fault?.level} "${ru.fault?.title}" - ${ru.fault?.message}\n`;
        s+=`  explain: ${st.explain}\n`;
      }
    }
    s+='\n'+feat('junction',L.junctions)+'\n'+feat('signals',L.signals)+'\n'+L.crossings.map((c:any)=>`crossing ${c.id} ${c.kind} on ${c.roadId}`).join('\n')+'\n';
    writeFileSync(`review/tools/out/${rid}.txt`,s);
  }
});
