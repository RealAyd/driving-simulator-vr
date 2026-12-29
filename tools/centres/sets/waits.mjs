// How long the learner only rides along: to the first question, between two, and after the last. The builder aims for no longer than WAITS (the owner's session,
// 28 December 2026: of 597 sets, 24 had over three minutes to the first question) and names a set that has one longer; it does not refuse it.

/** Seconds, at the most. */
export const WAITS={first:120,between:180,last:120};
/** The car's own seconds by the road's limit, and by how far round it turns (a second for so much of a radian): within a tenth or so of 73 stretches driven. */
const BY_LIMIT=1.26,BY_TURN=3,STEP=10,LIMIT=30,MPH=.447;
/** What a second too long takes off a set as the builder weighs it (choose.mjs): a minute is worth more than a scenario at a known junction. */
export const COSTS=.1;

/** Seconds from the start of a way to so many metres on, before any drive. */
export function clockOf(W){
  if(!W.clock){
    const c=[0];for(let s=0;s<W.length;s+=STEP)c.push(c.at(-1)+BY_LIMIT*STEP/((W.road(s)?.speedLimitMph??LIMIT)*MPH)+BY_TURN*Math.abs(W.turned(s+STEP/2,STEP/2))*Math.PI/180);
    W.clock=s=>{const i=Math.max(0,Math.min(c.length-1,s/STEP)),a=Math.floor(i);return c[a]+(c[Math.min(c.length-1,a+1)]-c[a])*(i-a)};
  }
  return W.clock;
}
/** How many seconds a wait is too long. */
export const over=(kind,secs)=>Math.max(0,secs-WAITS[kind]);
/** The waits of a drive that are too long, in words. `pauses`: [{id,t}] each question as it came (seconds, its scenario); `end`: when the drive ended. */
export function longWaits(pauses,end){
  const out=[],say=(kind,secs,text)=>{if(over(kind,secs))out.push(`${Math.round(secs)} s ${text} (at most ${WAITS[kind]})`)};
  pauses.forEach((p,i)=>i?p.id!==pauses[i-1].id&&say('between',p.t-pauses[i-1].t,`from ${pauses[i-1].id} to ${p.id}`):say('first',p.t,`to the first question, ${p.id}`));
  if(pauses.length)say('last',end-pauses.at(-1).t,'after the last question');
  return out;
}
