import {describe,expect,it} from 'vitest';
import {allPhrases,phraseKey,sentences} from '../../src/audio/phrases';
import {CHAPTERS} from '../../src/lessons/chapters';
import {LESSONS} from '../../src/lessons/syllabus';
import {EventLog} from '../../src/app/eventLog';
import {motorwayOf} from '../../src/motorway/layout';
import {MOTORWAY_SAYS,MotorwayCoach,signalPlaces,type MotorwayLesson} from '../../src/motorway/coach';
import {driveMotorway,motorwayPlace,type Wrong} from './motorwayDrive';

// The motorway lessons, headless (tests/unit/motorwayDrive.ts): each thing the instructor looks for, noticed when it is done and
// when it is not. (Driven well, in many traffic patterns: motorwayCareful.*.test.ts.)
const LESSON:readonly MotorwayLesson[]=['join','drive','leave'];
const notes=(r:{notes:string[]})=>r.notes.join('\n');
const road=motorwayOf(await motorwayPlace())!;
/** The instructor's report on a car that joins as it should, with somebody made to brake (or not) so long after. */
function joinedAlone(braked:(since:number)=>boolean,said:string[]):string{
  let time=0,s=road.join.nose-100,lat=road.beside,indicator:'off'|'right'='off';
  const events=new EventLog(()=>time),forced=new Map<string,number>();
  const coach=new MotorwayCoach({road,lesson:'join',events,now:()=>time,say:t=>said.push(t),finish:()=>{},traffic:{beside:()=>({ahead:null,behind:null}),forced,lead:()=>null,release:()=>{},placeOf:()=>null},
    learner:()=>{const p=road.driven.point(s,lat);return {pose:{position:{x:p.x,y:0,z:p.z},heading:p.heading},speed:26,indicator}}});
  let over=-1;
  for(let k=0;k<60*16;k++){
    time+=1/60;s+=26/60;
    if(k===30)events.emit('observation.dwell',{target:'interior'});if(k===60)events.emit('observation.dwell',{target:'right-door'});if(k===100)indicator='right';if(k===300)events.emit('observation.dwell',{target:'right-shoulder'});
    if(k>320)lat=Math.min(road.middles[0]!,lat+.03);
    if(over<0&&lat>road.left)over=time;if(over>0&&time-over>3)indicator='off';
    if(over>0&&braked(time-over))forced.set('somebody',3);
    coach.fixedUpdate(1/60);
  }
  return coach.notes().join('\n');
}

describe('what the instructor notices',()=>{
  /** The lesson, what goes wrong, what the report says then, and what it says when it is done right. */
  const CASES:Array<[string,MotorwayLesson,Wrong,RegExp,RegExp|null,number?]>=[
    ['no mirrors, joining','join',{noMirrors:true},/Check the interior mirror, then the right mirror/,/Joining the motorway: mirrors, signal and a safe gap/],
    ['the signal before the mirrors','join',{signalFirst:true},/Check your mirrors before you signal, not after/,/Joining the motorway: mirrors, signal/],
    ['no signal, joining','join',{noSignal:true},/Signal right before you change lane/,/Joining the motorway: mirrors, signal/],
    ['no look over the shoulder','join',{noShoulder:true},/Look over your right shoulder/,/Joining the motorway: mirrors, signal/],
    ['joining slowly','join',{slow:38},/Build up your speed on the slip road/,/Joining the motorway: mirrors, signal/],
    ['out of the left lane at once','join',{outAtOnce:true},/Stay in the left lane after joining/,/Stayed in the left lane after joining/],
    ['the signal left on','join',{keepsSignal:true},/Cancel your signal/,null],
    ['staying out after overtaking','drive',{staysOut:true},/Keep to the left lane unless you are overtaking/,/Overtook on the right and moved back/],
    ['the lane under a red X','drive',{closedLane:true},/Never drive in a lane under a red X/,/out of the closed lane/],
    ['the 50 on the signs','drive',{ignoresSigns:true},/Keep to the speed limit \(50 mph\)/,/Kept to the 50 limit on the signs/,0],
    ['too close behind','drive',{tailgates:true,neverOvertake:true},/Keep a two-second gap/,/A two-second gap or more/],
    ['slowing on the motorway before the exit','leave',{brakeEarly:42},/Keep your speed up until you are on the slip road/,/Kept your speed up until you were off/],
    ['too fast down the slip road off','leave',{fastOff:true},/Slow down more on the slip road/,/Slowed down on the slip road/],
    ['the signal late','leave',{lateSignal:true},/Signal at the 300 yard marker/,/Signalled at the 300 yard marker/],
    ['the exit missed','leave',{missExit:true},/Be ready for your exit/,/Leaving the motorway: mirrors, signal/]
  ];
  for(const [name,lesson,wrong,bad,good,count=16] of CASES)it(name,async()=>{
    const done=await driveMotorway(lesson,{seed:3,count}),not=await driveMotorway(lesson,{seed:3,count,wrong});
    expect(notes(done)).not.toMatch(bad);expect(notes(not)).toMatch(bad);
    // (What the car did was the learner's doing, not the steering's.)
    expect(not.eased).toBe(0);
    if(good){expect(notes(done)).toMatch(good);expect(notes(not)).not.toMatch(good)}
  },60_000);

  it('someone made to brake by the car joining in front of them, at once or a few seconds on',()=>{
    for(const after of [1,5]){
      const at:string[]=[],r=joinedAlone(t=>t>after,at);
      expect(r).toMatch(/Leave a gap so nobody has to brake/);expect(r).not.toMatch(/Joining the motorway: mirrors, signal and a safe gap/);expect(at).toContain(MOTORWAY_SAYS.forced);
    }
    expect(joinedAlone(()=>false,[])).toMatch(/Joining the motorway: mirrors, signal and a safe gap/);
  });

  it('says what went wrong but gives no reminders at the hardest level',async()=>{
    const r=await driveMotorway('join',{seed:3,reminders:false,wrong:{noMirrors:true}}),said=r.said.map(s=>s.text).join(' ');
    expect(said).not.toMatch(/Signal right now|Interior mirror first/);expect(said).toMatch(/Next time, check the interior mirror/);expect(r.ticks).toEqual([]);
  });
  it('ticks each step as it is done, and only then',async()=>{
    const ok=await driveMotorway('join',{seed:3}),none=await driveMotorway('join',{seed:3,wrong:{noMirrors:true,noShoulder:true}});
    for(const t of ['Build up speed','Interior mirror','Right mirror','Signal right','Right shoulder'])expect(ok.ticks).toContain(`${t}:done`);
    for(const t of ['Interior mirror','Right mirror','Right shoulder'])expect(none.ticks).not.toContain(`${t}:done`);
  });
});

describe('what the instructor notices when the learner steers for themselves',()=>{
  type Near={gap:number;v:number;id:string}|null;
  /** Half a minute or so placed by hand: where the car is (along, across), how fast, and who is beside it in a lane. */
  const placed=(lesson:MotorwayLesson,seconds:number,at:(t:number)=>{s:number;lat:number;v:number},beside:(t:number,s:number,lane:number)=>{ahead:Near;behind:Near}=()=>({ahead:null,behind:null}))=>{
    let time=0,now=at(0);const said:string[]=[],events=new EventLog(()=>time);
    const coach=new MotorwayCoach({road,lesson,events,now:()=>time,say:t=>said.push(t),finish:()=>{},traffic:{beside:(s,lane)=>beside(time,s,lane),forced:new Map(),lead:()=>null,release:()=>{},placeOf:()=>null},
      learner:()=>{const p=road.driven.point(now.s,now.lat);return {pose:{position:{x:p.x,y:0,z:p.z},heading:p.heading},speed:now.v,indicator:'off'}}});
    for(;time<seconds;time+=1/60){now=at(time);coach.fixedUpdate(1/60)}
    return {said,notes:coach.notes().join('\n')};
  };
  const [l0,l1]=road.middles as [number,number],from=road.join.taper+300;
  const CASES:Array<[string,RegExp,()=>{notes:string},()=>{notes:string}]>=[
    ['along the hard shoulder',/Keep off the hard shoulder/,()=>placed('leave',8,t=>({s:from+28*t,lat:road.left-1.8,v:28})),()=>placed('leave',8,t=>({s:from+28*t,lat:l0,v:28}))],
    ['over the solid lines before the joining lane',/until the solid white lines end/,()=>placed('join',6,t=>({s:road.join.nose-130+22*t,lat:road.slipAt(road.join.nose-130+22*t)+Math.min(4.6,t*3),v:22})),
      ()=>placed('join',6,t=>({s:road.join.nose-130+22*t,lat:road.slipAt(road.join.nose-130+22*t),v:22}))],
    ['stopped on the motorway',/Never stop on a motorway/,()=>placed('leave',14,t=>({s:from+28*Math.min(t,5),lat:l0,v:t<5?28:0})),()=>placed('leave',14,t=>({s:from+28*t,lat:l0,v:28}))],
    ['crawling along a clear motorway',/going too slowly on a motorway is dangerous/,()=>placed('leave',30,t=>({s:from+16*t,lat:l0,v:16})),()=>placed('leave',30,t=>({s:from+28*t,lat:l0,v:28}))],
    // (Not for going slowly behind somebody who is.)
    ['slowly, but behind somebody',/going too slowly on a motorway is dangerous/,()=>placed('leave',30,t=>({s:from+16*t,lat:l0,v:16})),()=>placed('leave',30,t=>({s:from+16*t,lat:l0,v:16}),(_,__,lane)=>({ahead:lane===0?{gap:40,v:16,id:'a'}:null,behind:null}))],
    ['passing somebody on the left',/Overtake only on the right/,()=>placed('leave',24,t=>({s:from+30*t,lat:l0,v:30}),(t,_,lane)=>{const gap=36-4*t;return lane===1?{ahead:gap>0?{gap,v:26,id:'b'}:null,behind:gap<=0?{gap:-gap,v:26,id:'b'}:null}:{ahead:null,behind:null}}),
      ()=>placed('leave',24,t=>({s:from+30*t,lat:l0,v:30}),(t,_,lane)=>lane===1?{ahead:{gap:30+t,v:31,id:'b'},behind:null}:{ahead:null,behind:null})],
    ['cutting in on the one behind',/more room in front of whoever is behind/,()=>placed('leave',12,t=>({s:from+28*t,lat:t<6?l1:Math.max(l0,l1-(t-6)*1.5),v:28}),(_,__,lane)=>({ahead:null,behind:lane===0?{gap:3,v:27,id:'c'}:null})),
      ()=>placed('leave',12,t=>({s:from+28*t,lat:t<6?l1:Math.max(l0,l1-(t-6)*1.5),v:28}),(_,__,lane)=>({ahead:null,behind:lane===0?{gap:40,v:27,id:'c'}:null}))],
    ['sitting in the middle lane',/Keep to the left lane unless/,()=>placed('leave',30,t=>({s:from+28*t,lat:l1,v:28})),()=>placed('leave',30,t=>({s:from+28*t,lat:l1,v:28}),(_,__,lane)=>({ahead:lane===0?{gap:30,v:24,id:'d'}:null,behind:null}))],
    ['off the road',/Keep to the road/,()=>placed('leave',6,t=>({s:from+25*t,lat:road.left-road.shoulder-2,v:25})),()=>placed('leave',6,t=>({s:from+25*t,lat:l0,v:25}))]
  ];
  for(const [name,what,wrong,right] of CASES)it(name,()=>{expect(wrong().notes).toMatch(what);expect(right().notes).not.toMatch(what)});
  it('over the limit: marked once each time, with how fast; not at 70, nor within the margin',()=>{
    const MPH=1/2.237,told=(r:{said:string[]})=>r.said.filter(t=>/^Check your speed/.test(t)).length,at=(mph:(t:number)=>number,lesson:MotorwayLesson='leave',s0=from)=>placed(lesson,30,t=>({s:s0+30*t,lat:l0,v:mph(t)*MPH}));
    for(const ok of [68,70,72.5]){const r=at(()=>ok);expect(r.notes,`${ok}`).not.toMatch(/speed limit/);expect(told(r)).toBe(0)}
    // (For a moment only: not marked.)
    expect(at(t=>t>10&&t<11.5?76:70).notes).not.toMatch(/speed limit/);
    const once=at(t=>t>5?84:70);expect(once.notes).toMatch(/Keep to the speed limit \(70 mph\): you reached 84 mph\./);expect(told(once)).toBe(1);
    const twice=at(t=>t>5&&t<12||t>18?80:69);expect(twice.notes).toMatch(/you reached 80 mph \(2 times over it\)/);expect(told(twice)).toBe(2);
    // Under the signs for 50: 52 is not marked, 58 is.
    const zone=signalPlaces(road)[0]+20;
    expect(at(()=>52,'drive',zone).notes).not.toMatch(/speed limit/);expect(at(()=>58,'drive',zone).notes).toMatch(/Keep to the speed limit \(50 mph\): you reached 58 mph/);
  });
  it('the accelerator held down the whole way: well over 70, marked for it, on the road to the end; into whoever is ahead is a collision',async()=>{
    for(const lesson of LESSON)for(const count of [0,16]){
      const r=await driveMotorway(lesson,{seed:3,count,wrong:{flat:true}}),where=`${lesson} ${count}`;
      expect(r.topMph,where).toBeGreaterThan(85);expect(notes(r),where).toMatch(/Keep to the speed limit \(70 mph\): you reached (8|9)\d mph/);expect(r.bumps,where).toEqual([]);
      expect(r.finished,where).toBe(r.hits.length?'collision':'completed');if(!count)expect(r.hits,where).toEqual([]);
      // (Far too fast at the top of the slip road off: over the line, and ended there.)
      expect(r.offRoad,where).toBeLessThan(.3);if(lesson==='leave'&&!count)expect(notes(r)).toMatch(/Slow down more on the slip road/);
    }
  },60_000);
  it('a collision ends the lesson, and is said first',()=>{
    let time=0,how='';const events=new EventLog(()=>time),coach=new MotorwayCoach({road,lesson:'join',events,now:()=>time,say:()=>{},finish:h=>{how=h},traffic:null,learner:()=>{const p=road.driven.point(from,l0);return {pose:{position:{x:p.x,y:0,z:p.z},heading:p.heading},speed:20,indicator:'off'}}});
    for(;time<8;time+=1/60){if(Math.abs(time-2)<1/120)events.emit('vehicle.collision',{obstacleId:'x',speed:20});coach.fixedUpdate(1/60)}
    expect(how).toBe('collision');expect(coach.notes()[0]).toMatch(/You hit something/);
  });
});

describe('the chapter and its words',()=>{
  it('has the three lessons, on the motorway and nowhere else',()=>{
    const ids=CHAPTERS.find(c=>c.id==='motorways')!.items.map(i=>i.kind==='lesson'?i.id:'');
    expect(ids).toEqual(['motorway-joining','motorway-driving','motorway-leaving']);
    expect(LESSONS.filter(l=>l.motorway).map(l=>l.id)).toEqual(ids);
    for(const l of LESSONS.filter(q=>q.motorway)){expect(l.scene).toBe('m5-j27-j28');expect([l.title,l.say,...l.steps,...l.briefing].join(' ')).not.toMatch(/—/)}
  });
  it('says nothing that is not on the list of what is to be recorded',async()=>{
    const list=new Set(allPhrases().map(phraseKey));
    for(const lesson of LESSON)for(const wrong of [{},{noMirrors:true,noShoulder:true},{signalFirst:true},{noSignal:true,slow:40}] as Wrong[]){
      const r=await driveMotorway(lesson,{seed:2,wrong});
      for(const s of r.said.flatMap(q=>sentences(q.text)))expect(list.has(phraseKey(s)),s).toBe(true);
    }
  },60_000);
});
