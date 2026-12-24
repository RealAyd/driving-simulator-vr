import type {Seconds} from '../contracts';

/**
 * Fixed-step simulation clock. Movement and assessment advance in identical
 * steps regardless of frame rate; rendering interpolates with `alpha`. Up to a quarter of a second is caught up
 * per frame, so a struggling phone (down to 4 frames a second) still drives in real time, not slow motion.
 */
export class FixedStepClock{
  time:Seconds=0;
  private accumulator=0;
  private paused=false;

  constructor(readonly step:Seconds=1/60,readonly maxStepsPerFrame=15){
    if(!(step>0))throw new Error('Clock step must be positive');
  }

  /** Runs `onStep` for each whole step contained in `realDelta`. */
  advance(realDelta:Seconds,onStep:(dt:Seconds,time:Seconds)=>void):number{
    if(this.paused||!(realDelta>0))return 0;
    // A long hitch (tab switch, debugger) must not fast-forward the world.
    this.accumulator+=Math.min(realDelta,this.step*this.maxStepsPerFrame);
    let steps=0;
    // (A step that pauses the clock, as a question does, is the last: nobody moves on under the question.)
    while(!this.paused&&this.accumulator>=this.step&&steps<this.maxStepsPerFrame){
      this.accumulator-=this.step;
      this.time+=this.step;
      steps++;
      onStep(this.step,this.time);
    }
    if(this.paused)this.accumulator=0;
    return steps;
  }

  /** Fraction of a step between the previous and current state, 0..1. */
  get alpha():number{
    return Math.min(1,this.accumulator/this.step);
  }

  get isPaused():boolean{return this.paused}

  pause():void{this.paused=true}

  resume():void{this.paused=false}

  reset():void{
    this.time=0;
    this.accumulator=0;
  }
}
