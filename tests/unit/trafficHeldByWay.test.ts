import {expect,it} from 'vitest';
import {gapBetween,loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {PassingVehicle} from '../../src/actors/passingVehicle';
import {actorDefs} from '../../src/decision/actors';
import {ALL_ROUTES} from '../../src/decision/routes';

type P={x:number;z:number};type Leg={points:P[];lengths:number[];lane:number;endNode:number};
type Inside={location:{roads:Array<{id:string}>};drivers:Array<Record<string,unknown>&{s:number;leg:Leg;car:{speed:number;visible:boolean;halfLength:number;halfWidth:number;pose:{position:P;heading:number}}}>;
  legOf(r:unknown,dir:1|-1,from:undefined,kind:string):Leg;waysOn(l:Leg,kind:string):Array<{make():Leg}>;letsThrough(id:string):boolean;place(d:unknown):void;fixedUpdate(dt:number):void};

/**
 * Chelmsford 3, the Victoria Road mini-roundabout: an everyday car stands at Duke Street's line, its nose at the way of the yellow car, which stands `back` m
 * before its own line, held for the learner's car. The everyday car goes out by its `way`th way. `sets`: the yellow car's moment comes just as the everyday car has moved.
 */
async function held(way:number,back:number,sets:boolean,long=14){
  const route=ALL_ROUTES.find(r=>r.id==='chelmsford-3')!,{place}=await loadScene(route),def=actorDefs(route).find(a=>a.id==='mini-car')!,learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const yellow=new PassingVehicle({...def,delaySeconds:0} as never,()=>({pose:learner.pose,halfWidth:.9,halfLength:2.15,speed:0})) as unknown as Omit<PassingVehicle,'s'>&{s:number;length:number;sample(s:number):{position:P;heading:number}};
  let at=0,best=Infinity;for(let s=0;s<yellow.length;s+=.25){const q=yellow.sample(s).position,o=Math.hypot(q.x-129.5,q.z+393.2);if(o<best){best=o;at=s}}
  yellow.s=at-back;yellow.pose=yellow.sample(yellow.s) as never;yellow.pace=0;yellow.speed=0;(yellow as unknown as {moving:boolean}).moving=true;
  const own={id:'mini-car',get pose(){return yellow.pose},get speed(){return yellow.speed},halfLength:2.15,halfWidth:.9,held:()=>yellow.pace===0,ahead:()=>yellow.pathAhead(Math.max(10,yellow.speed*5))};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,careful:true,oncoming:true,motorbikes:false,range:20_000,others:()=>[own] as never}) as unknown as Inside;
  const d=traffic.drivers[0]!,near=(l:Leg)=>{let m={o:Infinity,s:0};for(let i=1;i<l.points.length;i++){const a=l.points[i-1]!,b=l.points[i]!,n=l.lengths[i]!-l.lengths[i-1]!;for(let k=0;k<=n;k+=.1){const x=a.x+(b.x-a.x)*k/n+(b.z-a.z)/n*l.lane,z=a.z+(b.z-a.z)*k/n-(b.x-a.x)/n*l.lane,o=Math.hypot(x-130.8,z+380.5);if(o<m.o)m={o,s:l.lengths[i-1]!+k}}}return m};
  const one=traffic.legOf(traffic.location.roads.find(r=>r.id==='duke-street-147026579')!,-1,undefined,'car'),leg={l:one,...near(one)};
  const ways=traffic.waysOn(leg.l,'car');
  if(way>=ways.length)return null;
  Object.assign(d,{leg:leg.l,s:leg.s,lat:leg.l.lane,next:null,upcoming:ways[way]!.make(),via:undefined,bend:undefined,waited:0});d.car.speed=0;d.car.visible=true;traffic.place(d);
  const p0={...d.car.pose.position};let gap=Infinity,went=0;
  for(let i=0;i<long*60;i++){
    traffic.fixedUpdate(1/60);
    const c=d.car,on=Math.hypot(c.pose.position.x-p0.x,c.pose.position.z-p0.z);
    if(!went&&on>.05)went=i/60;
    // (As the runner holds it.)
    if(sets&&went)yellow.pace=yellow.speed<.1&&traffic.letsThrough('mini-car')?0:null;
    yellow.traffic=()=>[{pose:c.pose as never,halfWidth:c.halfWidth,halfLength:c.halfLength,speed:c.speed}];yellow.fixedUpdate(1/60);
    gap=Math.min(gap,gapBetween({x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,halfWidth:c.halfWidth,halfLength:c.halfLength},{x:own.pose.position.x,z:own.pose.position.z,heading:own.pose.heading,halfWidth:own.halfWidth,halfLength:own.halfLength}));
  }
  return {on:Math.hypot(d.car.pose.position.x-p0.x,d.car.pose.position.z-p0.z),went,gap,yellow:yellow.s-(at-back)};
}

// The learner's car stood behind the everyday car, the yellow car waited for the learner's, and the everyday car stood because the yellow car was to drive there: 130 s.
it('one long held by the way of a question\'s car that stands for the learner goes through it',async()=>{
  for(const way of [0,1])for(const back of [-4,-3,-1,0,1]){
    const r=(await held(way,back,false))!;
    expect(r.on,`way ${way}, ${back} m back`).toBeGreaterThan(10);
    expect(r.gap).toBeGreaterThan(.5);
  }
},120_000);
it('and that one, its moment come just then, stands until it is through',async()=>{
  for(const way of [0,1])for(const back of [-4,-3,-1,0]){
    const r=(await held(way,back,true))!;
    expect(r.went,`way ${way}, ${back} m back: it stood first`).toBeGreaterThan(4);
    expect(r.gap).toBeGreaterThan(.5);
    expect(r.yellow,'then it goes').toBeGreaterThan(10);
  }
},120_000);
