import {describe,expect,it} from 'vitest';
import {HELD_AGAIN,HELD_MOST,HeldUp,atLights,inTheWay,waitsForLearner} from '../../src/decision/heldUp';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {ALL_ROUTES} from '../../src/decision/routes';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';

describe('a question comes, whatever everyday traffic does',()=>{
  it('adds up the time held, small movements and all, from one question to the next',()=>{
    const h=new HeldUp();let t=0,first=0,times=0;
    // (Nose to nose: held two seconds, then half a second's creep, over and over.)
    for(;t<40;t+=.1){const creep=t%2.5>2;if(h.step(.1,!creep,creep?.8:0)){first||=t;times++}}
    expect(first).toBeGreaterThan(HELD_MOST);
    expect(first).toBeLessThan(HELD_MOST*1.35);
    expect(times).toBeGreaterThan((40-first)/HELD_AGAIN/2);
    h.reset();
    expect(h.step(1,true)).toBe(false);
    // Following someone, however long, is not being held up.
    for(let i=0;i<100;i++)expect(h.step(1,true,6)).toBe(false);
  });
  it('knows who waits at lights, and who is in the way',()=>{
    const all=[{id:'a',why:'behind b'},{id:'b',why:'behind c'},{id:'c',why:'lights'},{id:'d',why:'behind e'},{id:'e',why:'behind d'}];
    expect(['a','c','d'].map(id=>atLights(id,all))).toEqual([true,true,false]);
    expect(['learner','junction kept clear','behind b'].map(why=>waitsForLearner({why,speed:0}))).toEqual([true,true,false]);
    expect(waitsForLearner({why:'learner (creeping past)',speed:2})).toBe(false);
    expect(inTheWay([{x:2,z:5},{x:6,z:5}],[{x:0,z:0},{x:0,z:5}],3)).toEqual([{x:2,z:5}]);
  });
  it('takes cars standing nose to nose with the learner out of its way in good time, though it backs and comes on again (Goodmayes 1)',()=>{
    const route=ALL_ROUTES.find(r=>r.id==='brentwood-1')!,c=route.challenges[1]!,still=()=>{},gone:number[]=[];
    const path=[{x:route.start.x,z:route.start.z},{x:route.start.x+4000,z:route.start.z}];
    let x=path[0]!.x+60,speed=0,t=0;
    const car=()=>({id:'other',x:x+5.5,z:path[0]!.z,heading:-Math.PI/2,speed:.2,halfWidth:.9,halfLength:2.2,why:'learner (creeping past)'});
    const scene={car:()=>({x,z:path[0]!.z,heading:Math.PI/2,speed,steerAngle:0}),actor:()=>undefined,setSignal:still,say:still,freeze:still,paused:still,finished:still,holdLights:still,
      traffic:()=>gone.length?[]:[car()],retire:()=>gone.push(t)} as unknown as RunnerScene;
    const runner=new DecisionRunner({...route,challenges:[{...c,place:Object.fromEntries(Object.entries(c.place).map(([k,p])=>[k,{...p,pause:{kind:'moving' as const,at:{x:path[0]!.x+3000,z:path[0]!.z}}}]))}]},path,LEARNER_CAR,scene);
    runner.begin(null);
    // (It backs a little and comes on again every few seconds, faster than a walk, as it did there.)
    for(;t<60&&!gone.length;t+=1/60){const back=t%8>6.5;speed=back?1.2:0;x+=(back?(t%8>7.25?1:-1):0)*1.2/60;runner.controls();runner.update()}
    expect(gone.length).toBeGreaterThan(0);
    expect(gone[0]).toBeLessThan(40);
  });
  it('does not stand for good behind one of the route\'s own road users that is held up itself (Chelmsford 1)',()=>{
    const route=ALL_ROUTES.find(r=>r.id==='brentwood-1')!,c=route.challenges[1]!,still=()=>{},{x,z}=route.start,path=[{x,z},{x:x+4000,z}],id=route.actors[0]!.id;
    const user={pose:{position:{x:x+68,z}},started:true,travelled:68,path,present:true,speed:0,pace:0,setTiming:still,reset:still,placeAt(s:number){user.travelled=s;user.pose.position.x=x+s}};
    const gone:string[]=[];
    const scene={car:()=>({x:x+60,z,heading:Math.PI/2,speed:0,steerAngle:0}),actor:(a:string)=>a===id?user:undefined,setSignal:still,say:still,freeze:still,paused:still,finished:still,holdLights:still,
      traffic:()=>gone.length?[]:[{id:'other',x:x+75,z,heading:Math.PI/2,speed:0,why:'blocked by '+id}],retire:(q:string)=>gone.push(q)} as unknown as RunnerScene;
    const far={kind:'moving' as const,at:{x:x+3000,z}};
    const runner=new DecisionRunner({...route,challenges:[{...c,starts:[],place:Object.fromEntries(Object.entries(c.place).map(([k])=>[k,{...c.place[k]!,when:undefined,pause:far}])) as never}]},path,LEARNER_CAR,scene);
    runner.begin(null);
    let t=0;for(;t<60&&user.travelled<70;t+=1/60){runner.controls();runner.update()}
    expect(gone).toEqual(['other']);
    expect(t).toBeLessThan(40);
    expect(user.travelled).toBeGreaterThan(80);
  });
});
