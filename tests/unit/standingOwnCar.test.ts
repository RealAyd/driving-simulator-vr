import {expect,it} from 'vitest';
import {gapBetween,loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {Pose,Road} from '../../src/contracts';

type Leg={lane:number;lengths:number[]};
type Inside={drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number]}>;legOf(road:Road,dir:1|-1,at:undefined,kind:string):Leg;place(d:unknown):void;location:{roads:Road[]}};

/**
 * Yeovil 1, Higher Eastern Hill: a question's own car stood on the bend with more of its way to go, and an everyday car coming the other way went out
 * round a parked one all the same: nose to nose, and the next touched it as it set off. (That parked car is away since; here it is back.)
 */
it('an everyday car stays behind a parked one for a question\'s own car that stands on the other side and is to go on',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='yeovil-1')!,{place,kerb,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!;
  const way=route.actors.find(a=>a.id==='thorne-ring-car')!.path,at:number[]=[0];
  for(let i=1;i<way.length;i++)at.push(at[i-1]!+Math.hypot(way[i]!.x-way[i-1]!.x,way[i]!.z-way[i-1]!.z));
  const pose=(s:number):Pose=>{let i=1;while(i<way.length-1&&at[i]!<s)i++;const a=way[i-1]!,b=way[i]!,k=(s-at[i-1]!)/(at[i]!-at[i-1]!);
    return {position:{x:a.x+(b.x-a.x)*k,y:0,z:a.z+(b.z-a.z)*k},heading:Math.atan2(b.x-a.x,-(b.z-a.z))}};
  let s=at.reduce((best,v)=>{const p=pose(v+.01).position,q=pose(best+.01).position,off=(o:{x:number;z:number})=>Math.hypot(o.x+232.7,o.z+925.6);return off(p)<off(q)?v:best},0);
  const own={id:'thorne-ring-car',get pose(){return pose(s)},speed:0,halfLength:2.2,halfWidth:.9,ahead:()=>[2,4,6,8,10].map(m=>pose(s+m))};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[...kerb,{x:-229.7,z:-924.5,heading:3.835,halfWidth:.99,halfLength:2.15}],learner:()=>({pose:{position:{x:-170,y:0,z:-794},heading:Math.PI/2},speed:0}),seed:4,
    ways:()=>[],learnerWay:()=>({path,s:0}),others:()=>[own],oncoming:true,careful:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
  traffic.fixedUpdate(1/60);
  const d=inside.drivers[0]!,road=inside.location.roads.find(r=>r.id==='higher-eastern-hill-978926792')!;
  const put=(leg:Leg,m:number)=>{Object.assign(d,{leg,next:null,upcoming:undefined,s:m,lat:leg.lane,backing:undefined,yieldTo:undefined,waited:0});inside.place(d)};
  let from:[Leg,number]|undefined;
  for(const dir of [1,-1] as const){const leg=inside.legOf(road,dir,undefined,'car');for(let m=0;m<leg.lengths.at(-1)!;m+=.5){put(leg,m);const {position:p,heading}=d.car.pose;if(Math.cos(heading)<-.5&&Math.abs(p.z+944)<.5)from=[leg,m]}}
  expect(from).toBeDefined();put(...from!);d.car.visible=true;d.car.speed=5;
  let least=Infinity,out=0;
  for(let t=0;t<30;t+=1/60){
    // (It stands 8 s, then goes on.)
    if(t>8){own.speed=Math.min(8,own.speed+2/60);s+=own.speed/60}
    traffic.fixedUpdate(1/60);
    const {pose:p,halfWidth,halfLength}=d.car;
    if(t<8)out=Math.max(out,(d.leg as Leg).lane-(d.lat as number));
    least=Math.min(least,gapBetween({x:own.pose.position.x,z:own.pose.position.z,heading:own.pose.heading,halfWidth:.9,halfLength:2.2},{x:p.position.x,z:p.position.z,heading:p.heading,halfWidth,halfLength}));
  }
  expect(out,'out of its lane while that one stood (m)').toBeLessThan(.3);
  expect(least,'nearest the two came (m)').toBeGreaterThan(.1);
  expect(d.car.pose.position.z,'and by in the end').toBeGreaterThan(-915);
},120_000);
