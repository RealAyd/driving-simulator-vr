import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {settleSpawn} from '../../src/world/settleSpawn';
import {RoadNetwork} from '../../src/test/route';
import {Examiner} from '../../src/test/examiner';
import {Instructor} from '../../src/lessons/instructor';
import {LESSONS,planLesson} from '../../src/lessons/syllabus';
import {EventLog} from '../../src/app/eventLog';
import {pointAtAlong} from '../../src/world/roadGeometry';
import {crossingsOn} from '../../src/lessons/syllabus';
import type {Aspect,LiveStop} from '../../src/world/trafficSignals';
import goodmayesJson from '../../content/locations/goodmayes.json';
import brentwoodJson from '../../content/locations/brentwood-paired-mini-roundabouts.json';

const goodmayes=parseLocation(goodmayesJson);
const net=new RoadNetwork(goodmayes);
const sp=goodmayes.spawn;
const start=net.locate(sp.position.x,sp.position.z,sp.headingDeg*Math.PI/180)!;
const lesson=(id:string)=>LESSONS.find(l=>l.id===id)!;
const plan=(id:string)=>{const l=lesson(id);return planLesson(net,l,goodmayes,start,l.length,1)};

describe('lessons: routes chosen for the topic',()=>{
  it('seventeen lessons, numbered in order (the streets, the manoeuvres last of them; three on country lanes; three on a motorway), each with a briefing and the Highway Code rules',()=>{
    expect(LESSONS.map(l=>l.number)).toEqual(LESSONS.map((_,i)=>i+1));
    expect(LESSONS.filter(l=>l.lane).map(l=>l.number)).toEqual([12,13,14]);
    expect(LESSONS.filter(l=>l.motorway).map(l=>l.number)).toEqual([15,16,17]);
    expect(LESSONS.filter(l=>!l.lane&&!l.motorway).at(-1)!.manoeuvres).toEqual(['emergency-stop','pull-up-right','parallel-park']);
    for(const l of LESSONS){expect(l.briefing.length).toBeGreaterThan(0);expect(l.steps.length).toBeGreaterThan(2);expect(l.say.split(' ').length).toBeLessThan(25);expect(l.rules).toMatch(/Highway Code/)}
  });
  it('turning left: a route with several left turns into side roads',()=>{
    expect(plan('left-turns').steps.filter(s=>s.kind==='side'&&s.turn==='left').length).toBeGreaterThanOrEqual(2);
  });
  it('turning right: several right turns into side roads',()=>{
    expect(plan('right-turns').steps.filter(s=>s.kind==='side'&&s.turn==='right').length).toBeGreaterThanOrEqual(2);
  });
  it('emerging: several road ends',()=>{
    expect(plan('emerging').steps.filter(s=>s.kind==='end').length).toBeGreaterThanOrEqual(3);
  });
  it('traffic lights: the route goes through them',()=>{
    expect(plan('traffic-lights').steps.some(s=>s.kind==='lights')).toBe(true);
  });
  it('a lesson with its own streets meets plenty of what it is about, whichever way it goes',async()=>{
    const node=(m:string)=>import(/* @vite-ignore */ m);
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    for(const [id,least] of [['mini-roundabouts',4],['traffic-lights',4],['crossings',5]] as const){
      const l=lesson(id),place=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${l.scene}.json.gz`)).toString()).location);
      // (From the start the app gives the place: facing somewhere to go. From the one in the file, the lights lesson looked
      // full of lights, and from the app's it met none.)
      settleSpawn(place);
      const streets=new RoadNetwork(place),at=streets.locate(place.spawn.position.x,place.spawn.position.z,place.spawn.headingDeg*Math.PI/180)!;
      for(let seed=1;seed<=6;seed++){
        const route=planLesson(streets,l,place,at,l.length,seed);
        const met=id==='crossings'?crossingsOn(route,place):route.steps.filter(s=>s.kind===(id==='traffic-lights'?'lights':'roundabout')).length;
        expect(met,`${id}, start ${seed}`).toBeGreaterThanOrEqual(least);
      }
    }
  },60000);
  it('mini-roundabouts: Goodmayes\'s only one has no road into it (so the lesson says so); at Brentwood the route goes round one',()=>{
    expect(net.wayTo(start,j=>j.kind==='roundabout',1)).toBeNull();
    const brentwood=parseLocation(brentwoodJson),bnet=new RoadNetwork(brentwood);
    const bs=bnet.locate(brentwood.spawn.position.x,brentwood.spawn.position.z,brentwood.spawn.headingDeg*Math.PI/180)!;
    const {way}=bnet.wayTo(bs,j=>j.kind==='roundabout',1)!;
    expect(way.length).toBeGreaterThan(0);
    // The last road is the way out of the mini-roundabout.
    const j=brentwood.junctions[0]!,end=way.at(-1)!.road.centreline;
    expect(Math.min(...[end[0]!,end.at(-1)!].map(p=>Math.hypot(p.x-j.position.x,p.z-j.position.z)))).toBeLessThan(15);
  });
});

describe('the instructor',()=>{
  /** Drives the first manoeuvre of a lesson's route: with or without mirror check and signal. */
  function drive(id:string,careful:boolean,pavement=false,signalFirst=false){
    let time=0;
    const events=new EventLog(()=>time);
    const learner={x:sp.position.x,z:sp.position.z,heading:sp.headingDeg*Math.PI/180,speed:0,indicator:'off' as 'off'|'left'|'right'};
    const said:string[]=[],shown:string[]=[];
    const l=lesson(id);
    const instructor=new Instructor({location:goodmayes,lesson:l,events,now:()=>time,learner:()=>learner,traffic:()=>[],signals:()=>[],parked:[],say:t=>said.push(t)});
    const examiner=new Examiner(net,()=>learner,{target:l.length,seed:1,say:t=>said.push(t),events,onComplete:()=>{},listener:instructor,
      planner:(s,target,seed)=>planLesson(net,l,goodmayes,s,target,seed)});
    examiner.reset();instructor.reset();
    // (Parked: the careful one looks all round before moving off.)
    if(careful)for(const target of ['left-shoulder','left-door','interior','right-door','right-shoulder'])events.emit('observation.dwell',{target});
    instructor.fixedUpdate(1/60);
    const first=examiner.steps[0]!;
    for(const leg of examiner.legs.slice(0,2)){
      const n=Math.ceil(Math.abs(leg.to-leg.from));
      for(let k=0;k<=n&&examiner.index===0;k++){
        const p=pointAtAlong(leg.road,leg.from+(leg.to-leg.from)*k/n);
        const d=Math.hypot(p.x-first.at.x,p.z-first.at.z);
        Object.assign(learner,{x:p.x,z:p.z,heading:Math.atan2(p.direction.x*leg.dir,-p.direction.z*leg.dir),speed:d<25?4:8});
        if(pavement&&d<40&&d>39)events.emit('assessment.finding',{findingId:'f1',incidentId:'kerb-1',severity:'serious',ruleId:'positioning-pavement'});
        // Signal first (at 58 m), mirrors only after it (at 45 m): the wrong order.
        if(signalFirst&&first.turn!=='ahead'){
          learner.indicator=d<58?first.turn:'off';
          if(d<45&&d>44)events.emit('observation.dwell',{target:'interior'});
        }
        if(careful){
          // The routine in order: interior mirror, the turn's side mirror, then (from 50 m) the signal.
          if(d<60&&d>59)events.emit('observation.dwell',{target:'interior'});
          if(d<57&&d>56&&first.turn!=='ahead')events.emit('observation.dwell',{target:`${first.turn}-door`});
          learner.indicator=d<50&&first.turn!=='ahead'?first.turn:'off';
        }
        const dt=1/Math.max(1,learner.speed);
        time+=dt;examiner.fixedUpdate(dt);instructor.fixedUpdate(dt);
        const now=instructor.routine()?.map(s=>`${s.label} ${s.state}`).join(', ');
        if(now&&now!==shown.at(-1))shown.push(now);
      }
    }
    return {said,shown,notes:instructor.notes(),counts:instructor.counts,first};
  }
  it('careful: no reminders, "well done", and the turn listed as done well',()=>{
    const r=drive('left-turns',true);
    expect(r.counts.manoeuvres).toBe(1);
    expect(r.said.some(t=>/mirror/i.test(t)&&!/^Well done|^Good/.test(t))).toBe(false);
    expect(r.said.some(s=>/^(Well done|Good)/.test(s))).toBe(true);
    expect(r.counts.improve).toBe(0);
    // The routine on the screen, ticked in order.
    expect(r.shown.filter(s=>s.startsWith('Interior'))).toEqual(expect.arrayContaining([
      'Interior mirror next, Left mirror todo, Signal left todo, Slow down todo',
      'Interior mirror done, Left mirror next, Signal left todo, Slow down todo',
      'Interior mirror done, Left mirror done, Signal left next, Slow down todo',
      'Interior mirror done, Left mirror done, Signal left done, Slow down next',
      'Interior mirror done, Left mirror done, Signal left done, Slow down done']));
  });
  it('no mirrors, no signal: reminded in good time, then told what to do next time',()=>{
    const r=drive('left-turns',false);
    expect(r.said).toContain('Interior mirror first, then your left mirror.');
    expect(r.said.some(s=>s.startsWith('Next time,'))).toBe(true);
    expect(r.notes.some(n=>/signal left/i.test(n))).toBe(true);
  });
  it('signalling before the mirrors: told at once that the mirrors come first, and the turn is not praised',()=>{
    const r=drive('left-turns',false,false,true);
    expect(r.said).toContain('Mirrors before you signal: interior mirror, then the side mirror, then signal.');
    expect(r.notes.some(n=>/before you signal, not after/.test(n))).toBe(true);
    expect(r.shown.some(s=>s.startsWith('Interior mirror wrong, Left mirror wrong, Signal left done'))).toBe(true);
  });
  it('a mistake on the way is corrected at once, and the junction is not praised even if the routine was right',()=>{
    const r=drive('left-turns',true,true);
    expect(r.said.some(t=>/mounted the pavement/.test(t))).toBe(true);
    expect(r.said.some(t=>/^(Well done|Good\.)/.test(t))).toBe(false);
    expect(r.notes.some(n=>/pavement/.test(n))).toBe(true);
  });
});

describe('the look round before moving off, on the screen',()=>{
  it('ticks every mirror and blind spot, asks for a fresh look right after a wait, then says to go',()=>{
    let time=0;
    const events=new EventLog(()=>time),learner={x:sp.position.x,z:sp.position.z,heading:0,speed:0,indicator:'off' as const};
    const instructor=new Instructor({location:goodmayes,lesson:lesson('moving-off-stopping'),events,now:()=>time,learner:()=>learner,traffic:()=>[],signals:()=>[],parked:[],say:()=>{}});
    instructor.reset();
    const look=(target:string)=>{events.emit('observation.dwell',{target});instructor.fixedUpdate(1/60)};
    const states=()=>instructor.routine()!.map(s=>s.state).join(' ');
    expect(states()).toBe('todo todo todo todo todo');
    for(const t of ['left-shoulder','left-door','interior','right-door'])look(t);
    expect(states()).toBe('done done done done todo');
    look('right-shoulder');
    expect(states()).toBe('done done done done done next');
    time=9;
    expect(instructor.routine()!.map(s=>s.label).slice(-2)).toEqual(['Look right again','Move off']);
    learner.speed=3;instructor.fixedUpdate(1/60);
    expect(instructor.routine()).toBeNull();
  });
});

describe('the instructor at traffic lights',()=>{
  // The owner's report: "stop at the red light" said again (or still showing) once the light had changed. Red and
  // amber (about to go green) was taken for red; now nothing new is said then, and a warning is taken back on green.
  it('warns once at red; red and amber says nothing; green takes the warning back; a new red is warned again',()=>{
    let time=0;
    const events=new EventLog(()=>time);
    const learner={x:0,z:0,heading:0,speed:6,indicator:'off' as const};
    const stop:LiveStop={id:'s1',group:'g1',road:goodmayes.roads[0]!,along:0,dir:1,line:true,x:0,z:-30,heading:0,lane:{x:0,z:-30},reach:2.5,state:'red',stage:0};
    const said:string[]=[],unsaid:string[]=[];
    const instructor=new Instructor({location:goodmayes,lesson:lesson('traffic-lights'),events,now:()=>time,learner:()=>learner,traffic:()=>[],
      signals:()=>[stop],parked:[],say:t=>said.push(t),unsay:t=>unsaid.push(t)});
    instructor.reset();
    const run=(state:Aspect)=>{stop.state=state;for(let k=0;k<10;k++){time+=.1;instructor.fixedUpdate(.1)}};
    const red=(s:string)=>s==='The lights are red: stop at the line.';
    run('red');run('red');
    expect(said.filter(red)).toHaveLength(1);
    run('red-amber');
    expect(said.filter(red)).toHaveLength(1);
    expect(unsaid.filter(red)).toHaveLength(1);
    run('green');
    expect(said.filter(red)).toHaveLength(1);
    run('amber');
    expect(said.at(-1)).toBe('Amber: stop at the line if you safely can.');
    run('red');
    expect(said.filter(red)).toHaveLength(2);
    // (The amber warning, no longer true once red, was taken back.)
    expect(unsaid).toContain('Amber: stop at the line if you safely can.');
  });
});

describe('a manoeuvre on its own (Learn › Manoeuvres)',()=>{
  /** Drives the lesson's route at a steady speed with only `kind` asked for; what was said, by the first junction. */
  function untilFirstJunction(kind:'pull-up-right'|'parallel-park'){
    let time=0;
    const events=new EventLog(()=>time);
    const learner={x:sp.position.x,z:sp.position.z,heading:sp.headingDeg*Math.PI/180,speed:0,indicator:'off' as 'off'|'left'|'right',blocked:false};
    const said:string[]=[];
    const l=lesson('manoeuvres');
    const examiner=new Examiner(net,()=>learner,{target:l.length,seed:1,say:t=>said.push(t),events,onComplete:()=>{},
      planner:(s,target,seed)=>planLesson(net,l,goodmayes,s,target,seed),words:{briefing:'Move off.'},
      manoeuvres:[kind],manoeuvresOnly:true,
      manoeuvreInput:{location:goodmayes,parked:[],now:()=>time,learner:()=>learner,looks:()=>[],traffic:()=>[]}});
    examiner.reset();
    const leg=examiner.legs[0]!,n=Math.ceil(Math.abs(leg.to-leg.from));
    for(let k=0;k<=n&&examiner.index===0;k++){
      const p=pointAtAlong(leg.road,leg.from+(leg.to-leg.from)*k/n);
      // (In its lane, left of the middle.)
      Object.assign(learner,{x:p.x+p.direction.z*leg.dir*1.5,z:p.z-p.direction.x*leg.dir*1.5,heading:Math.atan2(p.direction.x*leg.dir,-p.direction.z*leg.dir),speed:8});
      for(let f=0;f<8;f++){time+=1/60;examiner.fixedUpdate(1/60)}
    }
    return said;
  }
  it('is asked for as soon as the car is moving, before the first junction (no lesson route driven first)',()=>{
    expect(untilFirstJunction('pull-up-right')).toContain('Please pull up on the right-hand side of the road, when it\'s safe to do so.');
  });
  it('one with nowhere to do it yet (no parked car to park behind) is not counted done: the drive does not end',()=>{
    const said=untilFirstJunction('parallel-park');
    expect(said.some(t=>/end of your test/.test(t))).toBe(false);
    expect(said.at(-1)).toMatch(/^At the end of the road|^Take the|^At the|turn/);
  });
});

describe('a crossing with lights ahead',()=>{
  it('is spoken of where its lights face the learner, not on the way out of a junction, where none do',()=>{
    const l=structuredClone(goodmayes),road=l.roads.find(r=>!r.oneway&&r.centreline.length>1&&net.length(r)>150)!;
    l.crossings=[{id:'c',roadId:road.id,along:90,kind:'signal',width:3,giveWayOffset:1.5,zigzagMarks:0}];
    const p=pointAtAlong(road,55),on=pointAtAlong(road,86),heading=Math.atan2(p.direction.x,-p.direction.z),said=(facing:boolean)=>{
      const out:string[]=[],stop:LiveStop={id:'s',group:'g',road,along:86,dir:facing?1:-1,line:true,x:on.x,z:on.z,heading:facing?heading:heading+Math.PI,lane:{x:on.x,z:on.z},reach:2.5,state:'green',stage:0};
      const i=new Instructor({location:l,lesson:lesson('crossings'),events:new EventLog(()=>0),now:()=>0,learner:()=>({x:p.x,z:p.z,heading,speed:8,indicator:'off'}),traffic:()=>[],signals:()=>[stop],parked:[],say:t=>out.push(t)});
      i.reset();i.fixedUpdate(1/60);return out;
    };
    expect(said(true)).toEqual(['Crossing with lights ahead: be ready to stop.']);
    expect(said(false)).toEqual([]);
  });
});
