import {headingFromDirection,type EventSink,type PassingVehicleActorDef,type Pose,type Seconds,type SimModule,type Vec2} from '../contracts';
import {pointToBox} from '../world/collisions';
import type {StepOut} from './stepOut';
import {GOES} from '../world/peopleWith/things';

export const BODY_SIZE={car:{halfWidth:.9,halfLength:2.15},cyclist:{halfWidth:.3,halfLength:.9},pedestrian:{halfWidth:.3,halfLength:.3},motorbike:{halfWidth:.5,halfLength:1.05},bus:{halfWidth:1.275,halfLength:5.75}} as const;

/** The learner's car as other road users see it. */
export interface LearnerFootprint{pose:Pose;halfWidth:number;halfLength:number;
  /** Its speed (m/s), for a road user following it. */
  speed?:number}

/** Gap kept behind the learner's car when this road user has to stop for it. */
const STOP_GAP=3;
/** Braking firmer than this counts as an avoiding response the learner caused (m/s²). */
export const AVOIDING_DECEL=1.5;
const ACCELERATION={car:2.5,cyclist:1.2,pedestrian:1.5,motorbike:2.5,bus:.9};
/** A car signals for a turn on its path from this far before it (metres). */
const SIGNAL_AHEAD=35;
/** A turn of more than this in all (radians, 35 degrees) is signalled for. */
const SIGNAL_TURN=.6;
/** Turning faster than this (radians in 6 m: a curve tighter than about 40 m radius) is turning, not a bend. */
const TURNING=.15;
/** Turning stretches this close (metres) are one manoeuvre (round a mini-roundabout's disc). */
const WEAVE_GAP=6;
const MAX_DECEL={car:7.5,cyclist:4.5,pedestrian:3,motorbike:6.5,bus:3.5};
/** Braking for red lights (m/s²): steady, as a driver does. */
const LIGHTS_DECEL=2.5;

/** Someone on foot waits this far short of the kerb (metres), and stops for it from this near (a step or two). */
const AT_KERB=.3,TO_KERB=.7;
/** Turning to face the road (radians a second). */
const TURNS=3;

/** From the middle of a vehicle to each of its axles (metres). */
const AXLE={car:1.3,cyclist:.5};
/**
 * Drives a fixed lane path (an overtaking car, a cyclist). If it yields to the
 * learner, it brakes when the learner's car is in its path ahead and follows
 * or waits behind it, and reports the braking as evidence. It never steers
 * round the learner.
 */
export class PassingVehicle implements SimModule{
  readonly id:string;
  pose:Pose;
  speed:number;
  private s=0;
  private waited=0;
  private delay:number;
  private cruise:number;
  private braking=false;
  private harsh=false;
  /** Under way since its start (its speed set once as it moves off). */
  private moving=false;
  private readonly lengths:number[];
  /** Its signal along its path, a metre at a time (cars only). */
  private readonly signalPlan:ReadonlyArray<'left'|'right'|'off'>;
  /** Follows the learner's car when it is ahead on the path (keeping a gap of about a second), rather than only
   * braking for it: a car behind it on a decision route. Set by the app; not part of the scenario file. */
  followsLearner=false;
  /** So does any road user of a decision once its moment is over, while the learner's car is in front (set by the runner). */
  behindLearner=false;
  /** Drawn (and solid) while waiting to start, not only once moving: a car waiting at a junction. Set by the app. */
  shownWaiting=false;
  /** Its speed held to at most this now (m/s), or null: a decision test paces a road user to meet the learner's car
   * at the moment depicted. Set by the runner. */
  pace:number|null=null;
  /** Traffic lights' stop lines (each with the heading of the traffic it stops, and its light now): a car or cyclist
   * stops short of one at red (or red and amber), and at amber unless too close to stop. Set by the app. */
  signals:(()=>ReadonlyArray<{lane:{x:number;z:number};heading:number;state:string}>)|null=null;
  /** Other traffic on the roads (background cars): followed when on its path ahead, keeping a gap. Set by the app. */
  traffic:(()=>ReadonlyArray<LearnerFootprint>)|null=null;

  constructor(
    readonly def:PassingVehicleActorDef,
    private readonly learner:(()=>LearnerFootprint)|null=null,
    private readonly events:EventSink|null=null
  ){
    this.id=def.id;
    this.delay=def.delaySeconds;
    this.cruise=def.speed;
    this.speed=def.speed;
    let total=0;
    this.lengths=def.path.map((p,i)=>{
      if(i>0)total+=Math.hypot(p.x-def.path[i-1]!.x,p.z-def.path[i-1]!.z);
      return total;
    });
    this.pose=this.sample(0);
    this.signalPlan=def.body==='car'?this.planSignals():[];
  }

  /**
   * Where it signals: for each turn on its path (a stretch turning one way, more than SIGNAL_TURN in all), from
   * SIGNAL_AHEAD before it until it has turned, the turn before taking precedence where they overlap (two
   * mini-roundabouts, one after the other: the first turn, then the second). A bend in the road is not a turn. Where
   * the scenario says (round a roundabout), as it says.
   */
  private planSignals():Array<'left'|'right'|'off'>{
    const n=Math.floor(this.length)+1,heading=(s:number)=>this.onPath(Math.max(0,Math.min(this.length,s))).heading;
    const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
    // Turning this way now: its heading 3 m on against 3 m back.
    const rate=Array.from({length:n},(_,s)=>{const r=wrap(heading(s+3)-heading(s-3));return Math.abs(r)<TURNING?0:Math.sign(r)});
    const plan:Array<'left'|'right'|'off'>=Array.from({length:n},()=>'off');
    // Stretches turning one way (the same way on after a straight metre or three: still the same stretch).
    const stretches:Array<{a:number;b:number}>=[];
    for(let a=0;a<n;){
      if(rate[a]===0){a++;continue}
      let b=a;
      for(let k=a+1;k<n&&(rate[k]===rate[a]||(rate[k]===0&&k-b<=3));k++)if(rate[k]===rate[a])b=k;
      stretches.push({a,b});
      a=b+1;
    }
    // Stretches close together are one manoeuvre, signalled for its turn in all: round a mini-roundabout's disc, a right
    // turn first swings left, and going ahead swings left, right and left again (no turn, no signal).
    let taken=-1;
    for(let i=0;i<stretches.length;){
      let j=i;
      while(j+1<stretches.length&&stretches[j+1]!.a-stretches[j]!.b<=WEAVE_GAP)j++;
      const a=stretches[i]!.a,b=stretches[j]!.b,turn=wrap(heading(b+3)-heading(a-3));
      if(Math.abs(turn)>SIGNAL_TURN){
        const side=turn>0?'right':'left';
        for(let s=Math.max(0,a-SIGNAL_AHEAD,taken+1);s<=b;s++)plan[s]=side;
        taken=b;
      }
      i=j+1;
    }
    for(const g of this.def.signals??[]){
      const from=Math.floor(this.along(g.from)),to=Math.ceil(this.along(g.to));
      for(let s=Math.max(0,from);s<=Math.min(n-1,to);s++)plan[s]=g.side;
    }
    return plan;
  }

  /** How far along its path (metres) a point is: where the path comes nearest it. */
  private along(p:{x:number;z:number}):number{
    let best=Infinity,at=0;
    for(let i=1;i<this.def.path.length;i++){
      const a=this.def.path[i-1]!,b=this.def.path[i]!,dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1;
      const k=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l2));
      const d=Math.hypot(a.x+dx*k-p.x,a.z+dz*k-p.z);
      if(d<best){best=d;at=this.lengths[i-1]!+k*Math.sqrt(l2)}
    }
    return at;
  }

  /** Which way it is signalling now (a car on its way, or waiting to go). */
  get indicating():'left'|'right'|'off'{
    if(!this.present||(this.def.repeat?false:this.s>=this.length))return 'off';
    return this.signalPlan[Math.min(this.signalPlan.length-1,Math.round(this.s))]??'off';
  }

  get length():number{return this.lengths[this.lengths.length-1]!}

  get size(){return BODY_SIZE[this.def.body]}

  /** Name used in feedback. */
  get name():string{return this.def.name??this.def.id.replace(/-/g,' ')}

  /** Metres driven along its path. */
  get travelled():number{return this.s}
  /** Metres walked in all, on along the pavement too. */
  get walked():number{return this.s+this.on}

  /** The path it drives. */
  get path(){return this.def.path}

  /** True once it has started moving (after its delay). */
  get started():boolean{return this.waited>=this.delay}

  /** Gone once at the end of its path (turned off, out of the way of the traffic behind), rather than left standing
   * there. Set by the app. */
  goneAtEnd=false;

  /** On foot, the way on along the pavement from its path's end (`onwardFrom`): walked in sight, gone for everyone else. Set by the app. */
  onward:readonly Vec2[]=[];
  /** On foot, where they step out into the road on their way, and whether they may now (stepOut.ts): they look first, and wait at the
   * kerb until it is safe. Set by the app. */
  stepsOut:readonly StepOut[]=[];
  looks:((step:StepOut)=>boolean)|null=null;
  /** On foot, kept at the kerb: the learner's car is not near enough yet for the moment asked about. Set by the runner. */
  waitAtKerb=false;
  /** The next place they step out, while they are still on the pavement before it. */
  private get step():StepOut|undefined{return this.stepsOut.find(q=>q.at>this.s)}
  /** How far along their way that is (metres), or null once they have; undefined where they step into no road. (What they have with them is at the kerb first.) */
  get kerb():number|null|undefined{const q=this.step;return this.stepsOut.length?q?q.at-this.ahead:null:undefined}
  /** Whether they are to step out at lights. */
  get crossesAtLights():boolean{return !!this.step?.lights}
  /** Standing at the kerb: facing the road, looking both ways. */
  get atKerb():boolean{return this.started&&this.speed<.05&&!!this.step&&this.step.at-this.s<TO_KERB+this.ahead}
  /** How far in front of them what they have with them reaches (metres): they stop that much short of the kerb. */
  private get ahead():number{return this.def.with?GOES[this.def.with].ahead:0}
  /** Seconds at the kerb, wanting to cross. */
  wanting=0;
  /** Where they are about to cross: at the kerb, looking for a way over (traffic lets them). */
  get wants():StepOut|null{const q=this.wanting>0?this.step:undefined;return q??null}
  /** Metres walked along it. */
  private on=0;
  get walkingOn():boolean{return this.started&&this.s>=this.length&&this.on<this.onward.length-1}
  /** On foot, standing where they set off from, off the road: drawn, and nobody's to give way to yet. Set by the app and the runner. */
  offRoad=false;
  standing=false;
  /** Drawn now: someone who has crossed is still there, on the pavement. */
  get seen():boolean{return this.present||this.def.body==='pedestrian'&&(this.started||this.offRoad&&this.standing)}

  /** On the road and solid now: on its way (or at its path's end, unless gone), or waiting where it is shown waiting. */
  get present():boolean{return this.started?!(this.goneAtEnd&&!this.def.repeat&&this.s>=this.length):this.shownWaiting}

  /** Timing for this attempt (variants); takes effect from the next reset. */
  setTiming(delaySeconds:number,speed?:number):void{
    this.delay=delaySeconds;
    this.cruise=speed??this.def.speed;
  }

  private onPath(s:number):Pose{
    let i=0;
    while(i<this.def.path.length-2&&this.lengths[i+1]!<s)i++;
    const a=this.def.path[i]!,b=this.def.path[i+1]!;
    const seg=this.lengths[i+1]!-this.lengths[i]!||1;
    const k=Math.max(0,Math.min(1,(s-this.lengths[i]!)/seg));
    return {position:{x:a.x+(b.x-a.x)*k,y:0,z:a.z+(b.z-a.z)*k},heading:headingFromDirection({x:b.x-a.x,z:b.z-a.z})};
  }

  /** Where it is, `s` along its path, facing as it goes: a vehicle by its two axles, each on the path. By the piece of path its middle was
   * on it snapped round at a corner, 46 degrees in a step, its tail into whoever waited there: Brentwood 2, Jasons Close. */
  private sample(s:number):Pose{
    const at=this.onPath(s),reach=AXLE[this.def.body as keyof typeof AXLE]??0;
    if(!reach)return at;
    const a=this.onPath(Math.max(0,s-reach)).position,b=this.onPath(Math.min(this.length,s+reach)).position,x=b.x-a.x,z=b.z-a.z;
    return Math.hypot(x,z)<.2?at:{...at,heading:headingFromDirection({x,z})};
  }

  /** Standing for the learner's car, held up behind one that stands off the way ahead of this one: that one may cross in front of it. */
  letsCross=false;
  /** Where it will be along its path ahead, every `step` m up to `reach` m on: background traffic keeps out of it. */
  pathAhead(reach:number,step=1.5):Pose[]{
    if(this.letsCross&&this.speed<.05)return [];
    const out:Pose[]=[];
    for(let d=step;d<=reach&&this.s+d<=this.length;d+=step)out.push(this.sample(this.s+d));
    return out;
  }

  /** How far along its path ahead (metres, from its middle; up to 60 m) a stop line on its way is, or Infinity. */
  private lineAhead(p:{x:number;z:number}):number{
    if(Math.hypot(p.x-this.pose.position.x,p.z-this.pose.position.z)>62)return Infinity;
    for(let d=0;d<=60;d+=.5){
      const q=this.sample(this.s+d).position;
      if(Math.hypot(q.x-p.x,q.z-p.z)<2.5)return d;
      if(this.s+d>=this.length)break;
    }
    return Infinity;
  }

  /** Free distance ahead along the path before the learner's car, or Infinity. */
  gapToLearner(lookahead=45):number{
    return this.learner?this.gapTo(this.learner(),lookahead):Infinity;
  }

  /** Free distance ahead along the path before a road user, or Infinity. `past`: looked for so far beyond the path's end too (metres). */
  private gapTo(l:LearnerFootprint,lookahead=45,past=0):number{
    const {halfWidth,halfLength}=this.size,end=past?this.sample(this.length):null;
    if(Math.hypot(l.pose.position.x-this.pose.position.x,l.pose.position.z-this.pose.position.z)>lookahead+halfLength+l.halfLength+2)return Infinity;
    for(let d=0;d<=lookahead;d+=.5){
      const over=this.s+halfLength+d-this.length;let p=this.sample(this.s+halfLength+d).position;
      if(end&&over>0){if(over>past)break;p={x:end.position.x+Math.sin(end.heading)*over,y:0,z:end.position.z-Math.cos(end.heading)*over}}
      if(pointToBox(p.x,p.z,l.pose,l.halfWidth,l.halfLength)<halfWidth+.25)return d;
    }
    return Infinity;
  }

  fixedUpdate(dt:Seconds):void{
    if(this.waited<this.delay){this.waited+=dt;return}
    if(this.walkingOn){
      // (`onward` has a point a metre.)
      this.on+=this.cruise*dt;
      const i=Math.min(this.onward.length-2,Math.floor(this.on)),a=this.onward[i]!,b=this.onward[i+1]!,k=Math.min(1,this.on-i);
      this.pose={position:{x:a.x+(b.x-a.x)*k,y:0,z:a.z+(b.z-a.z)*k},heading:headingFromDirection({x:b.x-a.x,z:b.z-a.z})};
      return;
    }
    // (One shown waiting moves off from standing, not at its cruising speed.)
    if(!this.moving){
      this.moving=true;if(this.shownWaiting)this.speed=0;
      // (Set going at its speed, unseen until then: no faster than it can stop from short of traffic standing in front of
      // it (braking at 4 m/s²). Traffic cannot see one not yet there, and stopped just ahead of it: Enfield.)
      const gap=Math.min(Infinity,...(this.traffic?.()??[]).map(o=>this.gapTo(o)));
      if(gap<Infinity)this.speed=Math.min(this.speed,Math.sqrt(2*4*Math.max(0,gap-STOP_GAP)));
    }
    let target=this.pace===null?this.cruise:Math.min(this.cruise,this.pace);
    if(this.speed>target)this.speed=Math.max(target,this.speed-1.5*dt);
    if((this.def.yieldsToLearner&&this.followsLearner||this.behindLearner)&&this.learner){
      const gap=this.gapToLearner();
      if(gap<Infinity){
        const ahead=Math.max(0,this.learner().speed??0);
        // (Never above its pace: following the learner off from a stop, it otherwise ran on at its cruising speed with a
        // pace of 3 m/s set, and was past its point when the moment came: Chelmsford 2, Melbourne Avenue.)
        target=Math.max(0,Math.min(target,ahead+.6*(gap-STOP_GAP-1.2*ahead)));
        if(this.speed>target)this.speed=Math.max(target,this.speed-Math.min(MAX_DECEL[this.def.body],Math.max(1.5,(this.speed-target)*2))*dt);
      }
    }else if(this.def.yieldsToLearner&&this.learner){
      const gap=this.gapToLearner();
      // Deceleration needed to stop STOP_GAP short of the learner's car.
      const need=gap<Infinity?this.speed*this.speed/(2*Math.max(gap-STOP_GAP,.1)):0;
      if(need>.3||gap<STOP_GAP+.5){
        target=0;
        const decel=Math.min(MAX_DECEL[this.def.body],Math.max(need,1));
        this.speed=Math.max(0,this.speed-decel*dt);
        if(need>=AVOIDING_DECEL&&!this.braking){
          this.braking=true;
          this.events?.emit('actor.avoiding',{actorId:this.id,requiredDecel:+need.toFixed(2),gap:+gap.toFixed(1),speed:+this.speed.toFixed(1)});
        }
        if(need>=MAX_DECEL[this.def.body]*.6&&!this.harsh){
          this.harsh=true;
          this.events?.emit('actor.avoiding',{actorId:this.id,requiredDecel:+need.toFixed(2),gap:+gap.toFixed(1),speed:+this.speed.toFixed(1),harsh:true});
        }
      }else if(gap===Infinity){
        this.braking=false;
        this.harsh=false;
      }
    }
    // Background traffic ahead on its path: followed with a gap, as the learner is.
    // (Beyond its path's end as well, as far as its front comes: one standing there was not seen, and it drove into it. Brentwood 2, Mascalls Gardens.)
    for(const o of this.traffic?.()??[]){
      const gap=this.gapTo(o,45,this.def.repeat||this.def.body==='pedestrian'?0:this.size.halfLength);
      if(gap===Infinity)continue;
      // (Its speed along this one's way only: one crossing the path, however fast, is no lead to follow at speed.)
      const lead=Math.max(0,(o.speed??0)*Math.cos(o.pose.heading-this.pose.heading)),want=Math.max(0,Math.min(this.cruise,lead+.6*(gap-STOP_GAP-1.2*lead)));
      // (And braking at least as hard as stopping STOP_GAP short of it takes, closing on it: one pulled in just ahead,
      // or crawling, was run into from behind with the gentler easing alone: Enfield.)
      const closing=Math.max(0,this.speed-lead),need=closing*closing/(2*Math.max(gap-STOP_GAP,.1));
      if(want<target){
        target=want;
        if(this.speed>target)this.speed=Math.max(target,this.speed-Math.min(MAX_DECEL[this.def.body],Math.max(1.5,(this.speed-target)*2,need))*dt);
      }
    }
    // Traffic lights on its path ahead: stopped 1.5 m short of the line, braking steadily.
    if(this.def.body!=='pedestrian'){
      const {halfLength}=this.size;
      for(const st of this.signals?.()??[]){
        if(st.state==='green'||Math.cos(st.heading-this.pose.heading)<.8)continue;
        const front=this.lineAhead(st.lane);
        // (Already over the line as it turns red: on through. It stopped dead there, across the junction, until green.)
        if(front===Infinity||front===0)continue;
        const room=front-halfLength-1.5;
        // (At amber, on through if it is too close to stop comfortably.)
        if(st.state==='amber'&&room<this.speed*this.speed/6+1)continue;
        const want=Math.sqrt(2*LIGHTS_DECEL*Math.max(0,room));
        if(want<target){
          target=want;
          if(this.speed>want)this.speed=Math.max(want,this.speed-Math.min(MAX_DECEL[this.def.body],Math.max(LIGHTS_DECEL,(this.speed-want)*2))*dt);
          if(room<.2)this.speed=0;
        }
      }
    }
    // On foot: up to the kerb, and out into the road only once nothing is coming that could not stop for them.
    const step=this.def.body==='pedestrian'?this.step:undefined,room=step?step.at-AT_KERB-this.ahead-this.s:Infinity;
    if(step&&room<TO_KERB){
      const free=!this.waitAtKerb&&(this.looks?.(step)??true);
      this.wanting=this.waitAtKerb?0:this.wanting+dt;
      if(!free){target=Math.min(target,Math.sqrt(2*MAX_DECEL.pedestrian*Math.max(0,room)));this.speed=Math.min(this.speed,target);if(room<.02)target=this.speed=0}
    }else this.wanting=0;
    if(target>0&&this.speed<target)this.speed=Math.min(target,this.speed+ACCELERATION[this.def.body]*dt);
    this.s+=this.speed*dt;
    // (At the end of its path it stands there: stopped, not still at speed to those following it.)
    if(this.s>this.length){this.s=this.def.repeat?0:this.length;if(!this.def.repeat)this.speed=0}
    const was=this.pose.heading;
    this.pose=this.sample(this.s);
    // (Turning to face the road there, where they came along the pavement to it.)
    if(this.atKerb){
      const [a,b]=[step!.line[0]!,step!.line.at(-1)!],turn=headingFromDirection({x:b.x-a.x,z:b.z-a.z})-was,by=Math.atan2(Math.sin(turn),Math.cos(turn));
      this.pose.heading=was+Math.sign(by)*Math.min(Math.abs(by),TURNS*dt);
    }
  }

  /** Put it this far along its path (metres), standing: a decision test's last resort for one held up for good. */
  placeAt(travelled:number):void{
    this.s=Math.max(0,Math.min(this.length,travelled));this.speed=0;this.pose=this.sample(this.s);
  }

  /** Set off from this far along its path (metres), at its speed: a decision test's road user started nearer, so it
   * reaches its moment about when the car does. Call after reset(). */
  startFrom(travelled:number):void{
    this.s=Math.max(0,Math.min(this.length,travelled));this.pose=this.sample(this.s);
  }

  reset():void{
    this.s=0;
    this.on=0;
    this.waitAtKerb=false;
    this.behindLearner=false;
    this.wanting=0;
    this.pace=null;
    this.waited=0;
    this.speed=this.cruise;
    this.braking=false;
    this.harsh=false;
    this.moving=false;
    this.pose=this.sample(0);
  }

  dispose():void{}
}
