import type {CarControlId} from '../vehicle/carControls';

/**
 * Which weather there is, and what road users do about it. No drawing here (weather.ts and what it uses draw it).
 *
 * `air` is what is in it besides rain: fog (seen through to about 200 m), thick fog (about 80 m), a low winter sun, or light snow.
 */
export type TimeOfDay='day'|'dusk'|'night';
export type Air='fog'|'thick-fog'|'low-sun'|'snow';
export interface Conditions{time:TimeOfDay;rain:boolean;heavy?:boolean;air?:Air}
export const DAY:Conditions={time:'day',rain:false};

/** How far is seen in fog (metres). */
export const SIGHT={fog:200,'thick-fog':80} as const;

const AIR:readonly string[]=['fog','thick-fog','low-sun','snow'];
function withWeather(time:TimeOfDay,weather:string|null|undefined):Conditions{
  if(weather==='rain')return {time,rain:true};
  if(weather==='heavy-rain')return {time,rain:true,heavy:true};
  // (A low sun is only up by day.)
  if(weather&&AIR.includes(weather))return {time:weather==='low-sun'?'day':time,rain:false,air:weather as Air};
  return {time,rain:false};
}

/** The conditions named in the address (?time=night, ?weather=rain, heavy-rain, fog, thick-fog, low-sun, snow), else day and dry. */
export function conditionsFrom(search:string):Conditions{
  const q=new URLSearchParams(search),time=q.get('time');
  return withWeather(time==='dusk'||time==='night'?time:'day',q.get('weather'));
}
/** A conditions choice as one word (the drive's settings): day, night, rain, night-rain, fog, night-fog, low-sun, snow. */
export function conditionsName(c:Conditions):string{
  const weather=c.air??(c.rain?c.heavy?'heavy-rain':'rain':'');
  return c.time==='day'?weather||'day':weather?`${c.time}-${weather}`:c.time;
}
export function conditionsFromName(name:string|null|undefined):Conditions{
  if(!name)return DAY;
  const at=/^(night|dusk)(?:-(.+))?$/.exec(name);
  const c=at?withWeather(at[1] as TimeOfDay,at[2]):withWeather('day',name);
  return conditionsName(c)===name?c:DAY;
}

const fraction=(v:number)=>v-Math.floor(v);
/** A number from 0 to 1 that goes with a seed: the same drive has the same weather. */
const chance=(seed:number,salt:number)=>fraction(Math.sin((seed%100003)*12.9898+salt*78.233)*43758.5453);

/**
 * What a drive is driven in. `chosen`: the conditions now (the driver's own choice, or the weather outside); `follows`: the driver has
 * chosen none; `exact`: they were named in the address. A mock test is never in thick fog or snow (tests are not held in them): thick
 * fog is light there, and snow is left out; and with nothing chosen, a dry one is now and then in light fog, rain or low sun. On free drives
 * chosen fog is thick one time in three and rain by day heavy one in four; where questions are asked (`asks`) never: thick fog hides what they
 * are about, and the scenario sets keep the weather they have.
 */
export function conditionsForDrive(chosen:Conditions,{mock,asks,follows,exact=false,seed}:{mock:boolean;asks:boolean;follows:boolean;exact?:boolean;seed:number}):Conditions{
  if(mock){
    if(chosen.air==='snow')return {time:chosen.time,rain:false};
    if(chosen.air==='thick-fog')return {...chosen,air:'fog'};
    if(!follows||chosen.rain||chosen.air||chosen.time!=='day')return chosen;
    const c=chance(seed,1);
    return c<.12?{time:'day',rain:true}:c<.2?{time:'day',rain:false,air:'low-sun'}:c<.26?{time:'day',rain:false,air:'fog'}:chosen;
  }
  if(asks)return chosen.air==='thick-fog'?{...chosen,air:'fog'}:chosen;
  if(follows||exact)return chosen;
  if(chosen.air==='fog'&&chance(seed,2)<1/3)return {...chosen,air:'thick-fog'};
  if(chosen.rain&&chosen.time==='day'&&chance(seed,3)<1/4)return {...chosen,heavy:true};
  return chosen;
}

const foggy=(c:Conditions)=>c.air==='fog'||c.air==='thick-fog';
/** Something is falling: drawn all the time, on a held question too. */
export const falls=(c:Conditions)=>c.rain||c.air==='snow';
/** Other road users have their lamps on: after dark, in rain, fog and snow. */
export const roadLampsOn=(c:Conditions)=>c.time!=='day'||falls(c)||foggy(c);
/** What the learner's car starts with switched on. */
export function startsWith(c:Conditions):CarControlId[]{
  return [...(c.time!=='day'||foggy(c)||c.air==='snow'?['dipped' as const]:[]),...(falls(c)?['wipers' as const]:[])];
}
/** Everyday traffic's speed, as a share of what it drives at on a dry day. */
export const trafficPace=(c:Conditions)=>c.air==='thick-fog'?.62:c.air==='fog'?.8:c.air==='snow'?.8:1;
