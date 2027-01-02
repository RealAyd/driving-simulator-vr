import {beforeAll,describe,expect,it} from 'vitest';
import {LESSONS} from '../../src/lessons/syllabus';
import {driveLesson,lessonPlace,type LessonRun,type Place} from './lessonDrive';
import {driveMotorway,type MotorwayRun} from './motorwayDrive';

/**
 * Every lesson driven to its end (lessonDrive.ts), by a careful driver (one who makes the mistakes: lessonMistakes.test.ts): it
 * ends by itself in its time, meets what it is about, says nothing false or late, ticks what was done, and reports what was done.
 */
const places=new Map<string,Promise<Place>>();
const placeOf=(id:string)=>{const at=LESSONS.find(l=>l.id===id)!.scene??'goodmayes';let p=places.get(at);if(!p)places.set(at,p=lessonPlace(at));return p};
// (Without other traffic: what others do is not the lesson's. tests/stress and the mock test drives have them.)
const drive=async(id:string):Promise<LessonRun>=>driveLesson(await placeOf(id),id,{seed:1,traffic:0});
const improve=(r:{notes:string[]})=>r.notes.filter(n=>n.startsWith('To improve: ')).map(n=>n.slice(12));
/** The least a lesson meets of what it is about, and how soon (seconds). */
const TOPIC:Record<string,[least:number,soon:number]>={'left-turns':[5,60],'right-turns':[4,60],emerging:[5,90],crossroads:[5,60],'mini-roundabouts':[4,60],'traffic-lights':[5,90],signals:[3,90]};

describe('every lesson, a careful driver',()=>{
  const runs=new Map<string,LessonRun>(),motorway=new Map<string,MotorwayRun>();
  beforeAll(async()=>{for(const l of LESSONS)if(l.motorway)motorway.set(l.id,await driveMotorway(l.motorway,{seed:1,count:0}));else runs.set(l.id,await drive(l.id))},300000);
  it.each(LESSONS.map(l=>l.id))('%s: ends by itself in time, with nothing wrong to report',id=>{
    // (A motorway has no streets or junctions: its lessons have a driver of their own, and the same is asked of them.)
    const m=motorway.get(id);
    if(m){
      expect(m.finished).toBe('completed');expect(m.seconds).toBeLessThan(700);expect({hits:m.hits,off:m.offRoad}).toEqual({hits:[],off:0});
      expect(improve(m)).toEqual([]);expect(m.notes.length).toBeGreaterThan(1);return;
    }
    const r=runs.get(id)!;
    expect(r.why).toBe('done');expect(r.seconds).toBeLessThan(700);expect(r.missing).toBe(false);
    expect({hits:r.hits,off:r.offRoad.filter(o=>o!=='on')}).toEqual({hits:[],off:[]});
    expect(r.steps.every(s=>s.followed!==false)).toBe(true);
    expect(improve(r)).toEqual([]);expect(r.notes.length).toBeGreaterThan(1);
  });
  it.each(Object.entries(TOPIC))('%s: meets plenty of what it is about, and soon',(id,[least,soon])=>{
    const met=runs.get(id)!.steps.filter(s=>s.score>=3);
    expect(met.length).toBeGreaterThanOrEqual(least);expect(met[0]!.told).toBeLessThan(soon);
  });
  it('pedestrian crossings: at least four; moving off and stopping: three stops and the last; manoeuvres: all three',()=>{
    expect(runs.get('crossings')!.crossings).toBeGreaterThanOrEqual(4);
    expect(runs.get('moving-off-stopping')!.notes.filter(n=>/^(Pull-up \d|Final pull-up)/.test(n))).toHaveLength(4);
    expect(runs.get('manoeuvres')!.manoeuvres.map(m=>[m.kind,m.skipped,m.faults.length])).toEqual([['emergency-stop',false,0],['pull-up-right',false,0],['parallel-park',false,0]]);
  });
  it('what is said is true as it is heard, and nothing of the routine is asked for once done',()=>{
    for(const [id,r] of runs)for(const s of r.said){
      if(s.from===null||!s.when)continue;
      if(/^The lights are red/.test(s.text)&&s.from-s.at<.2)expect(s.when.lights,`${id} ${s.from}`).toBe('red');
      expect(s.text,id).not.toMatch(/^(Interior mirror first|Now your|Signal (left|right) now|Next time)/);
    }
  });
  it('no signal is ticked, nor marked wrong, before the learner gives it',()=>{
    for(const [id,r] of runs)for(const s of r.steps){
      for(const side of ['left','right']){const t=s.ticks[`Signal ${side}`],d=s.did[`signal ${side}`];if(t!==undefined&&d!==undefined)expect(d-t,`${id}: ${s.say}`).toBeLessThan(2.5)}
      expect(Object.keys(s.ticks).filter(k=>k.startsWith('wrong')),`${id}: ${s.say}`).toEqual([]);
    }
  });
});
