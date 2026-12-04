import {degToRad,type Radians} from '../contracts';

/**
 * The car's body moving on its springs, as the driver feels it: the nose dips under braking and lifts when pulling
 * away; the body leans out of a bend; and it settles back with a small rock when the car comes to rest.
 *
 * A damped spring for pitch and one for roll, driven by the car's acceleration along and across its way. Display only:
 * the camera moves; the head's direction (mirror and shoulder checks), driving and assessment do not.
 */
export interface BodyMotionTuning{
  /** Pitch per m/s² of acceleration along the way (radians): braking at 7.5 m/s² dips the view about 1.5°. */
  pitchPerAccel:number;
  /** Roll per m/s² of sideways acceleration: a firm bend (4.5 m/s²) leans the view about 2°. */
  rollPerAccel:number;
  /** Largest pitch and roll (radians). */
  maxPitch:Radians;
  maxRoll:Radians;
  /** Spring natural frequency (Hz) and damping ratio (below 1: a small rock before it settles). */
  frequency:number;
  damping:number;
}

export const CAR_BODY:Readonly<BodyMotionTuning>=Object.freeze({
  pitchPerAccel:degToRad(.2),
  rollPerAccel:degToRad(.45),
  maxPitch:degToRad(2.2),
  maxRoll:degToRad(2.5),
  frequency:1.6,
  damping:.55
});

/** Steps longer than this (a dropped frame, a pause) are split so the spring stays stable. */
const MAX_STEP=1/30;
/** More than any car does (m/s²): the car put somewhere new (Skip ahead, a new start), not driven there. */
const JUMP=15;
/** The speed unchanged this long (s): steady, not just between physics steps. */
const STILL=.05;

export class BodyMotion{
  /** Positive: the nose down (the view tips forward). */
  pitch:Radians=0;
  /** Positive: the body leaning to the right (the view rolls clockwise). */
  roll:Radians=0;
  private pitchRate=0;
  private rollRate=0;
  private lastSpeed:number|null=null;
  private lastHeading:number|null=null;
  /** The acceleration along the way, smoothed over a few frames (the speed is stepped at a fixed rate). */
  private along=0;
  private sinceChange=0;

  constructor(private readonly tuning:BodyMotionTuning=CAR_BODY){}

  /** Back to level and still (a new drive, the view taken off the car). */
  reset():void{
    this.pitch=this.roll=this.pitchRate=this.rollRate=this.along=this.sinceChange=0;
    this.lastSpeed=this.lastHeading=null;
  }

  /**
   * Moves the body on by `dt` seconds for the car now going at `speed` (m/s, negative reversing) on `heading`
   * (radians, clockwise from north).
   */
  update(dt:number,speed:number,heading:number):void{
    if(!(dt>0))return;
    // (The speed changes once a physics step, which on a fast screen is every other frame or less: measured over the
    // time since it last changed, not per frame.)
    this.sinceChange+=dt;
    let accel:number|null=null;
    if(this.lastSpeed===null){this.lastSpeed=speed;this.sinceChange=0}
    else if(speed!==this.lastSpeed){accel=(speed-this.lastSpeed)/this.sinceChange;this.lastSpeed=speed;this.sinceChange=0}
    else if(this.sinceChange>STILL)accel=0;
    let turn=this.lastHeading===null?0:heading-this.lastHeading;
    turn=Math.atan2(Math.sin(turn),Math.cos(turn));
    this.lastHeading=heading;
    // Across the way: speed × rate of turn, positive turning right (the body then leans left, out of the bend).
    let across=speed*turn/dt;
    if(Math.abs(across)>JUMP)across=0;
    // (Smoothed over a few steps.)
    if(accel!==null&&Math.abs(accel)<=JUMP)this.along+=(accel-this.along)*Math.min(1,dt*12);
    const t=this.tuning,clamp=(v:number,m:number)=>Math.max(-m,Math.min(m,v));
    // Braking (along < 0) dips the nose: pitch positive.
    const pitchGoal=clamp(-this.along*t.pitchPerAccel,t.maxPitch);
    const rollGoal=clamp(-across*t.rollPerAccel,t.maxRoll);
    const w=2*Math.PI*t.frequency,z=t.damping;
    for(let left=dt;left>0;left-=MAX_STEP){
      const h=Math.min(left,MAX_STEP);
      this.pitchRate+=(w*w*(pitchGoal-this.pitch)-2*z*w*this.pitchRate)*h;this.pitch+=this.pitchRate*h;
      this.rollRate+=(w*w*(rollGoal-this.roll)-2*z*w*this.rollRate)*h;this.roll+=this.rollRate*h;
    }
  }
}
