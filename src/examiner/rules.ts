import type {Severity} from '../contracts';

/**
 * The examiner engine's rules, as the owner approved them (docs/EXAMINER-RULES.md, 3 Dec 2026). Every drill, the short
 * mock and the mock test mark through these, so they all agree.
 */
export const EXAMINER_RULES='examiner-1.0';

/** DVSA: more than this many driving faults is a fail; so is any serious or dangerous fault. */
export const MAX_DRIVING_FAULTS=15;
/** A drill is passed after this many clean Test runs in a row. */
export const CLEAN_RUNS_TO_PASS=3;
/**
 * The habit rule (the same driving fault this many times becomes one serious fault), as examiners mark a habit.
 * Off (null) until the owner confirms it: it would turn some passes into fails.
 */
export const HABIT_SERIOUS_AT:number|null=null;

export interface Mark{heading:string;severity:Severity}
export interface Verdict{driving:number;serious:number;dangerous:number;passed:boolean;
  /** Headings whose driving faults became serious under the habit rule. */
  habits:string[]}

/** Pass or fail by the real rule: more than 15 driving faults, or any serious or dangerous fault, fails. */
export function verdict(marks:readonly Mark[],habitAt:number|null=HABIT_SERIOUS_AT):Verdict{
  let driving=0,serious=0,dangerous=0;
  const perHeading=new Map<string,number>();
  for(const m of marks){
    if(m.severity==='minor'){driving++;perHeading.set(m.heading,(perHeading.get(m.heading)??0)+1)}
    else if(m.severity==='serious')serious++;
    else if(m.severity==='dangerous')dangerous++;
  }
  const habits=habitAt===null?[]:[...perHeading].filter(([,n])=>n>=habitAt).map(([h])=>h);
  serious+=habits.length;
  return {driving,serious,dangerous,habits,passed:driving<=MAX_DRIVING_FAULTS&&serious===0&&dangerous===0};
}

/** A clean run: no fault of any grade (advice is not a fault). */
export const isClean=(marks:readonly Mark[])=>marks.every(m=>m.severity==='advice');

// ---- Manoeuvres: where the car finished ----

/** Within this of the kerb (m) is good; up to KERB_ALLOWED is not a fault (owner: 30 cm, up to 45 cm allowed). */
export const KERB_GOOD=.30,KERB_ALLOWED=.45,KERB_SERIOUS=.90;
/** Straight to within this (degrees) is not a fault. */
export const ANGLE_ALLOWED=12;
/** A wheel this far over the kerb line (m) has mounted it: serious. Less than that, touching it: a driving fault. */
export const KERB_MOUNTED=.30;

/** A fault's grade (advice is not one). */
export type FaultGrade=Exclude<Severity,'advice'>;
export interface KerbJudgement{zone:'good'|'allowed'|'fault';severity:FaultGrade|null;text:string}
/**
 * How far from the kerb the car finished. `gap`: from the kerb to the car's nearest wheel (m), negative over it.
 */
export function judgeKerbGap(gap:number):KerbJudgement{
  const cm=Math.round(Math.max(0,gap)*100);
  if(gap<-KERB_MOUNTED)return {zone:'fault',severity:'serious',text:'mounted the kerb'};
  if(gap<0)return {zone:'fault',severity:'minor',text:'touched the kerb'};
  if(gap<=KERB_GOOD)return {zone:'good',severity:null,text:`${cm} cm from the kerb`};
  if(gap<=KERB_ALLOWED)return {zone:'allowed',severity:null,text:`${cm} cm from the kerb (aim for 30 cm)`};
  return {zone:'fault',severity:gap>KERB_SERIOUS?'serious':'minor',text:`${cm} cm from the kerb (up to 45 cm allowed)`};
}
/** How straight the car finished: degrees off parallel. */
export function judgeAngle(degrees:number):{severity:FaultGrade|null;text:string}{
  const d=Math.round(Math.abs(degrees));
  return d<=ANGLE_ALLOWED?{severity:null,text:`straight to within ${d}°`}:{severity:'minor',text:`${d}° off straight (up to 12° allowed)`};
}

// ---- Gap judgement ----

export type GapSituation='turn-left'|'turn-right'|'cross'|'roundabout'|'right-across-oncoming';
/** Below `tooSmall` (s) pulling out is a fault; from `expected` (s) waiting is undue hesitation; between, the learner's choice. */
export const GAPS:Readonly<Record<GapSituation,{tooSmall:number;expected:number}>>={
  'turn-left':{tooSmall:4,expected:6},
  'turn-right':{tooSmall:5,expected:8},
  'cross':{tooSmall:5,expected:8},
  'roundabout':{tooSmall:4,expected:6},
  'right-across-oncoming':{tooSmall:5,expected:8}
};
/** Braking harder than this (m/s²) is "braked hard". */
export const HARD_BRAKING=3;

/**
 * The time until another road user reaches the conflict point (s): distance along its way over its speed; Infinity
 * when it is not coming (stopped or moving away).
 */
export function gapSeconds(distance:number,speed:number):number{return speed>.5&&distance>0?distance/speed:Infinity}

export interface GapCall{severity:FaultGrade|null;kind:'took-small'|'hesitated'|'good-go'|'good-wait'|'choice';text:string}
/**
 * One decision at a give-way: `went` true if the learner pulled out with this gap, false if they let it go.
 * `other`: what the other road user then did (only matters when the learner went).
 */
export function judgeGap(situation:GapSituation,gap:number,went:boolean,other:{slowed:boolean;brakedHard:boolean;swerved:boolean}={slowed:false,brakedHard:false,swerved:false}):GapCall{
  const g=GAPS[situation],s=Number.isFinite(gap)?gap.toFixed(1):'no one coming';
  const secs=Number.isFinite(gap)?`${s} s`:s;
  if(went){
    if(gap>=g.tooSmall)return {severity:null,kind:'good-go',text:`Right call. The next vehicle was ${Number.isFinite(gap)?`about ${secs} away`:'not coming'}: a gap you can take.`};
    if(other.brakedHard||other.swerved)return {severity:'dangerous',kind:'took-small',text:`Pulled out into a ${secs} gap: the other vehicle had to ${other.swerved?'swerve':'brake hard'}.`};
    if(other.slowed)return {severity:'serious',kind:'took-small',text:`Pulled out into a ${secs} gap: the other vehicle had to slow down.`};
    return {severity:'minor',kind:'took-small',text:`Pulled out into a ${secs} gap: too small (wait for ${g.tooSmall} s or more).`};
  }
  if(gap>=g.expected)return {severity:'minor',kind:'hesitated',text:`Waited with the next vehicle ${Number.isFinite(gap)?`about ${secs} away`:'not coming'}: that is a gap you are expected to take.`};
  if(gap<g.tooSmall)return {severity:null,kind:'good-wait',text:`${secs} gap: right to wait.`};
  return {severity:null,kind:'choice',text:`${secs} gap: your choice.`};
}
