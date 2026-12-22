import type {Severity} from '../contracts';

/**
 * Marking schemes as data: each gives its fault levels, its headings (in the sheet's order) and its verdict. The
 * country config names its scheme (src/contracts/country.ts `markingScheme`).
 *
 * - `dvsa` (Great Britain): the scheme every drill, short mock and mock test marks with today.
 * - `rsa` (Ireland): marks the decision routes of an Irish route (src/decision/marking.ts). Its heading labels are
 *   plain placeholders until the owner decides whether to name them as the RSA's sheet does.
 *
 * Rules and thresholds are facts from the published guides; every label is in our own words.
 */

export interface MarkingLevel<L extends string=string>{id:L;label:string}
export interface MarkingHeading<H extends string=string>{id:H;label:string;
  /** The engine's rule ids marked under this heading. */
  rules:readonly string[]}

export interface MarkingScheme<M,V extends {passed:boolean},L extends string=string,H extends string=string>{
  id:'dvsa'|'rsa';
  /** The fault levels that are marked, from least to most serious. */
  levels:readonly MarkingLevel<L>[];
  /** The sheet's headings, in its order. */
  headings:readonly MarkingHeading<H>[];
  verdict(marks:readonly M[]):V;
}

// ---- DVSA (Great Britain) ----

/** DVSA: more than this many driving faults is a fail; so is any serious or dangerous fault. */
export const MAX_DRIVING_FAULTS=15;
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
export function dvsaVerdict(marks:readonly Mark[],habitAt:number|null=HABIT_SERIOUS_AT):Verdict{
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

/** The DL25 sections, in the sheet's order, and the marking rules recorded under each. */
const DL25_SECTIONS:readonly MarkingHeading[]=[
  {id:'controlled-stop-promptness',label:'Controlled stop – promptness',rules:['controlled-stop-promptness']},
  {id:'controlled-stop-control',label:'Controlled stop – control',rules:['controlled-stop-control']},
  {id:'reverse-right-control',label:'Reverse / right – control',rules:['reverse-right-control']},
  {id:'reverse-right-observation',label:'Reverse / right – observation',rules:['reverse-right-observation']},
  {id:'reverse-park-control',label:'Reverse park – control',rules:['reverse-park-control']},
  {id:'reverse-park-observation',label:'Reverse park – observation',rules:['reverse-park-observation']},
  {id:'vehicle-checks',label:'Vehicle checks',rules:['vehicle-checks']},
  {id:'move-off-safely',label:'Move off – safely',rules:['moving-off-safety']},
  {id:'mirrors-signalling',label:'Use of mirrors – signalling',rules:['mirrors-signalling']},
  {id:'mirrors-change-direction',label:'Use of mirrors – change direction',rules:['mirrors-change-direction']},
  {id:'mirrors-change-speed',label:'Use of mirrors – change speed',rules:['mirrors-change-speed']},
  {id:'signals-necessary',label:'Signals – necessary',rules:['signals-necessary']},
  {id:'signals-correctly',label:'Signals – correctly',rules:['signals-correctly']},
  {id:'signals-timed',label:'Signals – timed',rules:['signals-timed']},
  {id:'traffic-signs',label:'Response to signs/signals – traffic signs',rules:['traffic-signs']},
  {id:'traffic-lights',label:'Response to signs/signals – traffic lights',rules:['traffic-lights']},
  {id:'use-of-speed',label:'Use of speed',rules:['speed-limit']},
  {id:'following-distance',label:'Following distance',rules:['following-distance']},
  {id:'progress-hesitation',label:'Progress – undue hesitation',rules:['traffic-lights-hesitation']},
  {id:'junctions-approach-speed',label:'Junctions – approach speed',rules:['junctions-approach-speed']},
  {id:'junctions-observation',label:'Junctions – observation',rules:['junctions-observation']},
  {id:'control-steering',label:'Control – steering',rules:['positioning-pavement','control-off-road']},
  {id:'positioning-normal',label:'Positioning – normal driving',rules:['positioning-normal']},
  {id:'positioning-lane-discipline',label:'Positioning – lane discipline',rules:['positioning-lane-discipline']},
  {id:'normal-stops',label:'Position / normal stops',rules:['normal-stops']},
  {id:'awareness-planning',label:'Awareness and planning',rules:['control-collision']}
];

export type DvsaLevel='minor'|'serious'|'dangerous';
export const DVSA:MarkingScheme<Mark,Verdict,DvsaLevel>={
  id:'dvsa',
  levels:[{id:'minor',label:'Driving fault'},{id:'serious',label:'Serious'},{id:'dangerous',label:'Dangerous'}],
  headings:DL25_SECTIONS,
  verdict:marks=>dvsaVerdict(marks)
};

// ---- RSA (Ireland) ----

/** Grade 1 is recorded but does not count towards the result; Grade 3 is a fail on its own. */
export type RsaGrade=1|2|3;
export const RSA_HEADING_IDS=['rules-checks','position','observation','anticipation','mirrors','clearance','overtaking',
  'signals','misleading-signal','courtesy','alighting','progress','vehicle-controls','speed','traffic-controls',
  'right-of-way','reverse','turnabout','parking'] as const;
export type RsaHeading=typeof RSA_HEADING_IDS[number];
/** One marked fault. `fault` names the item marked under the heading: four of the same Grade 2 item fail. */
export interface RsaMark{heading:RsaHeading;grade:RsaGrade;fault:string}
export type RsaFailReason='grade-3'|'same-fault'|'heading'|'total';
export interface RsaVerdict{passed:boolean;
  /** Grade 2 and Grade 3 faults counted (Grade 1 is not). */
  grade2:number;grade3:number;
  /** Grade 2 faults under each heading that has any. */
  byHeading:Partial<Record<RsaHeading,number>>;
  /** Fault items marked Grade 2 at least RSA_LIMITS.sameFault times, and headings with at least RSA_LIMITS.heading. */
  repeated:string[];headingsOver:RsaHeading[];
  /** Every rule the result failed on (none on a pass). */
  reasons:RsaFailReason[]}

/** Grade 2 counts that fail: the same fault, under one heading, in all. */
export const RSA_LIMITS={sameFault:4,heading:6,total:9} as const;

export function rsaVerdict(marks:readonly RsaMark[]):RsaVerdict{
  let grade2=0,grade3=0;
  const byHeading:Partial<Record<RsaHeading,number>>={},byFault=new Map<string,number>();
  for(const m of marks){
    if(m.grade===3)grade3++;
    else if(m.grade===2){
      grade2++;
      byHeading[m.heading]=(byHeading[m.heading]??0)+1;
      const key=`${m.heading}:${m.fault}`;
      byFault.set(key,(byFault.get(key)??0)+1);
    }
  }
  const repeated=[...byFault].filter(([,n])=>n>=RSA_LIMITS.sameFault).map(([k])=>k);
  const headingsOver=RSA_HEADING_IDS.filter(h=>(byHeading[h]??0)>=RSA_LIMITS.heading);
  const reasons:RsaFailReason[]=[];
  if(grade3>0)reasons.push('grade-3');
  if(repeated.length)reasons.push('same-fault');
  if(headingsOver.length)reasons.push('heading');
  if(grade2>=RSA_LIMITS.total)reasons.push('total');
  return {passed:reasons.length===0,grade2,grade3,byHeading,repeated,headingsOver,reasons};
}

const RSA_LABELS:Record<RsaHeading,string>={
  'rules-checks':'Rules and checks',position:'Position',observation:'Observation',anticipation:'Reacting and anticipating',
  mirrors:'Mirrors',clearance:'Clearance',overtaking:'Overtaking',signals:'Signals',
  'misleading-signal':'Misleading signal',courtesy:'Courtesy',alighting:'Getting out',progress:'Progress',
  'vehicle-controls':'Vehicle controls',speed:'Speed','traffic-controls':'Traffic controls',
  'right-of-way':'Right of way',reverse:'Reverse',turnabout:'Turnabout',parking:'Parking'
};

export const RSA:MarkingScheme<RsaMark,RsaVerdict,`grade-${RsaGrade}`,RsaHeading>={
  id:'rsa',
  levels:[{id:'grade-1',label:'Grade 1'},{id:'grade-2',label:'Grade 2'},{id:'grade-3',label:'Grade 3'}],
  // (The free-drive examiner's rule ids are not mapped: Irish decision routes are marked through
  // src/decision/marking.ts, which gives each fault its heading.)
  headings:RSA_HEADING_IDS.map(id=>({id,label:RSA_LABELS[id],rules:[]})),
  verdict:rsaVerdict
};

/** The label of an RSA heading. */
export const rsaHeadingLabel=(id:RsaHeading):string=>RSA_LABELS[id];
/** The engine's fault levels as RSA grades, and back. */
export const RSA_GRADE_OF={minor:1,serious:2,dangerous:3} as const satisfies Record<'minor'|'serious'|'dangerous',RsaGrade>;
/** Headings with no Grade 3: a fault there is at most Grade 2 (RSA guidelines: Mirrors). */
export const RSA_NO_GRADE_3:readonly RsaHeading[]=['mirrors'];
/**
 * Never a fault in Ireland (RSA guidelines). Listed as facts: the decision engine has no hard shoulder or bus lane
 * rule today, so nothing reads this yet; a rule that marks either must check it first.
 */
export const RSA_NEVER_A_FAULT=['hard-shoulder-to-let-traffic-pass','bus-lane-not-used'] as const;

export const MARKING_SCHEMES={dvsa:DVSA,rsa:RSA} as const;
