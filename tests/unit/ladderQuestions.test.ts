import {describe,expect,it} from 'vitest';
import {amberRoom} from '../../src/decision/amber';
import {assessStage} from '../../src/decision/assess';
import {amberInTime,amberTooLate,greenStillCrossing} from '../../src/decision/lightQuestions';
import {CLEAR_BY_BUS,withPassedTraffic} from '../../src/decision/passing';
import {passingBus} from '../../src/decision/passingBus';
import {decisionPath} from '../../src/decision/plan';
import {BUS_ROOM,standing} from '../../src/decision/roundBus';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerActor,type RunnerScene} from '../../src/decision/runner';
import type {ChallengeDef,DecisionRoute} from '../../src/decision/route';
import {placeRoutePoints} from '../../src/decision/routePoints';
import {nextStep} from '../../src/decision/steps';
import {surfaceAt} from '../../src/world/roadGeometry';
import type {Vec2} from '../../src/contracts';
import {AMBER,RED_AMBER} from '../../src/world/trafficSignals';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {asDriven,loadScene} from './decisionDrive';

/** Questions that test a decision (the trial in Cambridge (Brookmount Court) 1): lights that change, someone still crossing, a stopped bus. */
const DT=1/60;
const trial=ALL_ROUTES.find(r=>r.id==='cambridge-brookmount-court-1')!;

/** A straight road north with lights at 200 m, one question about them, and the car driven to it by the runner. */
function street(lights:'amber'|'late-amber'|'green',cruise=11.2,walker?:{at:number;speed:number}){
  const at=(z:number)=>({x:0,z:-z}),LINE=200,walk=[{x:5,z:-LINE-3.5},{x:-5,z:-LINE-3.5}];
  const c:ChallengeDef={id:'lights',title:'Traffic lights ahead',where:'',instruction:'Follow the road ahead, please.',instructAt:at(100),
    starts:walker?[{actor:'walker',at:at(100),delay:0}]:[],lights:at(LINE),endAt:at(260),quiet:[],
    stages:[lights==='amber'?amberInTime():lights==='late-amber'?amberTooLate():greenStillCrossing()],
    place:{[lights==='green'?'green':'amber']:{pause:lights==='green'?{kind:'stop',at:at(LINE-2.6)}:{kind:'moving',at:at(LINE-(lights==='amber'?45:10))},lights,
      ...walker?{when:{actor:'walker',at:{x:walk[0]!.x-walker.at,z:walk[0]!.z}}}:{},frame:{yaw:0,pitch:20},state:''}}};
  const route={id:'street-1',title:'',scene:'',briefing:'',start:{x:0,z:0,headingDeg:0},through:[],challenges:[c],
    actors:walker?[{id:'walker',name:'pedestrian',colour:'#000000',speed:walker.speed,kind:'pedestrian',path:walk}]:[]} as unknown as DecisionRoute;
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},frozen=false,asked=false,t=0;
  // (The set as TrafficSignals has it: green to amber for 3 s to red; red to red and amber for 2 s to green.)
  let state='green',since=0,want='green';const seen:Array<{state:string;t:number}>=[{state,t:0}],looks:Array<string|null>=[];
  const show=(s:string)=>{state=s;since=0;seen.push({state:s,t})};
  const lamps=()=>{since+=DT;if(want==='red'&&state==='green')show('amber');else if(state==='amber'&&since>=AMBER)show('red');else if(want==='green'&&state==='red')show('red-amber');else if(state==='red-amber'&&since>=RED_AMBER)show('green')};
  const person:RunnerActor&{travelled:number;started:boolean}={get pose(){return {position:{x:5-this.travelled,z:walk[0]!.z}}},started:false,travelled:0,path:walk,pace:null,setTiming(d){this.started=d<1},reset(){this.travelled=0},
    get present(){return this.travelled<10}};
  const none=()=>{};
  const at2:{speed:number;room:number;lamp:string;t:number;walked:number}={speed:0,room:0,lamp:'',t:0,walked:0};
  const scene:RunnerScene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:id=>walker&&id==='walker'?person:undefined,
    setSignal:none,say:none,freeze:on=>{frozen=on},finished:none,look:side=>{looks.push(side)},
    signals:()=>[{id:'s',group:'g',lane:at(LINE),heading:0,state}],
    holdLights:(_,aspect)=>{want=aspect==='red'?'red':'green';if(want==='red'&&state==='green')show('amber')},
    paused:p=>{if(p){asked=true;Object.assign(at2,{speed:car.speed,room:LINE+car.position.z-2.15,lamp:state,t,walked:person.travelled})}}};
  const runner=new DecisionRunner(route,[at(0),at(150),at(300),at(420)],LEARNER_CAR,scene);
  runner.begin(null);
  const step=()=>{
    t+=DT;
    if(!frozen){
      const go=runner.controls();
      // (No faster than the street allows.)
      car=stepVehicle(car,car.speed>=cruise&&go.throttle>0?{...go,throttle:0}:go,LEARNER_CAR,DT);lamps();
      if(person.started&&person.travelled<10)person.travelled=Math.min(10,person.travelled+Math.min(walker!.speed,person.pace??Infinity)*DT);
      runner.update();
    }
  };
  return {route,runner,seen,looks,at:at2,step,get car(){return car},get asked(){return asked},get t(){return t},person,line:LINE,
    ask(){for(let i=0;i<90/DT&&!asked;i++)step();expect(asked).toBe(true)},
    answer(sequence:string[]){const v=runner.submit(sequence);runner.continue();return v}};
}

describe('lights that change to amber as the question is asked',()=>{
  it.each([6,9,11.2])('coming at %f m/s: with room to stop gently, and too late to stop but by braking hard',v=>{
    // (Stopping from there after a second's thought takes 2 m/s²; from the late one, more than any driver should ask of the one behind.)
    const early=amberRoom('amber',v),late=amberRoom('late-amber',v);
    expect(v*v/(2*(early-v))).toBeCloseTo(2,1);
    expect(v*v/(2*late)).toBeGreaterThan(3.9);
    expect(late/v).toBeLessThan(1);
    // (Through before the red, at the speed it comes at.)
    expect((late+4.3)/v).toBeLessThan(AMBER);
  });
  it.each([6,9,11.2])('coming at %f m/s: asked at that point, amber that very moment, green until then',v=>{
    for(const kind of ['amber','late-amber'] as const){
      const s=street(kind,v);s.ask();
      expect(s.at.speed).toBeGreaterThan(v-.6);
      expect(Math.abs(s.at.room-amberRoom(kind,s.at.speed))).toBeLessThan(.3);
      expect(s.at.lamp).toBe('amber');
      expect(s.seen.map(x=>x.state)).toEqual(['green','amber']);
    }
  });
  it('stopped for: amber 3 s, red, the car at its line; then red and amber 2 s, green, both ways looked, and on by itself, nothing more asked',()=>{
    const s=street('amber');s.ask();
    expect(s.answer(['mirror-interior','give-way']).faults).toEqual([]);
    let stopped=0,wentAt=0,over=false;
    for(let i=0;i<40/DT&&!wentAt;i++){
      s.step();
      const front=-s.car.position.z+2.15;
      if(front>s.line&&s.seen.at(-1)!.state!=='green')over=true;
      if(!stopped&&s.car.speed<.05)stopped=front;
      if(stopped&&s.car.speed>1)wentAt=s.t;
    }
    expect(over).toBe(false);
    expect(s.line-stopped).toBeGreaterThan(0);expect(s.line-stopped).toBeLessThan(1.6);
    expect(s.seen.map(x=>x.state)).toEqual(['green','amber','red','red-amber','green']);
    const when=(k:number)=>s.seen[k]!.t;
    expect(when(2)-when(1)).toBeCloseTo(3,1);expect(when(4)-when(3)).toBeCloseTo(2,1);
    expect(s.looks).toEqual(['right','left',null]);
    expect(wentAt-when(4)).toBeGreaterThan(1.5);expect(wentAt-when(4)).toBeLessThan(4);
    expect(s.runner.records).toHaveLength(1);
  });
  it('going on at it is held, and marked; the car stops all the same',()=>{
    const s=street('amber');s.ask();
    const v=s.answer(['mirror-interior','go']);
    expect(v.intervened).toBe(true);expect(v.faults.map(f=>[f.ruleId,f.level])).toEqual([['went-on-at-amber','serious']]);
    for(let i=0;i<8/DT;i++)s.step();
    expect(s.car.speed).toBeLessThan(.05);expect(-s.car.position.z+2.15).toBeLessThan(s.line);
  });
  it('too late to stop: on through before the red, not braking for it; to stop is marked',()=>{
    const s=street('late-amber');s.ask();
    expect(s.answer(['mirror-interior','go']).faults).toEqual([]);
    let least=Infinity;
    while(-s.car.position.z-2.15<s.line){s.step();least=Math.min(least,s.car.speed);if(s.t>90)break}
    expect(least).toBeGreaterThan(10);expect(s.seen.at(-1)!.state).toBe('amber');
    const c=s.route.challenges[0]!;
    expect(assessStage(c,'amber',['mirror-interior','give-way']).faults.map(f=>[f.ruleId,f.level])).toEqual([['braked-hard','serious']]);
  });
});

describe('green with someone still on the crossing',()=>{
  it('red as the car comes, green as it is asked with them in front of it; off the crossing, the car looks both ways and goes',()=>{
    const s=street('green',11.2,{at:5,speed:1.3});s.ask();
    expect(s.at.speed).toBeLessThan(.06);expect(s.at.lamp).toBe('green');
    expect(s.seen.map(x=>x.state)).toEqual(['green','amber','red','red-amber','green']);
    expect(s.at.walked).toBeGreaterThan(4.5);expect(s.at.walked).toBeLessThan(6);
    const v=s.answer(['mirror-interior','give-way']);
    expect(v.faults).toEqual([]);expect(v.next).toBe('done');
    let gone=0;
    for(let i=0;i<30/DT&&!gone;i++){s.step();if(s.car.speed>.3)gone=s.person.travelled}
    expect(gone).toBeGreaterThan(9.6);
    expect(s.looks).toEqual(['right','left',null]);
  });
  it('going at them is dangerous, whatever the light shows',()=>{
    const c=trial.challenges.find(c=>c.id==='hedges-crossing')!;
    expect(assessStage(c,'green',['mirror-interior','go'])).toMatchObject({intervened:true,faults:[{level:'dangerous'}]});
  });
});

describe('the car\'s way round a stopped bus',()=>{
  it.each(ALL_ROUTES.filter(r=>r.challenges.some(c=>c.passes)).map(r=>[r.id,r] as const))('%s: a metre and more beside it all along, out well before, never near the far kerb, back in its lane after',async(_,trial)=>{
    const c=trial.challenges.find(c=>c.passes)!,{place,keepClear}=await loadScene(trial),bare={...trial,challenges:trial.challenges.map(({passes:_,...c})=>c)},way=decisionPath(place,trial,keepClear)!,lane=decisionPath(place,bare,keepClear)!;
    const {at:bus,dir}=standing(trial.actors.find(a=>a.id===c.passes)!),right={x:-dir.z,z:dir.x};
    const from=(p:{x:number;z:number})=>({on:(p.x-bus.x)*dir.x+(p.z-bus.z)*dir.z,off:(p.x-bus.x)*right.x+(p.z-bus.z)*right.z});
    // The way by the bus while its question is in hand: only then does it stand there (RouteActor.waits). A set can go along the same road before (Widnes 5: no bus).
    const byBus=(path:Vec2[])=>{
      const s=[0];for(let i=1;i<path.length;i++)s.push(s[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
      const at=placeRoutePoints(trial,path),asked=at.get(c.instructAt)!,over=at.get(c.endAt)!;
      expect(over,'the question ends after it is asked').toBeGreaterThan(asked);
      return path.map((p,i)=>({p,i,...from(p)})).filter(q=>s[q.i]!>=asked&&s[q.i]!<=over+40&&Math.abs(q.on)<60&&Math.abs(q.off)<8);
    };
    /** The corners and sides of the car at each point of the way by the bus, and the room beside the bus where it is level with it. */
    const cars=(path:Vec2[])=>byBus(path).flatMap(({i})=>{
      const a=path[i]!,b=path[i+1];if(!b)return [];
      const l=Math.hypot(b.x-a.x,b.z-a.z)||1,f={x:(b.x-a.x)/l,z:(b.z-a.z)/l},r={x:-f.z,z:f.x};
      return [-2.15,0,2.15].flatMap(u=>[-.9,.9].map(v=>{const p={x:a.x+f.x*u+r.x*v,z:a.z+f.z*u+r.z*v},q=from(p);return {p,r,v,on:q.on,room:Math.abs(q.on)<5.75?q.off-1.275:null}}));
    });
    const near=byBus(way),beside=cars(way).filter(q=>q.room!==null);
    expect(near.length).toBeGreaterThan(20);expect(beside.length).toBeGreaterThan(20);
    for(const q of beside)expect(q.room,`beside the bus at ${q.on.toFixed(1)}`).toBeGreaterThan(BUS_ROOM);
    // (On the road, and a hand off the far kerb.)
    for(const q of cars(way))if(q.v>0&&Math.abs(q.on)<25)expect(surfaceAt(place,q.p.x+q.r.x*.3,q.p.z+q.r.z*.3)?.kind,`off the road at ${q.on.toFixed(1)}`).toBe('carriageway');
    // The measure tells: kept to its lane there, or by a bus standing half a metre further out, the car has not that room.
    const least=(path:Vec2[],out=0)=>Math.min(...cars(path).flatMap(q=>q.room===null?[]:[q.room-out]));
    expect(least(lane),'in its lane').toBeLessThan(BUS_ROOM);expect(least(way,.5),'the bus further out').toBeLessThan(BUS_ROOM);
    // Its own lane again a little after it, as without a bus; and up to the place where it holds back.
    const off=(p:{x:number;z:number})=>Math.min(...lane.slice(1).map((b,i)=>{const a=lane[i]!,dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z)}));
    for(const q of near)if(q.on>24||q.on<-24)expect(off(q.p),`at ${q.on.toFixed(1)}`).toBeLessThan(.05);
    // Held back, a car's length and more behind it.
    const hold=from(c.place['clear']!.pause.at);
    expect(-hold.on-5.75-2.15).toBeGreaterThan(4.3);
  },60_000);
  it('with someone coming: hold back, then pass; with nobody: pass at once, and to wait is a hesitation',async()=>{
    const route=await asDriven(trial),c=route.challenges.find(c=>c.passes)!;
    expect(c.stages.map(s=>s.safe)).toEqual(['wait','go']);
    expect(assessStage(c,'coming',['mirror-interior','go'])).toMatchObject({intervened:true,faults:[{level:'dangerous'}]});
    const clear=withPassedTraffic(trial,()=>CLEAR_BY_BUS-.01).challenges.find(c=>c.passes)!;
    expect(clear.stages).toHaveLength(1);
    expect(clear.starts.map(s=>s.actor)).toEqual([clear.passes]);expect(clear.place['coming']!.when).toBeUndefined();
    const [st]=clear.stages;
    expect(st!.safe).toBe('go');expect(assessStage(clear,'coming',st!.accepted[0]!).faults).toEqual([]);
    expect(assessStage(clear,'coming',['mirror-interior','give-way']).faults.map(f=>f.ruleId)).toEqual(['hesitation']);
  },60_000);
  it('marks each slip on the way round it by how much it matters, and none as dangerous with nobody coming',()=>{
    const c={id:'bus',stages:passingBus('white car')},levels=(...q:string[])=>assessStage(c,'clear',q).faults.map(f=>f.level).sort();
    const I='mirror-interior',R='mirror-right',S='signal-right';
    expect(levels(R,I,S,'go')).toEqual(['feedback']);
    expect(levels(S,I,R,'go')).toEqual(['minor','minor']);
    expect(levels(I,S,R,'go')).toEqual(['minor']);
    expect(levels(I,'signal-left',R,S,'go')).toEqual(['minor']);
    expect(levels(R,S,'go')).toEqual(['feedback','minor','minor']);
    expect(levels(I,S,'go')).toEqual(['minor','serious']);
    expect(levels(I,R,'go')).toEqual(['serious']);
    expect(levels('go')).toContain('serious');expect(levels('go')).not.toContain('dangerous');
    expect(levels(I,R,'give-way')).toEqual(['minor']);
  });
  it('asks for the checks, then the signal, then the decision',()=>{
    const [,clear]=passingBus('white car');
    expect(nextStep(clear,[])!.target).toBe('mirror-interior');
    expect(nextStep(clear,['mirror-interior','mirror-right'])!.target).toBe('signal-right');
    expect(nextStep(clear,['mirror-interior','mirror-right','signal-right'])).toMatchObject({ask:'Your decision',options:['give-way','go']});
  });
});

describe('where these questions are asked',()=>{
  it('amber: in the one set on trial; a bus: only one the question is about, with someone coming the other way',()=>{
    let buses=0;
    for(const r of ALL_ROUTES){
      for(const a of r.actors)if(a.kind==='bus')expect(r.challenges.some(c=>c.passes===a.id),`${r.id} ${a.id}`).toBe(true);
      for(const c of r.challenges){
        if(c.passes){
          buses++;
          expect(r.actors.find(a=>a.id===c.passes)?.kind,`${r.id} ${c.id}`).toBe('bus');
          expect(c.stages.map(s=>s.safe),`${r.id} ${c.id}`).toEqual(['wait','go']);
          const other=c.place['coming']!.when!.actor;
          expect(other,`${r.id} ${c.id}`).not.toBe(c.passes);expect(c.place['clear']!.when!.actor,`${r.id} ${c.id}`).toBe(other);
        }
        if(r!==trial)for(const p of Object.values(c.place))expect([undefined,'red','green'],`${r.id} ${c.id}`).toContain(p.lights);
      }
    }
    expect(buses).toBeGreaterThan(1);
  });
});

describe('lights about to change for a question, with an everyday car ahead',()=>{
  it('wait for one that can stop, not for one too near the line to: it goes on through the amber (Chertsey 2)',async()=>{
    const {DecisionRunner}=await import('../../src/decision/runner');
    const before=(x:number,speed:number,shown='green')=>(DecisionRunner.prototype as unknown as {trafficBefore(this:object,line:object):string|null}).trafficBefore.call({
      carS:()=>0,s:()=>40,route:{challenges:[{}]},challenge:0,shows:()=>shown,assist:{pointAt:(d:number)=>({x:d,z:0})},
      scene:{traffic:()=>[{id:'ahead',x,z:0,heading:Math.PI/2,speed,halfLength:2.1}]}},{x:40,z:0});
    expect(before(15,8.5)).toBe('ahead');
    expect(before(33,8.5)).toBeNull();
    // (Hardly moving, it stops; and at a light red already it waits to be let through.)
    expect(before(33,1)).toBe('ahead');expect(before(33,8.5,'red')).toBe('ahead');
  });
  it('let a bus turning off at the line through, its middle past the car\'s way and its back end across it (Rhyl 1, Marsh Road: the car stood behind it for 45 s)',async()=>{
    const {DecisionRunner}=await import('../../src/decision/runner');
    const before=(z:number,halfLength:number,heading=0)=>(DecisionRunner.prototype as unknown as {trafficBefore(this:object,line:object):string|null}).trafficBefore.call({
      carS:()=>0,s:()=>40,route:{challenges:[{}]},challenge:0,shows:()=>'red',assist:{pointAt:(d:number)=>({x:d,z:0})},
      scene:{traffic:()=>[{id:'ahead',x:36,z,heading,speed:0,halfLength}]}},{x:40,z:0});
    expect(before(-5,5.5)).toBe('ahead');
    // (Clear of it: a car as far off, the bus further on, and one alongside in the next lane.)
    expect(before(-5,2.1)).toBeNull();expect(before(-7,5.5)).toBeNull();expect(before(-3.2,5.5,Math.PI/2)).toBeNull();
  });
});
