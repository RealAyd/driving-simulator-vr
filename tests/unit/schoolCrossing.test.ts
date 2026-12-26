import {expect,it} from 'vitest';
import {closeRoadEnds} from '../../src/world/roadEnds';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import {layoutSignage} from '../../src/world/signage';
import {StaticObstacles} from '../../src/world/obstacles';
import {pointToBox} from '../../src/world/collisions';
import {sampleRoad,surfaceAt} from '../../src/world/roadGeometry';
import {Traffic} from '../../src/actors/traffic';
import {lookFirst,type StepOut} from '../../src/actors/stepOut';
import {SchoolCrossing,patrolPlaces} from '../../src/world/peopleWith/schoolCrossing';
import {loadCentre} from './trafficDrive';

/** The lollipop person outside a school (src/world/peopleWith/schoolCrossing.ts), with everyday traffic about. */
it('sees children over the road outside a school, again and again, and nothing drives at them (Redditch, Elm Road)',async()=>{
  const place=await loadCentre('redditch');closeRoadEnds(place);
  const layout=layoutTownscape(place)!,signs=layoutSignage(place,layout),solid=new StaticObstacles([...place.blocks,...layout.colliders,...signs.colliders]);
  const free=(p:{x:number;z:number},r:number)=>!solid.firstCollision({position:{x:p.x,y:0,z:p.z},heading:0},r,r);
  const at=patrolPlaces(place,free).find(p=>p.road.name==='Elm Road')!;
  expect(at).toBeTruthy();
  const learner={pose:{position:{x:at.road.centreline[0]!.x+500,y:0,z:at.road.centreline[0]!.z+500},heading:0},speed:0};
  const vehicles=()=>traffic.cars.filter(c=>c.visible),looker={path:[] as {x:number;z:number}[],stepsOut:[] as readonly StepOut[],looks:null as ((s:StepOut)=>boolean)|null};
  const crossing=new SchoolCrossing(at,{safe:s=>looker.looks!(s),vehicles});
  const near={pose:{position:{x:crossing.patrol.x,y:0,z:crossing.patrol.z},heading:0},speed:0};
  const traffic=new Traffic(place,{count:26,seed:4,parked:kerbFootprints(layout),learner:()=>near,others:()=>crossing.others()} as unknown as ConstructorParameters<typeof Traffic>[1]);
  looker.path=[...crossing.step.line];lookFirst(looker,place,{learner:()=>({...learner,halfLength:2.15}),learnerWay:()=>null,traffic:()=>traffic,lights:()=>[]});
  const {half}=at,dt=1/60;let overs=0,was='away',passed=0,closest=9,most=0;
  const last=new Map<string,{x:number;z:number}>(),gone=new Map<string,number>();
  const all=[crossing.patrol,...crossing.children];
  for(let i=0;i<360/dt;i++){
    traffic.fixedUpdate(dt);crossing.fixedUpdate(dt);
    const inRoad=crossing.children.filter(c=>sampleRoad(at.road,c.x,c.z).distance<half);
    if(inRoad.length)expect(['set','back']).toContain(crossing.state);
    const now=inRoad.length?'over':'away';if(now==='over'&&was==='away')overs++;was=now;
    for(const o of all){
      const l=last.get(o.id);if(l){const d=Math.hypot(o.x-l.x,o.z-l.z);most=Math.max(most,d/dt);gone.set(o.id,(gone.get(o.id)??0)+d)}last.set(o.id,{x:o.x,z:o.z});
      const kind=surfaceAt(place,o.x,o.z)?.kind;if(sampleRoad(at.road,o.x,o.z).distance>half+.1)expect(kind,`${o.id} at ${(i*dt).toFixed(1)} s`).toBe('pavement');
      for(const v of vehicles())if(sampleRoad(at.road,o.x,o.z).distance<half){const d=pointToBox(o.x,o.z,v.pose,v.halfWidth,v.halfLength);if(v.speed>.5)closest=Math.min(closest,d)}
    }
    for(const v of vehicles())if(v.speed>2&&Math.hypot(v.pose.position.x-crossing.patrol.x,v.pose.position.z-crossing.patrol.z)<6)passed++;
  }
  console.log(`${overs} times over in 6 minutes; a car passing by for ${(passed*dt).toFixed(0)} s; nearest moving car to anyone in the road ${closest.toFixed(1)} m`);
  expect(overs).toBeGreaterThanOrEqual(5);expect(closest).toBeGreaterThan(1.5);expect(most).toBeLessThan(1.4);
  // (Walked as far as they have gone: their legs keep up.)
  for(const o of all)expect(Math.abs(o.walked-gone.get(o.id)!)).toBeLessThan(.5);
},120_000);

it('waits for a car that could not stop, and stops for one that does not', async()=>{
  const place=await loadCentre('redditch'),[at]=patrolPlaces(place,()=>true);
  let safe=false;const car={pose:{position:{x:0,y:0,z:0},heading:0},speed:0,halfWidth:.9,halfLength:2.15},far={...car,pose:{position:{x:9e3,y:0,z:0},heading:0}};
  let there=far;const c=new SchoolCrossing(at!,{safe:()=>safe,vehicles:()=>[there]}),run=(s:number)=>{for(let i=0;i<s*60;i++)c.fixedUpdate(1/60)};
  run(60);expect(c.state).toBe('kerb');
  safe=true;run(6);expect(c.state).toBe('set');
  // A car driven right on to the crossing as they set off: nobody walks into it.
  run(1.5);const [child]=c.children,p={x:child!.x,z:child!.z},mid=c.step.line[1]!;there={...car,speed:3,pose:{position:{x:mid.x,y:0,z:mid.z},heading:Math.atan2(at!.road.centreline[1]!.x-at!.road.centreline[0]!.x,-(at!.road.centreline[1]!.z-at!.road.centreline[0]!.z))}};
  run(10);for(const o of [c.patrol,...c.children])expect(pointToBox(o.x,o.z,there.pose,.9,2.15)).toBeGreaterThan(-.01);
  void p;there=far;run(12);expect(c.state).toBe('kerb');
});
