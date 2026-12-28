import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';

type P={x:number;z:number};type Leg={road:{name:string}|null;dir:1|-1;lane:number;points:P[];lengths:number[]};
type Inside={location:{roads:Array<{name:string;oneway?:boolean}>};drivers:Array<Record<string,unknown>&{leg:Leg;car:Traffic['cars'][number]}>;afresh():void;probe(r:unknown,dir:1|-1):Leg;
  waysOn(l:Leg,kind:string):Array<{road:{name:string};make():Leg}>;choose(l:Leg,kind:string,q:unknown):Leg|null;goesOn(d:unknown,l:unknown):boolean;place(d:unknown):void;wayAhead(d:unknown,reach:number):P[]};

/** Widnes 2: the learner waits at the end of Everite Road to turn left on to Ditchfield Road, the junction kept clear. */
async function widnes(){
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='widnes-2')!),learner={pose:{position:{x:206.8,y:0,z:-24.9},heading:9.4*Math.PI/180},speed:0};
  const zones:Array<P&{radius:number}>=[{x:207,z:-25,radius:18}],ways:Array<P&{t:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,ways:()=>ways,keepClear:()=>zones,learnerWay:()=>null,careful:true,oncoming:true,range:20_000}) as unknown as Inside;
  const from=traffic.location.roads.flatMap(r=>([1,-1] as const).map(dir=>traffic.probe(r,dir))).find(l=>l.road!.name==='Ditchfield Road'&&l.points[0]!.x>250&&Math.hypot(l.points.at(-1)!.x-210,l.points.at(-1)!.z+31)<2)!;
  const on=(name:string)=>traffic.waysOn(from,'car').find(o=>o.road.name===name)!.make(),d=traffic.drivers[0]!;
  Object.assign(d,{leg:from,s:from.lengths.at(-1)!-25,next:null,via:undefined,goes:undefined,red:false});
  return {traffic,learner,zones,ways,from,on,d};
}

it('nobody is let in to turn into the road the learner waits at the end of, across its nose; straight on, it is',async()=>{
  const {traffic,learner,on,d}=await widnes();
  Object.assign(d,{upcoming:on('Everite Road'),goes:undefined});expect(traffic.goesOn(d,learner)).toBe(false);
  Object.assign(d,{upcoming:on('Ditchfield Road'),goes:undefined,via:undefined});expect(traffic.goesOn(d,learner)).toBe(true);
  // (The learner not there yet, 60 m back up it: it turns in.)
  learner.pose.position={x:200,y:0,z:35};
  Object.assign(d,{upcoming:on('Everite Road'),goes:undefined,via:undefined});expect(traffic.goesOn(d,learner)).toBe(true);
},60_000);

it('with the way straight on closed too, the learner\'s own road is not chosen as the one that meets nobody',async()=>{
  const {traffic,learner,zones,ways,from,d}=await widnes();
  // (The learner's next junction, at the end of that way, is kept clear for it; its way goes there.)
  zones.push({x:143,z:-41,radius:12});ways.push(...[0,10,20,30,40,50].map(k=>({x:200-k,z:-31-k*.16,t:0})));
  for(let i=0;i<20;i++){
    const to=traffic.choose(from,'car',learner);
    Object.assign(d,{upcoming:to,goes:undefined,via:undefined});
    if(to)expect(traffic.goesOn(d,learner),`let in, to ${to.road!.name}`).toBe(false);
  }
},60_000);

it('one let in by a hair is not one that meets the learner once it is beside it (Chertsey 1)',async()=>{
  const {traffic,learner,ways,on,d}=await widnes();
  Object.assign(d,{upcoming:on('Ditchfield Road'),goes:undefined,via:undefined,s:d.leg.lengths.at(-1)!-10});traffic.place(d);
  // (A way beside its own, nearer by 10 cm each time it is asked.)
  const way=traffic.wayAhead(d,60),p=way[4]!,q=way[5]!,l=Math.hypot(q.x-p.x,q.z-p.z),n={x:-(q.z-p.z)/l,z:(q.x-p.x)/l};
  const beside=(m:number)=>{ways.splice(0,ways.length,{x:p.x+n.x*m,z:p.z+n.z*m,t:0});d.goesAge=9;return traffic.goesOn(d,learner)};
  let edge=4;d.goes=undefined;
  while(edge>1){d.goes=undefined;if(!beside(edge))break;edge-=.05}
  d.goes=undefined;expect(beside(edge+.1)).toBe(true);
  expect(beside(edge-.1),'let in, and a little nearer').toBe(true);
  expect(beside(edge-.6),'much nearer').toBe(false);
  expect(beside(edge+.1),'held, and as it was at first').toBe(false);
},60_000);
