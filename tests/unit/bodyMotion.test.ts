import {describe,expect,it} from 'vitest';
import {BodyMotion} from '../../src/cockpit/bodyMotion';
import {FixedStepClock} from '../../src/engine/clock';

const DEG=Math.PI/180,DT=1/60;
/** Runs `seconds` of driving: speed and heading from functions of time. */
function run(b:BodyMotion,seconds:number,speed:(t:number)=>number,heading:(t:number)=>number=()=>0,from=0){
  const seen:{t:number;pitch:number;roll:number}[]=[];
  for(let t=from;t<from+seconds;t+=DT){b.update(DT,speed(t),heading(t));seen.push({t,pitch:b.pitch,roll:b.roll})}
  return seen;
}

describe('body motion',()=>{
  it('level and still at a steady speed in a straight line',()=>{
    const b=new BodyMotion();
    run(b,5,()=>13.4);
    expect(Math.abs(b.pitch)).toBeLessThan(.01*DEG);
    expect(Math.abs(b.roll)).toBeLessThan(.01*DEG);
  });
  it('braking hard dips the nose about 1.5°; pulling away lifts it, less',()=>{
    const b=new BodyMotion();
    run(b,3,t=>Math.max(0,13.4-7.5*t));
    // (Then at rest: it rocks back past level before it settles.)
    const brake=new BodyMotion();
    const s=run(brake,1.5,t=>13.4-7.5*t);
    expect(Math.max(...s.map(x=>x.pitch))/DEG).toBeGreaterThan(1.3);
    expect(Math.max(...s.map(x=>x.pitch))/DEG).toBeLessThan(1.9);
    const go=new BodyMotion();
    const g=run(go,2,t=>2.6*t);
    expect(Math.min(...g.map(x=>x.pitch))/DEG).toBeLessThan(-.4);
    expect(Math.min(...g.map(x=>x.pitch))/DEG).toBeGreaterThan(-.8);
  });
  it('comes to rest with a small rock back past level, then settles',()=>{
    const b=new BodyMotion();
    // Braking at 4 m/s² from 10 m/s: stopped at 2.5 s.
    const s=run(b,6,t=>Math.max(0,10-4*t));
    const after=s.filter(x=>x.t>2.5);
    expect(Math.min(...after.map(x=>x.pitch))).toBeLessThan(0);
    expect(Math.min(...after.map(x=>x.pitch))/DEG).toBeGreaterThan(-.6);
    expect(Math.abs(s.at(-1)!.pitch)).toBeLessThan(.02*DEG);
  });
  it('leans out of a bend: a right-hand bend leans the body left, about 2° at a firm turn',()=>{
    const b=new BodyMotion();
    // 10 m/s round a 22 m radius: 4.5 m/s² sideways.
    run(b,4,()=>10,t=>t*10/22);
    expect(b.roll/DEG).toBeLessThan(-1.7);
    expect(b.roll/DEG).toBeGreaterThan(-2.5);
    const l=new BodyMotion();
    run(l,4,()=>10,t=>-t*10/22);
    expect(l.roll).toBeCloseTo(-b.roll,6);
  });
  it('no lean standing still while the heading changes (the car put somewhere new)',()=>{
    const b=new BodyMotion();
    run(b,1,()=>0,t=>t>.5?1:0);
    expect(Math.abs(b.roll)).toBeLessThan(1e-9);
  });
  it('a dropped frame or a long pause does not throw it about',()=>{
    const b=new BodyMotion();
    run(b,1,t=>13.4-7.5*t);
    b.update(2,6,0);
    expect(Math.abs(b.pitch)).toBeLessThan(2.3*DEG);
    expect(Number.isFinite(b.pitch)&&Number.isFinite(b.roll)).toBe(true);
    b.reset();
    expect([b.pitch,b.roll]).toEqual([0,0]);
  });
});

describe('body motion: the car put somewhere new',()=>{
  it('a skip ahead (moving, then standing elsewhere at once) does not jolt the view',()=>{
    const b=new BodyMotion();
    run(b,3,()=>10);
    b.update(DT,0,2);
    run(b,.5,()=>0,()=>2);
    expect(Math.abs(b.pitch)).toBeLessThan(.05*Math.PI/180);
    expect(Math.abs(b.roll)).toBeLessThan(.05*Math.PI/180);
  });
});

describe('body motion on a fast screen',()=>{
  it('120 frames a second with the speed stepped at 60: braking reads the same as at 60',()=>{
    const at60=new BodyMotion(),at120=new BodyMotion();
    for(let i=0;i<90;i++)at60.update(1/60,13.4-7.5*i/60,0);
    for(let i=0;i<180;i++)at120.update(1/120,13.4-7.5*Math.floor(i/2)/60,0);
    expect(at120.pitch).toBeGreaterThan(at60.pitch*.85);
    expect(at120.pitch).toBeLessThan(at60.pitch*1.15);
  });
});

describe('body motion on a slow machine',()=>{
  /** The furthest it dips in braking at 8 m/s² from 11 to 7 m/s, drawn every `frame` seconds. */
  const dip=(frame:number)=>{
    const clock=new FixedStepClock(),b=new BodyMotion();
    let speed=11,most=0;
    b.update(clock.caughtUp(frame),speed,0);
    while(speed>=7){clock.advance(frame,dt=>{speed-=8*dt});b.update(clock.caughtUp(frame),speed,0);most=Math.max(most,b.pitch)}
    return most/DEG;
  };
  it('drawn slower than the drive catches up, braking dips it as far as at four frames a second',()=>{
    expect(dip(.25)).toBeGreaterThan(1.3);
    for(const frame of [.4,.524,.75,1])expect(dip(frame),`${frame} s a frame`).toBeCloseTo(dip(.25),6);
  });
});
