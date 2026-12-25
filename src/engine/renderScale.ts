/**
 * Picture sharpness on phones: the scene is drawn at fewer pixels than the screen has (a Babylon hardware scaling
 * level above 1) to keep the frame rate up, which looks blurry on a sharp phone screen. This starts at the
 * profile's level and steps to a sharper one while the phone keeps up (a steady frame rate near 60), and back
 * when it struggles (never coarser than a given coarsest level, by default where it started). A level that could not
 * be kept up is not tried again for a minute (two the second time, then four), so it does not keep switching: each
 * try that fails costs a few seconds at a halved frame rate. With a frame cap (`cap`), the thresholds are that share of 60. Pure: main.ts feeds it the frame rate and applies the level.
 */
/** Device pixels per drawn pixel, coarsest first (1: every pixel the screen has). */
export const SCALE_LEVELS=[3,2.5,2,1.5,1.25,1] as const;
/** Sharper than where it started, a little under 60 (not just a halved rate) is reason enough to step back: the
 * extra sharpness is only worth having at a full frame rate. */
const SLOW_WHEN_SHARPER=52;
const SLOW=42,FAST=56,SLOW_FOR=3,FAST_FOR=6,RETRY_AFTER=60;

export class AdaptiveScale{
  private index:number;
  private slowFor=0;
  private fastFor=0;
  /** When each level was last given up on (seconds), and how many times. */
  private failed=new Map<number,{at:number;times:number}>();
  private time=0;
  private readonly floor:number;
  private readonly start:number;
  private readonly slowFps:number;
  /** The thresholds as a share of 60 fps: a phone capped at 30 keeps up at 30. */
  private readonly k:number;
  /** `coarsest`: the coarsest level it may step back to (by default where it starts); `slowFps`: below this frame
   * rate for a few seconds, it steps back (a headset keeps sharpness down to a lower rate: its text must be read). */
  constructor(start:number,coarsest=start,options:{slowFps?:number;cap?:number}={}){
    this.k=(options.cap||60)/60;
    this.slowFps=(options.slowFps??SLOW)*this.k;
    const at=(level:number)=>{const i=SCALE_LEVELS.findIndex(l=>l<=level);return i<0?SCALE_LEVELS.length-1:i};
    this.index=at(start);
    this.start=this.index;
    this.floor=Math.min(this.index,at(coarsest));
  }
  get level():number{return SCALE_LEVELS[this.index]!}
  /** Goes on from this level, found while loading (settleLevel): it still steps back should the phone struggle there. */
  settle(level:number):void{const i=SCALE_LEVELS.findIndex(l=>l<=level);if(i>=0){this.index=Math.max(this.floor,i);this.slowFor=0;this.fastFor=0}}
  /** The frame rate over the last `dt` seconds; returns the new level when it changes. */
  update(dt:number,fps:number):number|null{
    this.time+=dt;
    const slow=this.index>this.start?Math.max(this.slowFps,SLOW_WHEN_SHARPER*this.k):this.slowFps;
    this.slowFor=fps<slow?this.slowFor+dt:0;
    this.fastFor=fps>FAST*this.k?this.fastFor+dt:0;
    if(this.slowFor>=SLOW_FOR&&this.index>this.floor){
      this.failed.set(this.index,{at:this.time,times:(this.failed.get(this.index)?.times??0)+1});
      this.index--;this.slowFor=0;this.fastFor=0;
      return this.level;
    }
    const finer=this.index+1;
    const gaveUp=this.failed.get(finer);
    if(this.fastFor>=FAST_FOR&&finer<SCALE_LEVELS.length&&(!gaveUp||this.time-gaveUp.at>RETRY_AFTER*2**(gaveUp.times-1))){
      this.index=finer;this.slowFor=0;this.fastFor=0;
      return this.level;
    }
    return null;
  }
}

/**
 * The sharpest level a frame can be drawn at within `budgetMs`, going finer from `start` while it can: found behind the loading
 * screen, so a drive opens as sharp as it will be rather than sharpening a step every few seconds under way. `cost`: what a
 * frame costs at a level (ms). A phone too slow at the start's level is not asked for more.
 */
export async function settleLevel(start:number,cost:(level:number)=>Promise<number>,budgetMs:number):Promise<number>{
  let held=start;
  for(const level of SCALE_LEVELS)if(level<=start){
    if(await cost(level)>budgetMs)break;
    held=level;
  }
  return held;
}
