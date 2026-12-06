import type {Stage,StageRule} from './assess';
import type {ChallengeDef,DecisionRoute} from './route';

/** Shown at every stage of a challenge with a turn (the owner's rule): the learner always chooses among them. The
 * interior mirror too: before slowing down or giving way, it is the first check. */
export const TURN_BUTTONS=['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'] as const;

/** Stages where the car stands still to be secured (handbrake, neutral), not a decision about the turn. */
const SECURING=new Set(['stopped']);

/**
 * Each stage of a challenge with a turn shows both signals and all three mirrors, before its decision buttons. One
 * the stage's rules do not already mark: a mirror is harmless (neutral); the signal for the way the car is going is
 * harmless too (kept on); the other way is a serious fault (it misleads everyone round the car).
 */
export function withTurnButtons(route:DecisionRoute):DecisionRoute{
  return {...route,challenges:route.challenges.map(c=>c.turn?{...c,stages:signalFirst(c.stages,c.turn,MOVING_OFF.test(c.id)).map(st=>({...st,rules:st.rules.map(early)})).map(st=>SECURING.has(st.id)?st:turnStage(c,st,c.turn!))}:c)};
}

/**
 * The owner's rule, at every turn: the interior mirror, the door mirror on the side of the turn (the other one too is
 * fine), then the signal, and only then the looks and the decision. A challenge written with its signal at a later
 * stop (the footway, then the road's edge on the way out of a test centre) or after a look has it moved to the first
 * stop, after the mirrors. A signal given at a later stop instead is still accepted; one given before the mirrors is
 * a minor fault. (Challenges with no signal in their answer, as moving off or meeting traffic, stay as written; so do
 * those that already begin with the mirrors and the signal.)
 */
/** Moving off from the kerb: always signalled (the owner's rule), after the mirrors. */
const MOVING_OFF=/move-off$/;
/** Pulling up: a signal given before the place is chosen is talked through, not marked (the owner: what matters is the
 * mirrors before it). */
const early=(r:StageRule):StageRule=>r.id==='signal-junction'&&r.kind==='before'?{...r,fault:{...r.fault,level:'feedback'}}:r;

function signalFirst(stages:readonly Stage[],turn:'left'|'right',always=false):readonly Stage[]{
  const signal=`signal-${turn}`,routine=['mirror-interior',`mirror-${turn}`,signal];
  const first=stages[0];
  const asked=stages.some(st=>st.accepted[0]?.includes(signal));
  if(!first||!asked&&!always)return stages;
  const last=stages.at(-1)!;
  const starts=(seq:readonly string[])=>seq.filter(a=>routine.includes(a)).join()===routine.join()&&seq.indexOf(signal)<=3;
  if(first.accepted.every(starts))return stages;
  const unique=(seqs:readonly (readonly string[])[])=>[...new Map(seqs.map(q=>[q.join(),q])).values()];
  // (The answer shown is one that also looks the other way from the turn, where the stage has one.)
  const other=turn==='left'?'look-right':'look-left';
  const sorted=[...first.accepted].sort((a,b)=>+b.includes(other)-+a.includes(other));
  return stages.map(st=>{
    if(st===first){
      const ruled=st.rules.some(r=>r.kind==='before'&&r.action===signal);
      const rules:StageRule[]=ruled?[...st.rules]:[...st.rules,{kind:'before',id:'mirrors-before-signal',action:signal,needs:routine.slice(0,2),scope:'challenge',
        fault:{level:'minor',heading:'Use of mirrors - signalling',title:'Signal before the mirrors',message:`Check the interior mirror and the ${turn} mirror before you signal ${turn}.`}}];
      return {...st,rules:rules.map(late),neutral:(st.neutral??[]).filter(a=>!routine.includes(a)),
        buttons:st.buttons.includes(signal)?st.buttons:[...st.buttons,signal],
        explain:asked?st.explain:st.explain.replace(', then wait',`, signal ${turn}, then wait`),
        accepted:unique(sorted.map(q=>[...routine,...q.filter(a=>!routine.includes(a))]))};
    }
    // (Given again, or only now: harmless.)
    // (Never signalled, where the challenge's own rules do not ask for it: marked on going.)
    const must:StageRule[]=!asked&&st===last?[{kind:'required',id:'no-signal',anyOf:[signal],when:'go',scope:'challenge',
      fault:{level:'minor',heading:'Signals - necessary',title:'No signal to move off',message:`Signal ${turn} before you move off, after the mirrors, so those behind know.`}}]:[];
    return {...st,rules:[...st.rules.map(late),...must],neutral:[...new Set([...st.neutral??[],signal])],accepted:unique(st.accepted.map(q=>q.filter(a=>a!==signal)))};
  });
  /** The signal counts wherever in the challenge it was given. */
  function late(r:StageRule):StageRule{return r.kind==='required'&&r.anyOf.includes(signal)?{...r,scope:'challenge'}:r}
}

function turnStage(c:ChallengeDef,st:Stage,turn:'left'|'right'):Stage{
  const missing=TURN_BUTTONS.filter(b=>!st.buttons.includes(b));
  if(!missing.length)return st;
  // (Before the decision buttons: they stay last.)
  const decision=new Set([st.go,st.wait].filter(Boolean));
  const at=st.buttons.findIndex(b=>decision.has(b));
  const buttons=at<0?[...st.buttons,...missing]:[...st.buttons.slice(0,at),...missing,...st.buttons.slice(at)];
  const named=new Set([...st.neutral??[],...st.accepted.flat(),...st.rules.flatMap(r=>'action' in r?[r.action]:[])]);
  const wrong=turn==='left'?'signal-right':'signal-left';
  const neutral=[...st.neutral??[]],rules:StageRule[]=[...st.rules];
  for(const b of missing){
    if(named.has(b))continue;
    if(b===wrong)rules.push({kind:'distractor',id:`wrong-signal`,action:b,fault:{level:'serious',heading:'Signals - correctly',
      title:'Signal for the wrong way',message:`You are going ${turn}: a ${turn==='left'?'right':'left'} signal misleads everyone round you.`}});
    else neutral.push(b);
  }
  return {...st,buttons,neutral,rules};
}
