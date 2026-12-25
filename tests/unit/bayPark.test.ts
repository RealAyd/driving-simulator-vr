import {describe,expect,it} from 'vitest';
import {parseLocation,type Bay} from '../../src/contracts';
import {BAY_COACHING,BAY_SHOWN,FORWARD_BAY_ASK,FORWARD_BAY_OUT,REVERSE_BAY_ASK,MANOEUVRE_COACHING,Manoeuvre,type ManoeuvreKind} from '../../src/test/manoeuvres';
import {placeLabel} from '../../src/world/placeLabel';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {BAY_REVERSE_LOOKAHEAD,bayFit,bayLines,bayPaths,freeBays,inBay} from '../../src/world/carPark';
import {bayReading,judgeBay} from '../../src/examiner/rules';
import {phraseFile,sentences} from '../../src/audio/phrases';
import instructorClips from '../../public/voice/index.json';
import {CAR_MODELS,PARKED_CAR_COLOURS,driveCarModels,kerbCarModels,parkedSize,useVehicleSet,type CarModelId} from '../../src/assets/carSpecs';
import carParkJson from '../../content/locations/practice-car-park.json';

const carPark=parseLocation(carParkJson);
const parkedBlocks=carPark.blocks.filter(b=>b.kind==='parked-vehicle');
const parked=parkedBlocks.map(b=>b.position);
const HALF={w:.9,l:2.1};
/** A box (middle, heading, half sizes) overlapping another (separating axes). */
function overlaps(a:{x:number;z:number;h:number;w:number;l:number},b:{x:number;z:number;h:number;w:number;l:number}){
  const axes=[a.h,a.h+Math.PI/2,b.h,b.h+Math.PI/2].map(h=>({x:Math.sin(h),z:-Math.cos(h)}));
  const corners=(o:typeof a)=>[[1,1],[1,-1],[-1,1],[-1,-1]].map(([f,s])=>({x:o.x+Math.sin(o.h)*o.l*f!+Math.cos(o.h)*o.w*s!,z:o.z-Math.cos(o.h)*o.l*f!+Math.sin(o.h)*o.w*s!}));
  const ca=corners(a),cb=corners(b);
  return axes.every(ax=>{
    const pa=ca.map(p=>p.x*ax.x+p.z*ax.z),pb=cb.map(p=>p.x*ax.x+p.z*ax.z);
    return Math.max(...pa)>Math.min(...pb)&&Math.max(...pb)>Math.min(...pa);
  });
}

/**
 * A learner doing a bay park with assisted steering and the car's own model: drives at a crawl, stops where the
 * manoeuvre waits, looks round where `o` says, and reverses slowly (`crawl`: its speed forwards, m/s; reversing in
 * proportion).
 */
function run(kind:ManoeuvreKind,o:{pause?:number;crawl?:number;lookBefore?:boolean;lookWhile?:boolean;mirror?:boolean;shortBy?:number}={}){
  let time=0;
  const looks:Array<{time:number;target:string}>=[];
  const look=(...t:string[])=>{for(const target of t){time+=.4;looks.push({time,target})}};
  const said:string[]=[],shown:string[]=[];
  const sp=carPark.spawn;
  let car:VehicleState={position:{x:sp.position.x,y:0,z:sp.position.z},heading:sp.headingDeg*Math.PI/180,speed:0,steerAngle:0};
  const assist=new SteeringAssist([{x:car.position.x,z:car.position.z},{x:car.position.x,z:car.position.z-50}],LEARNER_CAR);
  let target:Bay|null=null,hit:string|null=null;
  const m=new Manoeuvre(kind,{location:carPark,parked,now:()=>time,looks:()=>looks,traffic:()=>[],
    learner:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,indicator:'off'}),
    say:t=>said.push(t),show:t=>shown.push(t),target:b=>{if(b)target=b},
    setPath:(f,r,t)=>{if(f)assist.setPath(f);assist.setReversePath(r,t?BAY_REVERSE_LOOKAHEAD:2.5)}});
  let phase='',phaseAt=0;
  for(let i=0;i<60*180&&!m.done;i++){
    const dt=1/60;
    m.update(dt);
    if(m.phase!==phase){
      phase=m.phase;phaseAt=time;
      if(phase==='in'&&o.mirror!==false)look('right-door');
      if((phase==='reverse'||phase==='out')&&o.lookBefore!==false)look('left-shoulder','left-door','interior','right-door','right-shoulder');
      if(phase==='after')look('left-shoulder','left-door','interior','right-door','right-shoulder');
    }
    let throttle=0,brake=0,reverse=false,steer=assist.steer(car,car.speed);
    const rev=(assist as unknown as {reversePath:SteeringAssist|null}).reversePath;
    const left=(a:SteeringAssist)=>a.length-a.progress(car.position.x,car.position.z);
    const end=m.bay?bayPaths(m.bay,{x:0,z:0,heading:0},HALF.l).end:0;
    const fit=m.fit();
    switch(phase){
      case 'in':{
        // To about the bay's back (the path runs 2 m on past where the car should stop).
        const stop=fit&&fit.back<.45;
        throttle=!stop&&car.speed<(o.crawl??1.6)?.3:0;brake=stop?1:0;break;
      }
      case 'approach':throttle=left(assist)>.8&&car.speed<(o.crawl??1.8)?.3:0;brake=left(assist)<=.8?1:0;break;
      case 'reverse':case 'out':{
        reverse=true;
        if(time-phaseAt<(o.pause??0)){brake=1;break}
        const done=phase==='reverse'?!!fit&&fit.back<.45+(o.shortBy??0):!!rev&&left(rev)<3.5;
        throttle=!done&&car.speed>-(o.crawl??1.6)/1.6?.35:0;brake=done?1:0;
        steer=assist.steerReverse(car,car.speed);
        if(o.lookWhile!==false&&Math.floor(time*10)%30===0)looks.push({time,target:'right-shoulder'});
        break;
      }
      default:throttle=car.speed<1.5?.3:0;
    }
    void end;
    car=stepVehicle(car,{throttle,brake,steer:Math.max(-1,Math.min(1,steer)),reverse},LEARNER_CAR,dt);
    time+=dt;
    for(const b of parkedBlocks)if(!hit&&overlaps({x:car.position.x,z:car.position.z,h:car.heading,w:HALF.w,l:HALF.l},{x:b.position.x,z:b.position.z,h:b.headingDeg*Math.PI/180,w:b.size.width/2,l:b.size.depth/2}))hit=b.id;
  }
  return {m,said,shown,car,target:target as Bay|null,hit};
}

describe('the car park',()=>{
  it('has a free practice bay with cars either side, and the learner starts in the aisle facing it',()=>{
    const practice=carPark.bays.filter(b=>b.practice);
    expect(practice).toHaveLength(1);
    expect(freeBays(carPark.bays,parked)).toContain(practice[0]);
    const taken=carPark.bays.filter(b=>!freeBays(carPark.bays,parked).includes(b));
    expect(taken.length).toBeGreaterThan(carPark.bays.length/2);
    const sp=carPark.spawn;
    expect(Manoeuvre.bayTarget(carPark,parked,{x:sp.position.x,z:sp.position.z,heading:0},'reverse-bay')).toBe(practice[0]);
  });
  it('is labelled a practice car park, not a real place',()=>{
    expect(placeLabel(carPark,carPark.spawn.position.x,carPark.spawn.position.z).text).toBe('Practice car park · representative, not a real place');
  });
  it('draws a line shared by two bays once',()=>{
    const row=carPark.bays.filter(b=>b.id.startsWith('aisle-a-e'));
    // n bays in a row: n + 1 side lines and n back lines.
    expect(bayLines(row)).toHaveLength(2*row.length+1);
  });
  it('its cars are those of the streets, at their own sizes and in the streets\' colours',()=>{
    useVehicleSet('traffic');
    const streets=new Set<string>([...driveCarModels(),...kerbCarModels()]),models=new Set(parkedBlocks.map(b=>b.vehicleModel!));
    useVehicleSet('current');
    expect(models.size).toBeGreaterThanOrEqual(5);
    for(const b of parkedBlocks){
      expect(streets.has(b.vehicleModel!),b.id).toBe(true);
      // (Not the earlier set's two, which read as one colour all over close by.)
      expect(b.vehicleModel,b.id).not.toMatch(/^batch-b-/);
      expect(PARKED_CAR_COLOURS as readonly string[],b.id).toContain(b.colour);
      const s=parkedSize(CAR_MODELS[b.vehicleModel as CarModelId]);
      expect(b.size.width,b.id).toBeCloseTo(s.width,3);expect(b.size.depth,b.id).toBeCloseTo(s.length,3);expect(b.size.height,b.id).toBeCloseTo(s.height,3);
    }
  });
  it('parked cars sit inside their bays',()=>{
    for(const b of parkedBlocks){
      const bay=carPark.bays.find(x=>inBay(x,b.position))!;
      expect(bay,b.id).toBeDefined();
      const f=bayFit(bay,{...b.position,heading:b.headingDeg*Math.PI/180},b.size.width/2,b.size.depth/2);
      expect(Math.min(f.left,f.right,f.back,f.inside),b.id).toBeGreaterThan(-.05);
    }
  });
});

describe('judging a bay park',()=>{
  const bay=carPark.bays.find(b=>b.practice)!;
  const at=(v:number,u:number,deg=0)=>{
    // A car reversed in: facing out of the bay, its middle `u` in from the open end and `v` across.
    const h=bay.headingDeg*Math.PI/180,into={x:Math.sin(h),z:-Math.cos(h)},right={x:-into.z,z:into.x};
    const mouth={x:bay.position.x-into.x*bay.depth/2,z:bay.position.z-into.z*bay.depth/2};
    return bayFit(bay,{x:mouth.x+into.x*u+right.x*v,z:mouth.z+into.z*u+right.z*v,heading:h+Math.PI+deg*Math.PI/180},HALF.w,HALF.l);
  };
  it('in the middle and straight: no fault, the chip green',()=>{
    const f=at(0,2.4);
    expect(f.facing).toBe('out');
    expect(f.left).toBeCloseTo(.35,2);expect(f.right).toBeCloseTo(.35,2);
    expect(judgeBay(f,bay.width)).toEqual([]);
    expect(bayReading(f)).toEqual({good:true,text:'Left 35 cm · Right 35 cm · 0°'});
  });
  it('a wheel on a line is a driving fault; the middle over it (in the next bay) is serious',()=>{
    expect(judgeBay(at(.5,2.4),bay.width).map(f=>[f.severity,f.text])).toEqual([['minor','a wheel on the right line']]);
    expect(judgeBay(at(-.8,2.4),bay.width).map(f=>f.text)).toEqual(['45 cm over the left line']);
    expect(judgeBay(at(1.4,2.4),bay.width).map(f=>f.severity)).toEqual(['serious']);
    expect(bayReading(at(.5,2.4)).good).toBe(false);
  });
  it('more than 12° off straight is a driving fault; 12° is not',()=>{
    // (Turned 10° in a bay 2.5 m wide, a car's corners already reach the lines: the angle on its own is no fault.)
    expect(judgeBay(at(0,2.4,4),bay.width)).toEqual([]);
    expect(judgeBay(at(0,2.4,12),bay.width).filter(f=>/off straight/.test(f.text))).toEqual([]);
    expect(judgeBay(at(0,2.4,16),bay.width).map(f=>f.text)).toContain('16° off straight (up to 12° allowed)');
  });
  it('not fully in the bay is a driving fault',()=>{
    expect(judgeBay(at(0,1.2),bay.width).map(f=>f.text)).toEqual(['not fully in the bay (90 cm out of it)']);
  });
});

describe('the bay parks, driven with assisted steering',()=>{
  it('reverse bay park: past the bay, reversed in within the lines and straight, no faults; then a look round and away',()=>{
    const {m,said,shown,hit,target}=run('reverse-bay');
    expect(hit).toBeNull();
    expect(target?.practice).toBe(true);
    expect(m.done).toBe(true);
    expect(shown[0]).toBe(REVERSE_BAY_ASK);
    expect(said).toEqual(['Thank you. Move off when you\'re ready.']);
    expect(m.faults).toEqual([]);
    expect(m.notes.join(' ')).toMatch(/In the bay: \d+ cm from the left line, \d+ cm from the right, \d+° off straight; 0 corrections/);
  });
  it('the assistance keeps to the bay from a slow crawl to about 5 mph: within the lines, nothing hit',()=>{
    for(const kind of ['forward-bay','reverse-bay'] as const)for(const crawl of [1.2,2.4]){
      const {m,hit}=run(kind,{crawl});
      expect(hit,`${kind} at ${crawl} m/s`).toBeNull();
      expect(m.faults,`${kind} at ${crawl} m/s`).toEqual([]);
    }
  },30_000);
  it('a long look round before reversing (8 s at a standstill) is no reason to judge the car where it stands',()=>{
    for(const kind of ['forward-bay','reverse-bay'] as const){
      // (The look round itself is then more than 6 s old: that is an observation fault, rightly.)
      const {m}=run(kind,{pause:8});
      expect(m.faults.filter(f=>f.rule.endsWith('-control')),kind).toEqual([]);
      expect(m.notes.join(' '),kind).toMatch(/In the bay: \d+ cm from the left line, \d+ cm from the right/);
    }
  },30_000);
  it('forward bay park: into the bay within the lines, then reversed out into the aisle, no faults',()=>{
    const {m,said,shown,hit}=run('forward-bay');
    expect(hit).toBeNull();
    expect(m.done).toBe(true);
    expect(shown).toEqual([FORWARD_BAY_ASK,FORWARD_BAY_OUT]);
    expect(said).toEqual(['Thank you.']);
    expect(m.faults).toEqual([]);
    expect(m.notes.join(' ')).toMatch(/Reversed out of the bay/);
  });
  it('no look round before reversing in, nor while reversing: observation faults with their coaching',()=>{
    const {m}=run('reverse-bay',{lookBefore:false,lookWhile:false});
    const obs=m.faults.filter(f=>f.rule==='reverse-park-observation');
    expect(obs.map(f=>f.coach)).toEqual(['look all round before you reverse, over both shoulders','keep looking all round while you reverse']);
  });
  it('reversing out of the bay without looking round is serious (people walk behind parked cars)',()=>{
    const {m}=run('forward-bay',{lookBefore:false});
    expect(m.faults.find(f=>f.rule==='forward-park-observation'&&f.severity==='serious')?.text).toMatch(/without looking round/);
  });
  it('no mirror check towards the bay before turning in is a fault',()=>{
    const {m}=run('forward-bay',{mirror:false});
    expect(m.faults.map(f=>f.text)).toContain('Forward park – observation: no check of the right mirror before turning into the bay.');
  });
  it('stopping before the car is right in: judged where it stopped, a while later',()=>{
    const {m}=run('reverse-bay',{shortBy:1.2});
    expect(m.done).toBe(true);
    expect(m.faults.filter(f=>f.rule==='reverse-park-control').map(f=>[f.severity,f.coach])).toEqual([['minor','reverse right into the bay']]);
  });
});

it('everything a bay park says has a recorded clip; the rest is shown on screen only',()=>{
  const files=new Set(instructorClips.files);
  for(const kind of ['forward-bay','reverse-bay'] as const){
    const {said}=run(kind,{lookBefore:false});
    for(const s of said.flatMap(sentences))expect(files.has(phraseFile(s)),s).toBe(true);
  }
  for(const s of BAY_SHOWN)expect(files.has(phraseFile(s)),s).toBe(false);
  // Coaching said aloud is the recorded set; the bay parks' own lines are shown.
  for(const c of MANOEUVRE_COACHING)expect(files.has(phraseFile(`Next time, ${c}.`)),c).toBe(true);
  for(const c of BAY_COACHING)expect(MANOEUVRE_COACHING).not.toContain(c);
});
