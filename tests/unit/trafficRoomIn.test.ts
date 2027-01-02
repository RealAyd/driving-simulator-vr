import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {Road} from '../../src/contracts';

type Leg={road:Road;lengths:number[];lane:number};
type Driver=Record<string,unknown>&{car:Traffic['cars'][number];leg:Leg;s:number;why?:string};
type Inside={drivers:Driver[];legOf(road:Road,dir:1|-1,at:undefined,kind:string):Leg;place(d:unknown):void};

/**
 * Cambridge (Brookmount Court) 1, Cambridge Science Park into Kings Hedges Drive: a car turned out behind one standing 12 m past the junction, short of
 * parked cars, and stood across it, where a bus was to turn in: each had the other shut in, the learner behind them, 186 s.
 */
const turnsOut=async(from:string,dir:1|-1,seconds:number,stood:number,why:(id:string)=>string)=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='cambridge-brookmount-court-1')!),learner={pose:{position:{x:-420,y:0,z:-290},heading:0},speed:0},road=(id:string)=>place.roads.find(r=>r.id===id)!;
  const traffic=new Traffic(place,{count:2,buses:0,cycles:0,busStops:[],parked:[],learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:900}),inside=traffic as unknown as Inside;
  traffic.fixedUpdate(1/60);
  const [d,ahead]=inside.drivers as [Driver,Driver],leg=inside.legOf(road(from),dir,undefined,'car'),into=()=>inside.legOf(road('kings-hedges-drive-71491946'),-1,undefined,'car');
  Object.assign(d,{leg,next:null,upcoming:into(),bend:undefined,s:leg.lengths.at(-1)!-25,lat:leg.lane,waited:0});inside.place(d);d.car.visible=true;d.car.speed=5;
  const on=into();
  let out=-1;
  for(let k=0;k<seconds*60&&out<0;k++){
    Object.assign(ahead,{leg:on,next:null,upcoming:undefined,s:stood,lat:on.lane,why:why(d.car.id),waited:9});ahead.car.visible=true;ahead.car.speed=0;inside.place(ahead);
    traffic.fixedUpdate(1/60);
    // (Its middle past where the edge of the other road runs: out across the junction.)
    if(d.car.pose.position.x<-465)out=k/60;
  }
  return out;
};
const SIDE=['cambridge-science-park-4013866',1] as const,waits=()=>'waiting for traffic-9';
it('one turning out waits at its line while there is no room to stand clear of the junction behind one standing past it',async()=>{
  expect(await turnsOut(...SIDE,40,12.4,waits)).toBe(-1);
},60_000);
it('it goes with room beyond, and where the one standing there waits for it',async()=>{
  expect(await turnsOut(...SIDE,40,20,waits)).toBeGreaterThan(0);
  expect(await turnsOut(...SIDE,40,12.4,id=>`waiting for ${id}`)).toBeGreaterThan(0);
},60_000);
it('it goes in the end all the same',async()=>{
  const out=await turnsOut(...SIDE,90,12.4,waits);
  expect(out).toBeGreaterThan(55);expect(out).toBeLessThan(80);
},60_000);

/** One 25 m short of the junction on Kings Hedges Drive, to turn in to the side road where another stands `stood` metres in, a third (`out`) at the line there: when it is in, in seconds. */
const turnsIn=async(seconds:number,stood:number,out:boolean)=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='cambridge-brookmount-court-1')!),learner={pose:{position:{x:-420,y:0,z:-290},heading:0},speed:0},road=(id:string)=>place.roads.find(r=>r.id===id)!;
  const traffic=new Traffic(place,{count:3,buses:0,cycles:0,busStops:[],parked:[],learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:900}),inside=traffic as unknown as Inside;
  traffic.fixedUpdate(1/60);
  const [d,ahead,third]=inside.drivers as [Driver,Driver,Driver],leg=inside.legOf(road('kings-hedges-drive-71491946'),1,undefined,'car'),into=()=>inside.legOf(road(SIDE[0]),-1,undefined,'car'),line=inside.legOf(road(SIDE[0]),1,undefined,'car');
  Object.assign(d,{leg,next:null,upcoming:into(),bend:undefined,s:leg.lengths.at(-1)!-25,lat:leg.lane,waited:0});inside.place(d);d.car.visible=true;d.car.speed=5;
  const on=into(),hold=(q:Driver,leg:Leg,s:number,why:string)=>{Object.assign(q,{leg,next:null,upcoming:undefined,s,lat:leg.lane,why,waited:9});q.car.visible=true;q.car.speed=0;inside.place(q)};
  for(let k=0;k<seconds*60;k++){
    hold(ahead,on,stood,'waiting for traffic-9');
    if(out)hold(third,line,line.lengths.at(-1)!-8,'giving way');else third.car.visible=false;
    traffic.fixedUpdate(1/60);
    if(d.leg.road?.id===SIDE[0])return k/60;
  }
  return -1;
};
it('one turning in waits short of its turn where it would stand across the mouth and shut in one coming out',async()=>{
  expect(await turnsIn(18,9,true)).toBe(-1);
},60_000);
it('it turns in where nobody comes out, and with room there',async()=>{
  expect(await turnsIn(18,9,false)).toBeGreaterThan(0);
  expect(await turnsIn(18,20,true)).toBeGreaterThan(0);
},60_000);
