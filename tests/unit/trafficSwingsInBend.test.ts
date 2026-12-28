import {expect,it} from 'vitest';
import type {Road} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {asDriven,gapBetween,loadScene} from './decisionDrive';

/**
 * Macclesfield 1, The Silk Road, pattern 14: a bus came round a bend at 10 m/s, its front out over the middle line, as the learner's car came the other way:
 * .2 m apart, and then nose to nose.
 */
it('a bus does not come into a bend it swings out in as the learner comes the other way: it eases off, and goes on behind',async()=>{
  const authored=ALL_ROUTES.find(r=>r.id==='macclesfield-1')!,{place,keepClear}=await loadScene(authored),path=decisionPath(place,await asDriven(authored),keepClear)!;
  const sums=[0];for(let i=1;i<path.length;i++)sums.push(sums[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  const bend=sums[path.findIndex((p,i)=>i>0&&Math.hypot(p.x+145,p.z+322)<4&&p.z<path[i-1]!.z)]!;
  type Leg={road:Road;lengths:number[];points:Array<{x:number;z:number}>;lane:number};
  const run=(ahead:number)=>{
    let s=bend-ahead;const learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:9.7};
    const set=()=>{let i=1;while(i<path.length-1&&sums[i]!<s)i++;const a=path[i-1]!,b=path[i]!,t=(s-sums[i-1]!)/(sums[i]!-sums[i-1]!||1);learner.pose.position.x=a.x+(b.x-a.x)*t;learner.pose.position.z=a.z+(b.z-a.z)*t;learner.pose.heading=Math.atan2(b.x-a.x,a.z-b.z)};set();
    const traffic=new Traffic(place,{count:1,buses:1,cycles:0,busStops:[],parked:[],learner:()=>learner,seed:3,ways:()=>[],learnerWay:()=>({path,s}),oncoming:true,careful:true,motorbikes:false,range:400});
    const inside=traffic as unknown as {drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number]}>;legOf(road:Road,dir:1|-1,at:undefined,kind:string):Leg;place(d:unknown):void;location:{roads:Road[]}};
    traffic.fixedUpdate(1/60);
    const d=inside.drivers.find(q=>q.car.kind==='bus')!;let set0:Record<string,unknown>|null=null,best=Infinity;
    for(const road of inside.location.roads.filter(r=>r.id.startsWith('the-silk-road')))for(const dir of [1,-1] as const){
      const leg=inside.legOf(road,dir,undefined,'bus');
      for(let k=1;k<leg.lengths.at(-1)!;k+=1){const at={leg,next:null,upcoming:undefined,bend:undefined,s:k,lat:leg.lane,waited:0};Object.assign(d,at);inside.place(d);const p=d.car.pose,off=Math.hypot(p.position.x+151,p.position.z+353.5);if(off<best&&Math.cos(p.heading-2.9)>.95){best=off;set0=at}}
    }
    Object.assign(d,set0);inside.place(d);d.car.visible=true;d.car.speed=11;
    let least=Infinity;const from=d.car.pose.position.z;
    for(let k=0;k<16*60;k++){
      s+=learner.speed/60;set();traffic.fixedUpdate(1/60);
      const p=d.car.pose;least=Math.min(least,gapBetween({x:p.position.x,z:p.position.z,heading:p.heading,halfWidth:d.car.halfWidth,halfLength:d.car.halfLength},{x:learner.pose.position.x,z:learner.pose.position.z,heading:learner.pose.heading,halfWidth:.9,halfLength:2.15}));
    }
    return {ahead,best:+best.toFixed(1),least:+least.toFixed(2),on:Math.round(d.car.pose.position.z-from)};
  };
  const all=[15,20,25,30,35,40,45].map(run);
  for(const r of all){expect(r.best).toBeLessThan(2);expect(r.least,`${r.ahead} m`).toBeGreaterThan(.5);expect(r.on,`${r.ahead} m`).toBeGreaterThan(40)}
},120_000);
