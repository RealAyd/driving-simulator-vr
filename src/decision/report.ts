import type {FaultLevel,RecordedFault} from './assess';
import {gapLine} from './gap';
import {COMMIT_STAGE,type DecisionRunResult} from './runner';
import type {RsaVerdict} from '../examiner/marking';


/** A decision mock test as saved with the attempt and shown on the results screen (plain data). */
export interface DecisionReport{
  route:string;title:string;
  /** One challenge practised from the results (not the whole test). */
  practice:boolean;
  passed:boolean;minor:number;serious:number;dangerous:number;interventions:number;
  /** The RSA scheme's verdict, for a route in Ireland (minor, serious and dangerous are then Grades 1, 2 and 3). */
  rsa?:RsaVerdict;
  challenges:Array<{
    id:string;title:string;where:string;instruction:string;
    /** Where in the route (0-based), for practising it again. */
    index:number;
    worst:FaultLevel|null;
    /** Each decision: what was chosen, what was marked, and what the right decision was there. */
    decisions:Array<{stageId:string;state:string;sequence:string[];faults:RecordedFault[];explain:string;intervened:boolean}>;
  }>;
}

export function decisionReport(r:DecisionRunResult):DecisionReport{
  return {
    route:r.route.id,title:r.route.title,practice:r.practice,
    passed:r.passed,minor:r.minor,serious:r.serious,dangerous:r.dangerous,interventions:r.interventions,
    ...r.rsa?{rsa:r.rsa}:{},
    challenges:r.driven.map(c=>({
      id:c.id,title:c.title,where:c.where,instruction:c.instruction,index:r.route.challenges.indexOf(c),
      worst:r.challenges.find(x=>x.id===c.id)?.worst??null,
      decisions:r.records.filter(x=>x.challengeId===c.id).map(x=>({
        stageId:x.stageId,state:x.stageId===COMMIT_STAGE?'Before the junction: your lane and signal.':c.place[x.stageId]?.state??'',
        sequence:x.sequence,faults:x.verdict.faults,
        explain:[x.gap?gapLine(x.gap):'',x.explain??c.stages.find(s=>s.id===x.stageId)?.explain??''].filter(Boolean).join(' '),intervened:x.verdict.intervened
      }))
    }))
  };
}
