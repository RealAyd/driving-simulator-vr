import {describe,expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {closedEnd} from '../../src/world/closedEnds';
import {ALL_ROUTES} from '../../src/decision/routes';
import {sampleRoad} from '../../src/world/roadGeometry';
import type {Road} from '../../src/contracts';

/**
 * Road ends the map says are closed to cars (bollards, or only a path on: content/closedEnds.json) lie a few metres short of another road,
 * and everyday cars came out over them. Farnborough 2, Farnborough Road: one drove into the learner's car.
 */
type P={x:number;z:number};type Leg={points:P[];lengths:number[];lane:number;road:Road|null;exit?:unknown};
type Way={road:Road;dir:1|-1};
type Inside={location:{roads:Road[]};sideRoads:Map<Road,Way[]>;drivers:Array<Record<string,unknown>&{leg:Leg;next:Leg|null;car:{visible:boolean;speed:number;pose:{position:P}}}>;
  legOf(r:Road,dir:1|-1,from:undefined,kind:string):Leg;probe(r:Road,dir:1|-1):Leg;waysOn(l:Leg,kind:string):Way[];waysAlong(r:Road):Array<1|-1>;place(d:unknown):void;fixedUpdate(dt:number):void;reset():void};
const learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
const trafficOf=async(set:string,count=1,seed=4)=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id===set)!);
  return new Traffic(place,{count,buses:0,cycles:0,parked:[],learner:()=>learner,seed}) as unknown as Inside;
};
const ENDS=[['farnborough-2','farnborough-road-4433219',-1],['colchester-1','whitehall-close-32647951',1]] as const;

describe('an end closed to cars',()=>{
  it('is no way on, and no way in from the road beside it',async()=>{
    for(const [set,id,dir] of ENDS){
      const t=await trafficOf(set),road=t.location.roads.find(r=>r.id===id)!;
      expect(closedEnd(road,dir>0),id).toBe(true);
      expect(t.waysOn(t.probe(road,dir),'car').map(o=>o.road.id),id).toEqual([]);
      expect([...t.sideRoads].filter(([,list])=>list.some(e=>e.road===road&&e.dir===-dir)).map(([r])=>r.id),id).toEqual([]);
      // (Its other end is open.)
      expect(t.waysOn(t.probe(road,-dir as 1|-1),'car').length,id).toBeGreaterThan(0);
    }
  },60_000);
  it('is not one where our own map has the road going on (Stoke, Elder Road: narrowings mapped as pedestrian)',()=>{
    for(const way of [4439249,231823543,231823547,231823549,231823553,231823557,231823558])for(const atEnd of [false,true])
      expect(closedEnd({id:`elder-road-${way}`} as Road,atEnd),`${way}`).toBe(false);
  });
  it('a car that comes to it stops short and stays on its own road',async()=>{
    for(const [set,id,dir] of ENDS){
      const t=await trafficOf(set),road=t.location.roads.find(r=>r.id===id)!,d=t.drivers[0]!;
      let leg=t.legOf(road,dir,undefined,'car');while(leg.exit)leg=t.legOf(road,dir,undefined,'car');
      // (The learner by it, so that it is not taken away.)
      const end=dir>0?road.centreline.at(-1)!:road.centreline[0]!;learner.pose={position:{x:end.x+30,y:0,z:end.z},heading:0};
      Object.assign(d,{leg,s:leg.lengths.at(-1)!-35,lat:leg.lane,next:null,upcoming:undefined,via:undefined,bend:undefined,waited:0,goes:undefined,atLine:undefined,deadEnd:undefined});d.car.speed=8;d.car.visible=true;t.place(d);
      let off=0,least=99,was={...d.car.pose.position};
      for(let k=0;k<20*60;k++){
        t.fixedUpdate(1/60);
        // (Out of sight it is taken away and brought in somewhere else.)
        const p=d.car.pose.position;if(!d.car.visible||Math.hypot(p.x-was.x,p.z-was.z)>2)break;
        was={...p};off=Math.max(off,sampleRoad(road,p.x,p.z).distance);least=Math.min(least,Math.hypot(p.x-end.x,p.z-end.z));
      }
      // (It did come up to it.)
      expect(least,id).toBeLessThan(20);
      expect(off,id).toBeLessThan(5);
    }
  },60_000);
  it('a street with no way out but over closed ends has no car in it (Swansea, by Swallow Street)',async()=>{
    const id='residential-1248142750',seen=new Set<string>();
    for(const seed of [1,2,3,4]){
      const t=await trafficOf('swansea-1',30,seed),road=t.location.roads.find(r=>r.id===id)!,[a,b]=[road.centreline[0]!,road.centreline.at(-1)!];
      learner.pose={position:{x:(a.x+b.x)/2+90,y:0,z:(a.z+b.z)/2},heading:0};t.reset();
      for(let k=0;k<30*60;k++){t.fixedUpdate(1/60);for(const d of t.drivers)if(d.car.visible&&(d.leg.road===road||d.next?.road===road))seen.add(`pattern ${seed}`)}
    }
    expect([...seen]).toEqual([]);
  },180_000);
});
