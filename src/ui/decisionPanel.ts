import type {StageVerdict} from '../decision/assess';
import {actionLabel} from '../decision/actions';
import type {PausedAt} from '../decision/runner';
import {gapLine,type JudgedGap} from '../decision/gap';
import {commitQuestion,type Commit,type CommitAnswer,type CommitLane,type CommitSignal,type CommitVerdict} from '../decision/commit';

const byId=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
/** Remembered once the picture has been dragged during a decision. */
const DRAGGED='dp-decision-dragged';
const dragged=()=>{try{return localStorage.getItem(DRAGGED)==='1'}catch{return false}};
const LEVEL:Record<string,string>={minor:'Minor',serious:'Serious',dangerous:'Dangerous',feedback:'Note'};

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
 * The paused decision: the examiner's direction, where the car is, the buttons for this situation; the order chosen
 * shows as numbered steps (Undo takes the last back). Done asks "Finished your observations?": No goes back to the
 * buttons, Yes submits the order for marking and shows Continue. A mock test says only that it was recorded (or that
 * the examiner took control); practice shows the marking and the right decision there and then.
 */
export class DecisionPanel{
  private sequence:string[]=[];
  private at:PausedAt|null=null;
  private practice=false;
  /** The challenge whose lane and signal have been chosen (asked once, before its first decision). */
  private committed='';
  private asking:Commit|null=null;
  private lane:CommitLane|null=null;
  private signal:CommitSignal|null=null;

  constructor(private readonly hooks:DecisionPanelHooks){
    byId('decision-undo').addEventListener('click',()=>{this.sequence.pop();this.render()});
    byId('decision-done').addEventListener('click',()=>this.confirming(true));
    byId('decision-no').addEventListener('click',()=>this.confirming(false));
    byId('decision-yes').addEventListener('click',()=>this.submit());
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

  show(at:PausedAt,practice:boolean):void{
    this.at=at;this.practice=practice;this.sequence=[];
    byId('decision-step').textContent=practice?'Practice':`Scenario ${at.index+1} of ${at.of}`;
    byId('decision-instruction').textContent=`“${at.challenge.instruction}”`;
    byId('decision-state').textContent=at.place.state;
    byId('decision-confirm').hidden=true;byId('decision-after').hidden=true;byId('decision-choose').hidden=false;
    // Before the first decision at a junction: the lane and the signal, committed to first.
    const commit=this.committed===at.challenge.id?null:this.hooks.commitFor(at);
    this.asking=commit;this.lane=null;this.signal=null;
    const buttons=byId('decision-buttons');
    // (The decision, giving way or going, comes last: the checks and actions are chosen first.)
    const decide=(id:string)=>id===at.stage.go||id===at.stage.wait;
    buttons.replaceChildren(...[...at.stage.buttons.filter(id=>!decide(id)),...at.stage.buttons.filter(decide)].map(id=>{
      const b=document.createElement('button');
      b.type='button';b.dataset['action']=id;b.textContent=actionLabel(id);
      if(id===at.stage.go||id===at.stage.wait)b.classList.add('decide');
      b.addEventListener('click',()=>this.press(id));
      return b;
    }));
    // (On the right where what matters is on the left.)
    const right=at.place.panel==='right';
    byId('decision-panel').classList.toggle('dp-right',right);byId('decision-expand').classList.toggle('dp-right',right);
    // (The picture can be dragged to look round: shown until the first drag.)
    const hint=byId('decision-drag-hint');hint.classList.toggle('dp-right',right);hint.hidden=dragged();
    byId('decision-panel').hidden=false;byId('decision-expand').hidden=true;
    this.renderCommit();
    this.render();
  }

  /** The lane and signal rows while they are asked; the stage's buttons once answered. */
  private renderCommit():void{
    const c=this.asking;
    byId('decision-commit').hidden=!c;byId('decision-choose').hidden=!!c;
    if(!c)return;
    const lanes=c.lanes>=2;
    byId('decision-commit-ask').textContent=commitQuestion(c);
    byId('decision-lanes').hidden=!lanes;
    for(const b of byId('decision-commit').querySelectorAll<HTMLButtonElement>('button[data-lane],button[data-signal]'))
      b.setAttribute('aria-checked',String(b.dataset['lane']?b.dataset['lane']===this.lane:b.dataset['signal']===this.signal));
    const ready=this.signal!==null&&(!lanes||this.lane!==null);
    const go=byId<HTMLButtonElement>('decision-commit-go');
    go.disabled=!ready;
    go.textContent=ready?'Next':lanes?'Pick a lane and a signal':'Pick a signal';
  }

  private commit():void{
    const c=this.asking;
    if(!c||!this.at||this.signal===null)return;
    const answer:CommitAnswer={lane:c.lanes>=2?this.lane:null,signal:this.signal};
    const verdict=this.hooks.commit(c,answer);
    this.committed=this.at.challenge.id;this.asking=null;
    if(verdict&&this.practice){
      // Practice teaches on the spot; a mock test keeps it for the results.
      const out=byId('decision-commit-result');
      out.textContent=verdict.line;out.classList.toggle('wrong',verdict.faults.length>0);out.hidden=false;
    }
    this.renderCommit();
    byId<HTMLButtonElement>('decision-buttons').querySelector('button')?.focus();
  }

  /** A new run: every junction's lane and signal asked again. */
  reset():void{this.committed='';this.hide()}

  hide():void{byId('decision-commit-result').hidden=true;byId('decision-panel').hidden=true;byId('decision-expand').hidden=true;byId('decision-drag-hint').hidden=true;this.at=null}

  /** The picture has been dragged: the hint is not shown again. */
  dragged():void{
    byId('decision-drag-hint').hidden=true;
    try{localStorage.setItem(DRAGGED,'1')}catch{/* not kept: shown again next time */}
  }

  private decided(){const st=this.at?.stage;return !!st&&this.sequence.some(a=>a===st.go||a===st.wait)}

  private press(id:string):void{
    if(!this.at||this.decided()||!byId('decision-confirm').hidden)return;
    // (Pressing the same observation twice in a row adds nothing.)
    if(this.sequence.at(-1)!==id)this.sequence.push(id);
    this.hooks.look(id);
    this.render();
  }

  private render():void{
    const list=byId('decision-sequence');
    list.replaceChildren(...this.sequence.map(a=>{const li=document.createElement('li');li.textContent=actionLabel(a);return li}));
    list.hidden=this.sequence.length===0;
    const locked=this.decided();
    for(const b of byId('decision-buttons').querySelectorAll<HTMLButtonElement>('button'))b.disabled=locked;
    byId<HTMLButtonElement>('decision-undo').disabled=this.sequence.length===0;
  }

  private confirming(on:boolean):void{
    byId('decision-confirm').hidden=!on;byId('decision-choose').hidden=on;
    if(on)byId('decision-yes').focus();
  }

  private submit():void{
    const verdict=this.hooks.submit(this.sequence);
    if(!verdict){this.hide();return}
    byId('decision-confirm').hidden=true;
    byId('decision-after').hidden=false;
    const note=byId('decision-note'),feedback=byId('decision-feedback');
    feedback.replaceChildren();
    if(this.practice&&this.at){
      const marked=verdict.faults.filter(f=>f.level!=='feedback');
      note.textContent=marked.length===0?'Well judged.':`${marked.length} fault${marked.length===1?'':'s'}.`;
      for(const f of verdict.faults){
        const li=document.createElement('li');li.className=`sev-${f.level}`;
        const b=document.createElement('b');b.textContent=`${LEVEL[f.level]}: ${f.title}. `;
        li.append(b,f.message);feedback.append(li);
      }
      const gap=this.hooks.gap();
      const right=document.createElement('li');right.className='right';right.textContent=[gap?gapLine(gap):'',this.at.stage.explain].filter(Boolean).join(' ');feedback.append(right);
    }else note.textContent=verdict.intervened?'The examiner took control and stopped the car.':'Recorded.';
    byId('decision-continue').focus();
  }
}
