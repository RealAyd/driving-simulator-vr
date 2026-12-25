import type {Vec2} from '../contracts';

/**
 * The gap at a decision: how long until a road user reaches the car's way ahead (docs/DRILL-INTERACTION.md, "Go or
 * wait"). Shown on that road user and kept with the decision. Pure: no scene, no DOM.
 */

/** A road user's way counts as meeting the car's within this (metres, middle to middle). */
const MEET=2;
/** And within this, where the two never come within MEET of each other: side by side round a roundabout, or a bicycle going by
 * the car at the kerb. Not one passing the other way on its own side of the road. */
const MEET_WIDE=4;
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

/** The way a sampled path goes at one of its points. */
const going=(way:readonly Vec2[],i:number):Vec2=>{const k=Math.max(1,Math.min(i+1,way.length-1)),a=way[k-1]!,b=way[k]??a;return {x:b.x-a.x,z:b.z-a.z}};

/**
 * Metres a road user has still to go before its way meets the car's way ahead (`ahead`: the car's way from where it
 * is, sampled); null when it never does, or is past it. One coming the other way along the narrow road the learner turns
 * into is within MEET of the learner's way all along: it is measured to where the learner first comes to its way, at the
 * junction (Winchester 1, right on to Christchurch Road: it counted as there already, and no gap was shown on it).
 */
export function metresToMeet(ahead:readonly Vec2[],path:readonly Vec2[],travelled:number):number|null{
  const own=samples(path,travelled,Infinity),near=(p:Vec2,q:Vec2)=>Math.hypot(q.x-p.x,q.z-p.z)<MEET;
  const first=own.findIndex(p=>ahead.some(q=>near(p,q)));
  if(first<0){
    // (One that has been within MEET is past.)
    if(samples(path,0,travelled).some(p=>ahead.some(q=>near(p,q))))return null;
    const beside=own.findIndex((p,i)=>ahead.some((q,k)=>{
      if(Math.hypot(q.x-p.x,q.z-p.z)>=MEET_WIDE)return false;
      const a=going(own,i),b=going(ahead,k);
      return a.x*b.x+a.z*b.z>-.5*Math.hypot(a.x,a.z)*Math.hypot(b.x,b.z);
    }));
    return beside<0?null:beside*STEP;
  }
  if(first===0){
    const a=going(own,0),b=going(ahead,ahead.findIndex(q=>near(own[0]!,q)));
    if(a.x*b.x+a.z*b.z<0){const at=ahead.find(q=>own.some(p=>near(p,q)))!;return own.findIndex(p=>near(p,at))*STEP}
  }
  return first*STEP;
}

/** Seconds for those metres at that speed. */
export const gapSeconds=(metres:number,speed:number):number=>speed>.3?metres/speed:Infinity;

export interface JudgedGap{id:string;name:string;seconds:number}

/** "3.1 s", as the label on the road user reads. */
export const gapLabel=(seconds:number):string=>`${seconds.toFixed(1)} s`;

/** The gap as a sentence for the marking ("The brown car was 3.1 s away."). */
export const gapLine=(g:JudgedGap):string=>`The ${g.name.toLowerCase().replace(/^the /,'')} was ${gapLabel(g.seconds)} away.`;
