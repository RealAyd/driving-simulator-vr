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

/**
 * Whether a stage is only the way being clear again after the wait that was asked at lights as they turned green, someone on the crossing round the
 * corner: the car turns in, waits short of them, and goes by itself (Tottenham 1, Wilbury Way). At lights one thing is decided.
 */
function acrossAtGreen(c:ChallengeLogic,stage:string):boolean{
  const k=c.stages.findIndex(s=>s.id===stage),before=c.stages[k-1];
  return !!before&&before.safe==='wait'&&c.stages[k]!.safe==='go'&&c.stages[k]!.next.go==='done'&&c.place?.[stage]?.pause?.kind==='stop'&&c.place[before.id]?.lights==='green';
}

/** Whether nothing is asked at a stage: the car goes on by itself there. */
export const unasked=(c:ChallengeLogic,stage:string):boolean=>plainGreen(c,stage)||acrossAtGreen(c,stage);

/** The questions a challenge puts to the learner, in order. */
export const asked=(c:ChallengeLogic):Stage[]=>c.stages.filter(s=>!unasked(c,s.id));
