import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {startRoads} from '../../src/decision/plan';
import {openFreeDrive} from './freeDrivePlace';
import {centreMap} from '../../src/generator/centreMaps';
import {trafficOf} from '../stress/freeDriveAudit';
import type {Road} from '../../src/contracts';

/**
 * Castle Douglas 1 starts on the B736, which everyday traffic keeps off. The road the learner comes back down ends at it:
 * cars going that way stopped there as at a dead end and parked, 34 s each before they were taken away, the learner behind them.
 */
it('the road a drive starts on is a way on for those with no other, and only for them (Castle Douglas)',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='castle-douglas-1')!,{place}=await loadScene(route),offLimits=startRoads(place,route);
  const traffic=new Traffic(place,{count:1,parked:[],learner:()=>({pose:{position:{x:0,y:0,z:0},heading:0},speed:0}),seed:1,careful:true,oncoming:true,offLimits}) as unknown as
    {location:{roads:Road[]};probe(r:Road,dir:1|-1):unknown;waysOn(leg:unknown,kind:string):Array<{road:Road}>};
  const back=traffic.location.roads.find(r=>r.id==='c3s-4824447')!;
  expect(traffic.waysOn(traffic.probe(back,-1),'car').map(o=>o.road.id)).toEqual(['b736-23900134','b736-23900134']);
  // (Everywhere else: never both a road kept off and another way.)
  for(const r of traffic.location.roads)for(const dir of r.oneway?[1] as const:[1,-1] as const){
    const on=traffic.waysOn(traffic.probe(r,dir),'car').map(o=>offLimits.has(o.road.id));
    expect(new Set(on).size,`${r.id}/${dir}`).toBeLessThan(2);
  }
},60_000);

/**
 * Tolworth 3's Ewell Road is cut twice, 1.3 m apart, and the piece between has both its ends at one node. Cars took it by lot in
 * place of the road on, found no way on from it, and stood there in front of the learner, 80 s in the learners' own traffic.
 */
it('a piece of road whose two ends are one place is never a way on: the road behind it is (Tolworth, Ewell Road)',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='tolworth-london-3')!);
  const traffic=new Traffic(place,{count:1,parked:[],learner:()=>({pose:{position:{x:0,y:0,z:0},heading:0},speed:0}),seed:1,careful:true,oncoming:true}) as unknown as
    {location:{roads:Road[]};probe(r:Road,dir:1|-1):unknown;waysOn(leg:unknown,kind:string):Array<{road:Road}>};
  const road=(id:string)=>traffic.location.roads.find(r=>r.id===id)!,on=(id:string,dir:1|-1)=>traffic.waysOn(traffic.probe(road(id),dir),'car').map(o=>o.road.id);
  expect(on('ewell-road-1050134092',1)).toEqual(['ewell-road-1592499289']);
  expect(on('ewell-road-1592499289',-1)).toEqual(['ewell-road-1050134092']);
  // (A loop of some length that ends where it begins is still driven: Kelvin Grove, 112 m.)
  expect(on('kelvin-grove-135586411',-1)).toContain('kelvin-grove-19822301');
},60_000);

it('but where such a piece leads on to a road it meets by its side, it is still a way on (Penzance, Castle Horneck Close)',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='penzance-1')!);
  const traffic=new Traffic(place,{count:1,parked:[],learner:()=>({pose:{position:{x:0,y:0,z:0},heading:0},speed:0}),seed:1,careful:true,oncoming:true}) as unknown as
    {location:{roads:Road[]};probe(r:Road,dir:1|-1):unknown;waysOn(leg:unknown,kind:string):Array<{road:Road}>};
  const from=traffic.location.roads.find(r=>r.id==='castle-horneck-close-186499956')!;
  expect(traffic.waysOn(traffic.probe(from,-1),'car').map(o=>o.road.id)).toEqual(['castle-horneck-close-77058858']);
},60_000);

it('in a free drive none goes out to the edge of the area with the learner looking on, though the road there is cut into pieces (Tolworth, Ewell Road)',async()=>{
  const fd=await openFreeDrive('Tolworth (London)',centreMap('Tolworth (London)')),end={x:379.8,z:126.8};
  // (Some 55 m off, looking that way.)
  const pose={position:{x:330,y:0,z:150},heading:Math.atan2(end.x-330,150-end.z)},{traffic,step}=trafficOf(fd,()=>({pose,speed:0}),2);
  let stood=0;
  for(let k=0;k<120*30;k++){step(1/30);if(traffic!.cars.some(c=>c.visible&&c.parked&&Math.hypot(c.pose.position.x-end.x,c.pose.position.z-end.z)<15))stood+=1/30}
  expect(stood).toBeLessThan(1);
},120_000);
