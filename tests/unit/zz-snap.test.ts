import {it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import {surfaceAt} from '../../src/world/roadGeometry';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import goodmayesJson from '../../content/locations/goodmayes.json';
// zz-snap: background cars that turn on the spot or jump. PLACES=goodmayes,folkestone SECONDS=240
const env=(globalThis as any).process.env,node=(m:string)=>import(/* @vite-ignore */ m);
it('snap',async()=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  for(const id of (env.PLACES??'goodmayes,folkestone,leeds,farnborough').split(',')){
    const l=id==='goodmayes'?parseLocation(goodmayesJson):parseLocation(JSON.parse(gunzipSync(readFileSync(env.SCENES?`public/scenes/${id}.json.gz`:`public/centres/${id}.json.gz`)).toString()).location);
    prepareRoundabouts(l);
    const sp=l.spawn.position,learner={pose:{position:{x:sp.x,y:0,z:sp.z},heading:l.spawn.headingDeg*Math.PI/180},speed:0};
    const where=new Map<string,any>(),offs=new Map<string,any>();let snaps=0,jumps=0,turns=0,signalled=0,off=0,seen=0,worst=0;const began=performance.now();
    for(const seed of (env.SEEDS??'1,2,3').split(',').map(Number)){
      const t=new Traffic(l,{count:20,buses:1,cycles:2,busStops:l.furniture.map(f=>f.position),parked:kerbFootprints(layoutTownscape(l)!),learner:()=>learner,seed});
      const last=new Map<string,any>(),hist=new Map<string,any[]>();
      for(let s=0;s<+(env.SECONDS??180);s+=1/30){
        t.fixedUpdate(1/30);
        for(const c of t.cars){
          if(!c.visible){last.delete(c.id);hist.delete(c.id);continue}
          const p=c.pose,q=last.get(c.id);
          if(q){
            const dh=Math.abs(Math.atan2(Math.sin(p.heading-q.h),Math.cos(p.heading-q.h)))*57.3,dp=Math.hypot(p.position.x-q.x,p.position.z-q.z);
            if(dp<20){if(dh>12||dp>c.speed/30+.25){const d=(t as any).drivers.find((x:any)=>x.car===c),k=`${dh>12?'turn':'jump'} ${c.kind} ${q.leg?.road?.id??(q.leg?.ring?'ring':q.leg?.inLane?'mini':'middle')}${q.leg?.exit?'(side)':''} > ${d.leg.road?.id??(d.leg.ring?'ring':d.leg.inLane?'mini':'middle')} at ${p.position.x.toFixed(0)},${p.position.z.toFixed(0)}${(t as any).bending(d)?` bend ${d.bend.from.road.id} > ${d.bend.to.road.id}`:''}`;const w=where.get(k)??{n:0,dh:0,dp:0};w.n++;if(w.n===1&&d.bend?.turn&&dh>25){const b=d.bend.turn,f=d.bend.from,g=d.bend.to;w.eg=`from len ${f.lengths.at(-1).toFixed(1)}${f.exit?' side':''} ${f.road.oneway?'1way':''} to len ${g.lengths.at(-1).toFixed(1)} ${g.road.oneway?'1way':''} before ${b.before.toFixed(1)} mid ${b.middle.toFixed(1)} after ${b.after.toFixed(1)} heads ${b.headings.filter((_:any,i:number)=>i%2===0).map((h:number)=>(h*57.3).toFixed(0)).join(' ')} way ${b.points.filter((_:any,i:number)=>i%5===0).map((p:any)=>`${p.x.toFixed(1)},${p.z.toFixed(1)}`).join(' ')} ends ${f.points.slice(-2).map((p:any)=>`${p.x.toFixed(1)},${p.z.toFixed(1)}`).join('>')} | ${g.points.slice(0,2).map((p:any)=>`${p.x.toFixed(1)},${p.z.toFixed(1)}`).join('>')}`}w.dh=Math.max(w.dh,dh);w.dp=Math.max(w.dp,dp-c.speed/30);where.set(k,w)}if(dh>12)snaps++;worst=Math.max(worst,dh);if(dp>c.speed/30+.25)jumps++}
            // A turn: 60 degrees or more within the last 4 s; did it signal in those or the 4 s before?
            const h=hist.get(c.id)??[];h.push([s,p.heading,c.indicating]);while(h[0][0]<s-8)h.shift();hist.set(c.id,h);
            const a=h.find((x:any)=>x[0]>=s-4)!;const tn=Math.atan2(Math.sin(p.heading-a[1]),Math.cos(p.heading-a[1]))*57.3;
            if(Math.abs(tn)>60&&!(h as any).done){(h as any).done=1;turns++;if(h.some((x:any)=>x[2]===(tn>0?'right':'left')))signalled++}
            if((h as any).done&&Math.abs(tn)<5)(h as any).done=0;
          }
          if(c.kind==='car'){seen++;const f={x:Math.sin(p.heading),z:-Math.cos(p.heading)};if([[1.3,.75],[1.3,-.75],[-1.3,.75],[-1.3,-.75]].some(([a,b])=>surfaceAt(l,p.position.x+f.x*a!-f.z*b!,p.position.z+f.z*a!+f.x*b!)?.kind!=='carriageway')){off++;const d=(t as any).drivers.find((x:any)=>x.car===c),b=d.bend&&(t as any).bending(d),k=`off ${b?`bend ${d.bend.from.road.id} > ${d.bend.to.road.id} turn ${((Math.atan2(Math.sin(b.headings.at(-1)-b.headings[0]),Math.cos(b.headings.at(-1)-b.headings[0])))*57.3).toFixed(0)} reach ${b.before.toFixed(1)}/${b.after.toFixed(1)}`:`${d.leg.road?.id??(d.leg.ring?'ring':d.leg.inLane?'mini':'middle')} lane ${d.leg.lane.toFixed(1)} lat ${(Math.round(d.lat*2)/2).toFixed(1)}`} near ${(Math.round(p.position.x/10)*10)},${Math.round(p.position.z/10)*10}`;const w=offs.get(k)??{n:0,eg:''};w.n++;if(w.n===1||w.n===400)w.eg+=` {${c.id} seed ${seed} t ${s.toFixed(1)} at ${p.position.x.toFixed(1)},${p.position.z.toFixed(1)} h ${(p.heading*57.3).toFixed(0)} v ${c.speed.toFixed(1)} s ${d.s.toFixed(1)}/${d.leg.lengths.at(-1).toFixed(1)} lat ${d.lat.toFixed(2)} lane ${d.leg.lane.toFixed(2)} ${d.why??''}}`;offs.set(k,w)}}
          last.set(c.id,{x:p.position.x,z:p.position.z,h:p.heading,leg:(t as any).drivers.find((x:any)=>x.car===c).leg});
        }
      }
    }
    console.log(id,'turned on the spot',snaps,'jumped',jumps,'worst',worst.toFixed(0),'deg; turns',turns,'signalled',signalled,'wheels off',(100*off/seen).toFixed(2)+'%',((performance.now()-began)/1000).toFixed(0)+' s');
    if(env.OFFS)for(const [k,w] of [...offs].sort((a,b)=>b[1].n-a[1].n).slice(0,+env.OFFS))console.log('   ',k,'x'+w.n,w.eg);
    if(env.WHERE)for(const [k,w] of [...where].sort((a,b)=>b[1].n-a[1].n).slice(0,+env.WHERE))console.log('   ',k,'x'+w.n,w.dh.toFixed(0)+'deg',w.dp.toFixed(2)+'m',w.eg??'');
  }
},900000);
