import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {Manoeuvre} from '../../src/test/manoeuvres';
import {BayDemo,STOP_LINE,baySide,bayReference,mirrorToLine,pointPast,type BayRefId} from '../../src/test/bayCoach';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {BAY_REVERSE_LOOKAHEAD,bayFrame,fromBay} from '../../src/world/carPark';
import {BayFraming,type Framing,type FramingView} from '../../src/cockpit/bayFraming';
import {GUIDE_LINES,guidePoint} from '../../src/cockpit/rearCamera';
import carParkJson from '../../content/locations/practice-car-park.json';

const carPark=parseLocation(carParkJson);
const parked=carPark.blocks.filter(b=>b.kind==='parked-vehicle').map(b=>b.position);
const ALL_ROUND=['left-shoulder','left-door','interior','right-door','right-shoulder'];
/** The raised camera on a phone held sideways (932 by 430), 95° across, looking down 48°. */
const PHONE_VIEW:FramingView={halfAcross:47.5*Math.PI/180,halfUp:Math.atan(Math.tan(47.5*Math.PI/180)/(932/430)),pitch:48*Math.PI/180};

/** Where a point shows from the framed camera: across and up, as fractions of half the picture (within ±1: in it). */
function onScreen(f:Framing,view:FramingView,p:{x:number;y:number;z:number}){
  const eye=f.eye,n=(v:{x:number;y:number;z:number})=>{const l=Math.hypot(v.x,v.y,v.z);return {x:v.x/l,y:v.y/l,z:v.z/l}};
  const fw=n({x:f.look.x-eye.x,y:f.look.y-eye.y,z:f.look.z-eye.z}),right=n({x:-fw.z,y:0,z:fw.x});
  const up={x:right.y*fw.z-right.z*fw.y,y:right.z*fw.x-right.x*fw.z,z:right.x*fw.y-right.y*fw.x};
  const v={x:p.x-eye.x,y:p.y-eye.y,z:p.z-eye.z},depth=v.x*fw.x+v.y*fw.y+v.z*fw.z;
  return {across:(v.x*right.x+v.y*right.y+v.z*right.z)/depth/Math.tan(view.halfAcross),up:(v.x*up.x+v.y*up.y+v.z*up.z)/depth/Math.tan(view.halfUp)};
}

/** Watch: the model bay park driven by BayDemo (pedals, gear, looks) and the assistance (steering), judged as a learner's. */
function watch(kind:'forward-bay'|'reverse-bay'){
  let time=0,lookingUntil=0;
  const looks:Array<{time:number;target:string}>=[];
  const sp=carPark.spawn;
  let car:VehicleState={position:{x:sp.position.x,y:0,z:sp.position.z},heading:sp.headingDeg*Math.PI/180,speed:0,steerAngle:0};
  let gear:'drive'|'reverse'='drive';
  const assist=new SteeringAssist([{x:car.position.x,z:car.position.z},{x:car.position.x,z:car.position.z-50}],LEARNER_CAR);
  const m=new Manoeuvre(kind,{location:carPark,parked,now:()=>time,looks:()=>looks,traffic:()=>[],
    learner:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,indicator:'off'}),
    say:()=>{},show:()=>{},
    setPath:(f,r,t)=>{if(f)assist.setPath(f);assist.setReversePath(r,t?BAY_REVERSE_LOOKAHEAD:2.5)}});
  const demo=new BayDemo();
  const refs:BayRefId[]=[];
  let stoppedMirror:number|null=null,done=false,topSpeed=0;
  // The raised camera framed on it each step: the most it turns in a step, and the furthest out of the picture the
  // car's corners (always) and the bay's (once it has swung to the bay) come.
  const framing=new BayFraming();
  const camera={turn:0,car:0,bay:0,held:0};
  for(let i=0;i<60*240&&!done;i++){
    const dt=1/60;
    m.update(dt);
    const at={x:car.position.x,z:car.position.z,heading:car.heading},bay=m.bay;
    const fit=m.fit(),s=m.along;
    const ref=bay&&fit?bayReference(kind,m.phase,bay,s,at,fit):null;
    if(ref&&refs.at(-1)!==ref.id)refs.push(ref.id);
    // (The raised camera keeps the reference point's line in the picture too, near it.)
    const f=framing.update(dt,{position:car.position,heading:car.heading},m.done?null:bay,PHONE_VIEW,0,10.6,ref?.marks.flat());
    if(i)camera.turn=Math.max(camera.turn,Math.abs(f.heading-camera.held));
    camera.held=f.heading;
    // (Up the picture, clear of the top bar and the readings under it: below 0.6 of the way up from the middle.)
    const out=(p:{x:number;z:number})=>{const q=onScreen(f,PHONE_VIEW,{x:p.x,y:0,z:p.z});return Math.max(Math.abs(q.across),-q.up,q.up/.6)};
    const fx=Math.sin(car.heading),fz=-Math.cos(car.heading);
    for(const [r,b] of [[.9,2.1],[-.9,2.1],[.9,-2.1],[-.9,-2.1]] as const)camera.car=Math.max(camera.car,out({x:car.position.x-fz*r-fx*b,z:car.position.z+fx*r-fz*b}));
    if(bay&&f.weight>.95){const fr=bayFrame(bay);for(const [u,v] of [[0,-1],[0,1],[1,-1],[1,1]] as const)camera.bay=Math.max(camera.bay,out(fromBay(fr,u*bay.depth,v*bay.width/2)))}
    topSpeed=Math.max(topSpeed,Math.abs(car.speed));
    const mirrorPast=bay?mirrorToLine(kind,m.phase,bay,s,at):null;
    if(m.phase==='reverse'&&stoppedMirror===null&&bay)stoppedMirror=pointPast(bay,s,at,`${baySide(s)}-mirror`)-(bay.width/2+STOP_LINE*bay.width);
    const o=demo.update({kind,phase:m.phase,fit,mirrorPast,speed:car.speed,gear,t:time,looking:time<lookingUntil,side:baySide(s)});
    if(o.gear)gear=o.gear;
    if(o.look==='all-round'){for(const [k,target] of ALL_ROUND.entries())looks.push({time:time+.5*k,target});lookingUntil=time+2.5}
    else if(o.look){looks.push({time,target:o.look});lookingUntil=time+.8}
    if(o.done)done=true;
    const reverse=gear==='reverse';
    const steer=reverse?assist.steerReverse(car,car.speed):assist.steer(car,car.speed);
    car=stepVehicle(car,{throttle:o.throttle,brake:o.brake,steer:Math.max(-1,Math.min(1,steer)),reverse},LEARNER_CAR,dt);
    time+=dt;
  }
  return {m,refs,done,stoppedMirror,time,topSpeed,camera};
}

describe('Watch: the model bay park',()=>{
  it('reverse bay park: stops with the mirror on the line, reverses in with no faults, each reference point in turn',()=>{
    const {m,refs,done,stoppedMirror}=watch('reverse-bay');
    expect(done).toBe(true);
    expect(m.phase).toBe('after');
    expect(m.faults).toEqual([]);
    expect(refs).toEqual(['stop-line','full-lock','parallel','stop']);
    // (Stopped within 40 cm of the line.)
    expect(Math.abs(stoppedMirror!)).toBeLessThan(.4);
  },30_000);
  it('keeps to a car park\'s pace: along the aisle at 5 mph, a creep near the lines, parked in well under 45 s',()=>{
    for(const kind of ['reverse-bay','forward-bay'] as const){
      const {time,topSpeed}=watch(kind);
      expect(topSpeed).toBeLessThan(2.3);
      expect(time).toBeLessThan(kind==='reverse-bay'?40:34);
    }
  },30_000);
  it('the raised camera keeps the car and the bay in the picture, turning smoothly',()=>{
    for(const kind of ['reverse-bay','forward-bay'] as const){
      const {camera}=watch(kind);
      // (Within 0.8 of the way to each edge: clear of the buttons along the bottom.)
      expect(camera.car).toBeLessThan(.8);
      expect(camera.bay).toBeGreaterThan(0);
      expect(camera.bay).toBeLessThan(.8);
      // (Never more than 2° in a step: no cut, no jitter.)
      expect(camera.turn).toBeLessThan(2*Math.PI/180);
    }
  },30_000);
  it('forward bay park: steers in at the line, in and back out with no faults, each reference point in turn',()=>{
    const {m,refs,done}=watch('forward-bay');
    expect(done).toBe(true);
    expect(m.faults).toEqual([]);
    expect(refs).toEqual(['turn-line','full-lock','parallel','stop']);
    expect(m.notes.join(' ')).toMatch(/In the bay: .*0 corrections/);
  },30_000);
});

describe('reference points',()=>{
  const bay=carPark.bays.find(b=>b.practice)!;
  it('reversing: the stopping line is the second line past the bay, on the side the bay is on',()=>{
    const h=bay.headingDeg*Math.PI/180;
    // In the aisle, driving along the row (towards the bay's right): the bay on the car's left.
    const car={x:bay.position.x,z:bay.position.z,heading:h+Math.PI/2};
    const fit={left:0,right:0,back:5,inside:-5,angle:90,facing:'in' as const,across:0};
    const r=bayReference('reverse-bay','approach',bay,1,car,fit)!;
    expect(r.carPoint).toBe('left-mirror');
    expect(r.cue).toBe('Stop as your mirror meets the line');
    expect(bayReference('reverse-bay','reverse',bay,1,car,fit)!.cue).toBe('Full lock left');
    expect(bayReference('reverse-bay','reverse',bay,-1,car,{...fit,angle:5,back:.3})!.id).toBe('stop');
    expect(bayReference('reverse-bay','after',bay,1,car,fit)).toBeNull();
  });
});

describe('the raised camera of a bay park',()=>{
  const bay=carPark.bays.find(b=>b.practice)!,h=bay.headingDeg*Math.PI/180;
  const mid=fromBay(bayFrame(bay),bay.depth/2,0);
  /** The car in the aisle, side on to the bay, `far` metres from its middle. */
  const carAt=(far:number)=>({position:{x:mid.x-Math.sin(h)*far,y:0,z:mid.z+Math.cos(h)*far},heading:h+Math.PI/2});
  it('far from the bay, behind the car; near it, looking into the bay, and held there as the car turns',()=>{
    const f=new BayFraming();
    expect(f.update(1/60,carAt(40),bay,PHONE_VIEW,0,10).heading).toBeCloseTo(h+Math.PI/2,5);
    let last:Framing|null=null;
    for(let i=0;i<600;i++)last=f.update(1/60,carAt(8),bay,PHONE_VIEW,0,10);
    expect(Math.cos(last!.heading-h)).toBeGreaterThan(.999);
    // Turned into the bay, then out to the aisle again (still the bay to park in): it holds on the bay.
    for(let i=0;i<300;i++)last=f.update(1/60,{...carAt(4),heading:h+Math.PI},bay,PHONE_VIEW,0,10);
    for(let i=0;i<300;i++)last=f.update(1/60,carAt(16),bay,PHONE_VIEW,0,10);
    expect(Math.cos(last!.heading-h)).toBeGreaterThan(.999);
    // The bay done with: back behind the car.
    for(let i=0;i<600;i++)last=f.update(1/60,carAt(16),null,PHONE_VIEW,0,10);
    expect(Math.cos(last!.heading-(h+Math.PI/2))).toBeGreaterThan(.999);
  });
  it('the learner\'s own swing round applies at once, on top of the framing',()=>{
    const f=new BayFraming();
    const a=f.update(1/60,carAt(40),bay,PHONE_VIEW,0,10),b=f.update(1/60,carAt(40),bay,PHONE_VIEW,1,10);
    expect(b.heading).toBeCloseTo(a.heading-1,5);
  });
});

describe('the reversing camera\'s guide lines',()=>{
  it('each distance line in the picture, the further ones higher and narrower',()=>{
    const lines=GUIDE_LINES.map(d=>({left:guidePoint(-.9,d),right:guidePoint(.9,d)}));
    for(const l of lines)for(const p of [l.left,l.right]){expect(p.u).toBeGreaterThan(0);expect(p.u).toBeLessThan(1);expect(p.v).toBeGreaterThan(0);expect(p.v).toBeLessThan(1)}
    for(let i=1;i<lines.length;i++){
      expect(lines[i]!.left.v).toBeLessThan(lines[i-1]!.left.v);
      expect(lines[i]!.right.u-lines[i]!.left.u).toBeLessThan(lines[i-1]!.right.u-lines[i-1]!.left.u);
    }
  });
});
