import {assessStage,type Stage,type StageRule} from './assess';
import type {ChallengeDef,DecisionRoute} from './route';

/**
 * The owner's rules for how a decision is asked, applied to every route (tests/unit/decision.test.ts walks them all):
 *
 * - A red light at a pedestrian crossing, going straight on: the interior mirror, then stop. Stopping is the giving
 *   way, to the light and to whoever crosses, so the wait reads "Stop" and slowing down first is not asked. On green:
 *   the interior mirror, then go (the owner, 6 December 2026). The door mirrors too are fine. From the seat the whole
 *   crossing is in view, so a look right and left is harmless but not asked.
 * - "Look both ways" looks both ways, even where only one side matters: the other side is never a fault.
 * - No "position to the right" asked for a right turn: on a road with one lane each way there is nowhere to move
 *   over to. It stays harmless; moving over before the signal is still marked.
 * - Moving off always takes every mirror and both blind spots, across from the kerb side after the interior mirror
 *   (the owner, 16 December 2026). From the left kerb: interior mirror, left mirror, left blind spot, right blind spot,
 *   right mirror; from the right, the other way round. Missing one before going, or taking them out of order, is a
 *   minor fault.
 */
export function withOwnerRules(route:DecisionRoute):DecisionRoute{
  return {...route,challenges:route.challenges.map(c=>moveOffAllRound(bothSides(noPositioning(redLightStop(c)))))};
}

const MIRRORS=['mirror-interior','mirror-left','mirror-right'];
const LOOKS=['look-right','look-left'];

function redLightStop(c:ChallengeDef):ChallengeDef{
  const [stop,clear]=c.stages;
  if(!c.lights||c.turn||c.stages.length!==2||!stop||!clear||stop.safe!=='wait'||clear.safe!=='go'||!stop.wait||!clear.go)return c;
  const model=stop.accepted[0]??[];
  if(!model.includes('slow-down')||model.at(-1)!==stop.wait)return c;
  const without=(seq:readonly string[])=>seq.filter(a=>a!=='slow-down');
  const unique=(seqs:readonly (readonly string[])[])=>[...new Map(seqs.map(q=>[q.join(),q])).values()];
  const stopped:Stage={...stop,
    labels:{...stop.labels,[stop.wait]:'Stop'},
    neutral:[...new Set([...stop.neutral??[],'slow-down'])],
    // (Slowing first is still fine; the stop alone is the answer shown.)
    accepted:unique([...stop.accepted.map(without),...stop.accepted])
  };
  const go=clear.go;
  const checks=['mirror-interior',go];
  const rules:StageRule[]=clear.rules.map(r=>r.kind==='required'&&r.anyOf.some(a=>LOOKS.includes(a))
    ?{...r,anyOf:[...new Set([...r.anyOf,...MIRRORS])],
      fault:{...r.fault,message:'Green means go only if the way is clear. Check your mirror for anyone coming by, and the crossing for anyone late across, before you move off.'}}:r);
  const green:Stage={...clear,
    buttons:[...new Set([...clear.buttons.filter(b=>b!==go&&b!==clear.wait),...MIRRORS,...[clear.wait,go].filter((b):b is string=>!!b)])],
    neutral:[...new Set([...clear.neutral??[],...LOOKS,...MIRRORS])],
    rules,
    accepted:unique([checks,[...MIRRORS,go],['mirror-interior','mirror-right','mirror-left',go],...clear.accepted]),
    explain:clear.explain.replace(/^[^:]*:/,'Interior mirror, then go:')
  };
  return {...c,stages:[stopped,green]};
}

/** "Look both ways" always looks both ways (steps.ts expand): the side the model does not need is never a fault. */
function bothSides(c:ChallengeDef):ChallengeDef{
  if(!c.stages.some(st=>st.buttons.some(b=>LOOKS.includes(b))))return c;
  return {...c,stages:c.stages.map(st=>st.buttons.some(b=>LOOKS.includes(b))?{...st,neutral:[...new Set([...st.neutral??[],...LOOKS])]}:st)};
}

function noPositioning(c:ChallengeDef):ChallengeDef{
  if(!c.stages.some(st=>st.accepted.some(q=>q.includes('position-right'))))return c;
  return {...c,stages:c.stages.map(st=>{
    if(!st.accepted.some(q=>q.includes('position-right')))return st;
    const unique=(seqs:readonly (readonly string[])[])=>[...new Map(seqs.map(q=>[q.join(),q])).values()];
    return {...st,
      rules:st.rules.filter(r=>!(r.kind==='required'&&r.anyOf.includes('position-right'))),
      neutral:[...new Set([...st.neutral??[],'position-right'])],
      accepted:unique(st.accepted.map(q=>q.filter(a=>a!=='position-right')))};
  })};
}

const SAFETY='Move off - safety';
const CHECK_NAME:Record<string,string>={'mirror-interior':'interior mirror','mirror-left':'left mirror','mirror-right':'right mirror',
  'blind-spot-left':'left blind spot','blind-spot-right':'right blind spot'};

/** The checks before moving off, in order, for a car pulling away to `turn` (away from the kerb on the other side). */
export function moveOffRoutine(turn:'left'|'right'):string[]{
  const kerb=turn==='right'?'left':'right';
  return ['mirror-interior',`mirror-${kerb}`,`blind-spot-${kerb}`,`blind-spot-${turn}`,`mirror-${turn}`];
}

function moveOffAllRound(c:ChallengeDef):ChallengeDef{
  if(!/-move-off$/.test(c.id)||(c.turn!=='left'&&c.turn!=='right'))return c;
  const routine=moveOffRoutine(c.turn);
  const order=routine.map(n=>CHECK_NAME[n]).join(', ');
  const unique=(seqs:readonly (readonly string[])[])=>[...new Map(seqs.map(q=>[q.join(),q])).values()];
  const stages=c.stages.map(st=>{
    const decision=st.safe==='go'?st.go:st.safe==='wait'?st.wait:undefined;
    if(!decision)return st;
    const orderRules:StageRule[]=routine.slice(1).map((n,i)=>({kind:'before',id:`all-round-order-${n}`,action:n,needs:[routine[i]!],
      fault:{level:'minor',heading:SAFETY,title:'Checks out of order',message:`Look all round in order before moving off: ${order}.`}}));
    const alreadyRequired=(n:string)=>st.rules.some(r=>r.kind==='required'&&r.when!=='wait'&&r.anyOf.length===1&&r.anyOf[0]===n);
    const missingRules:StageRule[]=routine.filter(n=>!alreadyRequired(n)).map(n=>({kind:'required',id:`all-round-${n}`,anyOf:[n],when:'go',
      fault:{level:'minor',heading:SAFETY,title:`No ${CHECK_NAME[n]} before moving off`,message:`Moving off takes every mirror and both blind spots: ${order}.`}}));
    // (The signal, where the model gives one, after the whole look round.)
    const signal=`signal-${c.turn}`;
    const model=[...routine,...(st.accepted[0]?.includes(signal)?[signal]:[]),decision];
    const next:Stage={...st,
      buttons:[...new Set([...routine,...st.buttons])],
      neutral:[...new Set([...st.neutral??[],...routine])],
      rules:[...st.rules,...orderRules,...missingRules],
      accepted:[model],
      explain:st.explain};
    // (Earlier safe answers that still hold under the full routine are kept after the model answer.)
    const holds=(q:readonly string[])=>assessStage({id:c.id,stages:[next]},st.id,q).faults.every(f=>f.level==='feedback');
    return {...next,accepted:unique([model,...st.accepted.filter(holds)])};
  });
  return {...c,stages};
}
