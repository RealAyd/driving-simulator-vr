import type {Seconds,SignalGroup} from '../../contracts';
import {WAIT,worksEnd,type Works} from './works';

/**
 * Temporary lights at roadworks: a set of their own among the place's traffic lights (trafficSignals.ts), one end green at a
 * time. Between the two everyone waits: long enough to drive through, and on while anybody is still in there, as the ones on
 * the road do, which watch the way through.
 */
export interface TemporaryLights{
  group:SignalGroup;
  green:Seconds;allRed:Seconds;
  /** Somebody is still between the two lines: both stay red (up to `most`). */
  busy:()=>boolean;most:Seconds;
}
/** Each end's green, the slowest car's speed through (m/s), and the most both ends are held at red for (seconds). */
const GREEN=12,THROUGH=6,MOST=25;

export function lightsFor(w:Works,busy:()=>boolean):TemporaryLights{
  const long=w.length+WAIT.closed+WAIT.open,closed=w.from-w.dir*WAIT.closed,open=worksEnd(w)+w.dir*WAIT.open;
  const p=w.things.find(t=>t.kind==='signal')??{x:0,z:0};
  return {green:GREEN,allRed:Math.ceil(long/THROUGH),busy,most:MOST,
    group:{id:`${w.id}-lights`,kind:'junction',position:{x:p.x,z:p.z},crossings:[],
      stops:[{roadId:w.road.id,along:closed,dir:w.dir,line:false},{roadId:w.road.id,along:open,dir:w.dir>0?-1:1,line:false}]}};
}
/** Whether a set of lights is roadworks' own (drawn with them, on their stands). */
export const isTemporary=(group:string)=>/^roadworks.*-lights$/.test(group);
