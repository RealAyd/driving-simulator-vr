import {describe,expect,it} from 'vitest';
import {LESSONS} from '../../src/lessons/syllabus';
import {driveLesson,lessonPlace,type Mistakes} from './lessonDrive';

/** Lessons driven to their end by one who makes the mistake they teach about (lessonDrive.test.ts: by a careful driver). */
const drive=async(id:string,mistakes:Mistakes)=>driveLesson(await lessonPlace(LESSONS.find(l=>l.id===id)!.scene??'goodmayes'),id,{seed:1,mistakes,traffic:0});

describe('a lesson, by one who makes its mistake',()=>{
  it.each([
    ['left-turns',{noMirrors:true},/check the interior mirror, then the left mirror/i],
    ['right-turns',{signal:'wrong'},/you signalled the wrong way/i],
    ['traffic-lights',{throughRed:true},/stop at the line when the light is red/i],
    ['mini-roundabouts',{signal:'ahead'},/going ahead, do not signal on the approach/i],
    ['signals',{signal:'first'},/check your mirrors before you signal, not after/i],
    ['moving-off-stopping',{noLookRound:true},/before moving off, check/i],
    ['manoeuvres',{noLookRound:true,slowToStop:3},/brake at once when i say stop/i]
  ] as Array<[string,Mistakes,RegExp]>)('%s %o: said, and in the report',async(id,mistakes,line)=>{
    const r=await drive(id,mistakes);
    expect(r.why).toBe('done');expect(r.notes.filter(n=>n.startsWith('To improve: ')).join(' | ')).toMatch(line);
  },120000);
});
