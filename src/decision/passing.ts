import type {Stage} from './assess';
import type {ChallengeDef,DecisionRoute} from './route';

/** How often a give way's traffic has already passed by the time the car reaches the line. */
export const PASSED_CHANCE=1/3;

/**
 * Where a give way waits for a road user that then goes by (a stage that asks to wait, followed by one that asks to
 * go once it has passed), the stage that asks to wait. Null where the challenge has none.
 */
export function passingStage(c:ChallengeDef):{wait:Stage;clear:Stage}|null{
  for(const wait of c.stages){
    if(wait.safe!=='wait'||!c.place[wait.id]?.when)continue;
    const to=wait.next.wait??wait.next.go;
    if(!to||(wait.next.go&&wait.next.go!==to))continue;
    const clear=c.stages.find(s=>s.id===to);
    if(clear?.safe==='go'&&c.place[clear.id]?.when&&c.place[clear.id]!.pause.kind===c.place[wait.id]!.pause.kind)return {wait,clear};
  }
  return null;
}

/**
 * The route as it is driven this time: at some give ways the road user has already gone by when the car reaches the
 * line (as on a real drive, traffic is not always there), and the right decision is to go, not to wait. The stage
 * that asked to wait is asked with the road user gone by: everything else in it (mirrors, signal, looks) as before,
 * going is now right and waiting is undue hesitation, as the stage after it (the road user gone by) has it.
 */
export function withPassedTraffic(route:DecisionRoute,random:()=>number=Math.random):DecisionRoute{
  let changed=false;
  const challenges=route.challenges.map((c):ChallengeDef=>{
    const found=passingStage(c);
    if(!found||!found.wait.go||!found.wait.wait||random()>=PASSED_CHANCE)return c;
    changed=true;
    const {wait,clear}=found,go=wait.go!,hold=wait.wait!;
    const to=(id:string)=>id===clear.id?wait.id:id;
    const next:Stage['next']={};
    for(const k of ['wait','go','then'] as const){const t=clear.next[k];if(t!==undefined)next[k]=to(t)}
    const asked:Stage={...wait,safe:'go',next,explain:clear.explain,
      rules:[...wait.rules.filter(r=>r.kind!=='unsafe'&&!(r.kind==='before'&&r.action===hold)),...clear.rules.filter(r=>r.kind==='hesitation')],
      accepted:wait.accepted.map(seq=>seq.map(a=>a===hold?go:a))};
    const stages=c.stages.filter(s=>s!==clear).map(s=>s===wait?asked:s);
    const place={...c.place,[wait.id]:{...c.place[wait.id]!,when:c.place[clear.id]!.when!}};delete place[clear.id];
    // (At its own speed, not paced to meet the car: gone by before the car is there.)
    return {...c,stages,place,passed:true};
  });
  return changed?{...route,challenges}:route;
}
