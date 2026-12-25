import {expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {prepareRoundabouts} from '../../src/world/roundabouts';

const node=(m:string)=>import(/* @vite-ignore */ m);

/**
 * A bus is lined up between its axles, each on its way. On pieces of road a few metres long one axle is on another turn than its
 * middle: the front already on the next, or the back still on the one before last. Placed by the turn it was in, its front was
 * worked out behind it, and it jumped 2 to 4 m as it came on to the next road (Tolworth, Grangemouth, Belvedere).
 */
it('a bus goes on smoothly over short pieces of road: it never jumps',async()=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs'),jumps:string[]=[];
  let went=0;
  for(const [scene,x,z] of [['tolworth-route-3',407,128],['grangemouth-route-1',-381,-757],['belvedere-london-route-1',-992,-339]] as const){
    const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location);
    prepareRoundabouts(loc);
    const learner={pose:{position:{x:x+14,y:0,z:z+14},heading:0},speed:0};
    const traffic=new Traffic(loc,{count:8,buses:8,parked:[],learner:()=>learner,seed:1}),last=new Map<string,{x:number;z:number}>();
    for(let t=0;t<150;t+=1/30){
      traffic.fixedUpdate(1/30);
      for(const c of traffic.cars){
        const p=c.pose.position,l=last.get(c.id);
        if(!c.visible){last.delete(c.id);continue}
        if(l){
          const m=Math.hypot(p.x-l.x,p.z-l.z);went+=m<1?m:0;
          // (Further than 20 m: taken off out of sight, and brought back elsewhere.)
          if(m>1&&m<20)jumps.push(`${scene} ${m.toFixed(1)} m at ${p.x.toFixed(0)},${p.z.toFixed(0)}`);
        }
        last.set(c.id,{x:p.x,z:p.z});
      }
    }
  }
  expect(went).toBeGreaterThan(1000);
  expect(jumps).toEqual([]);
},120_000);
