/**
 * When to draw while no drive is running. Behind a menu or a loading card the street stands still, and drawing it again and again
 * keeps a phone hot (so slower once the drive begins) and a slow machine from answering a press. So a still picture is drawn when
 * the view of it has changed, and otherwise now and then (a texture or a house that has come since): some time apart, and for a small
 * share of the time however slow the machine. Pure: main.ts tells it the time and the view, and does the drawing.
 */
/** Now and then: at least this long (ms) after the drawing before, and this many times what that one took. */
const APART_MS=250,SHARE=9;
/** But never waited for longer than this (ms): one slow drawing (its shaders being made) must not keep the next away. */
const LONGEST_MS=3000;
/** After something was asked for, this many drawings come sooner, a smaller share apart: its textures and shaders arrive one by one. */
const FRESH=4,FRESH_SHARE=1;
/** At a question the street is held still, all but the lamps that flash and the water: that often (ms) is as good as every frame. */
const QUESTION_MS=100;
/** A changed picture is whole only after this many drawings: the mirrors and the shadows take turns, one a frame. */
const SETTLE=6;

export class StillPicture{
  private view='';
  /** When the last drawing began, and what it took (ms; the graphics chip's part too). */
  private began=-Infinity;private took=0;
  private drawing=false;private asked=true;private fresh=FRESH;private settling=0;

  /** Something in the picture has changed that the view does not tell (the weather, a place just built): drawn at the next frame. */
  ask():void{this.asked=true;this.fresh=FRESH}

  /**
   * Whether to draw at `now` (ms). `view`: all that says where the picture is seen from, and its size. `covered`: nobody can see it,
   * so a changed view waits its turn too. `question`: a drive held still for a question.
   */
  due(now:number,view:string,covered:boolean,question=false):boolean{
    if(this.asked)return true;
    if(question)return view!==this.view||this.settling>0||now-this.began>=QUESTION_MS;
    // (The one before still being drawn: another would only queue behind it.)
    if(this.drawing)return false;
    if(this.settling>0)return true;
    if(!covered&&view!==this.view)return true;
    return now-this.began>=Math.max(APART_MS,Math.min(LONGEST_MS,((this.fresh>0?FRESH_SHARE:SHARE)+1)*this.took));
  }

  /** A drawing begun at `now`; `done` says when it is finished. (Behind a card only what was asked for is made whole at once.) */
  drew(now:number,view:string,covered=false):void{
    this.settling=this.asked||view!==this.view&&!covered?SETTLE-1:Math.max(0,this.settling-1);
    this.began=now;this.view=view;if(!this.asked&&this.fresh>0)this.fresh--;this.asked=false;this.drawing=true;
  }
  done(now:number):void{if(this.drawing){this.drawing=false;this.took=now-this.began}}
}
