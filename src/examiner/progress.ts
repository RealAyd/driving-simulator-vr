import {CLEAN_RUNS_TO_PASS} from './rules';

/** Practice: hints on, not counted. Drive: no hints, not counted. Test: marked, and counts towards passing the drill. */
export type DrillMode='practice'|'drive'|'test';

export interface DrillProgress{
  /** Clean Test runs in a row now. */
  streak:number;
  passed:boolean;
  runs:number;
}
export const NEW_PROGRESS:DrillProgress={streak:0,passed:false,runs:0};

/** After a run: only a Test run counts; a clean one adds to the streak, any fault sets it back to 0. Passed stays passed. */
export function afterRun(p:DrillProgress,mode:DrillMode,clean:boolean):DrillProgress{
  if(mode!=='test')return p;
  const streak=clean?p.streak+1:0;
  return {streak,runs:p.runs+1,passed:p.passed||streak>=CLEAN_RUNS_TO_PASS};
}
/** "1 of 3 clean", or "Passed". */
export const progressLabel=(p:DrillProgress)=>p.passed?'Passed':`${Math.min(p.streak,CLEAN_RUNS_TO_PASS)} of ${CLEAN_RUNS_TO_PASS} clean`;
