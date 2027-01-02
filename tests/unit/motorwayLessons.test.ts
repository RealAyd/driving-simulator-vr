import {describe,expect,it} from 'vitest';
import {allPhrases,phraseKey,sentences} from '../../src/audio/phrases';
import {CHAPTERS} from '../../src/lessons/chapters';
import {LESSONS} from '../../src/lessons/syllabus';
import {EventLog} from '../../src/app/eventLog';
import {motorwayOf} from '../../src/motorway/layout';
import {MOTORWAY_SAYS,MotorwayCoach,type MotorwayLesson} from '../../src/motorway/coach';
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
    expect(not.eased).toBeLessThan(.2);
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
