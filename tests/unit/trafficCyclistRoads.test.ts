import {expect,it} from 'vitest';
import type {Road,Vec2} from '../../src/contracts';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';

/**
 * Tilbury 1: two everyday cyclists led the learner's car for six minutes, along a dual carriageway of 70 mph and round two roundabouts
 * by the learner's own way out each time.
 */
type Leg={road:Road;dir:1|-1;exit?:unknown;endNode:number;lengths:number[];points:Vec2[]};
type Way={road:Road;dir:1|-1;make():Leg};
type Inside={location:{roads:Road[]};ends:Way[][];legOf(road:Road,dir:1|-1,at:undefined,kind:string):Leg;ringAt(node:number):object|undefined;roadNodes:Map<Road,[number,number]>;waysOn(leg:Leg,kind:string):Way[];
  choice(leg:Leg,kind:string,learner:object):Leg|null;leadLong(d:object,learner:object,planned:object,dt:number):void;drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number]}>;rand():number;place(d:object):void;keepsGoing(road:Road,dir:1|-1):boolean};
const fast=(r:Road)=>(r.speedLimitMph??30)>40;
async function town(){
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='tilbury-1')!),learner={pose:{position:{x:5000,y:0,z:5000},heading:0},speed:5};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:1,parked:[],learner:()=>learner,seed:4,ways:()=>[],keepClear:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:900}),inside=traffic as unknown as Inside;
  const legs:Leg[]=inside.location.roads.flatMap(r=>(r.oneway?[1] as const:[1,-1] as const).map(dir=>inside.legOf(r,dir,undefined,'cycle'))).filter(l=>!l.exit&&l.endNode>=0);
  return {place,learner,traffic,inside,legs};
}

it('a cyclist does not go on to a road of over 40 mph where there is another way',async()=>{
  const {inside,learner,legs}=await town();let both=0;const wrong:string[]=[];
  for(const leg of legs){
    const ways=inside.waysOn(leg,'cycle').filter(o=>inside.keepsGoing(o.road,o.dir));
    if(fast(leg.road)||!ways.some(o=>fast(o.road))||!ways.some(o=>!fast(o.road)))continue;
    both++;
    for(let k=0;k<12;k++){const to=inside.choice(leg,'cycle',learner);if(to&&fast(to.road))wrong.push(`${leg.road.id} to ${to.road.id}`)}
  }
  expect(both).toBeGreaterThan(0);
  expect([...new Set(wrong)]).toEqual([]);
},60_000);

it('one who has long led the learner\'s car leaves a roundabout by another way out than theirs',async()=>{
  const {inside,legs,traffic,learner}=await town();traffic.fixedUpdate(1/60);
  const d=inside.drivers[0]!;let turned=0,rounds=0;
  for(const leg of legs.filter(l=>inside.ringAt(l.endNode)&&l.lengths.at(-1)!>90)){
    const ways=inside.waysOn(leg,'cycle').filter(o=>o.road!==leg.road&&inside.keepsGoing(o.road,o.dir));
    if(ways.length<2)continue;
    rounds++;
    const theirs=ways[0]!,upcoming=theirs.make(),end=leg.lengths.at(-1)!;
    const path=[...leg.points,...upcoming.points];
    Object.assign(d,{leg,next:null,upcoming,s:end-30,lat:(leg as unknown as {lane:number}).lane,leads:60,turnsOff:undefined,backing:undefined});d.car.visible=true;d.car.speed=5;inside.place(d);
    const p=d.car.pose.position,f={x:Math.sin(d.car.pose.heading),z:-Math.cos(d.car.pose.heading)};
    learner.pose={position:{x:p.x-f.x*12,y:0,z:p.z-f.z*12},heading:d.car.pose.heading};
    let drawn=0;const rand=inside.rand;inside.rand=()=>{drawn++;return rand.call(traffic)};
    inside.leadLong(d,learner,{path,s:end-45},1/60);inside.rand=rand;
    const to=d['upcoming'] as Leg;
    if(d['turnsOff']){turned++;expect(to.road,leg.road.id).not.toBe(theirs.road);expect(to.road,leg.road.id).not.toBe(leg.road)}
    else expect(drawn,leg.road.id).toBe(0);
  }
  expect(rounds).toBeGreaterThan(1);
  expect(turned).toBeGreaterThan(1);
},60_000);
