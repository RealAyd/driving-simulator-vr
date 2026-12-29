import {describe,expect,it} from 'vitest';
import type {Vec2} from '../../src/contracts';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';

describe('standing in a queue',()=>{
  // Goodmayes, Green Lane and Goodmayes Lane: the car's own line was held green and the queue's, a stage of its own,
  // stayed red for as long: neither moved again.
  it('turns the line the queue waits at green, though the car goes another way',()=>{
    // (Its one scenario is far up the road.)
    const real=ALL_ROUTES.find(r=>r.id==='brentwood-1')!,first=real.challenges[0]!,on=(z:number)=>({x:0,z});
    const far={...first,instructAt:on(-300),endAt:on(-380),quietUntil:undefined,lights:undefined,starts:[],place:Object.fromEntries(first.stages.map(q=>[q.id,{...first.place[q.id]!,when:undefined,pause:{kind:'stop' as const,at:on(-350)}}]))};
    const route={...real,start:{x:0,z:0,headingDeg:0},challenges:[far],actors:[]} as unknown as typeof real;
    const own={id:'own',group:'a',lane:{x:0,z:-22},heading:0,state:'red'},queues={id:'queue',group:'a',lane:{x:-6,z:-18},heading:-.5,state:'red'};
    let green:Vec2|null=null,queue=false,gone=false;const still=()=>{};
    const ahead=(id:string,x:number,z:number,why:string,heading=0)=>({id,x,z,heading,speed:0,halfWidth:.9,halfLength:2.15,why});
    const scene={car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,signals:()=>[own,queues],
      traffic:()=>gone?[]:queue?[ahead('a',0,-6.5,'behind b'),ahead('b',-1.5,-10,'lights',-.5)]:[ahead('a',0,-6.5,'lights')],
      holdLights:(at:Vec2|null)=>{green=at},setSignal:still,say:still,freeze:still,paused:still,finished:still} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,[{x:0,z:1},{x:0,z:-400}],LEARNER_CAR,scene);
    runner.begin(null);
    const stand=(seconds:number)=>{for(let i=0;i<seconds*60;i++){runner.controls();runner.update()}};
    stand(14);
    expect(green).toMatchObject(own.lane);
    // (One has pulled in ahead since, waiting at the other line.)
    queue=true;stand(14);
    expect(green).toMatchObject(queues.lane);
    // (The queue has gone, and the car is at its own line, red all the while: that turns green, or it stood there for good.)
    gone=true;stand(14);
    expect(green).toMatchObject(own.lane);
  });
  // Bridgend 1: the car's own line was held green, and so the one inside the junction red, where one stood with another behind it
  // across the way of the queue. Nobody moved for 155 s.
  it.each(['crossing c','blocked by c'])('turns the line inside the junction green first, for one that stands there with the queue held by it (%s)',why=>{
    const real=ALL_ROUTES.find(r=>r.id==='brentwood-1')!,first=real.challenges[0]!,on=(z:number)=>({x:0,z});
    const far={...first,instructAt:on(-300),endAt:on(-380),quietUntil:undefined,lights:undefined,starts:[],place:Object.fromEntries(first.stages.map(q=>[q.id,{...first.place[q.id]!,when:undefined,pause:{kind:'stop' as const,at:on(-350)}}]))};
    const route={...real,start:{x:0,z:0,headingDeg:0},challenges:[far],actors:[]} as unknown as typeof real;
    const own={id:'own',group:'a',lane:{x:0,z:-18},heading:0,state:'red'},inner={id:'inner',group:'a',lane:{x:6,z:-30},heading:Math.PI/2,state:'red'};
    let green:Vec2|null=null,jam=true;const still=()=>{};
    const one=(id:string,x:number,z:number,why:string,heading=0)=>({id,x,z,heading,speed:0,halfWidth:.9,halfLength:2.15,why});
    const scene={car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,signals:()=>[own,inner],
      traffic:()=>jam?[one('a',0,-6.5,'behind b'),one('b',0,-20,why),one('c',-3,-30,'behind d',Math.PI/2),one('d',3.5,-30,'lights',Math.PI/2)]:[],
      holdLights:(at:Vec2|null)=>{green=at},setSignal:still,say:still,freeze:still,paused:still,finished:still} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,[{x:0,z:1},{x:0,z:-400}],LEARNER_CAR,scene);
    runner.begin(null);
    const stand=(seconds:number)=>{for(let i=0;i<seconds*60;i++){runner.controls();runner.update()}};
    stand(14);
    expect(green).toMatchObject(inner.lane);
    // (Then the car's own.)
    jam=false;stand(14);
    expect(green).toMatchObject(own.lane);
  });
  // Tottenham 1, Great Cambridge Road: turned right, it stood at the junction's inner line in the outer lane of a wide road, 3.3 m beside
  // the lane the line is drawn for. Not taken to be at it, its light stayed red for as long as the car's own was held green: 46 s.
  it('finds the line the queue waits at as wide as its lights reach',()=>{
    const real=ALL_ROUTES.find(r=>r.id==='brentwood-1')!,first=real.challenges[0]!,on=(z:number)=>({x:0,z});
    const far={...first,instructAt:on(-300),endAt:on(-380),quietUntil:undefined,lights:undefined,starts:[],place:Object.fromEntries(first.stages.map(q=>[q.id,{...first.place[q.id]!,when:undefined,pause:{kind:'stop' as const,at:on(-350)}}]))};
    const route={...real,start:{x:0,z:0,headingDeg:0},challenges:[far],actors:[]} as unknown as typeof real;
    const held=(reach:number)=>{
      const own={id:'own',group:'a',lane:{x:0,z:-18},reach:2.5,heading:0,state:'red'},inner={id:'inner',group:'a',lane:{x:6,z:-30},reach,heading:Math.PI/2,state:'red'};
      let green:Vec2|null=null;const still=()=>{};
      const one=(id:string,x:number,z:number,why:string,heading=0)=>({id,x,z,heading,speed:0,halfWidth:.9,halfLength:2.15,why});
      const scene={car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,signals:()=>[own,inner],
        traffic:()=>[one('a',0,-6.5,'behind b'),one('b',0,-20,'behind c',.6),one('c',3.5,-26.7,'lights',Math.PI/2)],
        holdLights:(at:Vec2|null)=>{green=at},setSignal:still,say:still,freeze:still,paused:still,finished:still} as unknown as RunnerScene;
      const runner=new DecisionRunner(route,[{x:0,z:1},{x:0,z:-400}],LEARNER_CAR,scene);
      runner.begin(null);
      for(let i=0;i<14*60;i++){runner.controls();runner.update()}
      return {green,inner:inner.lane};
    };
    const wide=held(5.7),narrow=held(2.5);
    expect(wide.green).toMatchObject(wide.inner);
    // (Beside a line that is not its own, as before: that is left as it is.)
    expect(narrow.green).not.toMatchObject(narrow.inner);
  });
  // Wanstead 1, High Street: fourth in the queue for the next lights, it stood 11 m past its scenario's own. Taken for still at
  // those, its wait was not counted, and it stood there for the whole of the red (48 s).
  it('turns them green though the lights of its scenario are only just behind it, and keeps them so as the queue moves off',()=>{
    const real=ALL_ROUTES.find(r=>r.id==='brentwood-1')!,first=real.challenges[0]!,on=(z:number)=>({x:0,z});
    const stand=(behind:number)=>{
      // (Its questions still to come, up the road: none is asked here.)
      const here={...first,instructAt:on(40),endAt:on(-380),quietUntil:undefined,lights:on(behind),starts:[],place:Object.fromEntries(first.stages.map(q=>[q.id,{...first.place[q.id]!,when:undefined,lights:undefined,pause:{kind:'stop' as const,at:on(-350)}}]))};
      const route={...real,start:{x:0,z:0,headingDeg:0},challenges:[here],actors:[]} as unknown as typeof real;
      const next={id:'next',group:'b',lane:{x:0,z:-23},heading:0,state:'red'};let green:Vec2|null=null,moving=false;const still=()=>{};
      const one=(id:string,z:number,why:string)=>({id,x:0,z,heading:0,speed:moving?2:0,halfWidth:.9,halfLength:2.15,why:moving?'':why});
      const scene={car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,signals:()=>[next],
        traffic:()=>[one('a',-6.5,'behind b'),one('b',-13,'behind c'),one('c',-20,'lights')],
        holdLights:(at:Vec2|null)=>{green=at},setSignal:still,say:still,freeze:still,paused:still,finished:still} as unknown as RunnerScene;
      const runner=new DecisionRunner(route,[{x:0,z:60},{x:0,z:-400}],LEARNER_CAR,scene);
      runner.begin(null);
      const wait=(seconds:number)=>{for(let i=0;i<seconds*60;i++){runner.controls();runner.update()}return green};
      const early=wait(10),after=wait(4);moving=true;
      return {early,after,off:wait(3),next:next.lane};
    };
    const r=stand(11);
    expect(r.early).not.toMatchObject(r.next);
    expect(r.after).toMatchObject(r.next);
    expect(r.off).toMatchObject(r.next);
    // (Not while it is still at its own.)
    expect(stand(1).after).not.toMatchObject(r.next);
  });
  // Grantham Somerby 2, Station Road: held green from first to last, with the junction full of those who waited for another way in, red for as
  // long. And never let go where a question comes at those lights: it would be asked with them red.
  it.each([['lets lights held green for it go as they would, once it has stood behind others that long',-350,false],['but not where a question comes at them',-20,true]] as const)('%s',(_,asked,kept)=>{
    const real=ALL_ROUTES.find(r=>r.id==='brentwood-1')!,first=real.challenges[0]!,on=(z:number)=>({x:0,z});
    const far={...first,instructAt:on(asked+15),endAt:on(asked-30),quietUntil:undefined,lights:undefined,starts:[],place:Object.fromEntries(first.stages.map(q=>[q.id,{...first.place[q.id]!,when:undefined,pause:{kind:'stop' as const,at:on(asked)}}]))};
    const route={...real,start:{x:0,z:0,headingDeg:0},challenges:[far],actors:[]} as unknown as typeof real;
    const own={id:'own',group:'a',lane:{x:0,z:-18},heading:0,state:'red'};let green:Vec2|null=null,z=0,alone=false;const still=()=>{};
    const one=(id:string,at:number,why:string)=>({id,x:0,z:at,heading:0,speed:0,halfWidth:.9,halfLength:2.15,why});
    const scene={car:()=>({x:0,z,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,signals:()=>[own],traffic:()=>alone?[]:[one('a',-6.5,'behind b'),one('b',-13,'lights')],
      holdLights:(at:Vec2|null)=>{green=at;own.state=at?'green':'red'},setSignal:still,say:still,freeze:still,paused:still,finished:still} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,[{x:0,z:1},{x:0,z:-400}],LEARNER_CAR,scene);runner.begin(null);
    const stand=(seconds:number)=>{for(let i=0;i<seconds*60;i++){runner.controls();runner.update()}return green};
    expect(stand(14)).toMatchObject(own.lane);
    // (And not taken in hand again a few seconds on: the other ways in have their green first.)
    for(let t=0;t<4;t++)if(kept)expect(stand(14)).toMatchObject(own.lane);else expect(stand(14)).toBeNull();
    // (Those ahead gone and the car at the line itself, red: green for it after a while, as at any lights.)
    alone=true;z=-12;stand(2);expect(stand(13)).toMatchObject(own.lane);
  });
  // (Each waiting for the next: only the nearest was taken off, and the next came up, as stuck as it was.)
  it('stood long behind a queue that does not move, takes it off the road from the one at its head, until the car is free',()=>{
    const real=ALL_ROUTES.find(r=>r.id==='brentwood-1')!,first=real.challenges[0]!,on=(z:number)=>({x:0,z});
    const far={...first,instructAt:on(-300),endAt:on(-380),quietUntil:undefined,lights:undefined,starts:[],place:Object.fromEntries(first.stages.map(q=>[q.id,{...first.place[q.id]!,when:undefined,pause:{kind:'stop' as const,at:on(-350)}}]))};
    const route={...real,start:{x:0,z:0,headingDeg:0},challenges:[far],actors:[]} as unknown as typeof real,off:string[]=[],still=()=>{};
    const one=(id:string,z:number,why:string)=>({id,x:0,z,heading:0,speed:0,halfWidth:.9,halfLength:2.15,why});
    const scene={car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,signals:()=>[],traffic:()=>[one('near',-6.5,'behind next'),one('next',-13,'behind head'),one('head',-20,'held back')].filter(q=>!off.includes(q.id)),
      retire:(id:string)=>{off.push(id)},holdLights:still,setSignal:still,say:still,freeze:still,paused:still,finished:still} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,[{x:0,z:1},{x:0,z:-400}],LEARNER_CAR,scene);
    runner.begin(null);
    for(let i=0;i<46*60;i++){runner.controls();runner.update()}
    expect(off).toEqual(['head','next','near']);
  });
});
