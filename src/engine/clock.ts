import type {Seconds} from '../contracts';

/**
 * Fixed-step simulation clock. Movement and assessment advance in identical
 * steps regardless of frame rate; rendering interpolates with `alpha`. Up to a quarter of a second is caught up
 * per frame, so a struggling phone (down to 4 frames a second) still drives in real time, not slow motion.
 */
export class FixedStepClock{
  time:Seconds=0;
  private accumulator=0;
  /** What holds it still, each by its own name: a tour closed over a question leaves the question still. */
  private readonly holds=new Set<string>();

  constructor(readonly step:Seconds=1/60,readonly maxStepsPerFrame=15){
    if(!(step>0))throw new Error('Clock step must be positive');
  }

  /** How much of a frame's time is caught up (what is not is left out): what moves with the drive goes on by this. */
  caughtUp(realDelta:Seconds):Seconds{return Math.min(realDelta,this.step*this.maxStepsPerFrame)}

  /** Runs `onStep` for each whole step contained in `realDelta`. */
  advance(realDelta:Seconds,onStep:(dt:Seconds,time:Seconds)=>void):number{
    if(this.isPaused||!(realDelta>0))return 0;
    // A long hitch (tab switch, debugger) must not fast-forward the world.
    this.accumulator+=this.caughtUp(realDelta);
    let steps=0;
    // (A step that pauses the clock, as a question does, is the last: nobody moves on under the question.)
    while(!this.isPaused&&this.accumulator>=this.step&&steps<this.maxStepsPerFrame){
      this.accumulator-=this.step;
      this.time+=this.step;
      steps++;
      onStep(this.step,this.time);
    }
    if(this.isPaused)this.accumulator=0;
    return steps;
  }

  /** Fraction of a step between the previous and current state, 0..1. */
  get alpha():number{
    return Math.min(1,this.accumulator/this.step);
  }

  get isPaused():boolean{return this.holds.size>0}

  /** Held still, or let go of, for one reason: it runs once nothing holds it. */
  hold(why:string,on=true):void{if(on)this.holds.add(why);else this.holds.delete(why)}

  /** The drive itself paused, or going on. */
  pause():void{this.hold('drive')}

  resume():void{this.hold('drive',false)}

  reset():void{
    this.time=0;
    this.accumulator=0;
  }
}
