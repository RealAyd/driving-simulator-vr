import {describe,expect,it} from 'vitest';
import {Traffic,type TrafficCar} from '../../src/actors/traffic';
import {finishPlace} from '../../src/decision/finishPlace';
import {boxesOverlap} from '../../src/world/obstacles';
import {sampleRoad} from '../../src/world/roadGeometry';
import {lightsFor} from '../../src/world/roadworks/lights';
import {placeOnStretch} from '../../src/world/roadworks/place';
import {sOf,worksPoint,type Works} from '../../src/world/roadworks/works';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {loadCentre} from './trafficDrive';
import {PLACES} from './roadworksPlaces';

const DT=1/30;
/** Everyday traffic at roadworks on a real street for `minutes`, the learner standing off the road some way away. */
async function watch(at:typeof PLACES[number],lights:boolean,seed:number,minutes=10){
  const place=await loadCentre(at.centre);finishPlace(place);
  const layout=layoutTownscape(place)!,works=placeOnStretch(place,{...at,length:lights?at.lit:at.length,...(lights?{lights:true as const}:{})},{parked:[]},12).works!;
  expect(works,'a good place').toBeTruthy();
  const near=(p:{x:number;z:number})=>{const s=sampleRoad(works.road,p.x,p.z);return s.distance<8&&sOf(works,s.along)>-32&&sOf(works,s.along)<works.length+36};
  const parked=kerbFootprints(layout).filter(p=>!near(p));
  const aside=worksPoint(works,works.length/2,70),learner={pose:{position:{x:aside.x,y:0,z:aside.z},heading:Math.atan2(aside.dir.z,aside.dir.x)},speed:0};
  let traffic!:Traffic;
  const signals=new TrafficSignals(place,lights?[lightsFor(works,()=>traffic.inWorks(works))]:[]);
  traffic=new Traffic(place,{count:34,buses:4,cycles:4,parked,works:[works],learner:()=>learner,seed,signals:()=>signals.stops});
  return {place,works,...run(traffic,works,signals,minutes*60)};
}
export function run(traffic:Traffic,works:Works,signals:TrafficSignals,seconds:number,each?:(t:number)=>void){
  const through={1:0,'-1':0} as Record<string,number>,was=new Map<string,number>(),stood=new Map<string,number>(),faults:string[]=[],kinds=new Set<string>();
  let longest=0,both=0;
  const s=(c:TrafficCar)=>{const q=sampleRoad(works.road,c.pose.position.x,c.pose.position.z);return q.distance<5?sOf(works,q.along):NaN};
  for(let t=0;t<seconds;t+=DT){
    each?.(t);signals.fixedUpdate(DT);traffic.fixedUpdate(DT);
    const temporary=signals.stops.filter(q=>q.group.startsWith('roadworks'));
    if(temporary.length&&temporary.every(q=>q.state!=='red'))both++;
    const inside:TrafficCar[]=[];
    for(const c of traffic.cars){
      if(!c.visible){was.delete(c.id);stood.delete(c.id);continue}
      const at=s(c),before=was.get(c.id);was.set(c.id,at);
      if(!(at>-60&&at<works.length+60)){stood.delete(c.id);continue}
      const mid=works.length/2;
      if(before!==undefined&&(before<mid)!==(at<mid)&&Math.abs(before-at)<3){through[before<at?1:-1]!++;kinds.add(c.kind)}
      const v=c.speed<.2?(stood.get(c.id)??0)+DT:0;stood.set(c.id,v);
      if(v>longest)longest=v;
      if(at>0&&at<works.length)inside.push(c);
      const me={id:c.id,cx:c.pose.position.x,cz:c.pose.position.z,heading:c.pose.heading,halfW:c.halfWidth,halfD:c.halfLength};
      for(const q of works.things)if(Math.hypot(q.x-me.cx,q.z-me.cz)<9&&boxesOverlap(me,{id:q.id,cx:q.x,cz:q.z,heading:q.heading,halfW:q.halfWidth,halfD:q.halfLength}))faults.push(`${c.kind} ${c.id} in ${q.id} at ${t.toFixed(1)} s`);
    }
    for(const a of inside)for(const b of inside)if(a!==b&&Math.cos(a.pose.heading-b.pose.heading)<0)faults.push(`${a.id} meets ${b.id} at ${t.toFixed(1)} s`);
  }
  return {through,longest,faults:[...new Set(faults)],both,kinds};
}

describe('everyday traffic at roadworks',()=>{
  for(const [i,at] of PLACES.entries())for(const lights of [false,true])
    it(`${at.centre}, ${lights?'by the lights':'by turns'}: both ways get through for ten minutes, touching nothing, meeting nobody inside`,async()=>{
      const r=await watch(at,lights,7+i);
      expect(r.faults.slice(0,5),JSON.stringify(r.through)+` longest ${r.longest.toFixed(0)}`).toEqual([]);
      expect(r.both).toBe(0);
      expect(r.through[1]).toBeGreaterThan(4);expect(r.through[-1]).toBeGreaterThan(4);
      expect(r.longest).toBeLessThan(lights?80:60);
    },300_000);
});
