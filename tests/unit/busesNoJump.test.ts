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

/** And backing over them, round the corner it came by: its back axle was put on the road it had just left, and it turned end for end. */
it('a bus backs smoothly over short pieces of road: it never turns round at once',async()=>{
  type Leg={road:{id:string}|null;lengths:number[]};
  type Driver={car:{id:string;kind:string;visible:boolean;speed:number;pose:{position:{x:number;z:number};heading:number}};leg:Leg;next?:Leg|null;upcoming?:Leg|null|undefined;s:number;lat:number;backing?:object|undefined;yieldTo?:object|undefined};
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const loc=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/west-wickham-london-route-4.json.gz')).toString()).location);
  prepareRoundabouts(loc);
  const traffic=new Traffic(loc,{count:1,buses:1,parked:[],learner:()=>({pose:{position:{x:-560,y:0,z:-740},heading:0},speed:0}),seed:1}) as unknown as
    {drivers:Driver[];legOf(r:object,dir:1|-1,at:undefined,kind:string):Leg;choose(l:Leg,...a:unknown[]):Leg|null;place(d:Driver):void;fixedUpdate(dt:number):void};
  const way=['links-way-607714716','links-way-1579632137','links-way-1579632121','south-eden-park-road-1579632117'].map(id=>traffic.legOf(loc.roads.find(r=>r.id===id)!,1,undefined,'bus'));
  traffic.choose=leg=>way[way.indexOf(leg)+1]??null;
  const bus=traffic.drivers.find(d=>d.car.kind==='bus')!;
  Object.assign(bus,{leg:way[0],next:null,upcoming:undefined,s:way[0]!.lengths.at(-1)!-25,lat:1.75});bus.car.visible=true;bus.car.speed=4;traffic.place(bus);
  for(let t=0;t<40&&!(bus.leg===way[2]&&bus.s>4);t+=1/30)traffic.fixedUpdate(1/30);
  expect(bus.leg).toBe(way[2]);
  let was=bus.car.pose,back=0,most=0,turned=0;const from=was.position;
  for(let t=0;t<20;t+=1/30){
    bus.yieldTo=undefined;bus.backing={for:'learner',moved:0,least:99};
    traffic.fixedUpdate(1/30);
    const now=bus.car.pose,p=now.position;
    most=Math.max(most,Math.hypot(p.x-was.position.x,p.z-was.position.z));turned=Math.max(turned,1-Math.cos(now.heading-was.heading));back=Math.max(back,Math.hypot(p.x-from.x,p.z-from.z));was=now;
  }
  expect(back).toBeGreaterThan(12);
  expect(most).toBeLessThan(1);
  expect(turned).toBeLessThan(.2);
},60_000);
