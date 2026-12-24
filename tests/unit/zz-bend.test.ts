import {it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {surfaceAt} from '../../src/world/roadGeometry';
import goodmayesJson from '../../content/locations/goodmayes.json';
// zz-bend: WHAT=place@from>to, … : the curves a background car takes there
const env=(globalThis as any).process.env,node=(m:string)=>import(/* @vite-ignore */ m);
it('bend',async()=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  for(const w of env.WHAT.split(',')){
    const [id,rest]=w.split('@'),[a,b]=rest.split('>');
    const l=id==='goodmayes'?parseLocation(goodmayesJson):parseLocation(JSON.parse(gunzipSync(readFileSync(`public/centres/${id}.json.gz`)).toString()).location);
    const learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0};
    const t=new Traffic(l,{count:4,parked:[],learner:()=>learner,seed:1}) as any;
    const A=l.roads.find(r=>r.id===a)!,B=l.roads.find(r=>r.id===b)!;
    for(const d1 of [1,-1])for(const d2 of [1,-1]){
      const from=t.legOf(A,d1),to=t.legOf(B,d2);
      const e=from.points.at(-1),s=to.points[0],gap=Math.hypot(e.x-s.x,e.z-s.z);if(gap>12)continue;
      const c=t.curve(from,to,{kind:'car'});
      console.log(`${w} dirs ${d1},${d2} from ${A.name} ${A.oneway?'1way':''} w${A.lanes.count}x${A.lanes.width} len ${from.lengths.at(-1).toFixed(1)}${from.exit?' SIDE':''} to ${B.oneway?'1way':''} w${B.lanes.count}x${B.lanes.width} len ${to.lengths.at(-1).toFixed(1)} gap ${gap.toFixed(1)} end ${e.x.toFixed(1)},${e.z.toFixed(1)}`);
      if(!c){console.log('   none');continue}
      const off=(half:number,wheel:number)=>c.points.map((q:any,i:number)=>{const f={x:Math.sin(c.headings[i]),z:-Math.cos(c.headings[i])};return [[half,wheel],[half,-wheel],[-half,wheel],[-half,-wheel]].map(([a,b])=>{const k=surfaceAt(l,q.x+f.x*a!-f.z*b!,q.z+f.z*a!+f.x*b!)?.kind;return k==='carriageway'?'.':k?k[0]:'?'}).join('')}).join(' ');
      console.log(`   before ${c.before.toFixed(1)} middle ${c.middle.toFixed(1)} after ${c.after.toFixed(1)} length ${c.lengths.at(-1).toFixed(1)} turn ${((c.headings.at(-1)-c.headings[0])*57.3).toFixed(0)}`);
      console.log('   heads',c.headings.map((h:number)=>(h*57.3).toFixed(0)).join(' '));
      console.log('   way',c.points.filter((_:any,i:number)=>i%4===0).map((p:any)=>`${p.x.toFixed(1)},${p.z.toFixed(1)}`).join(' '));
      console.log('   wheels',off(1.3,.75));
    }
  }
},900000);
