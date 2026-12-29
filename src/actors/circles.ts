/**
 * Who stands for whom, and whether that goes round in a circle: each of a few waiting for the next, and the last for the first. Nobody in one gets away
 * by waiting. Everyday cars alone (a crossroads they came into from all sides), or closed through the learner's car.
 */

/** The learner's car, as one in a circle. */
export const LEARNER='learner';
/** No circle is looked for that takes more than this many. */
const MOST=12;

/**
 * The one somebody stands for, from what they say holds them (Traffic.reasons, `why`), or undefined: nobody. LEARNER for the learner's car.
 * `busyBy`: who is in the junction, for "junction busy", which does not say.
 */
export function holderIn(why:string|undefined,busyBy?:string):string|undefined{
  if(!why)return undefined;
  // (What it is kept off, taken back a step: the reason it had is in brackets.)
  const said=/^kept off \((.*)\)$/.exec(why)?.[1]??why;
  if(said==='junction busy')return busyBy;
  if(/^learner\b/.test(said)&&said!=='learner passing'||said==='giving way to learner')return LEARNER;
  return /^(?:behind|crossing|blocked by|facing|waiting for|letting|backing for) (?!queue$)(\S+)/.exec(said)?.[1];
}

/**
 * The circle that holds somebody up, in order, each standing for the next and the last for the first; null: none. It may be one they are not in
 * themselves, only queue for. `holder`: who each stands for (undefined: nobody, or on the move).
 */
export function circleOf(id:string,holder:(id:string)=>string|undefined):string[]|null{
  const met=[id];
  for(let on=holder(id);on!==undefined&&met.length<=MOST;on=holder(on)){
    const first=met.indexOf(on);
    if(first>=0)return met.slice(first);
    met.push(on);
  }
  return null;
}
