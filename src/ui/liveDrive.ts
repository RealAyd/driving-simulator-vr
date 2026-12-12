import type {Fault,StageVerdict} from '../decision/assess';
import {rightAnswer,type Commit,type CommitVerdict} from '../decision/commit';
import {appAnswer,LiveJudge,type LiveJunction,type LiveVerdict} from '../decision/live';
import type {PausedAt} from '../decision/runner';

const byId=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
/** The learner's choice on a Scenarios route's start sheet, kept for the next visit. */
const MODE_KEY='dp-decide-mode';
/** How long a toast stays (ms). */
const TOAST_MS=2600;
/** A decision this soon after its direction (seconds: leaving the test centre) waits until then, the scene still, so
 * there is time to check the mirrors and signal. */
const TIME_TO_ACT=4;

export type DecideMode='me'|'app';

export interface LiveDriveHooks{
  /** The simulated time now (seconds). */
  now():number;
  /** The car's indicator now, and switching it. */
  indicator():'left'|'right'|'off';
  setSignal(side:'left'|'right'|'off'):void;
  /** The lane and signal asked before this challenge's first decision, where it has one. */
  commitFor(at:PausedAt):Commit|null;
  commit(c:Commit,answer:ReturnType<typeof rightAnswer>):CommitVerdict|null;
  submit(sequence:readonly string[]):StageVerdict|null;
  continue():void;
}

/**
 * "App drives" on a Scenarios route: the car drives the route and takes each decision the right way, and the learner
 * presses Signal left, Mirrors and Signal right. Each junction is judged as the car gets there (decision/live.ts) and
 * shown as a short toast; a scenario's decisions are marked from the same presses by the scenario's own rules. The
 * faults found between scenarios are kept for the results as minor notes.
 */
export class LiveDrive{
  private judge:LiveJudge|null=null;
  /** Presses since the last scenario decision was answered (the next one is marked from them). */
  private since=0;
  private toastTimer=0;
  private pending=0;
  private saidAt=-Infinity;
  mode:DecideMode;

  constructor(private readonly hooks:LiveDriveHooks){
    let saved:string|null=null;
    try{saved=localStorage.getItem(MODE_KEY)}catch{/* this visit only */}
    this.mode=saved==='app'?'app':'me';
    for(const b of document.querySelectorAll<HTMLButtonElement>('[data-decide]'))b.addEventListener('click',()=>this.choose(b.dataset['decide']==='app'?'app':'me'));
    this.showMode();
    for(const b of document.querySelectorAll<HTMLButtonElement>('[data-live]'))b.addEventListener('click',()=>this.press(b.dataset['live']!));
  }

  get active():boolean{return !!this.judge}

  choose(mode:DecideMode):void{
    this.mode=mode;
    try{localStorage.setItem(MODE_KEY,mode)}catch{/* this visit only */}
    this.showMode();
  }
  private showMode():void{
    for(const b of document.querySelectorAll<HTMLButtonElement>('[data-decide]'))b.setAttribute('aria-pressed',String((b.dataset['decide']==='app')===(this.mode==='app')));
  }

  /** A route started (or one scenario practised) in App drives: the junctions on its way, those judged otherwise left out. */
  start(junctions:readonly LiveJunction[],skip:(s:number)=>boolean,from:number):void{
    this.judge=new LiveJudge(junctions,skip);
    this.judge.placedAt(from);
    this.since=0;
    document.body.classList.add('app-drives');
    this.showSignal();
  }
  stop():void{
    this.judge=null;clearTimeout(this.pending);
    document.body.classList.remove('app-drives');
    this.hideToast();
  }
  /** Skip ahead: the junctions passed are not judged. */
  placedAt(s:number):void{this.judge?.placedAt(s)}

  /** The examiner's direction was given. */
  said():void{this.saidAt=this.hooks.now()}

  /** The faults found between scenarios, for the results. */
  notes():Fault[]{return [...this.judge?.faults??[]]}

  private press(what:string):void{
    if(!this.judge)return;
    const time=this.hooks.now();
    if(what==='mirrors'){
      this.judge.press({time,kind:'mirrors'});
      const b=document.querySelector<HTMLElement>('[data-live="mirrors"]');
      b?.classList.remove('checked');void b?.offsetWidth;b?.classList.add('checked');
      return;
    }
    const side=what==='left'?'left':'right',on=this.hooks.indicator()===side?'off':side;
    this.judge.press({time,kind:'signal',side:on});
    this.hooks.setSignal(on);
    this.showSignal();
  }
  private showSignal():void{
    const on=this.hooks.indicator();
    for(const b of document.querySelectorAll<HTMLButtonElement>('[data-live="left"],[data-live="right"]'))b.setAttribute('aria-pressed',String(b.dataset['live']===on));
  }

  /** Each step: where the car is (path metres); the junction reached, if any, judged and shown. */
  update(s:number):void{
    if(!this.judge)return;
    const time=this.hooks.now();
    const said=this.judge.update(s,time);
    const v=said.find(x=>!x.good)??said[0];
    if(v)this.toast(v);
    // (Round the corner, or off the roundabout: the indicator cancels itself, as a car's does.)
    if(this.judge.cancels(s)&&this.hooks.indicator()!=='off'){this.hooks.setSignal('off');this.judge.press({time,kind:'signal',side:'off'})}
    this.showSignal();
  }

  /**
   * A scenario paused for a decision: answered for the learner, the right way, with the mirrors and signals they
   * pressed (the lane and signal question with the signal showing), marked as usual, and the drive goes on.
   */
  answer(at:PausedAt):void{
    clearTimeout(this.pending);
    // (After the runner has finished pausing: the answer plays on from it. The scene is still, so the wait is in real time.)
    const wait=Math.max(0,TIME_TO_ACT-(this.hooks.now()-this.saidAt))*1000;
    this.pending=window.setTimeout(()=>{
      if(!this.judge)return;
      const presses=this.judge.presses.slice(this.since);
      this.since=this.judge.presses.length;
      const shown:LiveVerdict[]=[];
      const c=at.challenge.stages[0]?.id===at.stage.id?this.hooks.commitFor(at):null;
      if(c){
        const on=this.hooks.indicator(),answer={lane:rightAnswer(c).lane,signal:on==='off'?'none' as const:on};
        const v=this.hooks.commit(c,answer);
        if(v)shown.push(commitToast(c,v));
      }
      const verdict=this.hooks.submit(appAnswer(at.stage,presses));
      const f=verdict?.faults.find(x=>x.level!=='feedback'),turn=at.challenge.turn;
      if(f)shown.unshift({text:faultToast(f.ruleId,f.title,turn),good:false,fault:null});
      else if(!shown.length&&turn&&presses.some(p=>p.kind==='signal'&&p.side===turn))shown.push({text:`Signalled ${turn} in good time.`,good:true,fault:null});
      const v=shown.find(x=>!x.good)??shown[0];
      if(v)this.toast(v);
      this.showSignal();
      this.hooks.continue();
    },wait);
  }

  private toast(v:LiveVerdict):void{
    const t=byId('live-toast');
    t.textContent=v.text;
    t.classList.toggle('good',v.good);t.classList.toggle('miss',!v.good);
    t.hidden=false;
    clearTimeout(this.toastTimer);
    this.toastTimer=window.setTimeout(()=>this.hideToast(),TOAST_MS);
  }
  private hideToast():void{clearTimeout(this.toastTimer);byId('live-toast').hidden=true}
}

/** The lane and signal question's answer as a toast (the signal showing as the car came to it). */
function commitToast(c:Commit,v:CommitVerdict):LiveVerdict{
  const right=rightAnswer(c).signal,where=c.kind==='roundabout'?'on the way in':'before the turn';
  if(v.signal)return {text:right==='none'?'Right not to signal here.':`Signalled ${right} in good time.`,good:true,fault:null};
  if(right==='none')return {text:'No signal needed here.',good:false,fault:null};
  return v.faults.some(f=>f.level==='serious')?{text:`Missed: that signal was the wrong way.`,good:false,fault:null}:{text:`Missed: signal ${right} ${where}.`,good:false,fault:null};
}
/** A scenario's fault as a toast. */
function faultToast(rule:string,title:string,turn:'left'|'right'|undefined):string{
  if(rule==='mirrors-before-signal')return 'Mirrors first, then signal.';
  if(/mirror/.test(rule))return 'Mirrors not checked before turning.';
  if(rule==='wrong-signal')return 'Missed: that signal was the wrong way.';
  if(rule==='no-signal'&&turn)return `Missed: signal ${turn} before moving off.`;
  return `${title}.`;
}
