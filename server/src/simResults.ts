import type {Drive} from './store.js';

/**
 * Simulator results for Practical's readiness score (agreed with the Practical session, 8 December 2026; Practical's
 * docs/SIMULATOR-RESULTS-API.md). Server to server only: each finished drive of a linked learner becomes one result,
 * queued here and sent with retries under the drive's id, so a retry is never counted twice.
 *
 * - A mock test: kind "test", DVSA-style totals (driving faults are minor); completed only when the whole route was
 *   driven. An Easy mock test (10 minutes) is practice, not a full mock test.
 * - A drill or lesson: kind "practice", mode "drill", the /practice/<focus> slug, its mark sheet's totals added up.
 * - A Scenarios run: kind "practice", mode "scenario"; a decision not judged well is a minor fault, an unsafe one a
 *   serious fault (a dangerous one too), never dangerous.
 * - A free drive: not sent (its faults are not marked).
 * - Abandoned (a collision, off the route, out of time, quit): sent with completed false (stored there, not scored).
 *
 * Nothing else leaves: no name, email, position or free text. The test centre goes only when it is a known test centre.
 */
export interface PracticalResult{
  practicalAccountId:string;
  resultId:string;
  kind:'test'|'practice';
  mode:'test'|'drill'|'scenario'|'free_drive';
  focus?:string;
  centre?:string;
  routeName?:string;
  completedAt:string;
  durationSeconds:number;
  faults:{minor:number;serious:number;dangerous:number};
  completed:boolean;
}

/** Practical's resultId and focus patterns. */
const RESULT_ID=/^[A-Za-z0-9_\-:.]{6,128}$/;
export const FOCUS=/^[a-z0-9][a-z0-9-]{0,59}$/;

/** The result Practical gets for a finished drive, or null when the drive is not one Practical scores. */
export function practicalResult(d:Drive,practicalAccountId:string):PracticalResult|null{
  if((d.status!=='completed'&&d.status!=='ended')||!d.endedAt||!RESULT_ID.test(d.id))return null;
  const r=d.result,about=r?.about;
  const mode=about?.mode??(d.mode==='test'?'test':d.mode==='lesson'?'drill':'free');
  if(mode==='free')return null;
  const completed=d.status==='completed';
  const labels={...(about?.centre?{centre:about.centre}:{}),...(about?.route?{routeName:about.route}:{})};
  const base={practicalAccountId,resultId:d.id,completedAt:d.endedAt.toISOString(),durationSeconds:r?.seconds??Math.max(0,Math.round((d.endedAt.getTime()-d.startedAt.getTime())/1000))};
  const t=r?.test;
  if(mode==='scenario'){
    // (Without the decisions' totals there is nothing to score.)
    if(!t)return null;
    return {...base,kind:'practice',mode:'scenario',...labels,faults:{minor:t.driving,serious:t.serious+t.dangerous,dangerous:0},completed};
  }
  if(mode==='test'){
    if(!t)return null;
    return {...base,kind:about?.level==='easy'?'practice':'test',mode:'test',...labels,
      faults:{minor:t.driving,serious:t.serious,dangerous:t.dangerous},completed:completed&&t.finished};
  }
  const sum=(k:'driving'|'serious'|'dangerous')=>(r?.areas??[]).reduce((n,a)=>n+a[k],0);
  return {...base,kind:'practice',mode:'drill',...(about?.focus?{focus:about.focus}:{}),...labels,
    faults:{minor:sum('driving'),serious:sum('serious'),dangerous:sum('dangerous')},completed};
}

/** A result waiting to go, or gone. */
export interface QueuedResult{
  /** The drive's id (Practical's resultId). */
  id:string;
  accountId:string;
  body:PracticalResult;
  state:'pending'|'sent'|'rejected'|'gave-up'|'not-linked';
  attempts:number;
  nextAt:Date;
  queuedAt:Date;
  doneAt?:Date;
  /** Why it stopped or waits: Practical's status code, or "timeout" / "network" (never a body or a credential). */
  last?:string;
}

/** Practical's answer to one result: its status code and "detail", or unreachable. */
export type SendAnswer={status:number;detail?:string}|{unreachable:'timeout'|'network'};

/** How long to wait before try n (1-based): 1, 5 and 30 minutes, then 2, 6 and 12 hours; given up after 10 tries. */
export const RETRY_MINUTES=[1,5,30,120,360,720,720,720,720];
export const MAX_ATTEMPTS=RETRY_MINUTES.length+1;

/** What an answer does to a queued result. */
export function afterAnswer(q:QueuedResult,a:SendAnswer,now:Date):Pick<QueuedResult,'state'|'attempts'|'nextAt'|'last'>&{doneAt?:Date}{
  const attempts=q.attempts+1;
  if('status' in a){
    // Stored, or stored before (the first copy is kept): done.
    if(a.status===201||a.status===200)return {state:'sent',attempts,nextAt:now,doneAt:now,last:String(a.status)};
    // Not linked, or consent withdrawn at Practical: stop for this learner.
    if(a.status===404&&a.detail==='Not linked')return {state:'not-linked',attempts,nextAt:now,doneAt:now,last:'404'};
    // A payload Practical will never take: not retried.
    if(a.status===400||a.status===422)return {state:'rejected',attempts,nextAt:now,doneAt:now,last:String(a.status)};
  }
  const last='status' in a?String(a.status):a.unreachable;
  if(attempts>=MAX_ATTEMPTS)return {state:'gave-up',attempts,nextAt:now,doneAt:now,last};
  return {state:'pending',attempts,nextAt:new Date(now.getTime()+RETRY_MINUTES[attempts-1]!*60_000),last};
}
