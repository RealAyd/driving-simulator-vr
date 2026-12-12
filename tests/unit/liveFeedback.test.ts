import {describe,expect,it} from 'vitest';
import {appAnswer,armsAt,exitsPassed,judgeApproach,judgeLeaving,LiveJudge,routeJunctions,type LiveJunction,type LivePress} from '../../src/decision/live';
import {assessStage} from '../../src/decision/assess';
import {DECISION_ROUTES} from '../../src/decision/routes';
import type {Vec2} from '../../src/contracts';

// Live feedback in App drives (src/decision/live.ts): each junction judged as the car gets there, from the signals and
// mirror checks pressed, by the mock test's routine (assessment/routine.ts).

const line=(...pts:[number,number][]):Vec2[]=>pts.map(([x,z])=>({x,z}));
/** Points every metre along straight legs. */
function dense(pts:Vec2[]):Vec2[]{
  const out:Vec2[]=[pts[0]!];
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1]!,b=pts[i]!,n=Math.max(1,Math.round(Math.hypot(b.x-a.x,b.z-a.z)));
    for(let k=1;k<=n;k++)out.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n});
  }
  return out;
}
const turnLeft:LiveJunction={kind:'turn',turn:'left',enter:100,exit:120};
const turnRight:LiveJunction={kind:'turn',turn:'right',enter:100,exit:120};
const sig=(time:number,side:'left'|'right'|'off'):LivePress=>({time,kind:'signal',side});
const mirrors=(time:number):LivePress=>({time,kind:'mirrors'});

describe('the junctions on the way',()=>{
  // North (z falling) for 100 m, then right (east): x east, z south.
  const path=dense(line([0,0],[0,-100],[100,-100]));
  it('finds a turn where three roads meet, and which way it goes',()=>{
    const roads=[{centreline:line([0,0],[0,-100])},{centreline:line([0,-100],[100,-100])},{centreline:line([0,-100],[0,-200])}];
    expect(armsAt(roads,{x:0,z:-100})).toBe(3);
    const js=routeJunctions(path,[],roads);
    expect(js).toHaveLength(1);
    expect(js[0]).toMatchObject({kind:'turn',turn:'right'});
    expect(js[0]!.enter).toBeGreaterThan(80);expect(js[0]!.enter).toBeLessThan(100);
  });
  it('leaves out a bend in the road (only two roads meet)',()=>{
    const roads=[{centreline:line([0,0],[0,-100])},{centreline:line([0,-100],[100,-100])}];
    expect(routeJunctions(path,[],roads)).toEqual([]);
  });
  it('a roundabout: the first exit is a left; straight across, ahead; round to the right, right',()=>{
    const disc={x:0,z:-100,radius:10};
    // Arms north, east, south and west of the ring.
    const roads=[{centreline:line([0,0],[0,-90])},{centreline:line([10,-100],[100,-100])},{centreline:line([0,-110],[0,-200])},{centreline:line([-10,-100],[-100,-100])}];
    // From the south (heading north): west is the first exit, north the second, east the third.
    const left=dense(line([0,0],[0,-90],[-8,-100],[-100,-100]));
    const ahead=dense(line([0,0],[0,-200]));
    const right=dense(line([0,0],[0,-90],[8,-100],[100,-100]));
    expect(exitsPassed(roads,disc,{x:0,z:-90},{x:-10,z:-100})).toBe(0);
    expect(exitsPassed(roads,disc,{x:0,z:-90},{x:10,z:-100})).toBe(2);
    expect(routeJunctions(left,[disc],roads)[0]).toMatchObject({kind:'roundabout',turn:'left'});
    expect(routeJunctions(ahead,[disc],roads)[0]).toMatchObject({kind:'roundabout',turn:'ahead'});
    expect(routeJunctions(right,[disc],roads)[0]).toMatchObject({kind:'roundabout',turn:'right'});
  });
});

describe('signal timing',()=>{
  it('mirrors, then the signal, in good time',()=>{
    const v=judgeApproach(turnLeft,[mirrors(10),sig(11,'left')],16);
    expect(v).toEqual({text:'Signalled left in good time.',good:true,fault:null});
  });
  it('no signal: missed (Signals - necessary)',()=>{
    const v=judgeApproach(turnRight,[mirrors(10)],16);
    expect(v.text).toBe('Missed: signal right before the turn.');
    expect(v.fault).toMatchObject({level:'minor',heading:'Signals - necessary'});
  });
  it('a signal only as the car turns is late (Signals - timed)',()=>{
    const v=judgeApproach(turnLeft,[mirrors(10),sig(15.6,'left')],16);
    expect(v.text).toBe('Signal left sooner: it came as you turned.');
    expect(v.fault).toMatchObject({heading:'Signals - timed'});
  });
  it('the wrong way, and never the right one: serious (Signals - correctly)',()=>{
    const v=judgeApproach(turnLeft,[mirrors(10),sig(11,'right')],16);
    expect(v.fault).toMatchObject({level:'serious',heading:'Signals - correctly'});
  });
  it('cancelled before the junction is no signal',()=>{
    const v=judgeApproach(turnLeft,[mirrors(10),sig(11,'left'),sig(13,'off')],16);
    expect(v.fault?.heading).toBe('Signals - necessary');
  });
  it('a signal pressed long before still counts while it shows',()=>{
    expect(judgeApproach(turnLeft,[mirrors(4),sig(5,'left')],40).good).toBe(true);
  });
});

describe('mirror checks',()=>{
  it('no mirror check before turning',()=>{
    const v=judgeApproach(turnLeft,[sig(11,'left')],16);
    expect(v.text).toBe('Mirrors not checked before turning.');
    expect(v.fault).toMatchObject({level:'minor',heading:'Use of mirrors - change direction'});
  });
  it('mirrors only after the signal',()=>{
    const v=judgeApproach(turnRight,[sig(11,'right'),mirrors(12)],16);
    expect(v.text).toBe('Mirrors first, then signal.');
    expect(v.fault?.heading).toBe('Use of mirrors - signalling');
  });
  it('a check made long before (over 12 s before the signal) does not count',()=>{
    expect(judgeApproach(turnLeft,[mirrors(1),sig(20,'left')],26).fault?.heading).toBe('Use of mirrors - change direction');
  });
});

describe('signal not needed',()=>{
  const ahead:LiveJunction={kind:'roundabout',turn:'ahead',enter:100,exit:130};
  it('straight on at a roundabout with no signal is right',()=>{
    expect(judgeApproach(ahead,[],16)).toEqual({text:'Right not to signal here.',good:true,fault:null});
  });
  it('a signal going straight on: not needed (Signals - correctly)',()=>{
    const v=judgeApproach(ahead,[mirrors(10),sig(11,'right')],16);
    expect(v.text).toBe('No signal needed here.');
    expect(v.fault).toMatchObject({level:'minor',heading:'Signals - correctly'});
  });
  it('leaving: a left signal after the exit before yours',()=>{
    expect(judgeLeaving(ahead,[sig(18,'left')],16,22)?.good).toBe(true);
    const missed=judgeLeaving(ahead,[],16,22)!;
    expect(missed.text).toBe('Missed: signal left after the exit before yours.');
    expect(missed.fault?.heading).toBe('Signals - necessary');
    const right:LiveJunction={...ahead,turn:'right'};
    expect(judgeLeaving(right,[sig(10,'right')],16,22)?.text).toBe('Missed: still signalling right as you left.');
    expect(judgeLeaving({...ahead,turn:'left'},[],16,22)).toBeNull();
  });
});

describe('following the car',()=>{
  it('judges each junction once, as the car gets there; leaves out a scenario\'s; keeps the faults',()=>{
    const js:LiveJunction[]=[{kind:'turn',turn:'left',enter:100,exit:115},{kind:'turn',turn:'right',enter:300,exit:315},{kind:'roundabout',turn:'ahead',enter:500,exit:530}];
    const judge=new LiveJudge(js,s=>s>250&&s<350);
    judge.press(mirrors(5));judge.press(sig(6,'left'));
    expect(judge.update(50,8)).toEqual([]);
    expect(judge.update(101,10).map(v=>v.text)).toEqual(['Signalled left in good time.']);
    expect(judge.update(102,10)).toEqual([]);
    expect(judge.cancels(116)).toBe(true);
    judge.press(sig(12,'off'));
    expect(judge.update(301,30)).toEqual([]);
    expect(judge.update(501,50).map(v=>v.text)).toEqual(['Right not to signal here.']);
    expect(judge.update(531,53).map(v=>v.text)).toEqual(['Missed: signal left after the exit before yours.']);
    expect(judge.faults.map(f=>f.heading)).toEqual(['Signals - necessary']);
  });
  it('after Skip ahead, the junctions passed are not judged',()=>{
    const judge=new LiveJudge([{kind:'turn',turn:'left',enter:100,exit:115}]);
    judge.placedAt(200);
    expect(judge.update(210,5)).toEqual([]);
  });
});

describe('a scenario\'s decision answered from the presses',()=>{
  // Every first stage of a turn whose model answer signals, on every route: marked by the stage's own rules as a learner's choice would be.
  const firsts=DECISION_ROUTES.flatMap(r=>r.challenges.filter(c=>c.turn&&c.stages[0]!.accepted[0]!.includes(`signal-${c.turn}`)).map(c=>({c,stage:c.stages[0]!,turn:c.turn!})));
  it('there are turns to check',()=>expect(firsts.length).toBeGreaterThan(50));
  it('mirrors then the signal: no fault on any of them',()=>{
    for(const {c,stage,turn} of firsts){
      const v=assessStage(c,stage.id,appAnswer(stage,[mirrors(1),sig(2,turn)]));
      expect(v.faults.filter(f=>f.level!=='feedback').map(f=>`${c.id}/${f.ruleId}`)).toEqual([]);
    }
  });
  it('the signal before the mirrors, or the wrong way, is marked',()=>{
    let early=0;
    for(const {c,stage,turn} of firsts){
      const v=assessStage(c,stage.id,appAnswer(stage,[sig(1,turn),mirrors(2)]));
      if(v.faults.some(f=>f.ruleId==='mirrors-before-signal'))early++;
      const wrong=assessStage(c,stage.id,appAnswer(stage,[mirrors(1),sig(2,turn==='left'?'right':'left')]));
      expect(wrong.faults.some(f=>f.level==='serious'),`${c.id}`).toBe(true);
    }
    expect(early).toBeGreaterThan(firsts.length/2);
  });
  it('keeps the model answer\'s other steps (the looks and the decision), in order, after the presses',()=>{
    const {stage,turn}=firsts[0]!;
    const seq=appAnswer(stage,[mirrors(1),sig(2,turn)]);
    const model=stage.accepted[0]!.filter(a=>!a.startsWith('mirror-')&&!a.startsWith('signal-'));
    expect(seq.slice(-model.length)).toEqual(model);
    expect(seq[0]).toBe('mirror-interior');
  });
});
