/**
 * Where lights change to amber for a question about it (StagePlace.lights 'amber' and 'late-amber'), from how fast the car comes. Amber
 * means stop at the line, unless the car is so close that pulling up might cause a collision (Highway Code, "Light signals controlling
 * traffic"): far enough off to stop gently, the answer is to stop; so near that only hard braking would do it, the answer is to go on.
 */

/** The driver's thinking time (seconds), and gentle braking after it (m/s²). */
const THINK=1,GENTLE=2;
/** Too late to stop: the car's front is this long from the line (seconds), gone before the driver has thought. */
const LATE=.75;
/** How the car itself brakes for a line (m/s², runner.ts BRAKING): never asked nearer than that takes, with a little over (metres). */
const OWN=1.6,OVER=1;

export type AmberKind='amber'|'late-amber';
export const isAmber=(lights:string|undefined):lights is AmberKind=>lights==='amber'||lights==='late-amber';

/** How far the car's front is from the line when the lights change (metres), at that speed (m/s). */
export function amberRoom(kind:AmberKind,speed:number):number{
  return kind==='late-amber'?speed*LATE:Math.max(speed*THINK+speed*speed/(2*GENTLE),speed*speed/(2*OWN)+OVER);
}
