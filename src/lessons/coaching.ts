/**
 * Coaching kept on this device: each drill's clean runs in a row (a clean run is one driven to its end with no faults),
 * and the faults from recent drives with where they happened, so the weakest spot can be offered again.
 */
export const CLEAN_GOAL=3;

export interface Fault{exercise:string;ruleId:string;explanation:string;x:number;z:number;at:number}

const STREAKS='dp-clean-runs',FAULTS='dp-faults',KEEP=40;

function load<T>(key:string,fallback:T,valid:(v:unknown)=>boolean):T{
  try{const v=JSON.parse(localStorage.getItem(key)??'null');return valid(v)?v as T:fallback}catch{return fallback}
}
function save(key:string,value:unknown):void{try{localStorage.setItem(key,JSON.stringify(value))}catch{/* not kept */}}
const streaks=()=>load<Record<string,number>>(STREAKS,{},v=>!!v&&typeof v==='object'&&!Array.isArray(v));
export const faults=():Fault[]=>load<Fault[]>(FAULTS,[],Array.isArray).filter(f=>f&&typeof f.exercise==='string'&&typeof f.ruleId==='string');

export const cleanRuns=(exercise:string):number=>streaks()[exercise]??0;

/**
 * Records a drill driven to its end: a clean run adds one to its streak and clears that drill's kept faults;
 * a run with faults starts the streak again and keeps them (newest first, the last 40 across drills).
 * Returns the streak now.
 */
export function recordRun(exercise:string,found:readonly Omit<Fault,'exercise'|'at'>[],now=Date.now()):number{
  const s=streaks(),clean=found.length===0;
  s[exercise]=clean?(s[exercise]??0)+1:0;
  save(STREAKS,s);
  const kept=faults().filter(f=>!(clean&&f.exercise===exercise));
  save(FAULTS,[...found.map(f=>({...f,exercise,at:now})),...kept].slice(0,KEEP));
  return s[exercise]!;
}

/** The weak spot to work on: the fault kept most often (ties: the newest), on a drill not yet driven clean CLEAN_GOAL times in a row. */
export function weakSpot():Fault|null{
  const s=streaks(),count=new Map<string,number>();
  const open=faults().filter(f=>(s[f.exercise]??0)<CLEAN_GOAL);
  for(const f of open)count.set(f.ruleId,(count.get(f.ruleId)??0)+1);
  let best:Fault|null=null,most=0;
  for(const f of open){const n=count.get(f.ruleId)!;if(n>most){best=f;most=n}}
  return best;
}

/** "1 of 3 clean in a row". */
export const streakLabel=(n:number)=>`${Math.min(n,CLEAN_GOAL)} of ${CLEAN_GOAL} clean in a row`;
