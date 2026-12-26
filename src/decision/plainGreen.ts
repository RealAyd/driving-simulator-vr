import type {ChallengeLogic,Stage} from './assess';

/**
 * Whether a stage is only a red light that has just turned green for the car standing at it, with nobody named to look out for. The stop
 * was the decision; there is nothing left to decide, so nothing is asked and the car drives on (the owner, 25 December 2026: "Then when
 * it goes green, it puts up a challenge again. That's redundant."). Someone still crossing on green, or a junction that is not clear, is
 * a decision and stays one, and once they are across the car goes by itself too: at red lights there is one thing to decide, to stop.
 */
export function plainGreen(c:ChallengeLogic,stage:string):boolean{
  const k=c.stages.findIndex(s=>s.id===stage),place=c.place?.[stage];
  if(k<1||c.stages[k]!.safe!=='go'||c.stages[k]!.next.go!=='done'||place?.pause?.kind!=='stop')return false;
  return place.lights==='red'&&!place.when||c.stages[k-1]!.safe==='wait'&&c.place?.[c.stages[k-1]!.id]?.lights==='red';
}

/** The questions a challenge puts to the learner, in order. */
export const asked=(c:ChallengeLogic):Stage[]=>c.stages.filter(s=>!plainGreen(c,s.id));
