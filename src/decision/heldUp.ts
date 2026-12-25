import type {Vec2} from '../contracts';

/**
 * A question comes, though the road user it is about is held up itself: how long the learner's car has stood at its line for
 * them, or behind them, added up from the question before and never started again by a small movement. (Held up by everyday
 * traffic, the car has its own way out: DecisionRunner.lastResorts.) Pure: no scene.
 */

/** Held up this long in all (seconds), the traffic in the way gives up its place; and so does whoever is in it next, this
 * often (seconds). */
export const HELD_MOST=25,HELD_AGAIN=2;
/** The road user a question waits for, still not at its place this long (seconds) after the car was at its line: put there. */
export const COMES_BY=35;
/** Slower than this (m/s) the car is held up, not following. */
const CRAWL=1.5;

export class HeldUp{
  private total=0;
  private since=0;
  /** Seconds held up since the last question. */
  get seconds():number{return this.total}
  /** From here on, to the next question. */
  reset():void{this.total=0;this.since=0}
  /** A step of `dt` seconds, held up by traffic (or not) at this speed. True: those in the way are to give up their place now. */
  step(dt:number,held:boolean,speed=0):boolean{
    if(!held||Math.abs(speed)>=CRAWL)return false;
    this.total+=dt;this.since+=dt;
    if(this.total<HELD_MOST||this.since<HELD_AGAIN)return false;
    this.since=0;
    return true;
  }
}

/** Those standing in a way: within `beside` metres of it. */
export const inTheWay=<T extends Vec2>(all:readonly T[],way:readonly Vec2[],beside:number):T[]=>all.filter(q=>way.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<beside));
