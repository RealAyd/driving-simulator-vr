import type {Account,Drive} from './store.js';

/**
 * Leaderboards: one per test centre, per week (Monday to Sunday, UK time), from finished mock tests. Points reward
 * practice and quality: 10 for a finished test, 20 more for a pass, one off for each driving fault; at most five tests
 * a day count. Results come from the learner's browser, so implausible ones do not count. A learner shows by the name
 * they choose (and their driving school) only if they opt in; otherwise as "Learner".
 */

export const POINTS={finished:10,pass:20,perFault:1,perDay:5,minSeconds:240};

/** The learner's leaderboard settings, kept on the account. */
export interface BoardSettings{show:boolean;name:string;school?:string;
  /** Hidden by an admin (a rude name, someone pretending to be someone else). */
  hidden?:boolean}

const BLOCKED=/\b(admin|moderator|official|dvsa|driving ?practice|fuck|shit|cunt|bitch|bastard|wank|dick|cock|prick|twat|slag|whore|nigg|fag|retard|nazi|hitler)/i;
/** A name or school as typed, made safe; null if not allowed. */
export function cleanName(raw:unknown,min=2,max=24):string|null{
  if(typeof raw!=='string')return null;
  const s=raw.normalize('NFKC').replace(/\s+/g,' ').trim();
  if(s.length<min||s.length>max)return null;
  if(!/^[\p{L}\p{N}][\p{L}\p{N} '’&.-]*$/u.test(s))return null;
  if(BLOCKED.test(s.replace(/[0-9]/g,c=>({'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t'}[c]??c))))return null;
  return s;
}

/** Which centre a drive was at: an area built round a centre (`area-<slug>-…`), or the place a bundled one is named for. */
export function centreOf(scenario:string):string{
  const area=/^(area-.+?)-(mock-test|free-drive|lesson)$/.exec(scenario);
  if(area)return area[1]!;
  return scenario.split('-')[0]!;
}
/** A centre's name for people ("area-hull-test-centre" → "Hull"). */
export function centreName(key:string):string{
  if(key===UK)return 'UK';
  const words=key.replace(/^area-/,'').replace(/-test-centre$/,'').split('-').filter(Boolean);
  return /\d/.test(key)?words.join(' ').toUpperCase():words.map(w=>w[0]!.toUpperCase()+w.slice(1)).join(' ');
}

/** The Monday 00:00 (UK time) that starts the week `at` is in. */
export function weekStart(at:Date):Date{
  // (The offset in whole minutes: the local time has no milliseconds.)
  const local=(t:Date)=>new Date(t.toLocaleString('en-US',{timeZone:'Europe/London'}));
  const offset=(t:Date)=>Math.round((local(t).getTime()-t.getTime())/60_000)*60_000;
  const monday=local(at);monday.setHours(0,0,0,0);monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
  // By that Monday's own clock: the clocks change on a Sunday, so the week's last day can be an hour out from its first.
  return new Date(monday.getTime()-offset(new Date(monday.getTime()-offset(at))));
}
const londonDay=(at:Date)=>at.toLocaleDateString('en-GB',{timeZone:'Europe/London'});

/** A drive's points, or null when it does not count (not a finished mock test, or not believable). */
export function pointsOf(d:Drive):number|null{
  const t=d.result?.test;
  if(!t?.finished||!d.owner||!d.endedAt)return null;
  const seconds=d.result?.seconds??0,took=(d.endedAt.getTime()-d.startedAt.getTime())/1000;
  if(seconds<POINTS.minSeconds||took<POINTS.minSeconds)return null;
  // (A pass has no serious or dangerous fault and at most 15 driving faults: anything else was not a real result.)
  if(t.passed&&(t.serious>0||t.dangerous>0||t.driving>15))return null;
  return Math.max(0,POINTS.finished+(t.passed?POINTS.pass:0)-t.driving*POINTS.perFault);
}

export interface Row{owner:string;points:number;tests:number;passes:number;reachedAt:number}
/** The whole of the UK's board, across every centre. */
export const UK='uk';
/** The UK board's prizes by place: days of unlimited drives (1st, 2nd, 3rd), and for whoever invited the winner. */
export const UK_PRIZES={days:[30,7,7],referrer:7};
/** Top X% for a place: 1st of 200 is the top 1%. */
export const percentile=(rank:number,of:number)=>Math.max(1,Math.ceil(rank/of*100));
/** The badge a percentile earns: top 1%, 10% or 25%; none below that. */
export const badgeOf=(top:number):1|10|25|null=>top<=1?1:top<=10?10:top<=25?25:null;

/** Each learner's total at one centre (or the UK) over the given drives (at most five tests a UK day count). */
export function tally(drives:readonly Drive[],centre:string):Row[]{
  const rows=new Map<string,Row>(),perDay=new Map<string,number>();
  for(const d of [...drives].filter(d=>(centre===UK||centreOf(d.scenario)===centre)&&d.endedAt).sort((a,b)=>a.endedAt!.getTime()-b.endedAt!.getTime())){
    const p=pointsOf(d);
    if(p===null)continue;
    const dayKey=`${d.owner}|${londonDay(d.endedAt!)}`,n=perDay.get(dayKey)??0;
    if(n>=POINTS.perDay)continue;
    perDay.set(dayKey,n+1);
    const r=rows.get(d.owner!)??{owner:d.owner!,points:0,tests:0,passes:0,reachedAt:0};
    r.points+=p;r.tests++;if(d.result!.test!.passed)r.passes++;r.reachedAt=d.endedAt!.getTime();
    rows.set(d.owner!,r);
  }
  // Most points first; a tie goes to whoever got there first.
  return [...rows.values()].sort((a,b)=>b.points-a.points||a.reachedAt-b.reachedAt);
}

/** How a row shows on the board: the chosen name (and school) if the learner opted in, otherwise "Learner". */
export function shown(a:Account|undefined):{name:string;school:string|null}{
  const b=a?.board;
  return b?.show&&!b.hidden?{name:b.name,school:b.school??null}:{name:'Learner',school:null};
}
