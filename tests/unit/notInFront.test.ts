import {expect,it} from 'vitest';
import {DECISION_ROUTES} from '../../src/decision/routes/index';
import type {DecisionRoute} from '../../src/decision/route';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

type P={x:number;z:number};
const still=()=>{},from=DECISION_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...c}=from.challenges.find(q=>q.id==='blue-peter-crossing')!,at=(z:number):P=>({x:0,z});
const [first,last]=[c.stages[0]!,c.stages.at(-1)!] as const,rider=from.actors.find(a=>a.kind!=='pedestrian')!,walker=from.actors.find(a=>a.kind==='pedestrian')!;
const place=(stage:string,more:object)=>{const {when:_w,lights:_l,...rest}=c.place[stage]!;return {...rest,...more}};
const route=(actors:object[],challenges:object[])=>({...from,start:{x:0,z:0,headingDeg:0},actors,challenges}) as unknown as DecisionRoute;
/** A road user of the question's own on a straight way, set going by the runner, held to its pace. */
function user(path:P[],speed:number){
  let due=1e9,clock=0;
  return {started:false,present:true,travelled:0,speed:0,pace:null as number|null,path,pose:{position:path[0]!,heading:0},setTiming(t:number){due=t},reset(){clock=0;this.started=false},
    step(){if(!this.started&&(clock+=1/60)<=due)return;this.started=true;this.speed=Math.min(speed,this.pace??speed);this.travelled+=this.speed/60}};
}
/** Drives a straight road from z = 0 to -600 until the question of `stage` is asked (any before it answered as is right). */
function drive(r:DecisionRoute,stage:string,who:ReturnType<typeof user>,traffic:(t:number,car:VehicleState)=>object[]){
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},asked=false,go:string|null=null,t=0,seen:Array<P>=[];
  const scene={traffic:()=>seen,retire:still,actor:()=>who,setSignal:still,say:still,freeze:still,finished:still,
    car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),
    paused:(q:{stage:{id:string}}|null)=>{if(q?.stage.id===stage)asked=true;else if(q)go=q.stage.id}} as unknown as RunnerScene;
  const runner=new DecisionRunner(r,Array.from({length:61},(_,i)=>at(-10*i)),LEARNER_CAR,scene);
  runner.begin(null);
  for(;t<120&&!asked;t+=1/60){
    seen=traffic(t,car).map(q=>({halfWidth:.9,halfLength:2.2,heading:0,speed:0,why:'',...q})) as never;
    if(go){const s=r.challenges.flatMap(q=>q.stages).find(q=>q.id===go)!;go=null;runner.submit(s.accepted[0]!);runner.continue()}
    car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();who.step();
  }
  return {asked,t,speed:car.speed,z:car.position.z,seen};
}

/** Someone crosses 5 m past the car's line; one of the everyday traffic stands here on the car's way for 40 s. */
const crossing=(z:number,why:string)=>{
  const path=[{x:5,z:-145},{x:-5,z:-145}],who=user(path,1.4);
  return drive(route([{...walker,id:'walker',speed:1.4,path}],[{...c,stages:[first,last],place:{[first.id]:place(first.id,{pause:{kind:'moving',at:at(-100)},when:{actor:'walker',at:{x:2,z:-145}}}),[last.id]:place(last.id,{pause:{kind:'stop',at:at(-140)}})},
    instructAt:at(-20),endAt:at(-200),quiet:[],starts:[{actor:'walker',at:at(-40),delay:0}]}]),first.id,who,t=>t<40?[{id:'traffic-1',x:0,z,why}]:[]);
};
it('one standing at its give way line past where someone crosses is not between the car and them: asked on the move (Chelmsford 2, Primrose Hill: asked once the car stood at the line)',()=>{
  const r=crossing(-149,'giving way');
  expect(r.asked).toBe(true);
  expect(r.speed).toBeGreaterThan(1.5);
  expect(r.z).toBeGreaterThan(-125);
});
it('one standing short of where they cross still is',()=>{
  const r=crossing(-143,'giving way');
  expect(r.t).toBeGreaterThan(40);
});

/** The car pulls up at z = -140; a cyclist the next question is about comes from behind, this far off as it stops, and one of the everyday
 * traffic comes the other way, past the car 3 s after it stopped. */
function pullUp(from_:number){
  const path=[{x:3,z:from_},{x:3,z:-300}],who=user(path,7),stop={kind:'stop',at:at(-140)};let since=Infinity;
  const r=drive(route([{...rider,id:'rider',speed:7,path,waits:undefined}],[
    {...c,id:'pull-up',stages:[{...last,id:'only'}],place:{only:place(last.id,{pause:stop})},instructAt:at(-20),endAt:at(-139),quiet:[{x:0,z:-150,radius:25}],starts:[{actor:'rider',at:at(-100),delay:0}]},
    {...c,id:'move-off',stages:[last],place:{[last.id]:place(last.id,{pause:stop,when:{actor:'rider',at:{x:3,z:-125}}})},instructAt:at(-138),endAt:at(-200),quiet:[],starts:[]}]),'only',who,
    (t,car)=>{if(since===Infinity&&car.speed<.05&&car.position.z<-138)since=t;return [{id:'traffic-1',x:5,z:-158+6*(since===Infinity?0:t-since),heading:Math.PI,speed:6}]});
  return {...r,left:from_+125-who.travelled,waited:r.t-since,oncoming:r.seen[0]!.z};
}
it('pulled up, one coming the other way is let by first where whoever is asked about next is still a way off (Sheffield Middlewood Road 2, Wordsworth Avenue)',()=>{
  const r=pullUp(20);
  expect(r.asked).toBe(true);
  expect(r.oncoming,'gone by').toBeGreaterThan(-144);
  expect(r.left,'the cyclist not there yet').toBeGreaterThan(0);
});
it('and not where they are nearly there (Enfield Innova 2, Stafford 2)',()=>{
  const r=pullUp(-55);
  expect(r.asked).toBe(true);
  expect(r.waited).toBeLessThan(1);
});

/** The car waits at its line for one coming across; one of the everyday traffic in the next lane pulls out as that one goes by, this way. */
function nextLane(heading:number){
  const path=[{x:-150,z:-150},{x:150,z:-150}],who=user(path,8),mark=160;
  const r=drive(route([{...rider,id:'rider',speed:8,path,waits:undefined}],[{...c,stages:[last],place:{[last.id]:place(last.id,{pause:{kind:'stop',at:at(-140)},when:{actor:'rider',at:{x:10,z:-150}}})},
    instructAt:at(-20),endAt:at(-200),quiet:[{x:0,z:-150,radius:25}],starts:[{actor:'rider',at:at(-100),delay:0}]}]),last.id,who,()=>{
      const out=Math.max(0,who.travelled-mark+8)/8*4;
      return [{id:'traffic-1',x:4+Math.sin(heading)*out,z:-141-Math.cos(heading)*out,heading,speed:out>0?4:0}];
    });
  return {...r,past:who.travelled-mark};
}
it('one that waited in the next lane and pulls out after whoever is asked about does not hold the question up (Bodmin 1, Carminow Cross)',()=>{
  const r=nextLane(0);
  expect(r.asked).toBe(true);
  expect(r.past).toBeLessThan(1);
});
