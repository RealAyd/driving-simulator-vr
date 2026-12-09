import type {Stage,StageRule} from './assess';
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
 */
export function withOwnerRules(route:DecisionRoute):DecisionRoute{
  return {...route,challenges:route.challenges.map(c=>bothSides(noPositioning(redLightStop(c))))};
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
