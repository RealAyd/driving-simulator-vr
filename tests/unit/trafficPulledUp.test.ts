import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';

/**
 * The road round the learner pulled up at the kerb is kept clear for the question there. One that had come up behind before that took it
 * for a queue and stood, and the cyclist the learner was to see go by stood behind it (Basildon 1, Christopher Martin Road: 55 s).
 */
it('one behind the learner pulled up at the kerb goes round it, though the road there is kept clear; short of a junction it queues',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='basildon-1')!),at={x:66,z:-355.4},heading=85*Math.PI/180;
  const learner={pose:{position:{...at,y:0},heading},speed:0},on=(m:number)=>({x:at.x+Math.sin(heading)*m,z:at.z-Math.cos(heading)*m}),way={path:Array.from({length:61},(_,i)=>on(i-20)),s:20};
  const along=(junctions:boolean)=>{
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,busStops:[],parked:[],learner:()=>learner,seed:1,ways:()=>[],keepClear:()=>[{...at,radius:36}],learnerWay:()=>way,oncoming:true,careful:true,motorbikes:false,range:400});
    const inner=traffic as unknown as {location:{roads:Array<{oneway?:boolean}>};nodes:Array<{x:number;z:number;radius:number;junction:boolean}>;drivers:Array<Record<string,unknown>&{car:{speed:number;visible:boolean;pose:{position:{x:number;z:number}}}}>;legOf(road:object,dir:1|-1):{points:Array<{x:number;z:number}>;lengths:number[]};place(d:object):void};
    if(junctions)inner.nodes.push({...on(12),radius:4,junction:true} as never);
    // The road it stands on, that way, and one 12 m behind it.
    const behind=on(-12);let best={off:9,s:0,leg:null as unknown};
    for(const road of inner.location.roads)for(const dir of road.oneway?[1] as const:[1,-1] as const){const leg=inner.legOf(road,dir);leg.points.forEach((p,i)=>{const n=leg.points[i+1];if(!n)return;const l=Math.hypot(n.x-p.x,n.z-p.z)||1,t=Math.max(0,Math.min(1,((behind.x-p.x)*(n.x-p.x)+(behind.z-p.z)*(n.z-p.z))/l/l)),off=Math.hypot(p.x+(n.x-p.x)*t-behind.x,p.z+(n.z-p.z)*t-behind.z);
      if(((n.x-p.x)*Math.sin(heading)-(n.z-p.z)*Math.cos(heading))/l>.9&&off<best.off)best={off,s:leg.lengths[i]!+l*t,leg}})}
    const d=inner.drivers[0]!;
    Object.assign(d,{leg:best.leg,s:best.s,lat:1.6,next:null,upcoming:undefined,via:undefined,backing:undefined,yieldTo:undefined,waited:0,goes:undefined});d.car.speed=3;d.car.visible=true;inner.place(d);
    for(let t=0;t<15;t+=1/60)traffic.fixedUpdate(1/60);
    const p=d.car.pose.position;return (p.x-at.x)*Math.sin(heading)-(p.z-at.z)*Math.cos(heading);
  };
  expect(along(false),'metres past the learner').toBeGreaterThan(10);
  expect(along(true),'behind it at a junction').toBeLessThan(-4);
},60_000);
