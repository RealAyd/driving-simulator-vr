import {assessStage,type Stage,type StageRule} from './assess';
import type {ChallengeDef,DecisionRoute} from './route';
import {WORDS_LEFT} from './doneWords';
import {SAY_EARLIER} from './sayEarlier';
import {FIRST_EXITS} from './firstExits';
import {NOT_YET_IN_ROAD,OUT_IN_ROAD} from './onFoot';
import {PLACE_ACTIONS,PULL_UP_JUNCTIONS} from './pullUpJunctions';

/**
 * The owner's rules for how a decision is asked, applied to every route (tests/unit/decision.test.ts walks them all):
 *
 * - At red lights one thing is asked, to stop (plainGreen.ts); at half the crossings the lights turn green with someone still on the
 *   way over, and that is the one question (stillCrossing.ts).
 * - At traffic lights: "Stop" and "Continue" (lightsWording), not "Give way" and "Go".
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
 *   minor fault here; how much each slip counts in the end is marks.ts, for every set (the owner, 25 December 2026).
 * - Pulling up: stopping past or at a junction is asked only where the car passes a side road on the left on its way
 *   to the stop (the owner, 18 December 2026: Bredbury 1, Stockport Road East, has none).
 * - The answer says where someone on foot is (onFoot.ts, from the map): "was across" only once they are off the road, "had passed
 *   your side" while they are still in it; "stepping off the kerb" only at the kerb, "about to cross" while they walk up to it.
 * - The answer is to go once the one waited for is past the car's way (runner.mark), not once it is out of sight: it "had gone
 *   by" (goneBy), wherever it is off to.
 * - The direction at a question is what is still to do of it (wordsLeft), and it is given in good time (saidInTime).
 * - Straight over a roundabout by its first way out: a left signal on the approach is not needed, and no fault
 *   (firstExitAhead). What is said at lights is true at every light (lightsFaults).
 */
export function withOwnerRules(route:DecisionRoute):DecisionRoute{
  return {...route,challenges:route.challenges.map(c=>saidInTime(route.id,wordsLeft(route.id,noJunctionToStopBy(route.id,firstExitAhead(route.id,automatic(moveOffAllRound(bothSides(noPositioning(lightsWording(lightsFaults(redLightStop(goneBy(whereOnFoot(route.id,c))))))))))))))};
}

/** What is said of someone on foot who is well out in the road when the answer is to wait, in every text of the stage. */
export const OUT_ALREADY=(t:string):string=>t
  .replace(/stepping off the kerb/g,'crossing')
  .replace(/stepping on to (the (?:zebra crossing|crossing|zebra))/g,'on $1')
  .replace(/stepping on to it\b/g,'on it')
  .replace(/stepping into (the mouth of)/g,'crossing $1')
  .replace(/stepping (?:out to cross|out|into the road)/g,'crossing');
/** And of one still walking up to the road when the answer is to wait for them. */
export const ABOUT_TO_CROSS=(t:string):string=>t
  .replace(/stepping off the kerb(?: ahead)?/g,'about to cross the road ahead')
  .replace(/had stepped off the kerb into the road ahead/g,'was about to cross the road ahead')
  .replace(/stepping (?:on|off the kerb on) to (?=(?:the |a )?(?:zebra|crossing))/g,'walking up to ')
  .replace(/stepping on to it\b/g,'walking up to it')
  .replace(/with someone (?:crossing|stepping out to cross|stepping out)/g,'with someone about to cross')
  .replace(/\b([Pp]edestrian|[Ss]omeone) was (?:still )?on the (?:zebra crossing|crossing|zebra)(?= in front of you)/g,'$1 was about to cross')
  .replace(/\b([Pp]edestrian|[Ss]omeone) was (?:still )?on the (zebra crossing|crossing|zebra)\b/g,'$1 was about to use the $2')
  .replace(/\b([Pp]edestrian|[Ss]omeone) was crossing\b/g,'$1 was about to cross')
  .replace(/stepping (?:out to cross|out|into the road)/g,'about to cross')
  .replace(/about to cross across/g,'about to cross');
function whereOnFoot(routeId:string,c:ChallengeDef):ChallengeDef{
  const say=(id:string)=>OUT_IN_ROAD.has(id)?OUT_ALREADY:NOT_YET_IN_ROAD.has(id)?ABOUT_TO_CROSS:null;
  if(!c.stages.some(st=>say(`${routeId}/${c.id}/${st.id}`)))return c;
  const place={...c.place};
  const stages=c.stages.map(st=>{
    const to=say(`${routeId}/${c.id}/${st.id}`);
    if(!to)return st;
    const p=place[st.id];if(p)place[st.id]={...p,state:to(p.state)};
    return {...st,explain:to(st.explain),rules:st.rules.map(r=>({...r,fault:{...r.fault,title:to(r.fault.title),message:to(r.fault.message)}}))};
  });
  return {...c,place,stages};
}

/** What is said of a road user just waited for, as the answer turns to go: "had gone off along Wigan Road" was said with it still
 * on the roundabout in front, up to 57 m short of Wigan Road. (One turned into the car's own road, "ahead of you", is there to be seen.) */
export const HAD_GONE_BY=(t:string):string=>{
  // (The way the car is going itself: on ahead of it, on the roundabout still or off it.)
  const on=/\bhad gone (?! by| across)(?:(?! and )[^.,;:])*?(?:,? ahead of you(?:, (?:off )?(?:up|down|along|into) [^.;:]*?)?|, the way you are going)(?=[.,;:]| and )/.exec(t);
  if(on)return `${t.slice(0,on.index)}had gone ${/ahead of you, off /.test(on[0])?'by':'on ahead of you'}${t.slice(on.index+on[0].length)}`;
  const m=/\bhad (?:crossed and )?(?:gone(?! by| across| ahead)|turned(?! in(?:to)?\b))((?: [^ .,;:]+)*?)(?=[.,;:]| and (?:nothing|no one|[A-Z][^.]* was clear)|$)/.exec(t);
  if(!m)return t;
  // ("Signal left once you pass it": the road named, as nothing before it is now.)
  const road=/ (?:along|down|up|into|on to|on) ((?:the )?[A-Z].*)$/.exec(m[1]!)?.[1],after=t.slice(m.index+m[0].length);
  return `${t.slice(0,m.index)}had gone by${road?after.replace(/\byou pass it\b/,`you pass ${road}`):after}`;
};
function goneBy(c:ChallengeDef):ChallengeDef{
  return {...c,stages:c.stages.map((st,i)=>{
    const p=c.place[st.id],who=p?.when?.actor;
    if(st.safe!=='go'||p?.pause.kind!=='stop'||!who||!c.stages.slice(0,i).some(q=>q.safe==='wait'&&c.place[q.id]?.when?.actor===who))return st;
    return {...st,explain:HAD_GONE_BY(st.explain),rules:st.rules.map(r=>({...r,fault:{...r.fault,message:HAD_GONE_BY(r.fault.message)}}))};
  })};
}

/** A left signal on the approach, marked down (going straight on). */
export const isLeftFault=(r:StageRule):boolean=>r.kind==='distractor'&&r.action==='signal-left'&&r.fault.level!=='feedback';

/**
 * Straight over a roundabout by its first way out, with nothing on the left before it: a left signal, which the Highway
 * Code asks for at a first exit to the left (rule 186), takes nobody in. It was a serious fault, as where there is an
 * exit on the left to be taken for (the reviewers, 24 December 2026).
 */
function firstExitAhead(routeId:string,c:ChallengeDef):ChallengeDef{
  if(c.turn||!FIRST_EXITS.has(`${routeId}/${c.id}`))return c;
  return {...c,stages:c.stages.map(st=>({...st,rules:st.rules.map(r=>isLeftFault(r)&&'fault' in r?{...r,fault:{level:'feedback' as const,heading:r.fault.heading,title:'No signal needed',
    message:'There is no exit on the left here: going ahead, you need no signal on the approach.'}}:r)}))};
}

/**
 * What is said at lights, true at all of them. The same sentences stand in some 200 challenges, at junctions and at lights
 * that only stop traffic for a crossing: nothing crosses in front there, and at many junctions there is no crossing. And
 * turning right on green, what to look for is traffic coming the other way.
 */
function lightsFaults(c:ChallengeDef):ChallengeDef{
  if(!c.lights)return c;
  const say=(t:string)=>{
    const red=t.replace('The lights were red, with traffic crossing in front.','The lights were red.').replace('green and the junction was clear','green and the way was clear');
    return c.turn==='right'?red.replace(/^Green means go only if the way is clear\. Check the junction for anyone late through before you move off\.$/,
      'Green means go only if the way is clear: turning right, give way to anyone coming towards you. Check the junction before you move off.'):red;
  };
  return {...c,stages:c.stages.map(st=>({...st,rules:st.rules.map(r=>({...r,fault:{...r.fault,message:say(r.fault.message)}}))}))};
}

/** A direction still being said as its question came, or only just over: said sooner. */
function saidInTime(routeId:string,c:ChallengeDef):ChallengeDef{
  const sayEarlier=SAY_EARLIER.get(`${routeId}/${c.id}`);
  return sayEarlier?{...c,sayEarlier}:c;
}
/** By the question, the direction shown is only what is still to do: past the roundabout it named, the road ahead. */
function wordsLeft(routeId:string,c:ChallengeDef):ChallengeDef{
  const still=WORDS_LEFT.get(`${routeId}/${c.id}`);
  return still?{...c,still}:c;
}

/** A pull-up with no side road on the left on the way to the stop: no choice of stopping past or at "the junction". */
function noJunctionToStopBy(routeId:string,c:ChallengeDef):ChallengeDef{
  if(PULL_UP_JUNCTIONS.has(`${routeId}/${c.id}`)||!c.stages.some(st=>st.buttons.some(b=>PLACE_ACTIONS.includes(b))))return c;
  const keep=(a:string)=>!PLACE_ACTIONS.includes(a);
  const rule=(r:StageRule):StageRule|null=>{
    if('action' in r&&!keep(r.action))return null;
    if(r.kind==='before'){const needs=r.needs.filter(keep);return needs.length?{...r,needs}:null}
    if(r.kind==='required'){const anyOf=r.anyOf.filter(keep);return anyOf.length?{...r,anyOf}:null}
    return r;
  };
  return {...c,stages:c.stages.map(st=>({...st,buttons:st.buttons.filter(keep),
    ...st.neutral?{neutral:st.neutral.filter(keep)}:{},
    rules:st.rules.map(rule).filter((r):r is StageRule=>!!r),
    accepted:st.accepted.map(seq=>seq.filter(keep)).filter((seq,i,all)=>all.findIndex(x=>x.join()===seq.join())===i)}))};
}

/**
 * At traffic lights the choice reads "Stop" or "Continue", not "Give way" or "Go" (the owner, 17 December 2026): the
 * car stops for the lights. Wherever they are red for it, and wherever the moment is the lights alone (no road user to
 * wait for). Waiting in the junction on green to turn right, for an oncoming car, stays a give way: that is one.
 */
function lightsWording(c:ChallengeDef):ChallengeDef{
  if(!c.lights)return c;
  let changed=false;
  const stages=c.stages.map(st=>{
    const place=c.place[st.id];
    if(!st.wait||!st.go||!place||(place.lights!=='red'&&place.when))return st;
    changed=true;
    return {...st,labels:{[st.wait]:'Stop',[st.go]:'Continue',...st.labels}};
  });
  return changed?{...c,stages}:c;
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
      fault:{...r.fault,message:'Green means go only if the way is clear. Check your mirror for anyone coming by, and ahead for anyone still crossing, before you move off.'}}:r);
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
      rules:st.rules.filter(r=>!(r.kind==='required'&&r.anyOf.includes('position-right'))&&!(r.kind==='before'&&r.action==='position-right')),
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
    // (Going once it is clear, a missed mirror or blind spot is a driving fault: nobody is there to be put at risk.)
    const clearCheck=(r:StageRule):StageRule=>st.safe==='go'&&r.kind==='required'&&r.when!=='wait'&&r.anyOf.length===1
      &&routine.includes(r.anyOf[0]!)&&(r.fault.level==='serious'||r.fault.level==='dangerous')?{...r,fault:{...r.fault,level:'minor'}}:r;
    const missingRules:StageRule[]=routine.filter(n=>!alreadyRequired(n)).map(n=>({kind:'required',id:`all-round-${n}`,anyOf:[n],when:'go',
      fault:{level:'minor',heading:SAFETY,title:`No ${CHECK_NAME[n]} before moving off`,message:`Moving off takes every mirror and both blind spots: ${order}.`}}));
    // (The signal, where the model gives one, after the whole look round.)
    const signal=`signal-${c.turn}`;
    // (Drive is selected first, in the challenge's first stage; once is enough.)
    const first=st===c.stages[0];
    const model=[...(first?['drive']:[]),...routine,...(st.accepted[0]?.includes(signal)?[signal]:[]),decision];
    const driveFirst:StageRule={kind:'before',id:'drive-first',action:routine[0]!,needs:['drive'],scope:'challenge',
        fault:{level:'minor',heading:'Control - gears',title:'Drive not selected first',message:'Select Drive first, then look all round, then move off.'}};
    const driveRules:StageRule[]=[...(first?[driveFirst]:[]),
      {kind:'required',id:'drive',anyOf:['drive'],when:'go',scope:'challenge',
        fault:{level:'serious',heading:'Control - gears',title:'Not in Drive',message:'Select Drive before you move off: in Park the car cannot go.'}}];
    const next:Stage={...st,
      buttons:[...new Set([...(first?['drive']:[]),...routine,...st.buttons])],
      neutral:[...new Set([...st.neutral??[],...routine,'drive'])],
      rules:[...st.rules.map(clearCheck),...orderRules,...missingRules,...driveRules],
      accepted:[model],
      explain:st.explain};
    // (Earlier safe answers that still hold under the full routine are kept after the model answer.)
    const holds=(q:readonly string[])=>assessStage({id:c.id,stages:[next]},st.id,q).faults.every(f=>f.level==='feedback');
    return {...next,accepted:unique([model,...st.accepted.filter(holds)])};
  });
  return {...c,stages};
}

const CONTROLS=['handbrake','neutral'];

/** An automatic: pulled up, Park and the signal cancelled; no handbrake or neutral (moving off selects Drive). */
function automatic(c:ChallengeDef):ChallengeDef{
  if(!c.stages.some(st=>st.buttons.some(b=>CONTROLS.includes(b))))return {...c,place:inPark(c.place)};
  const unique=(seqs:readonly (readonly string[])[])=>[...new Map(seqs.map(q=>[q.join(),q])).values()];
  const swap=(seq:readonly string[])=>{
    const out:string[]=[];
    for(const a of seq){if(!CONTROLS.includes(a))out.push(a);else if(!out.includes('park'))out.push('park')}
    return out;
  };
  const mentions=(r:StageRule)=>('action' in r&&CONTROLS.includes(r.action))||('needs' in r&&r.needs.some(n=>CONTROLS.includes(n)))
    ||(r.kind==='required'&&r.anyOf.some(n=>CONTROLS.includes(n)));
  return {...c,place:inPark(c.place),stages:c.stages.map(st=>{
    if(!st.buttons.some(b=>CONTROLS.includes(b)))return st;
    const park:StageRule={kind:'required',id:'park',anyOf:['park'],fault:{level:'minor',heading:'Control - parking brake',title:'Not in Park',
      message:'Select Park once you have stopped at the kerb, so the car cannot roll.'}};
    return {...st,
      buttons:swap(st.buttons),
      ...(st.neutral?{neutral:st.neutral.filter(n=>!CONTROLS.includes(n))}:{}),
      rules:[park,...st.rules.filter(r=>!mentions(r))],
      accepted:unique(st.accepted.map(swap)),
      explain:st.explain.replace(/Handbrake on, neutral, and cancel the signal\./,'Select Park and cancel the signal.')};
  })};
}

/** "Handbrake on" in what a stopped picture says reads "in Park". */
function inPark<T>(place:T):T{
  if(!place)return place;
  return JSON.parse(JSON.stringify(place).replace(/, handbrake on\./g,', in Park.').replace(/handbrake on/gi,'in Park')) as T;
}
