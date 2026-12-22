import {speedIn,unitLabel,type SpeedUnits} from '../contracts';
import type {SessionState} from '../app/session';
import type {IndicatorState} from '../vehicle/indicators';

const $=<T extends HTMLElement>(id:string)=>{
  const el=document.getElementById(id);
  if(!el)throw new Error(`Missing #${id} in sim/index.html`);
  return el as T;
};

/** Sets an element's text only when it differs (a write, even of the same text, makes the browser lay the page out again). */
export function setText(el:HTMLElement,text:string):void{
  if(el.textContent!==text)el.textContent=text;
}

/** DOM overlays and HUD. Reads simulation state; never changes scoring. */
export class Hud{
  private readonly speed=$('hud-speed');
  private readonly left=$('ind-left');
  private readonly right=$('ind-right');
  private readonly fps=$('hud-fps');
  private readonly status=$('hud-status');

  showOnly(state:SessionState,error?:string|null):void{
    $('screen-loading').hidden=state!=='loading';
    $('screen-start').hidden=state!=='ready';
    $('screen-paused').hidden=state!=='paused';
    $('screen-error').hidden=state!=='error';
    $('screen-results').hidden=state!=='finished';
    $('hud').hidden=state!=='running'&&state!=='paused';
    if(state==='error')$('error-message').textContent=error??'Unknown error';
  }

  private readonly gear=$('hud-gear');

  /** What `update` last wrote (it runs every frame: the page is changed only when something shown changes). */
  private shown='';

  private units:SpeedUnits='mph';
  private readonly unit=$('hud-speedbox').querySelector<HTMLElement>('.unit');
  /** The speedometer's and the limit sign's unit (the place's country). */
  setUnits(units:SpeedUnits):void{
    if(units===this.units)return;
    this.units=units;this.shown='';
    if(this.unit)setText(this.unit,unitLabel(units));
  }

  update(speedMps:number,reverse:boolean,indicator:IndicatorState,lit:boolean,fps:number):void{
    const speed=Math.round(speedIn(this.units,Math.abs(speedMps))),rate=Math.round(fps);
    const key=`${speed}|${reverse}|${indicator}|${lit}|${rate}`;
    if(key===this.shown)return;
    this.shown=key;
    setText(this.speed,String(speed));
    setText(this.gear,reverse?'R':'D');
    // The signal buttons show the active state: amber while on, bright while lit.
    const l=this.left.parentElement!,r=this.right.parentElement!;
    l.classList.toggle('lit',indicator==='left'&&lit);
    r.classList.toggle('lit',indicator==='right'&&lit);
    l.classList.toggle('armed',indicator==='left');
    r.classList.toggle('armed',indicator==='right');
    l.setAttribute('aria-pressed',String(indicator==='left'));
    r.setAttribute('aria-pressed',String(indicator==='right'));
    setText(this.fps,`${rate} fps`);
  }

  private readonly limit=$('hud-limit');
  /** The speed limit sign beside the speed (hidden where none is known); it pulses when the car is over it. */
  /** `limit` is in the units set by `setUnits`. */
  setLimit(limit:number|null,speedMps:number):void{
    this.limit.hidden=limit===null;
    if(limit===null)return;
    const text=String(limit);
    if(this.limit.textContent!==text){this.limit.textContent=text;this.limit.setAttribute('aria-label',`Speed limit ${limit} ${unitLabel(this.units)}`)}
    // Over by more than 1 mph (or its km/h equivalent, 1.6).
    this.limit.classList.toggle('over',speedIn(this.units,Math.abs(speedMps))>limit+(this.units==='mph'?1:1.6));
  }

  setStatus(text:string):void{
    this.status.textContent=text;
  }

  private taskTimer=0;

  /** Shows the task briefly, then folds it away so it does not cover the mirrors. The Task button recalls it. */
  /** Something to act on at once, big in the middle of the screen for a moment (the emergency stop's STOP). */
  flash(text:string):void{
    const el=this.flashEl;
    el.textContent=text;el.hidden=false;
    el.classList.remove('flash-on');void el.offsetWidth;el.classList.add('flash-on');
    clearTimeout(this.flashTimer);
    this.flashTimer=window.setTimeout(()=>{el.hidden=true},1800);
  }
  private readonly flashEl=$('hud-flash');
  private flashTimer=0;

  setTask(text:string,show=true):void{
    $('hud-task').textContent=text;
    this.showTask(show);
  }

  toggleTask():void{
    this.showTask($('hud-task').hidden!==false);
  }

  private showTask(visible:boolean):void{
    $('hud-task').hidden=!visible;
    clearTimeout(this.taskTimer);
    if(visible)this.taskTimer=window.setTimeout(()=>{$('hud-task').hidden=true},7000);
  }
}
