import type {Fault} from './assess';

/**
 * The commit before a junction or roundabout: the learner says which lane and which signal, before the car gets
 * there (docs/DRILL-INTERACTION.md). Pure: no scene, no DOM.
 *
 * The right answers follow the Highway Code where the map has no lane arrows: the left lane and a left signal for
 * the first exit or a left turn; the left lane and no signal on the way in for straight ahead; the right lane and a
 * right signal for exits past 12 o'clock or a right turn. The lane is asked only where the approach has two lanes or
 * more.
 */
export type Direction='left'|'ahead'|'right';
export type CommitSignal='left'|'none'|'right';
export type CommitLane='left'|'right';

export interface Commit{
  kind:'roundabout'|'junction';
  direction:Direction;
  /** Lanes on the approach, in the car's direction. */
  lanes:number;
  /** The lane the car takes there, where the map's arrows are why it is not the usual one (roadLanes.ts). */
  lane?:CommitLane;
  /** Straight over a roundabout by its first way out (firstExits.ts): a left signal misleads nobody, so it is right too. */
  first?:boolean;
}

export interface CommitAnswer{lane:CommitLane|null;signal:CommitSignal}

export interface CommitVerdict{
  lane:boolean;signal:boolean;
  /** The right answer, and why, in one line ("Right on both" first when both were right). */
  line:string;
  faults:Fault[];
}

/** The kind of place a challenge is, and the way it goes, from its title ("Roundabout, right turn"); null where
 * there is no lane or signal to plan (a crossing, moving off, pulling up). The title's own words win; the challenge's
 * turn fills in where the title has none ("Leaving the test centre, mini-roundabout"). */
export function commitFor(title:string,turn:'left'|'right'|undefined,lanes:number,first=false):Commit|null{
  const t=title.toLowerCase();
  const kind=/roundabout/.test(t)?'roundabout':/emerging|traffic lights|turn|crossroads/.test(t)?'junction':null;
  if(!kind||/pedestrian crossing at a roundabout|^pulling up|^moving off/.test(t))return null;
  const direction:Direction|null=/\bahead\b/.test(t)?'ahead'
    :/\bleft\b|first exit/.test(t)?'left'
    :/\bright\b|(third|fourth|fifth|sixth) exit|all the way round/.test(t)?'right'
    :turn??null;
  return direction?{kind,direction,lanes:Math.max(1,Math.round(lanes)),...(first&&kind==='roundabout'&&direction==='ahead'?{first}:{})}:null;
}

/** The lane and signal the Highway Code expects (lane null: one lane, not asked). */
export function rightAnswer(c:Commit):CommitAnswer{
  return {lane:c.lanes<2?null:c.lane??(c.direction==='right'?'right':'left'),signal:c.direction==='ahead'?'none':c.direction};
}

/** The question, after the examiner's direction. */
export const commitQuestion=(c:Commit)=>{
  const signal=c.kind==='roundabout'?'what do you signal on the way in?':'what do you signal?';
  return c.lanes<2?signal[0]!.toUpperCase()+signal.slice(1):`Which lane, and ${signal}`;
};

const SIDE={left:'Left',right:'Right'} as const;

/** Why this lane and signal are right, in one line. */
export const commitReason=(c:Commit):string=>{const said=reason(c);return said[0]!.toUpperCase()+said.slice(1)};
function reason(c:Commit):string{
  const a=rightAnswer(c);
  const lane=a.lane?`${SIDE[a.lane]} lane, `:'';
  if(c.kind==='roundabout'){
    if(c.direction==='left')return `${lane}signal left on the way in: you are taking the first exit.`;
    if(c.first)return `${lane}no signal needed on the way in: there is no exit on the left before yours.`;
    if(c.direction==='ahead')return `${lane}no signal on the way in: signal left once you pass the exit before yours.`;
    return `${lane}signal right on the way in: your exit is past 12 o'clock. Signal left once you pass the exit before yours.`;
  }
  if(c.direction==='ahead')return `${lane}no signal: you are going straight on.`;
  return `${lane}signal ${c.direction}: you are turning ${c.direction}.`;
}

const LANE_FAULT=(c:Commit):Fault=>({level:'minor',heading:'Positioning - lane discipline',title:'The wrong lane for your exit',
  message:`${commitReason(c)} The wrong lane cuts across anyone beside you.`});

/** Marks the learner's lane and signal against the right answer. */
export function judgeCommit(c:Commit,answer:CommitAnswer):CommitVerdict{
  const right=rightAnswer(c);
  const lane=right.lane===null||answer.lane===right.lane;
  const signal=answer.signal===right.signal||!!c.first&&answer.signal==='left';
  const faults:Fault[]=[];
  if(!lane)faults.push(LANE_FAULT(c));
  if(!signal){
    const reason=commitReason(c);
    if(right.signal==='none')faults.push({level:'minor',heading:'Signals - correctly',title:'A signal for a turn you are not making',
      message:`${reason} A signal now tells others you are turning.`});
    else if(answer.signal==='none')faults.push({level:'serious',heading:'Signals - necessary',title:`No ${right.signal} signal`,
      message:`${reason} Others need to know where you are going.`});
    else faults.push({level:'serious',heading:'Signals - correctly',title:'A signal for the wrong way',
      message:`${reason} A ${answer.signal} signal tells everyone you are going the other way.`});
  }
  const line=lane&&signal?`Right on both. ${commitReason(c)}`:commitReason(c);
  return {lane,signal,line,faults};
}

/** The commit as the ids a record keeps (they never satisfy a stage's own rules). */
export const commitSequence=(a:CommitAnswer):string[]=>[...a.lane?[`commit-lane-${a.lane}`]:[],`commit-signal-${a.signal}`];
