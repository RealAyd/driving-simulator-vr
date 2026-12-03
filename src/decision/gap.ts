import type {Vec2} from '../contracts';

/**
 * The gap at a decision: how long until a road user reaches the car's way ahead (docs/DRILL-INTERACTION.md, "Go or
 * wait"). Shown on that road user and kept with the decision. Pure: no scene, no DOM.
 */

/** A road user's way counts as meeting the car's within this (metres, middle to middle). */
const MEET=2;
const STEP=1;

/** Points every STEP metres along a path, from `from` metres to `to` metres. */
export function samples(path:readonly Vec2[],from:number,to:number):Vec2[]{
  const out:Vec2[]=[];
  let run=0,next=Math.max(0,from);
  for(let i=1;i<path.length&&next<=to;i++){
    const a=path[i-1]!,b=path[i]!,len=Math.hypot(b.x-a.x,b.z-a.z);
    while(len>0&&next<=run+len&&next<=to){const t=(next-run)/len;out.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});next+=STEP}
    run+=len;
  }
  return out;
}

/**
 * Metres a road user has still to go before its way meets the car's way ahead (`ahead`: the car's way from where it
 * is, sampled); null when it never does, or is past it.
 */
export function metresToMeet(ahead:readonly Vec2[],path:readonly Vec2[],travelled:number):number|null{
  const own=samples(path,travelled,Infinity);
  for(let i=0;i<own.length;i++){
    const p=own[i]!;
    if(ahead.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<MEET))return i*STEP;
  }
  return null;
}

/** Seconds for those metres at that speed. */
export const gapSeconds=(metres:number,speed:number):number=>speed>.3?metres/speed:Infinity;

export interface JudgedGap{id:string;name:string;seconds:number}

/** "3.1 s", as the label on the road user reads. */
export const gapLabel=(seconds:number):string=>`${seconds.toFixed(1)} s`;

/** The gap as a sentence for the marking ("The brown car was 3.1 s away."). */
export const gapLine=(g:JudgedGap):string=>`The ${g.name.toLowerCase().replace(/^the /,'')} was ${gapLabel(g.seconds)} away.`;
