import {describe,expect,it} from 'vitest';
import {GLANCE,HELD,inView,lookDone,sweepFor,sweepKind,sweepPlan,type SweepMoment,type SweepUser} from '../../src/cockpit/lookAround';
import {ALL_MIRRORS} from '../../src/cockpit/mirror';
import {ObservationTracker} from '../../src/cockpit/observation';
import {DriverHead,RHD_SEAT,SHOULDER_POINTS} from '../../src/cockpit/seat';
import type {Pose} from '../../src/contracts';

// Heading 0 faces -Z (north): ahead is -z, right is +x.
const at=(x:number,z:number):Pose=>({position:{x,y:0,z},heading:0});
const me=at(0,0);
const user=(kind:SweepUser['kind'],x:number,z:number):SweepUser=>({id:kind,name:kind,kind,pose:at(x,z),speed:5});

describe('360° observation',()=>{
  it('chooses the checks for the moment',()=>{
    expect(sweepFor({speed:0,reversing:false,parked:true,indicator:'off'})).toEqual(['interior','left-door','left-shoulder','right-shoulder','right-door']);
    expect(sweepFor({speed:0,reversing:false,parked:true,indicator:'left'})).toEqual(['interior','right-door','right-shoulder','left-shoulder','left-door']);
    expect(sweepFor({speed:9,reversing:false,parked:true,indicator:'left'})).toEqual(['interior','left-door']);
    // Ending on the mirror on the side of the turn: the signal given, else the turn the examiner said.
    expect(sweepFor({speed:9,reversing:false,parked:true,indicator:'right'})).toEqual(['interior','right-door']);
    expect(sweepFor({speed:9,reversing:false,parked:true,indicator:'off',turn:'left'})).toEqual(['interior','left-door']);
    expect(sweepFor({speed:0,reversing:false,parked:true,indicator:'off',turn:'left'})).toEqual(['interior','right-door','right-shoulder','left-shoulder','left-door']);
    expect(sweepFor({speed:9,reversing:false,parked:true,indicator:'right',turn:'left'})).toEqual(['interior','right-door']);
    // Stopped in traffic, at a junction or at lights: the mirrors only, no blind spots.
    expect(sweepFor({speed:0,reversing:false,parked:false,indicator:'right'})).toEqual(['interior','right-door']);
    expect(sweepFor({speed:0,reversing:false,parked:false,indicator:'off',turn:'left'})).toEqual(['interior','left-door']);
    expect(sweepFor({speed:0,reversing:true,parked:false,indicator:'off'})).toEqual(['left-shoulder','left-door','interior','right-door','right-shoulder']);
  });
  it('calls each of the everyday traffic what it is',()=>{
    const said=(c:Parameters<typeof sweepKind>[0])=>sweepPlan(['interior'],me,[user(sweepKind(c),0,20)])[0]!.line;
    expect([{kind:'car'},{kind:'cycle'},{kind:'motorbike'},{kind:'bus'},{kind:'van',as:'van-large'},{kind:'lorry',as:'lorry-tipper'},{kind:'police',as:'police-car'},{kind:'ambulance',as:'ambulance'},{kind:'fire-engine',as:'fire-engine'}].map(c=>said(c as never)))
      .toEqual(['A car','A cyclist','A motorbike','A bus','A van','A lorry','A police car','An ambulance','A fire engine'].map(n=>`${n} behind you`));
    // (On a set's streets a small van drives as a car: a van all the same.)
    expect(said({kind:'car',as:'van-small'})).toBe('A van behind you');
  });
  it('knows what each view shows',()=>{
    expect(inView('interior',me,at(0,20))).toBe(true);
    expect(inView('interior',me,at(0,-20))).toBe(false);
    expect(inView('right-shoulder',me,at(2,3))).toBe(true);
    expect(inView('left-shoulder',me,at(2,3))).toBe(false);
    expect(inView('left-shoulder',me,at(-2,3))).toBe(true);
    expect(inView('right-door',me,at(3,25))).toBe(true);
    expect(inView('right-door',me,at(-3,25))).toBe(false);
  });
  it('glances at an empty view and holds on the nearest road user there',()=>{
    const plan=sweepPlan(['interior','right-door','right-shoulder'],me,[user('car',0,30),user('cyclist',1.5,2),user('van',0,12)]);
    expect(plan.map(s=>s.seconds)).toEqual([HELD,GLANCE,HELD]);
    expect(plan[0]!.line).toBe('A van behind you');
    expect(plan[1]!.sees).toBeNull();
    expect(plan[2]!.line).toBe('A cyclist in your right blind spot');
  });
  // (As the app runs it: the head turns, the tracker counts. The last blind spot, all the way round from the other
  // shoulder, never counted: "no look over your right shoulder" after the 360° button.)
  const moments:SweepMoment[]=[{speed:0,reversing:false,parked:true,indicator:'right'},{speed:0,reversing:false,parked:true,indicator:'left'},
    {speed:0,reversing:true,parked:false,indicator:'off'},{speed:9,reversing:false,parked:false,indicator:'left'}];
  it.each([60,30,12])('every look of one press counts, at %i pictures a second',fps=>{
    const [interior,right,left]=ALL_MIRRORS;
    const points:Record<string,{at:{x:number;y:number;z:number};radius:number}>={interior:{at:interior.glass,radius:9},'right-door':{at:right.glass,radius:8},
      'left-door':{at:left.glass,radius:8},'right-shoulder':{at:SHOULDER_POINTS.right,radius:20},'left-shoulder':{at:SHOULDER_POINTS.left,radius:20}};
    for(const m of moments){
      const head=new DriverHead(RHD_SEAT),counted:string[]=[],views=sweepFor(m);
      const tracker=new ObservationTracker(Object.entries(points).map(([id,p])=>({id,position:()=>p.at,angularRadius:p.radius*Math.PI/180})),()=>me,
        p=>head.eyeWorld(p),p=>head.lookWorld(p),{emit:(_type:string,seen:{target:string})=>{counted.push(seen.target)}} as never);
      let time=0;
      for(const view of views){
        head.hold(head.aimAt(points[view]!.at));
        const st=sweepPlan([view],me,[])[0]!;
        let held=0;
        while(!lookDone(held,st,tracker.rested(view))){head.animate(1/fps);held+=1/fps;tracker.fixedUpdate(1/fps,time+=1/fps)}
        expect(held).toBeLessThan(1.3);
      }
      expect(views.filter(v=>!counted.includes(v))).toEqual([]);
    }
  });
});
