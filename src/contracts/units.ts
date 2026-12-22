/**
 * Units contract. One world unit is one metre; internal speed is metres per
 * second; time is seconds of simulation time; angles are radians. Only what
 * the learner sees converts to the country's unit (mph or km/h): use
 * `speedIn` and `formatSpeed` for that.
 */
export type Metres=number;
export type MetresPerSecond=number;
export type Seconds=number;
export type Radians=number;

export const METRES_PER_SECOND_PER_MPH=0.44704;

export function mpsToMph(speed:MetresPerSecond):number{
  return speed/METRES_PER_SECOND_PER_MPH;
}

export function mphToMps(mph:number):MetresPerSecond{
  return mph*METRES_PER_SECOND_PER_MPH;
}

export const METRES_PER_SECOND_PER_KMH=1/3.6;

export function mpsToKmh(speed:MetresPerSecond):number{
  return speed/METRES_PER_SECOND_PER_KMH;
}

export function kmhToMps(kmh:number):MetresPerSecond{
  return kmh*METRES_PER_SECOND_PER_KMH;
}

/** A speed in the given display unit (not rounded). */
export function speedIn(units:'mph'|'kmh',speed:MetresPerSecond):number{
  return units==='mph'?mpsToMph(speed):mpsToKmh(speed);
}

/** A display-unit value back to metres per second. */
export function speedFrom(units:'mph'|'kmh',value:number):MetresPerSecond{
  return units==='mph'?mphToMps(value):kmhToMps(value);
}

/** The unit as it reads after a number. */
export const unitLabel=(units:'mph'|'kmh')=>units==='mph'?'mph':'km/h';

/** The one way to put a speed in text: "30 mph", "50 km/h" (whole numbers; pass a speed, not a velocity). */
export function formatSpeed(speed:MetresPerSecond,units:'mph'|'kmh'):string{
  const n=speedIn(units,speed).toFixed(0);
  return `${n==='-0'?'0':n} ${unitLabel(units)}`;
}

export const degToRad=(degrees:number):Radians=>degrees*Math.PI/180;
export const radToDeg=(radians:Radians):number=>radians*180/Math.PI;
