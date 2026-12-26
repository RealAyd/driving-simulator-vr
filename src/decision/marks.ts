import type {ChallengeLogic,FaultLevel,RecordedFault,Stage,StageRule} from './assess';

/**
 * How much each slip counts, in every set: the one place that says so. A set's own rules say what was wrong and why, with a level that
 * stands unless a line of MARKS fits first.
 */

/** So many minor faults in one scenario are a fail, and more than so many in the whole drive; and the same one for the third time in a
 * drive is serious. */
export const MINORS_FAIL=4,MINORS_MOST=15,SAME_AGAIN=3;

/** A slip as it was made: the rule it broke, where, and what was pressed after it up to the decision, and everything pressed in the scenario
 * so far. */
interface Slip{rule:StageRule;challenge:ChallengeLogic;stage:Stage;after:readonly string[];done:ReadonlySet<string>}

const SIGNALS=['signal-left','signal-right'];
const isSignal=(q:Slip)=>q.rule.kind==='distractor'&&SIGNALS.includes(q.rule.action);
/** The signals a scenario asks for. */
const askedSignals=(c:ChallengeLogic)=>SIGNALS.filter(s=>c.stages.some(st=>st.accepted[0]?.includes(s)));
/** At a red light, with nobody the question is about. */
const plainRed=(q:Slip)=>{const p=q.challenge.place?.[q.stage.id];return p?.lights==='red'&&!p.when};

/** The one check a rule asks for, never made anywhere in the scenario (null: it was, or the rule is about something else). */
const never=(q:Slip)=>q.rule.kind==='required'&&q.rule.when!=='wait'&&q.rule.anyOf.length===1&&!q.done.has(q.rule.anyOf[0]!)?q.rule.anyOf[0]!:null;
const MOVE_OFF=/move-off$/,PULL_UP=/pull-up$/,PARKING=/(?:move-off|pull-up)$/,ROUNDABOUT=/roundabout/i;
const asksLook=(st:Stage,side:string)=>st.rules.some(r=>r.kind==='required'&&r.when!=='wait'&&r.anyOf.length===1&&r.anyOf[0]===`look-${side}`);
/** Coming out of a side road: a look each way is asked for before going, with no lights to go by. */
const sideRoad=(q:Slip)=>!q.challenge.lights&&asksLook(q.stage,'left')&&asksLook(q.stage,'right');

const MARKS:ReadonlyArray<{what:string;level:FaultLevel;fits:(q:Slip)=>boolean}>=[
  {what:'brakes first, then looks in the mirror',level:'feedback',
    fits:q=>q.rule.kind==='before'&&q.rule.action==='slow-down'&&q.rule.needs.every(n=>q.after.includes(n))},
  {what:'goes through a red light, or speeds up for it, with nobody there',level:'serious',
    fits:q=>(q.rule.kind==='unsafe'||q.rule.kind==='distractor'&&q.rule.action==='speed-up')&&plainRed(q)},
  {what:'never looks in the blind spot on the side the car moves off to',level:'serious',
    fits:q=>!!q.challenge.turn&&never(q)===`blind-spot-${q.challenge.turn}`},
  {what:'moves off without ever looking in the door mirror on that side',level:'serious',
    fits:q=>MOVE_OFF.test(q.challenge.id)&&never(q)===`mirror-${q.challenge.turn}`},
  {what:'comes out of a side road without ever looking one way',level:'serious',
    fits:q=>/^look-/.test(never(q)??'')&&sideRoad(q)},
  {what:'joins a roundabout without ever looking right',level:'serious',
    fits:q=>never(q)==='look-right'&&!q.challenge.lights&&ROUNDABOUT.test(q.challenge.title??'')},
  {what:'turns, leaves a roundabout or moves off without a signal at all',level:'serious',
    fits:q=>/^signal-(?:left|right)$/.test(never(q)??'')&&!!q.challenge.turn&&!PULL_UP.test(q.challenge.id)},
  {what:'moves off without ever looking in the interior mirror, someone coming up behind',level:'serious',
    fits:q=>never(q)==='mirror-interior'&&MOVE_OFF.test(q.challenge.id)},
  {what:'signals both ways, and the wrong one last',level:'serious',
    fits:q=>isSignal(q)&&SIGNALS.every(s=>q.done.has(s))&&!askedSignals(q.challenge).some(s=>q.after.includes(s))},
  {what:'signals the wrong way, or with no turn to make',level:'minor',
    fits:isSignal},
  {what:'signals before the mirrors',level:'minor',
    fits:q=>q.rule.kind==='before'&&SIGNALS.includes(q.rule.action)&&q.rule.needs.every(n=>n.startsWith('mirror-'))},
  {what:'looks in a door mirror first, then the interior one',level:'feedback',
    fits:q=>q.rule.kind==='before'&&/^mirror-(?:left|right)$/.test(q.rule.action)&&q.rule.needs.every(n=>n==='mirror-interior'&&q.after.includes(n))}
];

export const levelOf=(q:Slip):FaultLevel=>q.rule.fault.level==='feedback'?'feedback':MARKS.find(m=>m.fits(q))?.level??q.rule.fault.level;

const MIRROR=(id:string,action:string,level:FaultLevel,title:string,message:string):StageRule=>
  ({kind:'required',id,anyOf:[action],fault:{level,heading:`Use of mirrors - change ${id==='no-interior'?'speed':'direction'}`,title,message}});
const INTERIOR=MIRROR('no-interior','mirror-interior','minor','No interior mirror','Check the interior mirror first: you need to know how close the traffic behind is.');
const SIDE=(side:string)=>MIRROR('no-door-mirror',`mirror-${side}`,'serious',`No ${side} mirror before turning ${side}`,
  `Check the ${side} mirror before you turn ${side}: someone may be coming up beside you.`);

/**
 * Asked in every set, whatever its own rules say: the interior mirror where the answer has it (but for one said already to be missed), and,
 * by a turn's last question, the mirror on the side it turns to. `broken`: the rules broken in this question; `done`: all pressed so far.
 */
export function missedMirrors(c:ChallengeLogic,st:Stage,last:boolean,broken:readonly StageRule[],done:ReadonlySet<string>):StageRule[]{
  const said=(m:string)=>broken.some(r=>!('action' in r&&SIGNALS.includes(r.action))&&(r.kind==='before'?r.needs:r.kind==='required'?r.anyOf:[]).includes(m));
  const model=(m:string,stages:readonly Stage[])=>stages.some(s=>s.accepted[0]?.includes(m)),side=c.turn&&`mirror-${c.turn}`;
  return [...model('mirror-interior',[st])&&!done.has('mirror-interior')&&!said('mirror-interior')?[INTERIOR]:[],
    ...last&&side&&!PARKING.test(c.id)&&!st.rules.some(r=>r.kind==='required'&&r.fault.level==='serious'&&r.anyOf[0]===side)&&model(side,c.stages)&&!done.has(side)?[SIDE(c.turn!)]:[]];
}

/** The checks a broken rule is about, where they were never made at all (made late, the order was the slip). */
const CHECK=/^(?:mirror|blind-spot|look)-/;
export function missedBy(rule:StageRule,pressed:readonly string[]):{missed?:readonly string[]}{
  const needs=rule.kind==='before'?rule.needs:rule.kind==='required'&&rule.anyOf.length===1?rule.anyOf:[],never=needs.filter(n=>CHECK.test(n)&&!pressed.includes(n));
  // (Where any one of them would do, only once all are missing.)
  return never.length&&!(rule.kind==='before'&&rule.any&&never.length<needs.length)?{missed:never}:{};
}

/** What makes two minor faults the same one, whatever a set calls them: the interior mirror missed, a signal the wrong way, or the rule. */
const WRONG_SIGNAL=/^(?:wrong-signal|signal-(?:left|right))$/;
const same=(f:RecordedFault)=>f.missed?.includes('mirror-interior')?'mirror-interior':WRONG_SIGNAL.test(f.ruleId)?'wrong-signal':f.ruleId;

/**
 * What a question's faults count for, after all marked so far in the drive (`before`). One slip counts once in a scenario: a check never
 * made is said once in a question, at its worst, and a minor one is only a reminder in the scenario's next question, or where the signal
 * given without it is marked already. The same minor in a third scenario is serious.
 */
export function counted(faults:readonly RecordedFault[],before:readonly RecordedFault[]):RecordedFault[]{
  const about=(f:RecordedFault)=>f.missed??[f.ruleId],worst=faults.filter(f=>f.level==='serious'&&f.missed),here=new Set(worst.flatMap(about));
  return faults.flatMap((f):RecordedFault[]=>{
    if(worst.some((w,i)=>worst.indexOf(f)>i&&about(f).every(k=>about(w).includes(k))))return [];
    if(f.level!=='minor')return [f];
    if(about(f).every(k=>here.has(k)))return f.ruleId===INTERIOR.id?[{...f,level:'feedback'}]:[];
    about(f).forEach(k=>here.add(k));
    if(before.some(b=>b.challengeId===f.challengeId&&b.stageId!==f.stageId&&b.level!=='feedback'&&about(f).every(k=>about(b).includes(k))))return [{...f,level:'feedback'}];
    const scenarios=new Set(before.filter(b=>b.level!=='feedback'&&same(b)===same(f)).map(b=>b.challengeId));
    scenarios.delete(f.challengeId);
    return scenarios.size>=SAME_AGAIN-1?[{...f,level:'serious',message:`${f.message} The third time in this drive.`}]:[f];
  });
}
