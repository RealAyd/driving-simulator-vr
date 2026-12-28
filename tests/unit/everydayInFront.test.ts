import {describe,expect,it} from 'vitest';
import {Traffic} from '../../src/actors/traffic';
import {DECISION_ROUTES} from '../../src/decision/routes/index';
import type {DecisionRoute} from '../../src/decision/route';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {loadScene} from './decisionDrive';

type P={x:number;z:number};
const still=()=>{};
/** Drives a straight road from 0 to -600, one of the everyday traffic where `way` has it, until the question of `stage` is asked; any other is answered. */
function drive(route:DecisionRoute,stage:string,way:(t:number)=>number,x:number,answer:readonly string[],walker?:Record<string,unknown>,heading=0,why:(t:number)=>string=()=>'',waveOn:(id:string)=>void=still){
  const path:P[]=Array.from({length:61},(_,i)=>({x:0,z:-10*i}));
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},asked=false,go=false,t=0;
  const scene={traffic:()=>[{id:'traffic-1',x,z:way(t),heading,speed:why(t)?0:3,halfWidth:1.27,halfLength:5.5,why:why(t)}],retire:still,waveOn,actor:()=>walker,setSignal:still,say:still,freeze:still,finished:still,
    car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),
    paused:(q:{stage:{id:string}}|null)=>{if(q?.stage.id===stage)asked=true;else if(q)go=true}} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
  runner.begin(null);
  for(;t<120&&!asked;t+=1/60){
    if(go){go=false;runner.submit(answer);runner.continue()}
    car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();
    if(walker?.started)walker.travelled=(walker.travelled as number)+((walker.pace as number|null)??1.4)/60;
  }
  return {asked,z:car.position.z,speed:car.speed,t,front:way(t)};
}

describe('nobody of the everyday traffic is between the car and what a question on the move is about (Cambridge 1, Kings Hedges Road, the owner\'s drive: a bus on the crossing, the lights green for it, and "go on" marked as dangerous)',()=>{
  const from=DECISION_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...c}=from.challenges.find(q=>q.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
  const place=(stage:string,pause:{kind:'moving'|'stop';at:P})=>{const {when:_w,lights:_l,...rest}=c.place[stage]!;return {...rest,pause}};
  const stages=[c.stages[0]!,c.stages.at(-1)!],[near,line]=stages.map(s=>s.id) as [string,string],answer=stages[1]!.accepted[0]!;
  const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...c,stages,place:{[near]:place(near,{kind:'moving',at:at(-100)}),[line]:place(line,{kind:'stop',at:at(-140)})},instructAt:at(-20),endAt:at(-200),quiet:[],starts:[]}]};
  // (At 8 m/s, and slowly from z = -95 to -160.)
  const bus=(t:number)=>t<6?-47-8*t:t<28?-95-3*(t-6):-161-8*(t-28);
  it('it is through first: the car hangs back',()=>{
    const r=drive(route,near,bus,0,answer);
    expect(r.asked).toBe(true);
    expect(r.front+5.5,'all of it past the line').toBeLessThan(-142);
    expect(r.z,'the car still on its way to the line').toBeGreaterThan(-125);
    expect(drive(route,near,bus,3.2,answer).t,'one in the other lane is no matter').toBeLessThan(r.t-5);
    const pullUp:DecisionRoute={...route,challenges:[{...route.challenges[0]!,stages:[{...stages[0]!,safe:'approach'},stages[1]!]}]};
    expect(drive(pullUp,near,bus,0,answer).t,'nor where the car is asked to pull up').toBeLessThan(r.t-5);
  });
  it('one that stands there for good does not keep the question from coming',()=>expect(drive(route,near,t=>Math.max(-47-8*t,-128),0,answer).asked).toBe(true));
  it('hung back for from the moment the car goes on in the scenario before',()=>{
    // (That one's question at z = -20, and its end at z = -95: from there on, 4.5 m/s is no longer slow enough.)
    const {when:_w,lights:_l,...first}=c.place[line]!;
    const two:DecisionRoute={...route,challenges:[{...c,id:'before',stages:[{...stages[1]!,id:'only'}],place:{only:{...first,pause:{kind:'stop',at:at(-20)}}},instructAt:at(-5),endAt:at(-95),quiet:[],starts:[]},route.challenges[0]!]};
    const r=drive(two,near,bus,0,answer);
    expect(r.asked).toBe(true);
    expect(r.front+5.5).toBeLessThan(-142);
    expect(r.z).toBeGreaterThan(-115);
  });
  it('someone on foot asked about stays on the kerb until it is through',()=>{
    const path=[{x:5,z:-145},{x:-5,z:-145}],who='island-pedestrian',early:number[]=[];
    const walker={started:true,present:true,travelled:0,speed:1.4,pace:null as number|null,path,pose:{position:{x:5,y:0,z:-145},heading:-Math.PI/2},setTiming:still,reset:still};
    const cross:DecisionRoute={...route,actors:[{...from.actors.find(a=>a.id===who)!,path}],challenges:[{...route.challenges[0]!,place:{...route.challenges[0]!.place,[near]:{...place(near,{kind:'moving',at:at(-100)}),when:{actor:who,at:{x:2,z:-145}}}}}]};
    const r=drive(cross,near,t=>{if(bus(t)+5.5>-140)early.push(walker.travelled);return bus(t)},0,answer,walker);
    expect(r.asked).toBe(true);
    expect(Math.max(...early)).toBeLessThan(1.6);
  });
  it('and sets off in time to be there as it is through: the question comes with the car on the move (Wolverhampton 1, Letchworth 1: it stood at its line)',()=>{
    const path=[{x:18,z:-145},{x:-5,z:-145}],who='island-pedestrian';
    const walker={started:true,present:true,travelled:0,speed:1.4,pace:null as number|null,path,pose:{position:{x:18,y:0,z:-145},heading:-Math.PI/2},setTiming:still,reset:still};
    const cross:DecisionRoute={...route,actors:[{...from.actors.find(a=>a.id===who)!,path}],challenges:[{...route.challenges[0]!,place:{...route.challenges[0]!.place,[near]:{...place(near,{kind:'moving',at:at(-100)}),when:{actor:who,at:{x:4,z:-145}}}}}]};
    const r=drive(cross,near,bus,0,answer,walker);
    expect(r.asked).toBe(true);
    expect(r.front+5.5,'all of it past the line').toBeLessThan(-142);
    expect(r.speed).toBeGreaterThan(1.5);
  });
  it('let through late, with the car nearly there: it comes up slower, still rolling as they are (Wolverhampton 1, Knaresborough 1: asked whether to stop once it had)',()=>{
    // (The question 20 m short of the line. The one in front stands on the crossing until the car is this far on its way, and drives off.)
    const path=[{x:9,z:-145},{x:-5,z:-145}],who='island-pedestrian',stands=(until:number)=>(t:number)=>t<until?-133:-133-8*(t-until);
    const asked=(until:number)=>{
      const walker={started:true,present:true,travelled:0,speed:1.4,pace:null as number|null,path,pose:{position:{x:9,y:0,z:-145},heading:-Math.PI/2},setTiming:still,reset:still};
      const cross:DecisionRoute={...route,actors:[{...from.actors.find(a=>a.id===who)!,path}],challenges:[{...route.challenges[0]!,place:{...route.challenges[0]!.place,[near]:{...place(near,{kind:'moving',at:at(-120)}),when:{actor:who,at:{x:2,z:-145}}}}}]};
      return drive(cross,near,stands(until),0,answer,walker);
    };
    for(const until of [12,17,19,21,24]){
      const r=asked(until);
      expect(r.asked).toBe(true);
      expect(r.speed,`the one in front off at ${until} s`).toBeGreaterThan(2);
    }
  });
  /** Someone on foot who is to be met at x = 2.6, and one of the everyday traffic that stands just short of their way until `until`, for the reason given. */
  const standing=(reason:string,until:(t:number,gone:number)=>boolean)=>{
    const path=[{x:4,z:-145},{x:-9,z:-145}],who='island-pedestrian';
    const walker={started:true,present:true,travelled:0,speed:1.4,pace:null as number|null,path,pose:{position:{x:4,y:0,z:-145},heading:-Math.PI/2},setTiming:still,reset:still};
    const cross:DecisionRoute={...route,actors:[{...from.actors.find(a=>a.id===who)!,path}],challenges:[{...route.challenges[0]!,place:{...route.challenges[0]!.place,[near]:{...place(near,{kind:'moving',at:at(-100)}),when:{actor:who,at:{x:2.6,z:-145}}}}}]};
    let off=Infinity;const stands=(t:number)=>{if(!until(t,walker.travelled))off=Math.min(off,t);return t<off};
    return {...drive(cross,near,t=>stands(t)?-138.9:-138.9-8*(t-off),0,answer,walker,0,t=>stands(t)?reason:''),gone:walker.travelled};
  };
  it('one kept off them is not waited for (Knaresborough 1, York Road: a bus whose turn would sweep over them at the kerb stood until the learner was at the line)',()=>{
    // (Off once they are 3 m on their way.)
    const r=standing('kept off',(_t,gone)=>gone<=3);
    expect(r.asked).toBe(true);
    expect(r.speed).toBeGreaterThan(2);
  });
  it('one that waits short of their way is: they are not across by the time the question comes (Tottenham 1, Wilbury Way)',()=>{
    const r=standing('crossing island-pedestrian',t=>t<18);
    expect(r.asked).toBe(true);
    expect(r.gone,'1.4 m on their way, where the question has them').toBeLessThan(3.4);
  });
  it('one that stands off the junction for the car, in its way, goes on: the car comes on the move, whoever is on foot where the question has them (Heysham 1, Middleton Way: asked standing still, they were across)',()=>{
    const path=[{x:4,z:-145},{x:-9,z:-145}],who='island-pedestrian';let now=0,off=Infinity;
    const walker={started:true,present:true,travelled:0,speed:1.4,pace:null as number|null,path,pose:{position:{x:4,y:0,z:-145},heading:-Math.PI/2},setTiming:still,reset:still};
    const cross:DecisionRoute={...route,actors:[{...from.actors.find(a=>a.id===who)!,path}],challenges:[{...route.challenges[0]!,place:{...route.challenges[0]!.place,[near]:{...place(near,{kind:'moving',at:at(-100)}),when:{actor:who,at:{x:2.6,z:-145}}}}}]};
    const r=drive(cross,near,t=>{now=t;return t<off?-125:-125-8*(t-off)},0,answer,walker,0,t=>t<off?'junction kept clear':'',()=>{off=Math.min(off,now)});
    expect(r.asked).toBe(true);
    expect(r.speed).toBeGreaterThan(2);
    expect(walker.travelled,'1.4 m on their way, where the question has them').toBeLessThan(3.4);
  });
  it('one coming the other way is not hung back for',()=>{
    // (On the car's side of the road, passing something, and out of its way again before they meet.)
    const other=(t:number)=>t<6?-130+3*t:1e4;
    expect(drive(route,near,other,1.4,answer,undefined,Math.PI).t).toBeCloseTo(drive(route,near,other,9,answer,undefined,Math.PI).t,1);
  });
});

it('one ahead of the learner on the road up to a junction kept clear, out of its sight, turns off (come upon there, slowing for the lights, it was between the learner and the question)',async()=>{
  type Leg={points:P[];lengths:number[];lane:number};
  const {place}=await loadScene(DECISION_ROUTES.find(r=>r.id==='tottenham-1')!),learner={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:8},zones:Array<P&{radius:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:4,keepClear:()=>zones,careful:true,oncoming:true,range:20_000}) as unknown as
    {location:{roads:unknown[]};drivers:Array<Record<string,unknown>&{s:number;car:{visible:boolean;speed:number;pose:{position:P;heading:number}}}>;probe(r:unknown,dir:1|-1):Leg;place(d:unknown):void;fixedUpdate(dt:number):void};
  const d=traffic.drivers[0]!,long=(l:Leg)=>l.lengths.at(-1)!,straight=(l:Leg)=>Math.hypot(l.points.at(-1)!.x-l.points[0]!.x,l.points.at(-1)!.z-l.points[0]!.z)>long(l)*.995;
  const leg=traffic.location.roads.map(r=>traffic.probe(r,1)).filter(straight).sort((a,b)=>long(b)-long(a))[0]!;
  expect(long(leg)).toBeGreaterThan(200);
  /** The learner this far behind it, and the circle's edge this far ahead of it: is it still there a step later? */
  const there=(behind:number,ahead:number)=>{
    Object.assign(d,{leg,s:60,lat:leg.lane,next:null,upcoming:undefined,via:undefined,bend:undefined,waited:0});d.car.speed=6;d.car.visible=true;traffic.place(d);
    const {position:p,heading:h}=d.car.pose,on=(m:number)=>({x:p.x+Math.sin(h)*m,y:0,z:p.z-Math.cos(h)*m});
    learner.pose={position:on(-behind),heading:h};
    zones.splice(0,zones.length,{...on(ahead+3),radius:3});
    for(let i=0;i<2;i++)traffic.fixedUpdate(1/60);
    return d.car.visible;
  };
  expect(there(135,60)).toBe(false);
  expect(there(100,60),'in its sight').toBe(true);
  expect(there(135,130),'a good way off the junction yet').toBe(true);
},60_000);
