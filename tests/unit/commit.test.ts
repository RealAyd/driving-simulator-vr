import {describe,expect,it} from 'vitest';
import {commitFor,commitQuestion,commitSequence,judgeCommit,rightAnswer} from '../../src/decision/commit';
import {approachLanes} from '../../src/decision/plan';
import type {Location} from '../../src/contracts';

describe('the lane and signal before a junction',()=>{
  it('reads the place and the way from the challenge title, the turn filling in',()=>{
    expect(commitFor('Roundabout, right turn',undefined,2)).toEqual({kind:'roundabout',direction:'right',lanes:2});
    expect(commitFor('Mini-roundabout, ahead','right',1)).toEqual({kind:'roundabout',direction:'ahead',lanes:1});
    expect(commitFor('Roundabout, first exit',undefined,1)?.direction).toBe('left');
    expect(commitFor('Roundabout, right (third exit)',undefined,2)?.direction).toBe('right');
    expect(commitFor('Roundabout, all the way round',undefined,2)?.direction).toBe('right');
    expect(commitFor('Emerging, left turn',undefined,1)).toEqual({kind:'junction',direction:'left',lanes:1});
    expect(commitFor('Traffic lights, ahead',undefined,2)?.direction).toBe('ahead');
    expect(commitFor('Leaving the test centre, mini-roundabout','left',1)?.direction).toBe('left');
  });
  it('asks nothing where there is no lane or signal to plan',()=>{
    for(const t of ['Moving off','Pulling up on the left','Zebra crossing','Pedestrian crossing','Pedestrian crossing at a roundabout','Meeting traffic','Leaving the test centre'])
      expect(commitFor(t,undefined,2)).toBeNull();
  });
  it('gives the Highway Code answer, the lane only where there are two',()=>{
    expect(rightAnswer({kind:'roundabout',direction:'left',lanes:2})).toEqual({lane:'left',signal:'left'});
    expect(rightAnswer({kind:'roundabout',direction:'ahead',lanes:2})).toEqual({lane:'left',signal:'none'});
    expect(rightAnswer({kind:'roundabout',direction:'right',lanes:2})).toEqual({lane:'right',signal:'right'});
    expect(rightAnswer({kind:'junction',direction:'right',lanes:1})).toEqual({lane:null,signal:'right'});
    // (The map's arrows send traffic going ahead to the right-hand lane.)
    expect(rightAnswer({kind:'roundabout',direction:'ahead',lanes:2,lane:'right'})).toEqual({lane:'right',signal:'none'});
    expect(commitQuestion({kind:'roundabout',direction:'ahead',lanes:1})).toBe('What do you signal on the way in?');
    expect(commitQuestion({kind:'roundabout',direction:'ahead',lanes:2})).toBe('Which lane, and what do you signal on the way in?');
    expect(commitQuestion({kind:'junction',direction:'right',lanes:1})).toBe('What do you signal?');
    expect(commitQuestion({kind:'junction',direction:'right',lanes:2})).toBe('Which lane, and what do you signal?');
  });
  it('marks a wrong lane or a needless signal minor, a missing one or the wrong way serious',()=>{
    const ahead={kind:'roundabout' as const,direction:'ahead' as const,lanes:2};
    const right=judgeCommit(ahead,{lane:'left',signal:'none'});
    expect(right.faults).toEqual([]);expect(right.line).toMatch(/^Right on both\. Left lane, no signal on the way in/);
    const wrong=judgeCommit(ahead,{lane:'right',signal:'right'});
    expect(wrong.faults.map(f=>[f.heading,f.level])).toEqual([['Positioning - lane discipline','minor'],['Signals - correctly','minor']]);
    const turn={kind:'junction' as const,direction:'left' as const,lanes:1};
    expect(judgeCommit(turn,{lane:null,signal:'none'}).faults.map(f=>[f.heading,f.level])).toEqual([['Signals - necessary','serious']]);
    expect(judgeCommit(turn,{lane:null,signal:'right'}).faults.map(f=>f.level)).toEqual(['serious']);
    // (A lane picked where there is one lane is not marked.)
    expect(judgeCommit(turn,{lane:'right',signal:'left'}).faults).toEqual([]);
  });
  it('takes a left signal as well as none straight over a roundabout by its first way out',()=>{
    const first=commitFor('Mini-roundabout, ahead',undefined,1,true)!;
    expect(first.first).toBe(true);
    for(const signal of ['none','left'] as const)expect(judgeCommit(first,{lane:null,signal}).faults,signal).toEqual([]);
    expect(judgeCommit(first,{lane:null,signal:'right'}).faults).toHaveLength(1);
    // (With an exit on the left before it, a left signal misleads; and it is no first exit where the car turns.)
    expect(judgeCommit(commitFor('Mini-roundabout, ahead',undefined,1)!,{lane:null,signal:'left'}).faults).toHaveLength(1);
    expect(commitFor('Roundabout, right turn','right',1,true)?.first).toBeUndefined();
  });
  it('keeps the answer under ids no stage rule uses',()=>{
    expect(commitSequence({lane:'left',signal:'none'})).toEqual(['commit-lane-left','commit-signal-none']);
    expect(commitSequence({lane:null,signal:'right'})).toEqual(['commit-signal-right']);
  });
});

describe('the lanes on the approach',()=>{
  const road=(id:string,oneway:boolean,count:number,from:[number,number],to:[number,number])=>({id,name:id,oneway,centreline:[{x:from[0],z:from[1]},{x:to[0],z:to[1]}],lanes:{count,width:3.2}});
  const place={roads:[road('approach',true,2,[0,200],[0,20]),road('ring',false,2,[-40,0],[40,0])]} as unknown as Location;
  const path=Array.from({length:21},(_,i)=>({x:0,z:200-i*10}));
  it('counts the road 25 m short of the pause, all of a one-way road\'s lanes and half a two-way road\'s',()=>{
    expect(approachLanes(place,path,{x:0,z:0})).toBe(2);
    const twoWay={roads:[road('approach',false,2,[0,200],[0,20])]} as unknown as Location;
    expect(approachLanes(twoWay,path,{x:0,z:0})).toBe(1);
  });
});
