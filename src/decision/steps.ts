import type {Stage} from './assess';
import {ACTION_LOOK,ACTION_SIGNAL} from './actions';

/**
 * A paused decision asked one step at a time: "What first?", "What next?", then the decision itself, each with a few
 * choices (never the stage's whole set of buttons at once). The choices at a step are the action the stage's model
 * answer takes next, the first later action of another kind (so the order can be got wrong: a signal offered before
 * the mirrors) and plausible wrong ones. What is chosen is marked by the stage's rules as before (assess.ts): the
 * steps only change how it is asked. Pure: no DOM.
 */
export interface Step{
  ask:string;
  /** The choices, in the order the stage lists its buttons. */
  options:string[];
  /** The model answer's next action (for the practice tick, and the tests). */
  target:string;
}

const kind=(id:string)=>id in ACTION_LOOK?'look':id in ACTION_SIGNAL||id==='hazards'?'signal':'act';
/** Choices at a step that is not the decision. */
const CHOICES=3;

/** The model answer's actions still to come: each choice made takes one of that action off it (a look right can come twice). */
function left(model:readonly string[],picked:readonly string[]):string[]{
  const rest=[...model];
  for(const p of picked){const i=rest.indexOf(p);if(i>=0)rest.splice(i,1)}
  return rest;
}

/** The step that follows what has been chosen so far; null once the stage is answered. */
export function nextStep(stage:Stage,picked:readonly string[]):Step|null{
  const decides=(id:string)=>id===stage.go||id===stage.wait;
  if(picked.some(decides))return null;
  const model=stage.accepted[0]??[];
  const remaining=left(model,picked);
  const target=remaining[0];
  if(target===undefined)return null;
  const order=(ids:string[])=>[...new Set(ids)].sort((a,b)=>stage.buttons.indexOf(a)-stage.buttons.indexOf(b));
  // The decision: going or waiting, nothing else beside them.
  if(decides(target)){
    const both=[stage.wait,stage.go].filter((a):a is string=>!!a&&stage.buttons.includes(a));
    if(both.length>1)return {ask:'Your decision',options:both,target};
  }
  const tempt=remaining.find(a=>!decides(a)&&kind(a)!==kind(target));
  const pool=stage.buttons.filter(b=>!model.includes(b)&&!picked.includes(b)&&!decides(b));
  // (Different wrong ones from step to step; ones of the target's kind first: the wrong mirror beside the right one.)
  const turned=[...pool.slice(picked.length%Math.max(1,pool.length)),...pool.slice(0,picked.length%Math.max(1,pool.length))];
  const wrong=[...turned.filter(b=>kind(b)===kind(target)),...turned.filter(b=>kind(b)!==kind(target))];
  const options=[target,...(tempt?[tempt]:[]),...wrong].slice(0,CHOICES);
  return {ask:picked.length===0?'What first?':'What next?',options:order(options),target};
}

/** Whether a choice is the model answer's next action, or one of its kind the model also takes (either mirror first). */
export function onModel(stage:Stage,picked:readonly string[],choice:string):boolean{
  const step=nextStep(stage,picked);
  if(!step)return false;
  const model=stage.accepted[0]??[];
  return choice===step.target||left(model,picked).includes(choice)&&kind(choice)===kind(step.target);
}
