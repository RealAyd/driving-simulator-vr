import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';

// South Yardley 1, Pierce Avenue: an everyday car stood for someone waiting on the pavement, straight ahead of it as it was turning,
// and the learner's behind it; they were waiting for the learner's to come.
it('stops for someone standing in its way, and not for one on the pavement straight ahead of it where its road bends',async()=>{
  type P={x:number;z:number};type Leg={points:P[];lengths:number[];lane:number};
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='birmingham-south-yardley-1')!),far={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  let walker:P={x:0,z:0};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>far,seed:4,careful:true,oncoming:true,range:20_000,
    others:()=>[{id:'walker',pose:{position:{x:walker.x,y:0,z:walker.z},heading:0},speed:0,halfLength:.3,halfWidth:.3,ahead:()=>[]}]}) as unknown as
    {location:{roads:Array<{oneway?:boolean}>};drivers:Array<{car:{pose:{position:P;heading:number};speed:number;visible:boolean};why?:string}&Record<string,unknown>>;
      probe(r:unknown,dir:1|-1):Leg;waysOn(l:Leg,kind:string):Array<{make():Leg}>;choose:()=>null;place(d:unknown):void;wayAhead(d:unknown,reach:number):P[];fixedUpdate(dt:number):void};
  traffic.choose=()=>null;
  const d=traffic.drivers[0]!,near=(way:P[],p:P)=>Math.min(...way.map(q=>Math.hypot(q.x-p.x,q.z-p.z)));
  /** The car 4 m short of the end of a road, about to go into the next; and 11 m straight ahead of it. */
  const set=(leg:Leg,upcoming:Leg|null)=>{
    Object.assign(d,{leg,s:leg.lengths.at(-1)!-4,lat:leg.lane,next:null,upcoming,via:undefined,bend:undefined,waited:0,goes:undefined,why:''});d.car.speed=1;d.car.visible=true;traffic.place(d);
    const {position:q,heading:h}=d.car.pose;return {x:q.x+Math.sin(h)*11,z:q.z-Math.cos(h)*11};
  };
  const why=(leg:Leg,upcoming:Leg|null)=>{walker=set(leg,upcoming);traffic.fixedUpdate(1/60);return d.why??''};
  const all=traffic.location.roads.flatMap(r=>(r.oneway?[1] as const:[1,-1] as const).map(dir=>traffic.probe(r,dir))).filter(l=>l.lengths.at(-1)!>20)
    .flatMap(leg=>traffic.waysOn(leg,'car').map(o=>({leg,on:o.make()}))).filter(w=>w.on.lengths.at(-1)!>30);
  const turning=all.find(w=>near([...w.leg.points,...w.on.points],set(w.leg,w.on))>7)!,
    // (Within a metre of where its middle goes: in its way.)
    straight=all.find(w=>{const p=set(w.leg,w.on);return near(traffic.wayAhead(d,50),p)<1})!;
  expect(why(turning.leg,turning.on)).not.toContain('walker');
  expect(why(turning.leg,null),'its way there not known').toContain('walker');
  expect(why(straight.leg,straight.on)).toContain('walker');
},60_000);
