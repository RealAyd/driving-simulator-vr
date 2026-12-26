import {headingDelta,type Pose,type Vec2} from '../contracts';
import {stepVehicle,steerLimit,type VehicleParams,type VehicleState} from './kinematics';

/**
 * Optional steering assistance: pure-pursuit path following along a lane
 * path, so a learner on a touchscreen can concentrate on observation, speed
 * and decisions. It only proposes a steering input; the driver's own
 * steering always overrides it, and its use is recorded in the results.
 */
/** Sideways acceleration the assisted car slows to round a bend (m/s²): gentle, so it follows the curve. */
const BEND_LATERAL=2;
/** Length of path a bend is measured over (metres). */
const BEND_SPAN=6;
/** The slowest a car that slows for the bends ahead goes round one (m/s; about). */
const BEND_SLOW=3.5;
/** Above this speed (m/s), the small turns of the wheel from where it is are tried too. */
const FINE_FROM=2.5;
/** Predictive steering looks this far ahead (seconds, and at least metres at a crawl), weighs the car's heading at the
 * end against the path's this much, and is used while the car is within this many metres of the path (tuned on the
 * mock test routes of many centres: tests/stress/assist.test.ts). */
const PREDICT_SECONDS=.7,PREDICT_METRES=3,PREDICT_HEADING=2,PREDICT_WITHIN=.6;

/** Up to where it waits, the car's way is taken as straight on from its last metres before; so far on past it; from so far off (metres). */
const WAIT_ALONG=1.5,WAIT_ON=24,WAIT_FROM=20;
/** Tried from this far before it, braking this gently to stand this far short of it (metres, m/s²). */
const TRY_BEFORE=10,TRY_BRAKING=1.2,TRY_SHORT=.2;
/** From there it is to keep this near its way (metres) over the next TRY_ON metres; tried for so long at most, in steps of so much (seconds). */
const WIDE=.3,TURNS_ON=.3,TRY_ON=14,TRY_FOR=20,TRY_STEP=1/20;

/** This near its end (metres), a path has been driven. */
const AT_END=4;

export class SteeringAssist{
  private lengths:number[]=[];

  /** `braking`: whoever drives slows for the bends ahead of itself, this gently (m/s²: the decision tests' runner). A bend is
   * then judged at the speed the car will have there, not the one it has now: it is not cut for being fast 10 m before it. */
  constructor(private path:Vec2[],private readonly params:VehicleParams,private readonly braking=0){
    this.setPath(path);
  }

  /**
   * Follow a different path from here on (a mock test route planned again after a wrong turn). `from`: where the car is, joining
   * the path where it goes the car's way. Found by nearness alone, a car at the right-hand kerb after a manoeuvre was on a
   * later part that comes back along the street the other way, and turned round over the pavement to follow it.
   */
  setPath(path:Vec2[],from?:Pose):void{
    this.path=path;
    this.wait=null;
    this.last=null;
    this.since=0;
    this.over=false;
    this.cutUntil=-Infinity;
    let s=0;
    this.lengths=path.map((p,i)=>{
      if(i>0)s+=Math.hypot(p.x-path[i-1]!.x,p.z-path[i-1]!.z);
      return s;
    });
    if(from){
      // (A way planned from here begins here: out past the car parked in front, its beginning can be further off than a later lap.)
      const begins=this.nearest(from.position.x,from.position.z,-Infinity,20,0,from.heading);
      this.last=this.since=(begins.d<8?begins:this.nearest(from.position.x,from.position.z,-Infinity,Infinity,1.5,from.heading)).at;
    }
  }

  /** Diagnostics: the path's points within `r` metres of (x, z). */
  near(x:number,z:number,r:number):Vec2[]{return this.path.filter(p=>Math.hypot(p.x-x,p.z-z)<r)}

  /** The path's length (metres). */
  get length():number{return this.lengths.at(-1)??0}

  /** Where the car was last found along the path (a route can pass the same road twice, once each way). */
  private last:number|null=null;
  /** Where on the path the car was last put, or found by a search of all of it: from there it has come along the path. */
  private since=0;
  /** The path has been driven to its end. */
  private over=false;

  /** The car has been put here (path metres): found from here on, not on an earlier part of the path that runs close by. */
  placedAt(s:number):void{this.last=this.since=s;this.over=false}

  /**
   * Distance along the path of the point closest to (x, z): searched a little behind and ahead of where the car
   * was last, so a route that comes back along the same street (the other way) is not mistaken for the part being
   * driven; close by first, as round a small green a path is back where it was within 40 m (Castle Douglas 1: the car
   * took the way out for the way in, and left the road). Anywhere further (a reset, or well off the path) searches the whole path.
   */
  progress(x:number,z:number):number{
    const about=(ahead:number)=>this.last===null?null:this.nearest(x,z,this.last-15,this.last+ahead);
    let near=about(12);
    if(near&&near.d>2)near=about(40);
    if(near&&near.d<8)return this.last=near.at;
    return this.last=this.since=this.nearest(x,z,-Infinity,Infinity,1.5).at;
  }

  /**
   * Whether the path has been driven to its end. Once the car has come there along it, that stays so until it is given another:
   * round a corner from there an earlier part of the path can be the nearest, and the car was steered for it, over the
   * pavement and into a house. (Being beside the end alone does not count for good: a test can begin where it ends.)
   */
  ended(x:number,z:number):boolean{
    if(this.over)return true;
    const at=this.progress(x,z);
    if(this.length-at>=AT_END)return false;
    // (Or found beside its end, back from another street, and driven on past it from there.)
    this.over=this.since<this.length-AT_END||at>this.since+AT_END;
    return true;
  }

  /** Nearest point between `from` and `to` along the path; with `earliest`, the first part of the path that comes
   * within that many metres of the nearest (where a route comes back the same way, the part driven first). */
  private nearest(x:number,z:number,from:number,to:number,earliest=0,heading?:number){
    let best=Infinity,at=0;
    // (The first piece that reaches `from`, by halving: a route is a thousand points, and this is asked many times a step.)
    let lo=0,hi=this.path.length-1;
    while(lo<hi){const mid=(lo+hi)>>1;if(this.lengths[mid+1]!<from)lo=mid+1;else hi=mid}
    for(let i=lo;i<this.path.length-1;i++){
      if(this.lengths[i]!>to)break;
      if(this.lengths[i+1]!<from)continue;
      const a=this.path[i]!,b=this.path[i+1]!;
      const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||1;
      if(heading!==undefined&&dx*Math.sin(heading)-dz*Math.cos(heading)<=0)continue;
      // The last segment runs on past its end, so progress keeps growing there.
      const last=i===this.path.length-2;
      const t=Math.max(0,Math.min(last?Infinity:len,((x-a.x)*dx+(z-a.z)*dz)/len));
      const d=Math.hypot(a.x+dx/len*t-x,a.z+dz/len*t-z);
      if(d<best-earliest){best=d;at=this.lengths[i]!+t}
    }
    return {at,d:best};
  }

  /**
   * Point on the path at distance s. Beyond the end it continues along the
   * last segment, so the target never falls behind the car and the assist
   * never tries to turn it round.
   */
  pointAt(s:number):Vec2{
    const total=this.lengths[this.lengths.length-1]!;
    const target=Math.max(0,s);
    // (The piece it is on, by halving: gone through from the start, a point far along a long route cost a thousand steps, and this is
    // asked thousands of times a step. The drive ran slower the further it got.)
    const to=Math.min(target,total);
    let i=0,hi=this.path.length-2;
    while(i<hi){const mid=(i+hi)>>1;if(this.lengths[mid+1]!<to)i=mid+1;else hi=mid}
    const a=this.path[i]!,b=this.path[i+1]!;
    const seg=this.lengths[i+1]!-this.lengths[i]!||1;
    const k=(target-this.lengths[i]!)/seg;
    return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k};
  }

  /** Direction of travel along the path nearest to (x, z), as a heading (radians). */
  headingAt(x:number,z:number):number{
    const s=this.progress(x,z);
    const a=this.pointAt(s-1),b=this.pointAt(s+1);
    return Math.atan2(b.x-a.x,-(b.z-a.z));
  }

  /** How much the path turns (radians, signed) between two distances along it. */
  turnBetween(a:number,b:number):number{
    const p0=this.pointAt(a),p1=this.pointAt(a+1.5),q0=this.pointAt(b-1.5),q1=this.pointAt(b);
    const h0=Math.atan2(p1.x-p0.x,-(p1.z-p0.z)),h1=Math.atan2(q1.x-q0.x,-(q1.z-q0.z));
    return headingDelta(h1,h0);
  }

  /**
   * Braking (0–1) so the car is slow enough for the bends ahead: a speed at which it follows each bend (a gentle
   * sideways acceleration), reached with gentle braking. Not the speed a test expects (slower), only what keeps the
   * assisted car on the road.
   */
  brakeFor(pose:Pose,speed:number):number{
    if(speed<2)return 0;
    const at=this.progress(pose.position.x,pose.position.z);
    // The wheel already at full lock in a bend and the car still running off the path: slower, whatever the bends ahead
    // say (a learner speeding up before the turn is finished).
    const on=this.pointAt(at),off=Math.hypot(on.x-pose.position.x,on.z-pose.position.z);
    // (At a bend only: moving out past a bus at speed reaches full lock too, and the speed there is the learner's.)
    if(this.atLock&&off>.5&&speed>2.5&&Math.abs(this.turnBetween(at-3,at+9))>.35)return Math.min(1,.25+off*.25);
    let need=0;
    // (From here: a bend the car is already in counts, but only a real one, not moving out past a parked car or a bus.)
    for(let d=0;d<speed*speed/3+15;d+=2){
      const turn=Math.abs(this.turnBetween(at+d,at+d+BEND_SPAN));
      if(turn<(d<2?.6:.05))continue;
      const radius=BEND_SPAN/turn,allowed=Math.max(3,Math.sqrt(BEND_LATERAL*radius));
      // Deceleration needed to be at the allowed speed by then.
      need=Math.max(need,(speed*speed-allowed*allowed)/(2*Math.max(2,d)));
    }
    return need<.4?0:Math.min(1,need/this.params.brakeDeceleration*1.3);
  }

  /** A path to follow while reversing (a manoeuvre): points in the order the car goes over them. */
  private reversePath:SteeringAssist|null=null;
  /** How far behind the car (m, at a standstill) reversing aims along the reverse path: nearer follows a tight turn
   * more closely (a bay), further is steadier along a kerb. */
  private reverseLookahead=2.5;
  setReversePath(path:Vec2[]|null,lookahead=2.5):void{this.reversePath=path&&path.length>1?new SteeringAssist(path,this.params):null;this.reverseLookahead=lookahead}
  get canReverse():boolean{return !!this.reversePath}

  /**
   * Steering while reversing along the reverse path: pure pursuit on a point behind the car. Going backwards the
   * wheels turn the car's tail the other way, so the input is the opposite of going forwards.
   */
  steerReverse(pose:Pose,speed:number):number{
    const r=this.reversePath;
    if(!r||speed>-.2)return 0;
    const v=Math.abs(speed),lookahead=Math.max(this.reverseLookahead,this.reverseLookahead+.5*v);
    const target=r.pointAt(r.progress(pose.position.x,pose.position.z)+lookahead);
    const dx=target.x-pose.position.x,dz=target.z-pose.position.z;
    // Measured from the way the car is moving (backwards).
    const alpha=headingDelta(Math.atan2(dx,-dz),pose.heading+Math.PI);
    const wheel=-Math.atan(2*this.params.wheelbase*Math.sin(Math.max(-Math.PI/2,Math.min(Math.PI/2,alpha)))/lookahead);
    return Math.max(-1,Math.min(1,wheel/steerLimit(this.params,v)));
  }


  /**
   * Predictive steering: each steering input from full left to full right is tried, the car's next PREDICT_SECONDS
   * (at least PREDICT_METRES) simulated with the wheel turning towards it at the rate it can, and the one that keeps
   * the car closest to the path chosen (then refined either side). The wheel's lag and the bends ahead are in the
   * simulation, so the car neither turns in early (cutting a corner) nor runs wide coming out.
   */
  private predictive(pose:Pose,speed:number,at:number):number{
    const p=this.params,v=Math.max(speed,1),T=Math.min(3,Math.max(PREDICT_SECONDS,PREDICT_METRES/v)),steps=8,dt=T/steps,limit=steerLimit(p,speed);
    const cost=(input:number)=>{
      let x=pose.position.x,z=pose.position.z,h=pose.heading,w=this.wheelAngle,c=0,last=at;
      const target=input*limit;
      for(let k=1;k<=steps;k++){
        w+=Math.max(-p.steerRate*dt,Math.min(p.steerRate*dt,target-w));
        const travel=v*dt,turn=travel/p.wheelbase*Math.tan(w);
        x+=Math.sin(h+turn/2)*travel;z+=-Math.cos(h+turn/2)*travel;h+=turn;
        const n=this.nearest(x,z,last-1,last+travel+2);last=n.at;
        c+=n.d*n.d*(1+k/steps);
      }
      // Heading at the end along the path's (so it does not arrive crossing it).
      const a=this.pointAt(last-1),b=this.pointAt(last+1),e=headingDelta(Math.atan2(b.x-a.x,-(b.z-a.z)),h);
      return c+PREDICT_HEADING*e*e;
    };
    // Coarse (every quarter turn of the input), then halving either side of the best: 13 tries.
    let best=0,bestCost=Infinity;
    for(let i=-4;i<=4;i++){const u=i/4,c=cost(u);if(c<bestCost){bestCost=c;best=u}}
    // (And small turns of the wheel from where it is: with only the coarse tries, the best flipped from one step to the
    // next and the wheel twitched a degree or two back and forth several times a second (Brentwood 1: 363 quick
    // reversals in a drive; with these, 56, the line kept as well).
    // (Not at a crawl, squeezing by: there the coarse tries keep the car its clearest of what it passes (Salisbury 1,
    // a bus waiting for it: 0.2 m with these).)
    if(speed>FINE_FROM){const u0=this.wheelAngle/limit;for(const du of [0,-1/32,1/32,-1/16,1/16]){const u=u0+du;if(u<-1||u>1)continue;const c=cost(u);if(c<bestCost){bestCost=c;best=u}}}
    for(const step of [.125,.0625]){
      const around=best;
      for(const u of [around-step,around+step]){if(u<-1||u>1)continue;const c=cost(u);if(c<bestCost){bestCost=c;best=u}}
    }
    return best;
  }

  private wheelAngle=0;

  /** Where along the path (metres) the car is cutting a corner too tight to follow until (the end of the bend). */
  private cutUntil=-Infinity;

  /**
   * Where (metres ahead) a bend within the next few metres that is sharper than the car's wheels allow at `speed`
   * ends (0: none); at the speed it will have slowed to by then, where it slows for bends.
   */
  private tightEnd(at:number,speed:number):number{
    const reach=Math.max(8,4+.6*speed),most=(d:number)=>steerLimit(this.params,this.braking?Math.max(Math.min(speed,BEND_SLOW),Math.sqrt(Math.max(0,speed*speed-2*this.braking*d))):speed)*.97;
    let end=0;
    for(let d=0;d<reach+6;d+=1.5){
      const tight=Math.atan(this.params.wheelbase*Math.abs(this.turnBetween(at+d,at+d+3))/3)>most(d);
      if(tight&&(d<reach||end))end=d+3;else if(end)break;
    }
    return end;
  }

  /** The last steering asked for was full lock (the bend is tighter than the car can take at this speed). */
  private atLock=false;

  /** Where the car is to stand and wait (path metres), and the way there carried straight on past it. */
  private wait:{at:number;way:SteeringAssist|null}|null=null;
  /**
   * The car is to stop at `at` (path metres; null: nowhere) and wait there: up to there it is steered as if its way went straight on.
   * Looking past it, it began its turn a metre before it stood, and waited turned towards the oncoming traffic.
   */
  waitsAt(at:number|null):void{
    if(at===null||at<=0||at>=this.length){this.wait=null;return}
    if(this.wait&&Math.abs(this.wait.at-at)<.01)return;
    const to=this.pointAt(at),before=this.pointAt(Math.max(0,at-WAIT_ALONG)),l=Math.hypot(to.x-before.x,to.z-before.z)||1,dx=(to.x-before.x)/l,dz=(to.z-before.z)/l;
    // (Straight on from there, or nearly: held or not, it is the same.)
    if(Math.abs(this.turnBetween(at,at+TRY_ON))<TURNS_ON){this.wait={at,way:null};return}
    const way=[...this.path.filter((_,i)=>this.lengths[i]!<at-.3),to];
    for(let d=2;d<=WAIT_ON;d+=2)way.push({x:to.x+dx*d,z:to.z+dz*d});
    // (Not where the turn begins right there and is too tight to begin straight: out of a side road to the left it swung a metre wide.
    // Bristol Avonmouth 1, back into Merebank Road, on to a post.)
    const held=new SteeringAssist(way,this.params,this.braking);
    this.wait={at,way:this.turnsFrom(held,at)?held:null};
  }
  /** Whether the car, brought up to there held straight and set off again, keeps near its way: tried by driving it. (From where it is
   * meant to stand alone, nearly all did: it comes to rest a hand's width off, and at full lock that is a metre further on.) */
  private turnsFrom(held:SteeringAssist,at:number):boolean{
    const way=new SteeringAssist(this.path,this.params,this.braking),from=Math.max(0,at-TRY_BEFORE),p=this.pointAt(from),q=this.pointAt(from+1);
    let car:VehicleState={position:{x:p.x,y:0,z:p.z},heading:Math.atan2(q.x-p.x,-(q.z-p.z)),speed:BEND_SLOW,steerAngle:0},s=from,waits=true;
    held.placedAt(from);
    for(let t=0;t<TRY_FOR;t+=TRY_STEP){
      if(waits){
        const left=at-TRY_SHORT-s,most=Math.sqrt(2*TRY_BRAKING*Math.max(0,left));
        if(left<.05||car.speed<.05&&left<.5){waits=false;way.placedAt(s);car={...car,speed:0,steerAngle:0};continue}
        car=stepVehicle(car,{throttle:car.speed<most?.3:0,brake:car.speed>most?.35:0,steer:held.steer(car,car.speed)},this.params,TRY_STEP);
        s=held.progress(car.position.x,car.position.z);
      }else{
        s=way.progress(car.position.x,car.position.z);
        const on=way.pointAt(s);
        if(s>at+TRY_ON)break;
        if(Math.hypot(on.x-car.position.x,on.z-car.position.z)>WIDE)return false;
        const most=Math.max(BEND_SLOW,Math.sqrt(BEND_LATERAL*BEND_SPAN/Math.max(.1,Math.abs(way.turnBetween(s,s+BEND_SPAN)))));
        car=stepVehicle(car,{throttle:car.speed<most?.6:0,brake:car.speed>most+.3?.3:0,steer:way.steer(car,car.speed)},this.params,TRY_STEP);
      }
    }
    return true;
  }

  /** Normalised steering input (-1 left … +1 right) for the current pose and speed. */
  steer(pose:Pose&{steerAngle?:number},speed:number):number{
    if(this.wait?.way&&speed>=0){
      const at=this.progress(pose.position.x,pose.position.z);
      if(at<this.wait.at&&at>this.wait.at-WAIT_FROM){this.wait.way.placedAt(at);const input=this.wait.way.steer(pose,speed);this.atLock=Math.abs(input)>.95;return input}
    }
    // (The front wheels' angle now, radians + right, where the caller knows it: the predictive steering starts from it.)
    this.wheelAngle=pose.steerAngle??0;
    const input=this.steerInput(pose,speed);
    this.atLock=Math.abs(input)>.95;
    return input;
  }

  private steerInput(pose:Pose,speed:number):number{
    if(speed<0)return 0;
    const at=this.progress(pose.position.x,pose.position.z);
    // Well off the path at walking pace (pulling out from behind a parked car): a nearer point, so the wheel is turned
    // well over to get out in the room there is.
    const on=this.pointAt(at),off=Math.hypot(on.x-pose.position.x,on.z-pose.position.z);
    // Stopped: the wheels stay straight (waiting to turn, a shunt from behind would push the car into the way of
    // oncoming traffic), except at the kerb about to pull out, when they are set to go round whatever is in front.
    if(speed<.3&&off<=.8)return 0;
    // Near the path: predictive steering (the wheel's lag and the bends ahead in it). Well off it, or pulling out from
    // behind a parked car: pure pursuit, which brings the car back without overshooting.
    // (Except before a bend tighter than the car can take at this speed: there it has to turn in early, cutting the
    // corner, which pure pursuit does.)
    // (Once it has started one, it keeps on until the tight bend is behind it, not switching back and forth.)
    const tight=this.tightEnd(at,speed);
    if(tight>0)this.cutUntil=Math.max(this.cutUntil,at+tight);
    if(off<PREDICT_WITHIN&&at>this.cutUntil)return this.predictive(pose,speed,at);
    const lookahead=speed<5&&off>.8?2.5+.6*speed:Math.min(15,Math.max(4,4+.6*speed));
    const target=this.pointAt(at+lookahead);
    const dx=target.x-pose.position.x,dz=target.z-pose.position.z;
    const alpha=headingDelta(Math.atan2(dx,-dz),pose.heading);
    // Path behind or beside the car (gone past a turn): full lock towards it rather than sin(alpha), which fades out.
    if(Math.abs(alpha)>Math.PI/2)return Math.sign(alpha);
    const wheel=Math.atan(2*this.params.wheelbase*Math.sin(alpha)/lookahead);
    return Math.max(-1,Math.min(1,wheel/steerLimit(this.params,speed)));
  }
}
