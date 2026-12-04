import {localToWorld,type Bay,type Vec2,type Vec3} from '../contracts';
import {BAY_TURN,bayFrame,fromBay,toBay,type BayFit} from '../world/carPark';
import type {ViewTarget} from '../input/keyboard';

/**
 * The bay parks as an instructor teaches them: the reference points (where a line on the ground meets a point on the
 * car), and a model bay park driven by the sim itself (Watch), both pure: the drawing is world/bayReferenceMesh.ts,
 * the wiring app/main.ts.
 *
 * Reverse bay park: drive past the bay and stop as the door mirror on the bay's side meets the second line past it;
 * look all round; full lock towards the bay as the car creeps back; once the bay's lines look parallel in both door
 * mirrors, straighten; stop with the front just inside the ends of the lines.
 * Forward bay park: steer in as the door mirror meets the line before the bay; full lock; straighten as the lines
 * come parallel; stop short of the back line.
 */

/** Points on the car (car-local metres: x right, y up, z back; the door mirrors' glass, the middle of the front). */
export const CAR_POINTS={
  'left-mirror':{x:-1.01,y:1.03,z:-.86},
  'right-mirror':{x:1.01,y:1.03,z:-.86},
  front:{x:0,y:.55,z:-2.1}
} as const satisfies Record<string,Vec3>;
export type CarPoint=keyof typeof CAR_POINTS;

export type BayRefId='turn-line'|'stop-line'|'full-lock'|'parallel'|'stop';
export interface BayRef{
  id:BayRefId;
  /** Shown on screen (short; not spoken: there is no recording of it). */
  cue:string;
  /** Lines on the ground to mark (world, each from its end on the aisle). */
  marks:Array<[Vec2,Vec2]>;
  /** The point on the car the line lines up with (marked too), if any. */
  carPoint:CarPoint|null;
}

/** Lines past the bay's middle (bays side by side, each `width` across): `n` = 0 is its own side line. */
const linePast=(bay:Bay,n:number)=>bay.width/2+n*bay.width;
/** The reverse bay park's stopping line: the second line past the bay. The forward park's turning line: the line before the bay's near one. */
export const STOP_LINE=2,TURN_LINE=1;
/** The bay's lines look parallel (and the wheel comes straight) within this many degrees. */
export const PARALLEL_DEG=15;

interface CarAt{x:number;z:number;heading:number}

/** The side of the car the bay is on, driving along the aisle that way (+1: towards the bay's right). */
export const baySide=(along:1|-1):'left'|'right'=>along>0?'left':'right';

/** How far along the row (m, in the direction driven, from the bay's middle line) a point on the car is. */
export function pointPast(bay:Bay,along:1|-1,car:CarAt,point:CarPoint):number{
  const w=localToWorld({position:{x:car.x,y:0,z:car.z},heading:car.heading},CAR_POINTS[point]);
  return toBay(bayFrame(bay),w).v*along;
}

/**
 * The reference point for the moment: the bay park `kind`, its phase (Manoeuvre.phase), the bay, the way along the aisle
 * the car came, where the car is, and how it sits in the bay. Null: none (out of the bay, or done).
 */
export function bayReference(kind:'forward-bay'|'reverse-bay',phase:string,bay:Bay,along:1|-1,car:CarAt,fit:BayFit):BayRef|null{
  const f=bayFrame(bay),side=baySide(along),mirror:CarPoint=`${side}-mirror`;
  /** A side line `past` metres along the row from the bay's middle (u from the aisle end to `to`). */
  const line=(past:number,from=0,to=bay.depth):[Vec2,Vec2]=>[fromBay(f,from,past*along),fromBay(f,to,past*along)];
  const sides=(to=bay.depth)=>[line(-linePast(bay,0),0,to),line(linePast(bay,0),0,to)];
  const lock=`Full lock ${side}`;
  // (A line to meet with the mirror: from the car's way along the aisle (its mirror passes about 1 m inside it) to half
  // way into the bays, the rest of it under the cars parked there.)
  const sight=(past:number)=>line(past,-(BAY_TURN-1.1),bay.depth/2);
  if(kind==='reverse-bay'){
    if(phase==='approach')return {id:'stop-line',cue:'Stop as your mirror meets the line',marks:[sight(linePast(bay,STOP_LINE))],carPoint:mirror};
    if(phase!=='reverse')return null;
    if(fit.angle>PARALLEL_DEG)return {id:'full-lock',cue:lock,marks:[line(linePast(bay,0))],carPoint:null};
    if(fit.back>.6)return {id:'parallel',cue:'Lines parallel: straighten',marks:sides(),carPoint:null};
    return {id:'stop',cue:'Front inside the line ends: stop',marks:sides(.6),carPoint:'front'};
  }
  if(phase!=='in')return null;
  if(fit.angle>55&&pointPast(bay,along,car,mirror)<-linePast(bay,TURN_LINE))
    return {id:'turn-line',cue:'Steer in as your mirror meets the line',marks:[sight(-linePast(bay,TURN_LINE))],carPoint:mirror};
  if(fit.angle>PARALLEL_DEG)return {id:'full-lock',cue:lock,marks:[line(-linePast(bay,0))],carPoint:null};
  if(fit.back>1)return {id:'parallel',cue:'Lines parallel: straighten',marks:sides(),carPoint:null};
  const back:[Vec2,Vec2]=[fromBay(f,bay.depth,-bay.width/2),fromBay(f,bay.depth,bay.width/2)];
  return {id:'stop',cue:'Stop short of the back line',marks:[back],carPoint:'front'};
}

// ---- Watch: a model bay park ----

/**
 * How far (m, along the row) the bay-side door mirror is past the line it meets: reversing in, the line it stops at
 * (on the way past); driving in, the line it turns in at. Negative: short of it. Null: no such line now.
 */
export function mirrorToLine(kind:'forward-bay'|'reverse-bay',phase:string,bay:Bay,along:1|-1,car:CarAt):number|null{
  const past=()=>pointPast(bay,along,car,`${baySide(along)}-mirror`);
  if(kind==='reverse-bay')return phase==='approach'?past()-linePast(bay,STOP_LINE):null;
  return phase==='in'?past()+linePast(bay,TURN_LINE):null;
}

export interface DemoInput{
  kind:'forward-bay'|'reverse-bay';
  /** The manoeuvre's phase, and how the car sits in the bay (null before there is a bay). */
  phase:string;fit:BayFit|null;
  /** How far the bay-side door mirror is past its line (mirrorToLine; negative: short of it), or null. */
  mirrorPast:number|null;
  /** Signed speed (m/s), the gear, the simulation's clock (s), and whether a look is under way. */
  speed:number;gear:'drive'|'reverse';t:number;looking:boolean;
  /** Which side the bay is on. */
  side:'left'|'right';
}
export interface DemoOutput{
  throttle:number;brake:number;
  /** Select this gear now. */
  gear?:'drive'|'reverse';
  /** Look now: all round (the 360° check), or one view for a moment. */
  look?:'all-round'|ViewTarget;
  /** The model bay park is finished: hand over to the learner. */
  done?:boolean;
}

/** Speeds (m/s): along the aisle at a car park's 5 mph, a slow walk forwards near the line, slower back. */
const AISLE=2.2,CREEP=1.2,CREEP_BACK=.9;
/** Down to a creep this far (m) before the line. */
const SLOW_FROM=5;
/** Brake this far (m) before the reference line, at a creep (firmly): the car stops on it. */
export const STOP_LEAD=.4;
/** A glance over a shoulder this often (s) while reversing. */
const GLANCE_EVERY=2;

/**
 * The sim's own driver for a model bay park: the pedals, the gear and the looks (the steering is the assistance's,
 * as for a learner with assisted steering). Each change of direction: stop, wait a moment, select the gear, look all
 * round, then creep; glances over the shoulders while reversing; stops on the reference points.
 */
export class BayDemo{
  private phase='';
  private looked='';
  private stoppedAt=0;
  private glanceAt=-99;
  private glances=0;
  private mirrorChecked=false;
  private reversedOut=false;
  done=false;

  update(i:DemoInput):DemoOutput{
    const out:DemoOutput={throttle:0,brake:0};
    if(this.done)return {...out,brake:1,done:true};
    if(i.phase!==this.phase){this.phase=i.phase}
    const a=Math.abs(i.speed),fit=i.fit;
    if(i.kind==='reverse-bay'&&i.phase==='after'||i.kind==='forward-bay'&&this.reversedOut&&a<.05){this.done=true;return {...out,brake:1,done:true}}
    const want=i.phase==='reverse'||i.phase==='out'?'reverse':'drive';
    if(a>=.05)this.stoppedAt=i.t;
    const still=i.t-this.stoppedAt;
    // A change of direction: stop, a moment still, then the gear.
    if(i.gear!==want){out.brake=1;if(a<.05&&still>=.8){out.gear=want;this.stoppedAt=i.t}return out}
    // From a standstill: a look all round before the car moves (once each way).
    if(this.looked!==i.phase){
      out.brake=1;
      if(a<.05&&!i.looking&&still>=.4){this.looked=i.phase;out.look='all-round'}
      return out;
    }
    if(i.looking&&a<.05){out.brake=1;return out}
    const go=(stop:boolean,speed:number)=>{if(stop)out.brake=1;else if(a<speed)out.throttle=.6;else if(a>speed+.3)out.brake=.35};
    // Along the aisle at its pace, a creep from a few metres before the line.
    const pace=(i.mirrorPast??0)<-SLOW_FROM?AISLE:CREEP;
    switch(i.phase){
      case 'approach':go((i.mirrorPast??-99)>-STOP_LEAD,pace);break;
      case 'in':
        // The mirror on the bay's side once more, just before turning in.
        if(!this.mirrorChecked&&fit&&fit.inside>-4.5){this.mirrorChecked=true;out.look=`${i.side}-door`}
        go(!!fit&&fit.back<.45,fit&&fit.angle>60?pace:CREEP);break;
      case 'reverse':go(!!fit&&fit.back<.4,CREEP_BACK);break;
      case 'out':{
        const clear=!!fit&&fit.inside<-2.2;
        if(clear)this.reversedOut=true;
        go(clear,CREEP_BACK);break;
      }
      default:out.brake=1;
    }
    // Over a shoulder every couple of seconds while reversing, alternately.
    if(i.speed<-.2&&!i.looking&&!out.look&&i.t-this.glanceAt>GLANCE_EVERY){this.glanceAt=i.t;out.look=this.glances++%2?'right-shoulder':'left-shoulder'}
    return out;
  }
}
