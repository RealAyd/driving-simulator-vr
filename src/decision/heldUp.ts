import type {Vec2} from '../contracts';

/**
 * A question comes, whatever everyday traffic does: how long the learner's car has been held up on the way to it, or stood
 * at its line for a road user that is itself held up, added up from the question before. Never started again by a small
 * movement: nose to nose with a car creeping past it, backing and coming on again, the learner's car stood for four minutes
 * and the question never came (Goodmayes 1, Granton Road). Pure: no scene.
 */

/** Held up this long in all (seconds), the traffic in the way gives up its place; and so does whoever is in it next, this
 * often (seconds). */
export const HELD_MOST=25,HELD_AGAIN=2;
/** Held up by one that is itself waiting for the learner's car, neither goes: the time counts this many times over (10 s). */
export const EACH_WAITS=2.5;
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

/** Whether one waits for the learner's car to go first: for it by name, or short of a junction kept clear for it. */
export const waitsForLearner=(q:{why?:string;speed:number}|undefined):boolean=>!!q&&q.speed<.3&&/learner|kept clear/.test(q.why??'');

/** Whether one is held up by traffic lights: by itself, or behind others waiting at them. */
export function atLights(id:string,all:ReadonlyArray<{id:string;why?:string}>):boolean{
  for(let q=all.find(x=>x.id===id),n=0;q&&n<12;n++){
    if(q.why?.startsWith('lights'))return true;
    const next=q.why?.match(/^behind (\S+)/)?.[1];
    q=next?all.find(x=>x.id===next):undefined;
  }
  return false;
}
