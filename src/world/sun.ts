import type {TimeOfDay} from './weather';

const RAD=Math.PI/180;

/** The sun's height above the horizon in degrees at a place and moment (NOAA's low-precision formulae, ±0.5°). */
export function sunElevation(lat:number,lon:number,at:Date):number{
  const days=at.getTime()/86_400_000-10_957.5; // since 1 January 2000, 12:00 UTC
  const meanLon=(280.46+0.9856474*days)%360,anomaly=(357.528+0.9856003*days)%360*RAD;
  const eclLon=(meanLon+1.915*Math.sin(anomaly)+0.02*Math.sin(2*anomaly))*RAD,obliquity=(23.439-0.0000004*days)*RAD;
  const declination=Math.asin(Math.sin(obliquity)*Math.sin(eclLon));
  const rightAscension=Math.atan2(Math.cos(obliquity)*Math.sin(eclLon),Math.cos(eclLon));
  const sidereal=(280.46061837+360.98564736629*days+lon)*RAD;
  const hourAngle=sidereal-rightAscension;
  return Math.asin(Math.sin(lat*RAD)*Math.sin(declination)+Math.cos(lat*RAD)*Math.cos(declination)*Math.cos(hourAngle))/RAD;
}

/** Day while the sun is up, dusk until it is 6° below the horizon (civil twilight), then night. */
export function timeOfDayAt(lat:number,lon:number,at:Date):TimeOfDay{
  const e=sunElevation(lat,lon,at);
  return e>0?'day':e>-6?'dusk':'night';
}
