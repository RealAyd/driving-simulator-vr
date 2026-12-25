import type {Stage} from './assess';
import type {ChallengeDef} from './route';

/**
 * Whether a stage is only a red light that has just turned green for the car standing at it, with nobody named to look out for. The stop
 * was the decision; there is nothing left to decide, so nothing is asked and the car drives on (the owner, 25 December 2026: "Then when
 * it goes green, it puts up a challenge again. That's redundant."). Someone still crossing on green, or a junction that is not clear, is
 * a decision and stays one.
 */
export function plainGreen(c:ChallengeDef,stage:string):boolean{
  const k=c.stages.findIndex(s=>s.id===stage),place=c.place[stage];
  return k>0&&c.stages[k]!.safe==='go'&&c.stages[k]!.next.go==='done'&&place?.lights==='red'&&place.pause.kind==='stop'&&!place.when;
}

/** The questions a challenge puts to the learner, in order. */
export const asked=(c:ChallengeDef):Stage[]=>c.stages.filter(s=>!plainGreen(c,s.id));
