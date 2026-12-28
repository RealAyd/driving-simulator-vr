/**
 * The learner's car and everyday traffic holding each other up: how long that may last, and who is asked to make way, when. One rule
 * for the decision tests (decision/runner.ts, where the car drives itself) and for a free drive, a mock test and a lesson (traffic.ts).
 */

/** The longest the car is to stand held by background traffic (seconds): near it, the one just ahead turns off. */
export const JAM_AFTER=45;
/** Stood this long (seconds, backing up and all), the road user holding the car turns off as a last resort. */
export const RETIRE_AFTER=25;
/** The car this far on from where it stopped (metres) is on its way again; the next is asked this long after (seconds), and near the
 * end sooner. */
export const STOOD_BY=5,RETIRE_AGAIN=8,ASK_SOON=3;
/** The last of a long stand (seconds), when one in the way goes in the learner's sight after all. */
export const LAST_SECONDS=5;

export class Jam{
  /** How long the car has stood held by everyday traffic (seconds). */
  stood=0;
  /** How often another has been asked to make way or turn off since it stopped. */
  asked=0;
  /** The queue behind the learner has been asked in this stand. */
  private queue=false;
  /** Whoever was last asked to make way in this stand. */
  private last='';
  /** When the next is asked (seconds stood). */
  private askAt=RETIRE_AFTER;

  /** On its way again. */
  over():void{this.stood=0;this.asked=0;this.last='';this.queue=false;this.askAt=RETIRE_AFTER}

  /**
   * Who is to make way now, if it is time (null: not yet): the one at the head of the jam, which holds all the others (the one just
   * ahead, `held`, gone, the next is as stuck); and, near JAM_AFTER, the one just ahead after all.
   */
  next(held:string,headOf:(id:string)=>string,queued:(id:string)=>boolean=()=>false):string|null{
    if(this.stood<=this.askAt)return null;
    this.asked++;
    // (Sooner, in time to be asked twice before then, with the head asked already and still there: in the learner's sight one
    // first makes way, and is only gone the second time. Asked once by then, the car stood 49 s.)
    // (The queue behind the learner once only, then the one ahead: on a busy road others roll up into it as soon as it is gone, each waited
    // for in its turn. Stafford 1, 41 s for 34.)
    const head=headOf(held),again=queued(head),who=this.stood>JAM_AFTER-(head===this.last?2:1)*RETIRE_AGAIN||again&&this.queue?held:head;
    this.last=who;this.queue||=again;
    // (That one again soon: there is no time left for another round. Garretts Green 1, 48.8 s, each head in turn asked first.)
    this.askAt=this.stood+(this.stood>JAM_AFTER-RETIRE_AGAIN?ASK_SOON:RETIRE_AGAIN);
    return who;
  }
}
/** Whether one in the way may go in the learner's sight, stood so long (seconds). */
export const lastSeconds=(stood:number):boolean=>stood>JAM_AFTER-LAST_SECONDS;

/** Whoever holds the one that holds this one, and so on: the head of a jam. (Two or more in a ring: the last of them.) `why`: what
 * each is waiting for; undefined: nobody about. `queued`: whether one stands behind the learner. Where it all comes back to the learner
 * by the queue behind them, it is the one waited for in that queue, not the first of it, who cannot go before the learner does: asked
 * first, that one lost 8 s of the time there is, the learner stood 47 s (Gosforth 1, Winchester 1). */
export function headOf(id:string,why:(id:string)=>string|undefined,queued:(id:string)=>boolean=()=>false):string{
  const met=new Set([id]);let wanted=id;
  for(;;){
    const next=/^(?:behind|crossing|blocked by|facing|waiting for|letting|backing for) (\S+)/.exec(why(id)??'')?.[1];
    if(!next||met.has(next)||why(next)===undefined)return queued(id)&&queued(wanted)&&/^learner/.test(why(id)??'')?wanted:id;
    if(!why(id)!.startsWith('behind '))wanted=next;
    met.add(id=next);
  }
}
