import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {junctionMouths,mouthPoint} from '../../src/world/junctionControls';
import goodmayesJson from '../../content/locations/goodmayes.json';

/**
 * Where the map draws one road in two pieces (a new speed limit, a new name), it often does so at a side road's
 * junction. The side road still gives way there, and traffic staying on the main road keeps its speed.
 */
type Point=readonly [number,number];
const base=parseLocation(goodmayesJson);
/** A made-up place: these roads and nothing else. */
function place(roads:ReadonlyArray<{id:string;name?:string;at:readonly Point[];oneway?:boolean;ends?:object|undefined}>):Location{
  const like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  return {...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],
    roads:roads.map(r=>({...structuredClone(like),id:r.id,name:r.name??null,oneway:r.oneway??false,speedLimitMph:30,ends:r.ends,centreline:r.at.map(([x,z])=>({x,z}))})),
    spawn:{position:{x:0,y:0,z:-300},headingDeg:180}} as unknown as Location;
}
const west:Point[]=[[-200,0],[-100,0],[0,0]],east:Point[]=[[0,0],[100,0],[200,0]],south:Point[]=[[0,0],[0,60],[0,120]];

describe('a side road where the map splits the main road',()=>{
  const lines=(l:Location)=>junctionMouths(l).map(m=>m.id);
  it('gets its give way line, short of both pieces of the main road',()=>{
    const [m,...more]=junctionMouths(place([{id:'high-1',name:'High Street',at:west},{id:'high-2',name:'High Street',at:east},{id:'mill-1',name:'Mill Lane',at:south}]));
    expect(more).toEqual([]);
    expect(m!.road.id).toBe('mill-1');expect(m!.atEnd).toBe(false);
    expect([m!.main.id,m!.main2!.id].sort()).toEqual(['high-1','high-2']);
    const p=mouthPoint(m!,0,0);
    expect(p.z).toBeGreaterThan(m!.main.lanes.width);expect(p.z).toBeLessThan(m!.main.lanes.width+1.5);
  });
  it('whatever the two pieces are called; not where its own road goes on round a corner, unless a sign says so',()=>{
    const roads=(name:string,ends?:object)=>place([{id:'a-1',name:'High Street',at:west},{id:'a-2',name:'London Road',at:east},{id:'b-1',name,at:south,ends}]);
    expect(lines(roads('Mill Lane'))).toEqual(['mouth-b-1-start']);
    expect(lines(roads('High Street'))).toEqual([]);
    expect(lines(roads('High Street',{start:'give-way'}))).toEqual(['mouth-b-1-start']);
  });
  it('not where the two halves of a road round a traffic island come together again: there is nobody to give way to',()=>{
    // From the main road (or a roundabout) at the top, Mill Lane goes in on one side of the island and comes out on the
    // other; below the island it is one road, both ways.
    const roads=(ends?:object)=>place([{id:'mill-in',name:'Mill Lane',oneway:true,at:[[14,-30],[8,-14],[0,0]],ends},{id:'mill-out',name:'Mill Lane',oneway:true,at:[[0,0],[-8,-14],[-14,-30]]},{id:'mill',name:'Mill Lane',at:south}]);
    expect(lines(roads())).toEqual([]);
    expect(lines(roads({end:'give-way'}))).toEqual(['mouth-mill-in-end']);
  });
  it('but a one-way road into the side of a road that carries traffic both ways, or one way past it, still gives way',()=>{
    for(const oneway of [false,true])
      expect(lines(place([{id:'high-1',name:'High Street',at:west,oneway},{id:'high-2',name:'High Street',at:east,oneway},{id:'slip-1',name:'Mill Lane',oneway:true,at:[[-60,90],[-30,45],[0,0]]}])),String(oneway)).toEqual(['mouth-slip-1-end']);
  });
  it('at a crossroads, only the roads that are not the one going through',()=>{
    const north:Point[]=[[0,-120],[0,-60],[0,0]];
    expect(lines(place([{id:'a-1',name:'High Street',at:west},{id:'a-2',name:'High Street',at:east},{id:'b-1',name:'Mill Lane',at:south},{id:'c-1',name:'Church Lane',at:north}])).sort())
      .toEqual(['mouth-b-1-start','mouth-c-1-end']);
    // (Both roads keep their names across it: the map does not say who goes first.)
    expect(lines(place([{id:'a-1',name:'High Street',at:west},{id:'a-2',name:'High Street',at:east},{id:'b-1',name:'Mill Lane',at:south},{id:'b-2',name:'Mill Lane',at:north}]))).toEqual([]);
  });
});

describe('background traffic where the map splits a road',()=>{
  /** Two minutes of traffic, the learner parked at the far end of the side road: each car's speed as it passes the split
   * at the origin. */
  function passing(location:Location,axis:'x'|'z'){
    const learner={pose:{position:{x:0,y:0,z:112},heading:Math.PI},speed:0};
    const speeds:number[]=[];
    for(const seed of [1,2,3]){
      const traffic=new Traffic(location,{count:10,parked:[],learner:()=>learner,seed,careful:true}),was=new Map<string,number>();
      for(let t=0;t<120;t+=1/30){
        traffic.fixedUpdate(1/30);
        for(const c of traffic.cars){
          const p=c.pose.position,now=axis==='x'?p.x:p.z,before=was.get(c.id),off=axis==='x'?p.z:p.x;
          if(c.visible&&before!==undefined&&Math.abs(now-before)<1&&Math.sign(now)!==Math.sign(before)&&Math.abs(off)<5&&Math.abs(axis==='x'?Math.sin(c.pose.heading):Math.cos(c.pose.heading))>.95)speeds.push(c.speed);
          if(c.visible)was.set(c.id,now);else was.delete(c.id);
        }
      }
    }
    return speeds.sort((a,b)=>a-b);
  }
  it('keeps its speed along the road, past a side road that gives way',()=>{
    const speeds=passing(place([{id:'high-1',name:'High Street',at:[[-400,0],[-100,0],[0,0]]},{id:'high-2',name:'High Street',at:[[0,0],[100,0],[400,0]]},{id:'mill-1',name:'Mill Lane',at:south}]),'x');
    expect(speeds.length).toBeGreaterThan(10);
    // (30 mph road: 11 to 13 m/s; it was 3.5 at every one.)
    expect(speeds[speeds.length>>1]!).toBeGreaterThan(10);
  },60_000);
});
