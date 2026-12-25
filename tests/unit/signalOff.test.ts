import {describe,expect,it} from 'vitest';
import type {Vec2} from '../../src/contracts';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {signalOffAt} from '../../src/decision/signalOff';
import {Line} from '../../src/test/drivable';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import {loadScene} from './decisionDrive';

/** A way from its bends: straight on so far, then round by so many degrees (right +) at a radius of 6 m, and so on. */
function way(...parts:[straight:number,round:number][]){
  const path:Vec2[]=[{x:0,z:0}];let h=0;
  const on=(d:number)=>{const p=path.at(-1)!;path.push({x:p.x+Math.sin(h)*d,z:p.z-Math.cos(h)*d})};
  for(const [straight,round] of parts){
    for(let d=0;d<straight;d+=.5)on(.5);
    const turn=round*Math.PI/180,n=Math.ceil(Math.abs(turn)*6/.5);
    for(let i=0;i<n;i++){h+=turn/n;on(.5)}
  }
  const line=new Line(path);return {at:(s:number)=>line.at(s),length:line.length};
}

/** The signal goes off once the turn it was given for is done, as a car's own does, not where the scenario is over. */
describe("the learner's signal goes off after the turn",()=>{
  // (A quarter turn at 6 m is 9.4 m long.)
  it('at the end of a turn to the right, long before the end of the scenario',()=>{
    const w=way([20,90],[80,0]),off=signalOffAt(w.at,15,80,'right')!;
    expect(off).toBeGreaterThan(28);expect(off).toBeLessThan(33);
  });
  it('at the first turn, not at a later bend in the road turned into',()=>{
    expect(signalOffAt(way([20,-90],[60,-90],[40,0]).at,15,120,'left')).toBeLessThan(33);
  });
  it('after both halves of a turn across a central reservation',()=>{
    const off=signalOffAt(way([20,60],[5,40],[60,0]).at,15,80,'right')!;
    expect(off).toBeGreaterThan(34);expect(off).toBeLessThan(40);
  });
  it('after the turn, where the scenario is over before it is done',()=>{
    expect(signalOffAt(way([20,90],[60,0]).at,15,24,'right')).toBeGreaterThan(28);
  });
  it('at a slant, where the roads meet at one, but not before a sharper turn',()=>{
    expect(signalOffAt(way([20,30],[60,0]).at,15,60,'right')).toBeLessThan(26);
    expect(signalOffAt(way([20,30],[30,90],[40,0]).at,15,60,'right')).toBeGreaterThan(60);
  });
  it('not at a gentle bend, nor at a turn to the other side',()=>{
    expect(signalOffAt(way([20,20],[60,0]).at,15,60,'right')).toBeNull();
    expect(signalOffAt(way([20,90],[60,0]).at,15,60,'left')).toBeNull();
  });
  it('moving off, once out from the kerb',()=>{
    expect(signalOffAt(way([90,0]).at,5,60,'right',true)).toBe(23);
    expect(signalOffAt(way([90,0]).at,5,15,'right',true)).toBe(15);
  });

  // Loughborough 1 at the station: the signal stayed on for 57 m of the road turned into. Broich Terrace (Crieff 1), pulled up: the learner's to cancel.
  it('on the road: a right turn at lights, and pulling up',async()=>{
    const route=ALL_ROUTES.find(r=>r.id==='loughborough-1')!,{place}=await loadScene(route),path=decisionPath(place,route,[])!,line=new Line(path);
    const drive=(id:string)=>{
      const k=route.challenges.findIndex(c=>c.id===id),c=route.challenges[k]!,last=c.stages.at(-1)!,still=()=>{};let s=0,signal='off';
      const scene={car:()=>({...line.at(s),heading:0,speed:0,steerAngle:0}),actor:()=>undefined,traffic:()=>[],junctions:()=>[],setSignal:(v:string)=>{signal=v},say:still,freeze:still,paused:still,finished:still,holdLights:still} as unknown as RunnerScene;
      const runner=new DecisionRunner(route,path,LEARNER_CAR,scene) as unknown as {phase:string;stage:string;s(p:Vec2):number;assist:{placedAt(s:number):void};begin(k:number):void;submit(a:readonly string[]):void;continue():void;update():void};
      runner.begin(k);runner.stage=last.id;runner.phase='paused';
      const from=s=runner.s(c.place[last.id]!.pause.at),over=runner.s(c.endAt);runner.assist.placedAt(s);
      runner.submit(last.accepted[0]!);scene.setSignal(c.turn!);runner.continue();
      const on:number[]=[];for(;s<over+5;s++){runner.phase='drive';runner.assist.placedAt(s);runner.update();if(signal!=='off')on.push(s-from)}
      return {on:Math.max(0,...on),over:over-from};
    };
    const right=drive('station-lights');
    expect(right.over).toBeGreaterThan(80);
    expect(right.on).toBeGreaterThan(30);expect(right.on).toBeLessThan(45);
    const kerb=route.challenges.find(c=>c.selfCancel===false)!,stop=drive(kerb.id);
    expect(stop.on).toBeGreaterThan(stop.over);
  },60_000);
});
