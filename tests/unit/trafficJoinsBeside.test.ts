import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {pointAtAlong,sampleRoad} from '../../src/world/roadGeometry';
import {boxesOverlap} from '../../src/world/obstacles';
import type {Road} from '../../src/contracts';

/**
 * Farnborough 2: Farnborough Road's two-way side runs beside the carriageway the learner is on and ends 6.5 m from the middle of it. No
 * line is drawn that far off, so cars that came to its end gave way to nobody: one level with the learner drove into its car.
 */
it('one that comes to the end of a road beside the learner\'s waits for the learner to go by',async()=>{
  type P={x:number;z:number};type Leg={points:P[];lengths:number[];lane:number;road:Road|null;exit?:unknown};
  // (The map has only a cycle path on from that end, so nobody goes over it now: closedEnds.test.ts. Here it is taken for an open one, by another way's number.)
  const loaded=await loadScene(ALL_ROUTES.find(r=>r.id==='farnborough-2')!),place={...loaded.place,roads:loaded.place.roads.map(r=>r.id==='farnborough-road-4433219'?{...r,id:'farnborough-road-open'}:r)},learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:Road[]};drivers:Array<Record<string,unknown>&{leg:Leg;car:{visible:boolean;speed:number;halfWidth:number;halfLength:number;pose:{position:P;heading:number}}}>;legOf(r:Road,dir:1|-1,from:undefined,kind:string):Leg;place(d:unknown):void;fixedUpdate(dt:number):void};
  const road=(id:string)=>traffic.location.roads.find(r=>r.id===id)!,beside=road('farnborough-road-open'),main=road('farnborough-road-154333081');
  const d=traffic.drivers[0]!,dt=1/60;
  // (All the way along it: now and then one turns off part-way.)
  let leg=traffic.legOf(beside,-1,undefined,'car');while(leg.exit)leg=traffic.legOf(beside,-1,undefined,'car');
  /** The two side by side at 11 m/s, the learner in its left-hand lane, its middle this far behind the other's (metres). */
  const drive=(behind:number)=>{
    Object.assign(d,{leg,s:leg.lengths.at(-1)!-50,lat:leg.lane,next:null,upcoming:undefined,via:undefined,bend:undefined,waited:0,goes:undefined,atLine:undefined});d.car.speed=11;d.car.visible=true;traffic.place(d);
    let along=sampleRoad(main,d.car.pose.position.x,d.car.pose.position.z).along-behind,touched=false,on=false;
    for(let t=0;t<14;t+=dt,along+=11*dt){
      const {x,z,direction:v}=pointAtAlong(main,along);
      // (Gone from there after eight seconds.)
      learner.pose={position:{x:x+v.z*1.9+(t>8?9000:0),y:0,z:z-v.x*1.9},heading:Math.atan2(v.x,-v.z)};learner.speed=11;
      traffic.fixedUpdate(dt);
      const {position:p,heading}=d.car.pose;
      touched||=boxesOverlap({id:'car',cx:p.x,cz:p.z,heading,halfW:d.car.halfWidth,halfD:d.car.halfLength},{id:'learner',cx:learner.pose.position.x,cz:learner.pose.position.z,heading:learner.pose.heading,halfW:.9,halfD:2.15});
      on||=d.leg.road!==null&&d.leg.road!==beside;
    }
    return {touched,on};
  };
  // (And on it goes, the learner gone by.)
  for(const behind of [0,3,6,9,12])expect(drive(behind),`${behind} m behind`).toEqual({touched:false,on:true});
},60_000);
