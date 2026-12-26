import {describe,expect,it} from 'vitest';
import {PassingVehicle} from '../../src/actors/passingVehicle';
import {walkerFigure} from '../../src/actors/actorVisuals';
import {appearance} from '../../src/world/crowd';
import {lookFirst,stepsOut} from '../../src/actors/stepOut';
import {Traffic} from '../../src/actors/traffic';
import type {PassingVehicleActorDef,Vec2} from '../../src/contracts';
import {actorDefs} from '../../src/decision/actors';
import {withStepsOff} from '../../src/decision/onFootAt';
import {ALL_ROUTES} from '../../src/decision/routes';
import {surfaceAt} from '../../src/world/roadGeometry';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {drive,loadScene} from './decisionDrive';

const DT=1/60,away={pose:{position:{x:1e4,y:0,z:1e4},heading:0},halfWidth:.9,halfLength:2.15,speed:0};
type Car={id:string;visible:boolean;pose:{position:{x:number;y:number;z:number};heading:number};speed:number;halfWidth:number;halfLength:number};

/** A question's own walker, set going, with what it can see. */
async function walkerOf(routeId:string,id:string,cars:Car[],way:()=>readonly Vec2[]){
  const route=ALL_ROUTES.find(r=>r.id===routeId)!,{place}=await loadScene(route);
  const lights=new TrafficSignals(place),walker=new PassingVehicle({...actorDefs(route).find(d=>d.id===id) as PassingVehicleActorDef,delaySeconds:0});
  lookFirst(walker,place,{learner:()=>away,learnerWay:()=>null,traffic:()=>({cars,way}),lights:()=>lights.stops});
  const inRoad=()=>surfaceAt(place,walker.pose.position.x,walker.pose.position.z)?.kind==='carriageway';
  return {route,place,lights,walker,inRoad,walk:(seconds:number)=>{for(let t=0;t<seconds;t+=DT)walker.fixedUpdate(DT)}};
}

describe('people look before they step into the road',()=>{
  it('at a zebra, they wait at the kerb for a car too near to stop, and cross in front of one that has (Chelmsford 2)',async()=>{
    const car:Car={id:'car',visible:true,pose:{position:{x:0,y:0,z:0},heading:0},speed:12,halfWidth:.9,halfLength:2.15};let to:Vec2={x:0,z:0};
    const {walker,place,inRoad,walk}=await walkerOf('chelmsford-2','zebra-pedestrian',[car],()=>[to]);
    const [step]=stepsOut(place,walker.path),a=step!.line[0]!,b=step!.line.at(-1)!,l=Math.hypot(b.x-a.x,b.z-a.z),n={x:-(b.z-a.z)/l,z:(b.x-a.x)/l},m={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
    // (12 m off at 12 m/s: it needs 24 m to stop gently.)
    car.pose.position={x:m.x-n.x*14,y:0,z:m.z-n.z*14};to={x:m.x+n.x*20,z:m.z+n.z*20};
    walk(20);
    expect(inRoad()).toBe(false);expect(walker.speed).toBe(0);
    expect(walker.kerb!-walker.travelled).toBeLessThan(.5);
    expect(walker.wants?.zebra).toBe(true);
    // (Facing the road, looking along it both ways.)
    expect(Math.cos(walker.pose.heading-Math.atan2(b.x-a.x,a.z-b.z))).toBeGreaterThan(.98);
    const figure=walkerFigure(walker,appearance(1),()=>0);
    expect(new Set([0,1,2,3,4,5,6].map(s=>figure.pose(s).look??'ahead'))).toEqual(new Set(['left','right','ahead']));
    car.speed=0;walk(3);
    expect(inRoad()).toBe(true);expect(walker.wants).toBeNull();
  },120_000);

  it('at a crossing with lights, they step out only while the traffic has red (Grangemouth 1, Station Road)',async()=>{
    const {walker,lights,inRoad,walk}=await walkerOf('grangemouth-1','station-crossing-pedestrian',[],()=>[]);
    const at=walker.path[0]!,near=lights.stops.reduce((p,q)=>Math.hypot(q.lane.x-at.x,q.lane.z-at.z)<Math.hypot(p.lane.x-at.x,p.lane.z-at.z)?q:p);
    lights.hold(near.lane,'green');for(let t=0;t<30;t+=DT)lights.fixedUpdate(DT);
    walk(20);expect(near.state).toBe('green');expect(inRoad()).toBe(false);
    lights.hold(near.lane,'red');for(let t=0;t<30;t+=DT)lights.fixedUpdate(DT);
    walk(3);expect(near.state).toBe('red');expect(inRoad()).toBe(true);
  },120_000);

  it('traffic stops for someone waiting at a zebra (Chelmsford 2)',async()=>{
    const route=ALL_ROUTES.find(r=>r.id==='chelmsford-2')!,{place,kerb}=await loadScene(route),def=actorDefs(route).find(d=>d.id==='zebra-pedestrian')!,[step]=stepsOut(place,def.path),at=step!.line[0]!;
    const traffic=new Traffic(place,{count:30,buses:0,cycles:0,busStops:[],parked:kerb,learner:()=>({pose:{position:{x:at.x,y:0,z:at.z},heading:0},speed:0}),seed:4,range:180,oncoming:true,
      others:()=>[{id:'person',pose:{position:{x:at.x,y:0,z:at.z},heading:0},speed:0,halfLength:.3,halfWidth:.3,wants:{step:step!,for:1}}]});
    traffic.reset();
    let stopped=false;
    for(let t=0;t<240&&!stopped;t+=DT){traffic.fixedUpdate(DT);stopped=traffic.cars.some(c=>c.visible&&c.speed<.05&&Math.hypot(c.pose.position.x-at.x,c.pose.position.z-at.z)<14&&traffic.reasons().find(r=>r.id===c.id)?.why==='zebra')}
    expect(stopped).toBe(true);
  },240_000);

  it('traffic lets someone over where there is no crossing, but not on a road of 40 mph or more (Brentwood 4)',async()=>{
    const route=ALL_ROUTES.find(r=>r.id==='brentwood-4')!,{place,kerb}=await loadScene(route),def=actorDefs(route).find(d=>d.id==='eagle-pedestrian')!,[step]=stepsOut(place,def.path),at=step!.line[0]!;
    expect(step).toMatchObject({zebra:false,lights:null});
    const lets=(fast:boolean)=>{
      const traffic=new Traffic(place,{count:30,buses:0,cycles:0,busStops:[],parked:kerb,learner:()=>({pose:{position:{x:at.x,y:0,z:at.z},heading:0},speed:0}),seed:4,range:180,oncoming:true,
        others:()=>[{id:'person',pose:{position:{x:at.x,y:0,z:at.z},heading:0},speed:0,halfLength:.3,halfWidth:.3,wants:{step:{...step!,fast},for:9}}]});
      traffic.reset();
      for(let t=0;t<180;t+=DT){traffic.fixedUpdate(DT);if(traffic.reasons().some(r=>r.why==='letting person'))return true}
      return false;
    };
    expect([lets(false),lets(true)]).toEqual([true,false]);
  },240_000);

  /** How a question's walker crosses, its challenge driven alone: slowest in the road, and the lights as they step out. */
  async function crosses(routeId:string,challenge:string,traffic=0,seed?:number){
    const route=ALL_ROUTES.find(r=>r.id===routeId)!,i=route.challenges.findIndex(c=>c.id===challenge),{place}=await loadScene(route),id=Object.values(route.challenges[i]!.place).find(p=>p.when)!.when!.actor;
    const change=TrafficSignals.prototype.fixedUpdate;let lights:TrafficSignals|null=null,slowest=Infinity,out=0,states:string[]=[],was=false;
    TrafficSignals.prototype.fixedUpdate=function(dt){lights=this;change.call(this,dt)};
    const g=globalThis as {__driveTrace?:unknown};
    g.__driveTrace=({actors}:{actors:Array<{id:string;x:number;z:number;speed:number}>})=>{
      const a=actors.find(q=>q.id===id);if(!a)return;
      const now=surfaceAt(place,a.x,a.z)?.kind==='carriageway';
      if(now&&!was)states=lights!.stops.filter(s=>Math.hypot(s.lane.x-a.x,s.lane.z-a.z)<20).map(s=>s.state);
      out=now?out+DT:0;if(out>1.5)slowest=Math.min(slowest,a.speed);was=now;
    };
    try{const r=await drive({},i,traffic,seed,route);return {slowest,states,asked:r.pauses.length,stages:route.challenges[i]!.stages.length}}
    finally{TrafficSignals.prototype.fixedUpdate=change;delete g.__driveTrace}
  }
  it('one written to start in the road sets off from the pavement (Tolworth 4, Broadway)',async()=>{
    const now=ALL_ROUTES.find(r=>r.id==='tolworth-london-4')!,{place}=await loadScene(now);
    // (As it was written before: its first point out in the road.)
    const route={...now,actors:now.actors.map(a=>a.id==='broadway-pedestrian'?{...a,path:[{x:805,z:438.8},{x:801.5,z:441},{x:798,z:443.2}]}:a)};
    const on=(r:typeof now)=>{const p=r.actors.find(a=>a.id==='broadway-pedestrian')!.path[0]!;return surfaceAt(place,p.x,p.z)?.kind};
    expect([on(route),on(withStepsOff(place,route))]).toEqual(['carriageway','pavement']);
  },120_000);
  it('they wait at the kerb for the car to come, not out in the road (Salisbury 2, Castle Road)',async()=>{
    const route=ALL_ROUTES.find(r=>r.id==='salisbury-2')!,c=route.challenges.find(q=>q.starts.some(s=>s.actor==='castle-pedestrian'))!;
    const r=await crosses('salisbury-2',c.id);
    expect(r.asked).toBe(r.stages);expect(r.slowest).toBeGreaterThan(.6);
  },240_000);
  it('"still on the crossing" as the car has green, they stepped out on red (Isleworth Fleming Way 1, Mogden Lane)',async()=>{
    const r=await crosses('isleworth-fleming-way-1','mogden-crossing');
    expect(r.asked).toBe(r.stages);expect(r.states.length).toBeGreaterThan(0);expect(new Set(r.states)).toEqual(new Set(['red']));
  },240_000);
  it('they cross in front of the car standing at those lights, the two not waiting for one another (Durham 2, Lowes Barn Bank)',async()=>{
    const r=await crosses('durham-2','lowes-barn-lights',30,4);
    expect(r.asked).toBe(r.stages);
  },240_000);
});
