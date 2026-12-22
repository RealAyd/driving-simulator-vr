import {countryConfig,type CountryId} from '../contracts';
import {RSA_GRADE_OF,RSA_LIMITS,RSA_NO_GRADE_3,rsaHeadingLabel,rsaVerdict,type RsaHeading,type RsaMark,type RsaVerdict} from '../examiner/marking';
import type {Fault,FaultLevel,RecordedFault,Stage,StageRule} from './assess';
import type {Commit,CommitAnswer} from './commit';

/**
 * How a country's marking scheme marks a decision route: the faults of each decision as the scheme records them, the
 * words for its levels, and its pass rule. Great Britain (the DVSA scheme) changes nothing: every function hands back
 * what it was given. Ireland (the RSA scheme) re-marks each fault:
 *
 * - Levels read as grades: minor is Grade 1, serious Grade 2, dangerous Grade 3. Grade 1 does not count towards the
 *   result.
 * - Each fault gets an RSA heading: its own (`fault.rsa`), or the one for its DL25 heading (RSA_HEADING_OF).
 * - No double marking: one fault for each decision, the most serious (the first of those). The rest stay as notes.
 * - One Position fault for each manoeuvre (a challenge): later ones are notes.
 * - Going when someone has the right of way, without having looked, is Observation; having looked, Right of way.
 * - A missed door mirror is Observation, a missed interior mirror is Mirrors; Mirrors has no Grade 3.
 * - Waiting on a safe gap when turning right at traffic lights is a Grade 2 Progress fault each time.
 * - A wrong or early signal is a Misleading signal (at a roundabout: left on the way in for a later exit).
 *
 * Facts from the RSA's marking guidelines; every word shown is ours. Pure: no scene, no DOM.
 */

/** The part of a challenge the scheme reads (a ChallengeDef has all of it). */
export interface MarkedChallenge{id:string;stages:readonly Stage[];turn?:'left'|'right';lights?:unknown}

export interface DecisionMarking{
  scheme:'dvsa'|'rsa';
  /** One decision's faults as the scheme records them. `earlier`: the faults already recorded in this challenge;
   * `before`: the actions chosen at its earlier decisions. */
  stage(c:MarkedChallenge,stageId:string,sequence:readonly string[],faults:readonly RecordedFault[],earlier?:readonly RecordedFault[],before?:readonly string[]):RecordedFault[];
  /** The lane and signal question's faults as the scheme records them. */
  commit<F extends Fault>(commit:Commit,answer:CommitAnswer,faults:readonly F[],earlier?:readonly RecordedFault[]):F[];
  /** A level in the scheme's words ("Minor", "Grade 1"). */
  level(level:FaultLevel):string;
  /** A challenge's worst level as its status ("Minor faults", "Grade 1 faults"). */
  status(worst:FaultLevel|null):string;
  /** The counts in one line. */
  counts(n:{minor:number;serious:number;dangerous:number}):string;
  /** The scheme's verdict where it is not the DVSA's. */
  verdict:((faults:readonly RecordedFault[])=>RsaVerdict)|null;
  /** The pass rule in a line, and why a result failed, where the scheme is not the DVSA's (the DVSA's is not shown). */
  passRule:string|null;
  failed(v:RsaVerdict):string[];
}

const GB_LEVEL:Record<FaultLevel,string>={minor:'Minor',serious:'Serious',dangerous:'Dangerous',feedback:'Note'};
const GB_STATUS:Record<string,string>={none:'Well judged',minor:'Minor faults',serious:'Serious fault',dangerous:'Dangerous fault',feedback:'Well judged'};

const DVSA_MARKING:DecisionMarking={
  scheme:'dvsa',
  stage:(_c,_s,_q,faults)=>faults as RecordedFault[],
  commit:(_c,_a,faults)=>faults as never,
  level:l=>GB_LEVEL[l],
  status:w=>GB_STATUS[w??'none']!,
  counts:n=>`${n.minor} minor · ${n.serious} serious · ${n.dangerous} dangerous`,
  verdict:null,passRule:null,failed:()=>[]
};

// ---- RSA (Ireland) ----

/** The RSA heading for each DL25 heading the routes' shared rules use. */
export const RSA_HEADING_OF:Readonly<Record<string,RsaHeading>>={
  'Junctions - observation':'observation',
  'Move off - safety':'observation',
  'Signals - correctly':'misleading-signal',
  'Signals - necessary':'signals',
  'Signals - timed':'signals',
  'Progress - undue hesitation':'progress',
  'Response to signals - traffic lights':'traffic-controls',
  'Response to signals - other road users':'anticipation',
  'Use of mirrors - signalling':'mirrors',
  'Use of mirrors - change speed':'mirrors',
  'Use of mirrors - change direction':'mirrors',
  'Control - parking brake':'vehicle-controls',
  'Control - gears':'vehicle-controls',
  'Use of horn':'vehicle-controls',
  'Normal stops':'position',
  'Positioning - normal driving':'position',
  'Positioning - lane discipline':'position',
  'Junctions - turning left':'position',
  'Junctions - approach speed':'speed',
  'Pedestrian crossings':'right-of-way',
  'Judgement - crossing':'right-of-way',
  'Judgement - meeting':'right-of-way',
  'Awareness and planning':'anticipation',
  'Hazard awareness':'anticipation',
  'Planning':'anticipation'
};

const LOOKS=['look-right','look-left','look-both'];
const DOOR_MIRRORS=['mirror-left','mirror-right'];
const BLIND_SPOTS=['blind-spot-left','blind-spot-right'];
const RANK:Record<FaultLevel,number>={feedback:0,minor:1,serious:2,dangerous:3};
const GRADE_LEVEL=['minor','serious','dangerous'] as const;

/** The checks a rule found missing: for a `before` rule, those not made by then; for a `required` rule, all of them. */
function missed(rule:StageRule,f:RecordedFault,sequence:readonly string[],before:readonly string[]):readonly string[]{
  if(rule.kind==='required')return rule.anyOf;
  if(rule.kind!=='before')return [];
  const done=new Set([...sequence.slice(0,f.at??sequence.length),...(rule.scope==='challenge'?before:[])]);
  const out=rule.needs.filter(n=>!done.has(n));
  // (One of several was enough, and none came: whichever of them.)
  return out.length?out:rule.needs;
}

/** The RSA heading of a fault, as the guidelines place it. */
export function rsaHeadingOf(c:MarkedChallenge,stage:Stage|undefined,f:RecordedFault,sequence:readonly string[],before:readonly string[]=[]):RsaHeading{
  const rule=stage?.rules.find(r=>r.id===f.ruleId);
  if(rule&&(rule.kind==='before'||rule.kind==='required')){
    const checks=missed(rule,f,sequence,before);
    // A door mirror or a blind spot is looking (Observation); the interior mirror is Mirrors.
    if(checks.length&&checks.every(a=>DOOR_MIRRORS.includes(a)||BLIND_SPOTS.includes(a)||LOOKS.includes(a)))return 'observation';
    if(checks.includes('mirror-interior'))return 'mirrors';
  }
  if(f.rsa)return f.rsa;
  if(rule?.kind==='unsafe'&&stage){
    // Went when someone had the right of way: from not looking (Observation), or having looked (Right of way).
    const asked=stage.buttons.some(b=>LOOKS.includes(b));
    const looked=[...before,...sequence.slice(0,(f.at??sequence.length)+1)].some(a=>LOOKS.includes(a));
    // (A red light or another control passed stays under its own heading, looked or not.)
    const table=RSA_HEADING_OF[f.heading];
    if(asked&&(table==='observation'||table==='right-of-way'))return looked?'right-of-way':'observation';
    if(table==='observation')return 'right-of-way';
  }
  if(rule?.kind==='hesitation')return 'progress';
  return RSA_HEADING_OF[f.heading]??'anticipation';
}

/** The level a fault is recorded at in Ireland. */
function rsaLevel(c:MarkedChallenge,rule:StageRule|undefined,heading:RsaHeading,level:FaultLevel):FaultLevel{
  if(level==='feedback')return level;
  // Turning right at lights: each safe gap not taken is Grade 2.
  if(rule?.kind==='hesitation'&&c.lights&&c.turn==='right'&&level==='minor')return 'serious';
  if(level==='dangerous'&&RSA_NO_GRADE_3.includes(heading))return 'serious';
  return level;
}

/** One fault left marked among those of one event: the most serious, the first of those. The rest become notes. */
function oneFault<F extends Fault>(faults:readonly F[]):F[]{
  let keep=-1;
  faults.forEach((f,i)=>{if(f.level!=='feedback'&&(keep<0||RANK[f.level]>RANK[faults[keep]!.level]))keep=i});
  return faults.map((f,i)=>i===keep||f.level==='feedback'?f:{...f,level:'feedback' as const});
}

/** Only one Position fault for a manoeuvre: a second becomes a note. */
function onePosition<F extends Fault>(faults:readonly F[],earlier:readonly RecordedFault[]):F[]{
  let had=earlier.some(f=>f.rsa==='position'&&f.level!=='feedback');
  return faults.map(f=>{
    if(f.rsa!=='position'||f.level==='feedback')return f;
    if(had)return {...f,level:'feedback' as const};
    had=true;return f;
  });
}

const named=<F extends Fault>(f:F,rsa:RsaHeading,level:FaultLevel):F=>({...f,rsa,level,heading:rsaHeadingLabel(rsa)});

/** The faults that count as RSA marks (notes left out). */
export const rsaMarks=(faults:readonly RecordedFault[]):RsaMark[]=>faults.flatMap(f=>f.level==='feedback'?[]
  :[{heading:f.rsa??RSA_HEADING_OF[f.heading]??'anticipation',grade:RSA_GRADE_OF[f.level],fault:f.ruleId}]);

const RSA_LEVEL:Record<FaultLevel,string>={minor:'Grade 1',serious:'Grade 2',dangerous:'Grade 3',feedback:'Note'};
const RSA_STATUS:Record<string,string>={none:'Well judged',minor:'Grade 1 faults',serious:'Grade 2 fault',dangerous:'Grade 3 fault',feedback:'Well judged'};

const RSA_MARKING:DecisionMarking={
  scheme:'rsa',
  stage(c,stageId,sequence,faults,earlier=[],before=[]){
    const stage=c.stages.find(s=>s.id===stageId);
    const marked=faults.map(f=>{
      const rule=stage?.rules.find(r=>r.id===f.ruleId);
      const rsa=rsaHeadingOf(c,stage,f,sequence,before);
      return named(f,rsa,rsaLevel(c,rule,rsa,f.level));
    });
    return onePosition(oneFault(marked),earlier);
  },
  commit(commit,answer,faults,earlier=[]){
    const marked=faults.map(f=>{
      const rsa=f.rsa??RSA_HEADING_OF[f.heading]??'anticipation';
      // A left signal on the way in for an exit past the first tells others the car leaves sooner than it does.
      const early=commit.kind==='roundabout'&&rsa==='misleading-signal'&&answer.signal==='left'&&commit.direction!=='left';
      return early?{...named(f,rsa,f.level),title:'A left signal too early',
        message:`${f.message} In Ireland a left signal before you have passed the exit before yours is marked as a misleading signal.`}:named(f,rsa,f.level);
    });
    return onePosition(oneFault(marked),earlier);
  },
  level:l=>RSA_LEVEL[l],
  status:w=>RSA_STATUS[w??'none']!,
  counts:n=>`Grade 1: ${n.minor} · Grade 2: ${n.serious} · Grade 3: ${n.dangerous}`,
  verdict:faults=>rsaVerdict(rsaMarks(faults)),
  passRule:`To pass: no Grade 3 fault, fewer than ${RSA_LIMITS.sameFault} Grade 2 faults for the same thing, fewer than ${RSA_LIMITS.heading} Grade 2 faults under one heading and fewer than ${RSA_LIMITS.total} Grade 2 faults in all. Grade 1 faults do not count.`,
  failed(v){
    const out:string[]=[];
    if(v.reasons.includes('grade-3'))out.push(`${v.grade3} Grade 3 fault${v.grade3===1?'':'s'}`);
    if(v.reasons.includes('same-fault'))out.push(`${RSA_LIMITS.sameFault} or more Grade 2 faults for the same thing`);
    if(v.reasons.includes('heading'))out.push(`${RSA_LIMITS.heading} or more Grade 2 faults under ${v.headingsOver.map(rsaHeadingLabel).join(' and ')}`);
    if(v.reasons.includes('total'))out.push(`${v.grade2} Grade 2 faults in all`);
    return out;
  }
};

const MARKINGS={dvsa:DVSA_MARKING,rsa:RSA_MARKING} as const;

/** How a country's routes are marked (none: Great Britain). */
export const decisionMarking=(country?:CountryId|null):DecisionMarking=>MARKINGS[countryConfig(country).markingScheme];

// ---- Roundabouts by the clock (Ireland) ----

/**
 * The lane for a roundabout exit by its place on the clock, the car coming in at 6: an exit up to 12 o'clock from the
 * left lane, a later one from the right lane. Road markings that say otherwise win (`marked`).
 */
export function roundaboutLaneByClock(clock:number,marked?:'left'|'right'|null):'left'|'right'{
  if(marked)return marked;
  const h=((clock%12)+12)%12||12;
  return h>=6&&h<=12?'left':'right';
}

/**
 * Where on the clock an exit is, from the way in and the way out (bearings in degrees, clockwise from north, of the
 * car's travel): straight on is 12, a left turn 9, a right turn 3.
 */
export function exitClock(inDeg:number,outDeg:number):number{
  const turn=((outDeg-inDeg+540)%360)-180;
  const h=12+turn/30;
  return h>12?h-12:h;
}

/**
 * Round a roundabout in Ireland, in order: the lane on the way in; staying in it until past the exit before yours;
 * then moving left and leaving in the left lane. The signal: left on the way in only for the first exit when it is a
 * left turn; right on the way in for an exit past 12; left once past the exit before yours.
 */
export function roundaboutPlanByClock(clock:number,marked?:'left'|'right'|null):{lane:'left'|'right';approachSignal:'left'|'none'|'right';leaveIn:'left'}{
  const lane=roundaboutLaneByClock(clock,marked);
  const h=((clock%12)+12)%12||12;
  return {lane,approachSignal:h>=6&&h<=10?'left':h<=12&&h>10?'none':'right',leaveIn:'left'};
}
