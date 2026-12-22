import type {StageVerdict} from '../decision/assess';
import {actionLabel} from '../decision/actions';
import type {PausedAt} from '../decision/runner';
import {expand,nextStep,onModel,type Step} from '../decision/steps';
import {gapLine,type JudgedGap} from '../decision/gap';
import {setBoth,t,tx,type Key} from '../i18n';
import {setBothText,txs} from '../i18n/text';
import {commitQuestion,rightAnswer,type Commit,type CommitAnswer,type CommitLane,type CommitSignal,type CommitVerdict} from '../decision/commit';

const byId=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
/** Remembered once the picture has been dragged during a decision. */
const DRAGGED='dp-decision-dragged';
const dragged=()=>{try{return localStorage.getItem(DRAGGED)==='1'}catch{return false}};
const level=(l:string)=>t(`level.${l}` as Key);

export interface DecisionPanelHooks{
  /** An observation button was pressed: show what it sees (the camera turns there for a moment). */
  look(action:string):void;
  /** The examiner's instruction said again. */
  replay(instruction:string):void;
  /** Marks the order chosen; null: no decision test is running any more (the panel is left over), nothing marked. */
  submit(sequence:readonly string[]):StageVerdict|null;
  /** The road user the decision just marked was about, and how far off it was (null: no one coming). */
  gap():JudgedGap|null;
  continue():void;
  /** The lane and signal for this challenge's junction, where it has one (asked before its first decision). */
  commitFor(at:PausedAt):Commit|null;
  /** The lane and signal chosen: marked (null: no test running); the signal goes on in the scene. */
  commit(commit:Commit,answer:CommitAnswer):CommitVerdict|null;
}

/**
 * The paused decision: the examiner's direction, where the car is, then one step at a time (src/decision/steps.ts):
 * "What first?", "What next?", "Your decision", each with a few choices. What is chosen shows as numbered steps (Undo
 * takes the last back); the last choice submits the order for marking and shows Continue. A mock test says only that
 * it was recorded (or that the examiner took control); practice ticks each choice and shows the marking and the right
 * decision there and then.
 */
export class DecisionPanel{
  private sequence:string[]=[];
  private at:PausedAt|null=null;
  private practice=false;
  /** The challenge whose lane and signal have been chosen (asked once, before its first decision). */
  private committed='';
  private asking:Commit|null=null;
  /** The lane and signal still to ask: once the mirrors are chosen (the owner's order: mirrors, then the plan). */
  private pending:Commit|null=null;
  /** The stage's signal, where the lane and signal question has answered it (not asked again as a step). */
  private skip:string[]=[];
  private lane:CommitLane|null=null;
  private signal:CommitSignal|null=null;

  constructor(private readonly hooks:DecisionPanelHooks){
    byId('decision-undo').addEventListener('click',()=>{if(this.flash||this.asking)return;this.undo();this.render()});
    byId('decision-continue').addEventListener('click',()=>{this.hide();this.hooks.continue()});
    // Hidden to see the whole road while paused; the tab on the left brings it back.
    byId('decision-replay').addEventListener('click',()=>{if(this.at)this.hooks.replay(this.at.challenge.instruction)});
    byId('decision-minimise').addEventListener('click',()=>this.minimise(true));
    byId('decision-expand').addEventListener('click',()=>this.minimise(false));
    for(const b of byId('decision-commit').querySelectorAll<HTMLButtonElement>('button[data-lane],button[data-signal]'))
      b.addEventListener('click',()=>{
        if(b.dataset['lane'])this.lane=b.dataset['lane'] as CommitLane;else this.signal=b.dataset['signal'] as CommitSignal;
        this.renderCommit();
      });
    byId('decision-commit-go').addEventListener('click',()=>this.commit());
  }

  /** The lane and signal being asked, or null. */
  get asked():Commit|null{return this.asking}

  get open(){return !byId('decision-panel').hidden||!byId('decision-expand').hidden}

  /** The challenge put away (the whole road in view) or brought back. */
  minimise(on:boolean):void{
    if(!this.at)return;
    byId('decision-panel').hidden=on;byId('decision-expand').hidden=!on;
    (on?byId('decision-expand'):byId('decision-minimise')).focus();
  }

  /** evidence: "Known test junction", where the challenge is at one. */
  show(at:PausedAt,practice:boolean,evidence:string|null=null):void{
    this.at=at;this.practice=practice;this.sequence=[];this.counts=[];
    const named=byId('decision-evidence');named.textContent=evidence?tx(evidence):'';named.hidden=!evidence;
    byId('decision-step').textContent=practice?t('decision.practice'):t('decision.scenarioOf',{n:at.index+1,of:at.of});
    // (The examiner speaks English, as on the test: the learner's language under it.)
    setBothText(byId('decision-instruction'),at.challenge.instruction,`“${at.challenge.instruction}”`);
    byId('decision-state').textContent=txs(at.place.state);
    byId('decision-after').hidden=true;byId('decision-choose').hidden=false;
    // At a junction's first decision: the lane and the signal, asked once the mirrors are chosen.
    const commit=this.committed===at.challenge.id?null:this.hooks.commitFor(at);
    this.pending=commit;this.asking=null;this.skip=[];this.lane=null;this.signal=null;
    this.renderCommit();
    // (On the right where what matters is on the left.)
    const right=at.place.panel==='right';
    byId('decision-panel').classList.toggle('dp-right',right);byId('decision-expand').classList.toggle('dp-right',right);
    // (The picture can be dragged to look round: shown until the first drag.)
    const hint=byId('decision-drag-hint');hint.classList.toggle('dp-right',right);hint.hidden=dragged();
    byId('decision-panel').hidden=false;byId('decision-expand').hidden=true;
    this.render();
  }

  /** The steps as asked: what has been chosen, and the signal the lane and signal question already answered. */
  private get picked():string[]{return [...this.sequence,...this.skip]}

  /** The lane and signal rows while they are asked; the stage's buttons once answered. */
  private renderCommit():void{
    const c=this.asking;
    byId('decision-commit').hidden=!c;byId('decision-choose').hidden=!!c;
    if(!c)return;
    const lanes=c.lanes>=2;
    byId('decision-commit-ask').textContent=tx(commitQuestion(c));
    byId('decision-lanes').hidden=!lanes;
    for(const b of byId('decision-commit').querySelectorAll<HTMLButtonElement>('button[data-lane],button[data-signal]'))
      b.setAttribute('aria-checked',String(b.dataset['lane']?b.dataset['lane']===this.lane:b.dataset['signal']===this.signal));
    const ready=this.signal!==null&&(!lanes||this.lane!==null);
    const go=byId<HTMLButtonElement>('decision-commit-go');
    go.disabled=!ready;
    go.textContent=t(ready?'decision.next':lanes?'decision.pickBoth':'decision.pickSignal');
  }

  private commit():void{
    const c=this.asking;
    if(!c||!this.at||this.signal===null)return;
    const answer:CommitAnswer={lane:c.lanes>=2?this.lane:null,signal:this.signal};
    // (Where the stage asks for a signal, the one chosen here is its signal: marked there, by the stage's rules, after
    // the mirrors, and not asked again. The question itself then marks only the lane.)
    const stageSignal=(this.at.stage.accepted[0]??[]).find(a=>a.startsWith('signal-')&&a!=='signal-off');
    const verdict=this.hooks.commit(c,stageSignal?{...answer,signal:rightAnswer(c).signal}:answer);
    if(stageSignal){
      this.skip=[stageSignal];
      const id=`signal-${answer.signal}`;
      if(answer.signal!=='none'&&!this.sequence.includes(id)){this.sequence.push(id);this.counts.push(1);this.hooks.look(id)}
    }
    this.committed=this.at.challenge.id;this.asking=null;
    if(verdict&&this.practice){
      // Practice teaches on the spot; a mock test keeps it for the results.
      const out=byId('decision-commit-result');
      out.textContent=txs(verdict.line);out.classList.toggle('wrong',verdict.faults.length>0);out.hidden=false;
    }
    this.renderCommit();
    if(this.at&&!nextStep(this.at.stage,this.picked)){this.submit();return}
    this.render();
    byId<HTMLButtonElement>('decision-buttons').querySelector('button')?.focus();
  }

  /** A new run: every junction's lane and signal asked again. */
  reset():void{this.committed='';this.hide()}

  hide():void{clearTimeout(this.flash);this.flash=0;clearTimeout(this.onward);this.onward=0;byId('decision-commit-result').hidden=true;byId('decision-panel').hidden=true;byId('decision-expand').hidden=true;byId('decision-drag-hint').hidden=true;this.at=null}

  /** The picture has been dragged: the hint is not shown again. */
  dragged():void{
    byId('decision-drag-hint').hidden=true;
    try{localStorage.setItem(DRAGGED,'1')}catch{/* not kept: shown again next time */}
  }

  /** The step being asked (null: none left, or nothing shown). */
  get step():Step|null{return this.at&&!this.asking&&byId('decision-after').hidden?nextStep(this.at.stage,this.picked):null}

  private flash=0;
  /** A mock test goes on by itself once a decision is recorded. */
  private onward=0;

  /** How many actions each choice recorded ("Look both ways" is two or three), for Undo. */
  private counts:number[]=[];

  private undo():void{
    const n=this.counts.pop()??1;
    this.sequence.splice(this.sequence.length-n,n);
  }

  private press(id:string):void{
    const at=this.at;
    if(!at||this.flash||!nextStep(at.stage,this.picked)?.options.includes(id))return;
    const right=onModel(at.stage,this.picked,id);
    const actions=expand(at.stage,this.picked,id);
    this.sequence.push(...actions);this.counts.push(actions.length);
    // (Both ways: the head turns to each in turn.)
    actions.forEach((a,i)=>i?setTimeout(()=>{if(this.at===at)this.hooks.look(a)},700*i):this.hooks.look(a));
    const then=()=>{this.flash=0;if(this.at!==at)return;if(nextStep(at.stage,this.picked))this.render();else this.submit()};
    // Practice: the choice ticked or crossed for a moment before the next step.
    if(!this.practice){then();return}
    const b=byId('decision-buttons').querySelector<HTMLButtonElement>(`[data-action="${id}"]`);
    b?.classList.add(right?'dp-ok':'dp-no');
    this.flash=window.setTimeout(then,450);
  }

  private render():void{
    const list=byId('decision-sequence');
    list.replaceChildren(...this.shown().map(a=>{const li=document.createElement('li');setBoth(li,this.label(a));return li}));
    list.hidden=this.sequence.length===0;
    byId<HTMLButtonElement>('decision-undo').hidden=this.sequence.length===0;
    const at=this.at,step=at?nextStep(at.stage,this.picked):null;
    if(!at||!step)return;
    // The lane and signal, once the mirrors are chosen.
    if(this.pending&&!step.target.startsWith('mirror-')){this.asking=this.pending;this.pending=null;this.renderCommit();return}
    byId('decision-ask').textContent=tx(step.ask);
    byId('decision-buttons').replaceChildren(...step.options.map(id=>{
      const b=document.createElement('button');
      b.type='button';b.dataset['action']=id;setBoth(b,this.label(id));
      if(id===at.stage.go||id===at.stage.wait)b.classList.add('decide');
      b.addEventListener('click',()=>this.press(id));
      return b;
    }));
  }

  /** What has been chosen, as listed: a look right and left together as "Look both ways". */
  private shown():string[]{
    const out:string[]=[];let i=0;
    for(const n of this.counts){const part=this.sequence.slice(i,i+n);out.push(part.length>0&&part.every(a=>a==='look-right'||a==='look-left')?'look-both':part[0]!);i+=n}
    return [...out,...this.sequence.slice(i)];
  }

  /** A button's words: the stage's own where it has them ("Stop" at a red light), else the action's. */
  private label(id:string):string{return this.at?.stage.labels?.[id]??actionLabel(id)}

  private submit():void{
    const verdict=this.hooks.submit(this.sequence);
    if(!verdict){this.hide();return}
    byId('decision-choose').hidden=true;
    byId('decision-after').hidden=false;
    const note=byId('decision-note'),feedback=byId('decision-feedback');
    feedback.replaceChildren();
    if(this.practice&&this.at){
      const marked=verdict.faults.filter(f=>f.level!=='feedback');
      note.textContent=marked.length===0?t('decision.wellJudged'):t(marked.length===1?'decision.faults.one':'decision.faults.many',{n:marked.length});
      for(const f of verdict.faults){
        const li=document.createElement('li');li.className=`sev-${f.level}`;
        const b=document.createElement('b');b.textContent=`${level(f.level)}: ${txs(f.title)}. `;
        li.append(b,txs(f.message));feedback.append(li);
      }
      const gap=this.hooks.gap();
      const right=document.createElement('li');right.className='right';right.textContent=txs([gap?gapLine(gap):'',this.at.stage.explain].filter(Boolean).join(' '));feedback.append(right);
    }else{
      note.textContent=t(verdict.intervened?'decision.intervened':'decision.recorded');
      // (A mock test goes straight on; practice waits while the marking is read.)
      const at=this.at;
      this.onward=window.setTimeout(()=>{this.onward=0;if(this.at===at&&at){this.hide();this.hooks.continue()}},verdict.intervened?2200:700);
    }
    byId('decision-continue').focus();
  }
}
