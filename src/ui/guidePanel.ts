import {GUIDE_UI,guideById,guideKey,guidesFor,type Guide,type GuideMode,type GuideUiKey} from '../guides/content';
import {DEMOS} from '../guides/demos';
import {GUIDE_VIEWS,type GuideStage,type GuideView} from '../guides/guideStage';

/**
 * "How to do it": the guides of a practice mode, and one guide step by step (Back, Next, Replay) beside its 3D
 * demonstration (guides/guideStage.ts). Every word shown comes from guides/content.ts: there is no text here.
 * The markup is #guide in sim/index.html.
 */
const $=<T extends HTMLElement>(id:string)=>{
  const el=document.getElementById(id);
  if(!el)throw new Error(`Missing #${id} in sim/index.html`);
  return el as T;
};
/**
 * The one place a guide's words reach the screen: a stable key (guides/content.ts guideKey) and its English. The
 * languages work puts its `t(key)` here; nothing else in this file names a string.
 */
const say=(_key:string,english:string):string=>english;
const ui=(k:GuideUiKey)=>say(guideKey.ui(k),GUIDE_UI[k]);
const VIEW_LABEL:Record<GuideView,GuideUiKey>={behind:'view-behind',above:'view-above',seat:'view-seat'};
const MODE_LABEL:Record<GuideMode,GuideUiKey>={scenarios:'mode-scenarios',mock:'mode-mock',guided:'mode-guided',free:'mode-free'};
/** What the place shows while the list of guides is open (a car on a road, seen from behind). */
const LIST_DEMO='mock-pass-rule';

export class GuidePanel{
  private readonly root=$('guide');
  private readonly sheet=$('guide-sheet');
  private readonly title=$('guide-title');
  private readonly list=$('guide-list');
  private readonly one=$('guide-one');
  private readonly steps=$('guide-steps');
  private readonly rules=$('guide-rules');
  private readonly count=$('guide-count');
  private readonly all=$<HTMLButtonElement>('guide-all');
  private readonly back=$<HTMLButtonElement>('guide-back');
  private readonly next=$<HTMLButtonElement>('guide-next');
  private readonly replay=$<HTMLButtonElement>('guide-replay');
  private readonly camera=$<HTMLButtonElement>('guide-camera');
  private readonly viewLabel=$('guide-view');
  private mode:GuideMode='free';
  private guide:Guide|null=null;
  private index=0;
  /** Replay: each step plays after the one before, to the end. */
  private running=false;
  private returnTo:HTMLElement|null=null;

  constructor(private readonly stage:GuideStage,private readonly hooks:{opened():void;closed():void}){
    for(const b of document.querySelectorAll<HTMLElement>('[data-guide-open]'))b.textContent=ui('open');
    $('guide-rules-title').textContent=ui('rules');
    this.all.textContent=ui('all');this.back.textContent=ui('back');this.next.textContent=ui('next');this.replay.textContent=ui('replay');
    const close=$('guide-close');
    close.setAttribute('aria-label',ui('close'));close.title=ui('close');
    this.camera.title=ui('camera');
    close.addEventListener('click',()=>this.close());
    this.all.addEventListener('click',()=>this.showList());
    this.back.addEventListener('click',()=>this.go(this.index-1,false));
    this.next.addEventListener('click',()=>this.go(this.index+1,true));
    this.replay.addEventListener('click',()=>{this.running=true;this.go(0,true)});
    this.camera.addEventListener('click',()=>this.setView(GUIDE_VIEWS[(GUIDE_VIEWS.indexOf(this.stage.view)+1)%GUIDE_VIEWS.length]!));
    this.stage.onDone=()=>{
      if(!this.running||!this.guide)return;
      if(this.index>=this.guide.steps.length-1)this.running=false;
      else this.go(this.index+1,true,true);
    };
    addEventListener('resize',()=>this.layout());
    if(typeof ResizeObserver==='function')new ResizeObserver(()=>this.layout()).observe(this.sheet);
    // (Before the page's own keys: Escape closes the guide rather than pausing or resuming the drive under it.)
    document.addEventListener('keydown',e=>{
      if(this.root.hidden)return;
      if(e.key==='Escape')this.close();
      else if(e.key==='ArrowRight'&&this.guide)this.go(this.index+1,true);
      else if(e.key==='ArrowLeft'&&this.guide)this.go(this.index-1,false);
      else if(e.key!=='Tab'&&e.key!=='Enter'&&e.key!==' ')e.stopPropagation();
      if(e.key==='Escape'||e.key.startsWith('Arrow')){e.preventDefault();e.stopPropagation()}
    },true);
  }

  get open(){return !this.root.hidden}

  /** Tells the stage which part of the screen the sheet leaves free: above it on a phone, beside it on a wide screen. */
  private layout():void{
    if(this.root.hidden)return;
    const r=this.sheet.getBoundingClientRect(),w=innerWidth||1,h=innerHeight||1;
    if(r.width<w*.9)this.stage.setRegion(0,0,r.left/w,1);else this.stage.setRegion(0,0,1,r.top/h);
  }

  /** Opens the guides of a mode: on one of them (a lesson's own), or on the list. */
  show(mode:GuideMode,guideId?:string):void{
    this.mode=mode;
    this.returnTo=document.activeElement instanceof HTMLElement?document.activeElement:null;
    this.root.hidden=false;
    document.body.classList.add('guide-open');
    this.hooks.opened();
    this.stage.view='behind';
    this.setView('behind');
    const guide=guideId?guideById(guideId):undefined;
    if(guide)this.showGuide(guide);else this.showList();
  }

  close():void{
    if(this.root.hidden)return;
    this.running=false;
    this.root.hidden=true;
    document.body.classList.remove('guide-open');
    this.stage.close();
    this.guide=null;
    this.hooks.closed();
    this.returnTo?.focus({preventScroll:true});
  }

  /** For the tests. */
  state(){return {...this.stage.state(),open:this.open,mode:this.mode,guide:this.guide?.id??null,step:this.index,steps:this.guide?.steps.length??0,replaying:this.running}}

  private showList():void{
    this.running=false;this.guide=null;this.index=0;
    this.root.dataset['pane']='list';
    this.title.textContent=ui(MODE_LABEL[this.mode]);
    this.list.hidden=false;this.one.hidden=true;this.all.hidden=true;
    this.list.replaceChildren(...guidesFor(this.mode).map(g=>{
      const b=document.createElement('button');
      b.type='button';b.dataset['guide']=g.id;b.textContent=say(guideKey.title(g.id),g.title);
      b.addEventListener('click',()=>this.showGuide(g));
      const li=document.createElement('li');li.append(b);
      return li;
    }));
    const demo=DEMOS[LIST_DEMO]!;
    this.stage.open(demo,guideById(LIST_DEMO)!.steps.map(s=>s.id));
    this.layout();
    this.list.querySelector('button')?.focus({preventScroll:true});
  }

  private showGuide(g:Guide):void{
    this.guide=g;
    this.root.dataset['pane']='guide';
    this.title.textContent=say(guideKey.title(g.id),g.title);
    this.list.hidden=true;this.one.hidden=false;this.all.hidden=false;
    this.steps.replaceChildren(...g.steps.map((s,i)=>{
      const b=document.createElement('button');
      b.type='button';b.dataset['step']=s.id;b.textContent=say(guideKey.step(g.id,s.id),s.text);
      b.addEventListener('click',()=>this.go(i,true));
      const li=document.createElement('li');li.append(b);
      return li;
    }));
    this.rules.replaceChildren(...g.rules.map(r=>{const li=document.createElement('li');li.dataset['rule']=r.id;li.textContent=say(guideKey.rule(g.id,r.id),r.text);return li}));
    this.stage.open(DEMOS[g.id]!,g.steps.map(s=>s.id));
    this.layout();
    this.running=false;
    this.go(0,true);
    this.next.focus({preventScroll:true});
  }

  /** Goes to a step (played, or shown as it ends), marking it in the list. */
  private go(index:number,play:boolean,auto=false):void{
    const g=this.guide;
    if(!g||index<0||index>=g.steps.length)return;
    if(!auto&&!(play&&index===0&&this.running))this.running=false;
    this.index=index;
    this.stage.show(index,play);
    [...this.steps.children].forEach((li,i)=>{
      li.classList.toggle('current',i===index);li.classList.toggle('done',i<index);
      if(i===index){li.setAttribute('aria-current','step');li.scrollIntoView({block:'nearest'})}else li.removeAttribute('aria-current');
    });
    this.count.textContent=ui('step-of').replace('{n}',String(index+1)).replace('{total}',String(g.steps.length));
    this.back.disabled=index===0;this.next.disabled=index===g.steps.length-1;
  }

  private setView(view:GuideView):void{
    this.stage.setView(view);
    this.viewLabel.textContent=ui(VIEW_LABEL[view]);
    this.camera.setAttribute('aria-label',`${ui('camera')}: ${ui(VIEW_LABEL[view])}`);
    this.camera.setAttribute('aria-pressed',String(view==='behind'));
    this.root.dataset['view']=view;
  }
}
