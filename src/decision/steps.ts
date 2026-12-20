import type {Stage} from './assess';
import {ACTION_LOOK,ACTION_SIGNAL} from './actions';
import {PLACE_ACTIONS} from './pullUpJunctions';

/** Where to stop: past or at a junction, or at a place marked on the road. */
const isPlace=(a:string)=>PLACE_ACTIONS.includes(a)||/^spot-/.test(a);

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

const kind=(id:string)=>id in ACTION_LOOK||id===LOOK_BOTH?'look':id in ACTION_SIGNAL||id==='hazards'?'signal':'act';
/**
 * One choice for the looks (the owner's rule: "Look both ways", never "Look right" or "Look left" on their own). It
 * records the looks the model takes at that point, in its order: one, or a right and left in a row.
 */
export const LOOK_BOTH='look-both';
const SIDE_LOOKS=['look-right','look-left'];

/** The looks right and left at the front of what is still to come, in the model's order (one, or more in a row). */
function bothWays(remaining:readonly string[]):string[]|null{
  let n=0;
  while(n<remaining.length&&SIDE_LOOKS.includes(remaining[n]!)&&(n===0||remaining[n]!==remaining[n-1]))n++;
  return n>=1?remaining.slice(0,n):null;
}

/**
 * What a choice records: "Look both ways" is the looks it stands for, in the model's order, and always both ways: where
 * the model takes one side only (a roundabout: traffic comes from the right), the other side follows it (the owner, 9
 * December 2026: the camera looked right only, twice, on a "Look both ways").
 */
export function expand(stage:Stage,picked:readonly string[],choice:string):string[]{
  if(choice!==LOOK_BOTH)return [choice];
  const looks=bothWays(left(stage.accepted[0]??[],picked))??['look-right','look-left'];
  return looks.length===1?[looks[0]!,looks[0]==='look-right'?'look-left':'look-right']:looks;
}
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
  const both=bothWays(remaining);
  const target=both?LOOK_BOTH:remaining[0];
  if(target===undefined)return null;
  const order=(ids:string[])=>[...new Set(ids)].sort((a,b)=>stage.buttons.indexOf(a)-stage.buttons.indexOf(b));
  // The decision: going or waiting, nothing else beside them.
  if(decides(target)){
    const both=[stage.wait,stage.go].filter((a):a is string=>!!a&&stage.buttons.includes(a));
    if(both.length>1)return {ask:'Your decision',options:both,target};
  }
  // Where to stop: the places only, asked as that (chosen before the signal, the signal then reads as for it).
  if(isPlace(target)){
    const places=order(stage.buttons.filter(b=>isPlace(b)&&!picked.includes(b)));
    if(places.length>1)return {ask:'Where will you stop?',options:places.slice(0,Math.max(CHOICES,places.indexOf(target)+1)),target};
  }
  const tempt=remaining.slice(both?.length??0).find(a=>!decides(a)&&kind(a)!==kind(target)&&!SIDE_LOOKS.includes(a));
  // (The side looks only ever as "Look both ways": offered as a wrong choice where the model takes no look here.)
  const looks=stage.buttons.some(b=>SIDE_LOOKS.includes(b))&&!both?[LOOK_BOTH]:[];
  const pool=[...stage.buttons.filter(b=>!model.includes(b)&&!picked.includes(b)&&!decides(b)&&!SIDE_LOOKS.includes(b)),...looks];
  // (Different wrong ones from step to step; ones of the target's kind first: the wrong mirror beside the right one.)
  const turned=[...pool.slice(picked.length%Math.max(1,pool.length)),...pool.slice(0,picked.length%Math.max(1,pool.length))];
  const wrong=[...turned.filter(b=>kind(b)===kind(target)),...turned.filter(b=>kind(b)!==kind(target))];
  const options=[target,...(tempt?[tempt]:[]),...wrong].slice(0,CHOICES);
  const order2=(ids:string[])=>order(ids.map(i=>i===LOOK_BOTH?'look-right':i)).map(i=>i==='look-right'?LOOK_BOTH:i);
  return {ask:picked.length===0?'What first?':'What next?',options:order2(options),target};
}

/** Whether a choice is the model answer's next action, or one of its kind the model also takes (either mirror first). */
export function onModel(stage:Stage,picked:readonly string[],choice:string):boolean{
  const step=nextStep(stage,picked);
  if(!step)return false;
  const model=stage.accepted[0]??[];
  if(choice===LOOK_BOTH)return step.target===LOOK_BOTH;
  return choice===step.target||left(model,picked).includes(choice)&&kind(choice)===kind(step.target);
}
