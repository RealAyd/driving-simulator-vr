import {assessStage,summarise} from '../../src/decision/assess';
import type {ChallengeDef} from '../../src/decision/route';

/**
 * Whether pressing every button passes a scenario: at each stage in the order shown, and with the checks and signals the other way round
 * (the first decision is the one taken). One order may put a wrong signal right, a minor: it passes only where both do.
 */
export function everyButtonPasses(c:ChallengeDef):boolean{
  const passed=(back:boolean)=>summarise([c.id],c.stages.map(st=>{
    const decides=(b:string)=>b===st.go||b===st.wait,checks=st.buttons.filter(b=>!decides(b));
    return {challengeId:c.id,verdict:assessStage(c,st.id,back?[...checks.reverse(),...st.buttons.filter(decides)]:st.buttons)};
  })).passed;
  return passed(false)&&passed(true);
}
