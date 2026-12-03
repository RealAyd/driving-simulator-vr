import {describe,expect,it} from 'vitest';
import {CHAPTERS,chapterProgress,nextToLearn,progressLabel,type ChapterItem} from '../../src/lessons/chapters';
import {LESSONS} from '../../src/lessons/syllabus';

describe('Learn chapters',()=>{
  it('hold every lesson once',()=>{
    const ids=CHAPTERS.flatMap(c=>c.items).filter((i):i is Extract<ChapterItem,{kind:'lesson'}>=>i.kind==='lesson').map(i=>i.id);
    expect([...ids].sort()).toEqual(LESSONS.map(l=>l.id).sort());
  });
  it('say where the learner stands and what is next',()=>{
    const none=()=>false;
    expect(nextToLearn(none)?.item).toEqual({kind:'lesson',id:'moving-off-stopping'});
    const first=CHAPTERS[0]!;
    const p=chapterProgress(first,i=>i.kind==='lesson');
    expect(p).toMatchObject({done:1,total:2});
    expect(p.next?.kind).toBe('drill');
    expect(progressLabel(p)).toBe('1 of 2 done');
    expect(progressLabel({done:0,total:3})).toBe('Not started');
    expect(progressLabel({done:3,total:3})).toBe('Done');
    expect(nextToLearn(()=>true)).toBeNull();
  });
});
