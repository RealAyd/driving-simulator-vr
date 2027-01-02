import type {LanePlace,LaneUserDef,Pose,Seconds,SimModule,Vec2} from '../contracts';
import {LaneSight} from '../world/lanes/sight';
import {TAPER,inPlace,pulledIn,type LaneWay} from '../world/lanes/way';

/**
 * Who is met on a country lane (contracts: LaneSchema.users), in the Country roads lessons only: the everyday traffic
 * (traffic.ts) is not on these lanes. One coming the other way meets the learner as Highway Code rule 155 has it: whoever has a
 * passing place on their left pulls into it, or waits opposite one on their right; where there is none between them, one of the two
 * backs up to the last. It gives way a great deal: whatever the learner does, or does not do, it finds a way past in the end.
 *
 * Distances are the learner's: metres along the way, and right of its middle. One coming the other way goes down them.
 */
export interface LaneLearner{s:number;lat:number;/** Metres a second along the way: less than 0 backing up. */speed:number}
export type LaneBody='car'|'van'|'tractor'|'cyclist'|'walker';
export const LANE_SIZE:Record<LaneBody,{halfWidth:number;halfLength:number}>={car:{halfWidth:.9,halfLength:2.15},van:{halfWidth:.98,halfLength:2.6},
  tractor:{halfWidth:1.1,halfLength:2.3},cyclist:{halfWidth:.3,halfLength:.9},walker:{halfWidth:.3,halfLength:.3}};
/** The learner's car (metres). */
const CAR={halfWidth:.9,halfLength:2.15};

/** What the meeting asks of the learner now. `in`: into the place on the left; `opposite`: wait beside the one on the right;
 * `back`: back up to `place`; `through`: on, by the other who is out of the way; `wait`: where they are. */
export interface Meeting{ask:'in'|'opposite'|'back'|'through'|'wait';place:LanePlace|null}

const MPH=.44704;
/** Kept between the two, nose to nose; and the least to a side as they pass (metres). */
const SHORT=5,BESIDE=.3;
/** Passing, backing up (m/s); speeding up, braking, and braking hard (m/s²). */
const PASSING=3.2,BACKING=1.9,GOES=1.5,BRAKES=2.6,HARD=6.5;
/** The learner standing short of a place is left to it this long before the other makes use of it instead; and has this long to begin
 * to back up before the other does, whoever was nearer (seconds). */
const LEFT_TO_IT=7,PATIENCE=22;
/** Into a place, or round by one, in this much of the lane (metres): all the way over before it is beside a car standing there. */
const TIGHT=7;
/** Out of the learner's way, and gone once this far behind (metres). */
const GONE=70;

const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
/** Whether the learner is in a place on the left: all of the car off the lane, or nearly. */
export const learnerIn=(way:LaneWay,p:LanePlace,l:LaneLearner)=>p.side==='left'&&l.lat<-(way.half+p.depth*.28)&&Math.abs(l.s-p.at)<p.length/2+1;
/** Whether the learner stands beside a place on the right, for the other to go round by it. */
const beside=(p:LanePlace,l:LaneLearner)=>p.side==='right'&&Math.abs(l.s-p.at)<byPlace(p);
/** So near the middle of a place there is room to come round by it, in front and behind (metres). */
const byPlace=(p:LanePlace)=>Math.max(2,p.length/2-3.5);

export class LaneUser{
  readonly id:string;readonly body:LaneBody;readonly halfWidth:number;readonly halfLength:number;
  s=0;lat=0;
  /** Along its own way (m/s): less than 0 backing up. */
  speed=0;
  state:'not-yet'|'here'|'gone'='not-yet';
  pose:Pose={position:{x:0,y:0,z:0},heading:0};
  walked=0;
  indicating:'off'|'left'|'right'='off';
  /** The learner could first see it then (seconds); went by it then; and how it was as they did. */
  seenAt:number|null=null;passedAt:number|null=null;
  /** As they passed: the learner's most speed, and the least room between them. */
  passing={speed:0,room:Infinity,beside:false};
  /** One coming the other way: what is asked of the learner now. It has backed up. */
  meeting:Meeting|null=null;backedUp=false;
  private backTo:LanePlace|null=null;private stuck=0;private stood=0;private waits=0;
  /** One going the learner's way: its line from a gate, and how far along that it is. */
  private track:Vec2[]|null=null;private along=0;

  constructor(readonly def:LaneUserDef,private readonly way:LaneWay,private readonly sight:{on:LaneSight;back:LaneSight}){
    this.id=def.id;this.body=def.kind==='walker'?'walker':def.body;
    ({halfWidth:this.halfWidth,halfLength:this.halfLength}=LANE_SIZE[this.body]);
  }
  /** Back to where it starts, a little different each time it is asked with other numbers (`random`, 0 to 1). */
  begin(random:()=>number):void{
    const {def}=this;
    Object.assign(this,{speed:0,state:'not-yet',walked:0,indicating:'off',seenAt:null,passedAt:null,passing:{speed:0,room:Infinity,beside:false},meeting:null,backedUp:false,
      backTo:null,stuck:0,stood:0,waits:0,track:null,along:0,trackLength:0,round:null,faces:null,over:null,onward:false});
    this.mph=(def.kind==='walker'?2.9:def.mph)*(.88+.24*random());
    this.s=def.from+(def.kind==='oncoming'?(random()-.5)*8:0);this.lat=this.own;
    if(def.kind==='ahead'&&def.body==='tractor')this.track=this.trackOf(def.from,def.to);
    this.pose=this.place();
  }
  private mph=0;
  /** How far over it keeps, with the lane to itself. */
  private get own():number{return this.body==='walker'?-(this.way.half-.3):this.body==='cyclist'?-.55:this.def.kind==='oncoming'?.2:-.2}
  get visible(){return this.state==='here'}
  /** It goes the learner's way (1), or comes the other (-1). */
  get dir():1|-1{return this.def.kind==='ahead'?1:-1}

  /** Out of a gate on to the lane, along it, and off it at another. */
  private trackOf(from:number,to:number):Vec2[]{
    const {way}=this,gate=(at:number)=>way.location.lane!.gates.find(g=>Math.abs(g.at-at)<3),sign=(at:number)=>gate(at)?.side==='right'?1:-1,out:Vec2[]=[];
    const turn=(at:number,d:1|-1)=>{const g=sign(at),a=way.point(at,g*(way.half+9)),b=way.point(at,this.own),c=way.point(at+d*8,this.own),p:Vec2[]=[];
      for(let k=0;k<=24;k++){const t=k/24;p.push({x:a.x*(1-t)**2+2*b.x*t*(1-t)+c.x*t*t,z:a.z*(1-t)**2+2*b.z*t*(1-t)+c.z*t*t})}return p};
    out.push(...turn(from,1),...way.path(from+8.5,to-8.5,()=>this.own),...turn(to,-1).reverse());
    return out;
  }
  private trackLength=0;
  private onTrack(d:number):Vec2{
    const t=this.track!;let left=d;
    for(let i=1;i<t.length;i++){const l=Math.hypot(t[i]!.x-t[i-1]!.x,t[i]!.z-t[i-1]!.z);if(left<=l||i===t.length-1){const k=l?clamp(left/l,0,1):0;return {x:t[i-1]!.x+(t[i]!.x-t[i-1]!.x)*k,z:t[i-1]!.z+(t[i]!.z-t[i-1]!.z)*k}}left-=l}
    return t[0]!;
  }

  private place():Pose{
    const {way}=this;
    if(this.track){
      const a=this.onTrack(this.along-1.2),b=this.onTrack(this.along+1.2),p=this.onTrack(this.along);
      return {position:{x:p.x,y:0,z:p.z},heading:Math.atan2(b.x-a.x,-(b.z-a.z))};
    }
    const p=way.point(this.s,this.lat),f=this.body==='walker'||this.body==='cyclist'?.4:1.3,d=this.dir,a=way.point(this.s-f*d,this.latAt(this.s-f*d)),b=way.point(this.s+f*d,this.latAt(this.s+f*d));
    return {position:{x:p.x,y:0,z:p.z},heading:this.faces??Math.atan2(b.x-a.x,-(b.z-a.z))};
  }
  /** Someone on foot standing out of the way faces the lane. */
  private faces:number|null=null;
  private round:LanePlace|null=null;
  /** The line it drives: its own side of the lane, over into the place it uses. */
  private latAt(s:number):number{
    const p=this.round;
    if(!p)return this.body==='walker'?this.lat:this.over?.(s)??this.own;
    const deep=inPlace(this.way,p,this.halfWidth)*(p.side==='right'?1:-1);
    return this.own+(deep-this.own)*pulledIn(p,s,TIGHT);
  }
  /** A cyclist's line into the place it pulls in at. */
  private over:((s:number)=>number)|null=null;

  /** Metres from its front to the learner's nearest end, along the lane (less than 0: beside or past). */
  private gap(l:LaneLearner){return Math.abs(this.s-l.s)-this.halfLength-CAR.halfLength}
  /** Across the lane, the room between the two (metres; less than 0: in one another's way). */
  private room(l:LaneLearner,lat=this.lat){return Math.abs(lat-l.lat)-this.halfWidth-CAR.halfWidth}

  private drive(want:number,dt:number,hard=false){
    const dv=want-this.speed,most=(dv*Math.sign(this.speed||dv)>0?GOES:hard?HARD:BRAKES)*dt;
    this.speed+=clamp(dv,-most,most);
    if(Math.abs(this.speed)<.02&&want===0)this.speed=0;
  }
  /** The speed from which it stops in `d` metres, gently. */
  private readonly to=(d:number)=>d<=.05?0:Math.sqrt(2*1.7*d);

  update(l:LaneLearner,now:number,dt:Seconds):void{
    if(this.state==='gone')return;
    if(this.state==='not-yet'){if(l.s<this.def.when)return;this.state='here';if(!this.track)this.speed=Math.min(this.mph*MPH,(this.dir<0?this.sight.back:this.sight.on).speed(this.s))}
    if(this.seenAt===null&&Math.abs(this.s-l.s)<this.sight.on.at(l.s)+3&&this.s>l.s-2)this.seenAt=now;
    this.stood=Math.abs(l.speed)<.3?this.stood+dt:0;
    if(this.def.kind==='oncoming')this.oncoming(l,dt);else if(this.def.kind==='ahead')this.ahead(l,dt);else this.walk(l,dt);
    this.walked+=Math.abs(this.speed)*dt;
    this.pose=this.place();
    // Side by side with the learner: how that went.
    if(this.gap(l)<.3&&this.passedAt===null&&(this.def.kind==='walker'?this.near(l):true)){
      this.passing.beside=true;this.passing.speed=Math.max(this.passing.speed,Math.abs(l.speed));this.passing.room=Math.min(this.passing.room,this.room(l));
    }
    if(this.passedAt===null&&l.s>this.s+this.halfLength+CAR.halfLength+.5){if(this.passing.beside)this.passedAt=now;else if(l.s>this.s+12)this.passedAt=now}
    if(l.s-this.s>GONE&&this.sight.on.at(Math.max(0,this.s))<l.s-this.s||this.s<3)this.state='gone';
  }
  private near(l:LaneLearner){return Math.abs(this.s-l.s)<12}

  // ---- Coming the other way ----
  private oncoming(l:LaneLearner,dt:number){
    const {way}=this,places=way.location.lane!.places,d=this.def as Extract<LaneUserDef,{kind:'oncoming'}>;
    const gap=this.gap(l),past=this.s<l.s-this.halfLength-CAR.halfLength;
    const cruise=Math.min(this.mph*MPH,this.sight.back.speed(this.s));
    if(past){this.meeting=null;this.indicating='off';if(this.round&&this.s<this.round.at-this.round.length/2-TAPER)this.round=null;this.go(cruise,dt);return}
    // (Once seen it has seen the learner too, and the two settle who goes where.)
    if(this.seenAt===null){this.go(cruise,dt);return}
    const inside=places.find(p=>learnerIn(way,p,l)),by=places.find(p=>beside(p,l)&&(p===this.round||p.at<this.s+2));
    const clear=(lat:number)=>this.room(l,lat)>=BESIDE;
    // Tucked into a place of its own: it stays there till the learner is by. (The learner not coming, it goes on when that can be done.)
    if(this.round&&this.round.side==='right'&&Math.abs(this.s-this.round.at)<1.2&&clear(this.lat)&&by!==this.round){
      this.drive(0,dt);this.step(dt);this.meeting={ask:'through',place:this.round};this.indicating='left';this.backTo=null;
      return;
    }
    // The learner is out of the way: by, slowly. (Beside a place on the right: round by that.)
    if(inside&&Math.abs(l.speed)<2.5){
      if(this.round&&this.round!==inside&&this.s<this.round.at-this.round.length/2)this.round=null;
      this.meeting={ask:'wait',place:inside};this.indicating='off';this.backTo=null;this.waits=0;this.stuck=0;
      this.go(Math.min(cruise,clear(this.latAt(l.s+this.halfLength))||gap>6?this.slowing(gap):0),dt,gap<4&&!clear(this.latAt(this.s))?gap-1.2:Infinity);
      return;
    }
    if(by&&(Math.abs(l.speed)<.6||this.round===by)&&this.s>by.at-by.length/2-4&&(this.s>by.at+by.length/2+1||this.round===by)){
      this.round=by;this.meeting={ask:'wait',place:by};this.indicating='left';this.backTo=null;this.waits=0;this.stuck=0;
      this.go(Math.min(cruise,this.slowing(gap)),dt,clear(this.latAt(l.s))||gap>4?Infinity:gap-1.5);
      return;
    }
    // Backing up to let the learner on.
    if(this.backTo){this.back(l,dt);return}
    // The next place between them, still ahead of the learner (or beside), and not yet passed by this one.
    const between=places.filter(p=>p.at+(p.side==='right'?byPlace(p):p.length/2-1)>l.s&&p.at<this.s+1).sort((a,b)=>a.at-b.at),next=between[0]??null;
    if(next){
      const short=next.side==='right'?l.s<next.at-byPlace(next):l.s+CAR.halfLength<next.at-next.length/2-TAPER+2;
      if(next.side==='left'){
        // Its far side of a place on the learner's left. (The learner stays short of it: beside it then, for the learner to come by through it.)
        this.waits=short&&this.stood>1?this.waits+dt:this.waits;
        const over=this.waits>LEFT_TO_IT,stop=over?next.at:next.at+next.length/2+TAPER+this.halfLength;
        this.meeting=over&&Math.abs(this.s-next.at)<1.5?{ask:'through',place:next}:{ask:'in',place:next};
        this.hold(stop,cruise,gap,dt);
      }else{
        // A place on its own left: the learner beside it, it goes round by it; the learner standing short of it, it goes in, for the learner to come by.
        const tuck=short&&(this.stood>2.5||this.round===next||gap>45&&this.s-next.at<12);
        this.meeting=tuck?{ask:'wait',place:next}:{ask:'opposite',place:next};
        if(tuck&&(this.round===next||this.s>next.at+next.length/2+2)){this.round=next;this.indicating='left';this.hold(next.at,cruise,gap+40,dt)}
        else this.hold(next.at+next.length/2+TAPER+this.halfLength+1,cruise,gap,dt);
      }
      this.stuck=Math.abs(this.speed)<.1&&this.stood>1&&!short?this.stuck+dt:0;
      if(this.stuck>PATIENCE)this.turnBack();
      return;
    }
    // Nowhere between them: whoever is nearer a place backs up to it.
    this.hold(-Infinity,cruise,gap,dt);
    const mine=this.behind(),last=places.filter(p=>p.kind!=='start'&&p.at<l.s).sort((a,b)=>b.at-a.at)[0]??places.find(p=>p.at<l.s)??null;
    const nearer=!last||mine&&mine.at-this.s<l.s-last.at;
    if(Math.abs(this.speed)<.1)this.stuck+=l.speed<-.1?-this.stuck:dt;
    this.meeting=last&&(!d.backs||!nearer)?{ask:'back',place:last}:{ask:'wait',place:null};
    if(this.stuck>(d.backs&&nearer?1.2:PATIENCE))this.turnBack();
  }
  /** The next place it came by that is on its own left, or failing that any; none: back out of sight. */
  private behind():LanePlace|null{
    const back=this.way.location.lane!.places.filter(p=>p.at-3>this.s).sort((a,b)=>a.at-b.at);
    return back.find(p=>p.side==='right')??back[0]??null;
  }
  private turnBack(){
    this.backTo=this.behind()??{id:'end',kind:'passing',at:this.way.length-4,side:'right',length:8,depth:2.5};this.backedUp=true;this.stuck=0;this.waits=0;this.round=null;
  }
  private back(l:LaneLearner,dt:number){
    const p=this.backTo!,own=p.side==='right';
    if(own)this.round=p;
    // (Into its own; or past one on the learner's left, which the learner then has.)
    const stop=own?p.at:p.at+p.length/2+TAPER+this.halfLength+1,left=stop-this.s;
    this.meeting={ask:'wait',place:null};
    if(left<.3){this.drive(0,dt);this.step(dt);if(Math.abs(this.speed)<.05)this.backTo=null;return}
    this.drive(-Math.min(BACKING,this.to(left)),dt);this.step(dt);
  }
  /** On towards `stop`, never nearer the learner than SHORT. */
  private hold(stop:number,cruise:number,gap:number,dt:number){
    const d=Math.min(this.s-stop,gap-SHORT);
    this.drive(Math.min(cruise,this.to(d)),dt,d<1||this.speed*this.speed/(2*BRAKES)>d);this.step(dt);
  }
  /** Past a car standing by: slowly once it is near. */
  private slowing(gap:number){return Math.sqrt(PASSING*PASSING+2*1.4*Math.max(0,gap-3))}
  private go(v:number,dt:number,room=Infinity){this.drive(Math.min(v,room<Infinity?this.to(room):Infinity),dt,room<2);this.step(dt)}
  private step(dt:number){this.s+=this.dir*this.speed*dt;this.lat=this.latAt(this.s)}

  // ---- Going the learner's way, slower ----
  private ahead(l:LaneLearner,dt:number){
    const d=this.def as Extract<LaneUserDef,{kind:'ahead'}>;
    if(this.track){
      this.trackLength||=this.track.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-this.track![i]!.x,p.z-this.track![i]!.z),0);
      // (Not out in front of a learner too near, or too quick, to stop for it.)
      const coming=this.along<1&&l.s<d.from&&d.from-l.s<12+l.speed*l.speed/5;
      this.drive(coming?0:this.along<12||this.trackLength-this.along<16?2.2:this.mph*MPH,dt);
      this.along+=this.speed*dt;
      const p=this.onTrack(this.along),q=this.way.find(p.x,p.z);
      if(q){this.s=q.s;this.lat=q.lat}
      this.indicating=this.trackLength-this.along<45?(this.way.location.lane!.gates.find(g=>Math.abs(g.at-d.to)<3)?.side??'left'):this.along<14?'right':'off';
      if(this.along>=this.trackLength-.5)this.state='gone';
      return;
    }
    // A cyclist: along the lane, into the wider place at `to`, and there till the learner is well by.
    const p=this.way.location.lane!.places.find(p=>Math.abs(p.at-d.to)<4)!,base=-(this.way.half+p.depth*.62);
    this.over??=s=>this.own+(base-this.own)*pulledIn(p,s,7);
    this.drive(this.passedAt!==null&&l.s>this.s+25?0:Math.min(this.mph*MPH,this.to(p.at-this.s)),dt);
    this.step(dt);
  }

  // ---- On foot, towards the learner, on the learner's side ----
  private walk(l:LaneLearner,dt:number){
    const d=this.def as Extract<LaneUserDef,{kind:'walker'}>,out=-(this.way.half+1.55),by=l.s>this.s+5;
    const there=this.s-d.to<.3&&!this.onward;
    if(there&&!by){
      // Off the road at a gateway, standing till the car is by.
      this.lat=Math.max(out,this.lat-1.1*dt);this.speed=this.lat>out?1.1:0;
      const h=this.way.direction(this.s);this.faces=this.lat>out?Math.atan2(h.z,h.x):Math.atan2(-h.z,-h.x);
      return;
    }
    if(there)this.onward=true;
    if(this.onward&&this.lat<this.own-.05){this.lat=Math.min(this.own,this.lat+1.1*dt);this.speed=1.1;const h=this.way.direction(this.s);this.faces=Math.atan2(-h.z,-h.x);return}
    this.faces=null;
    // (A car upon them before they are there: in against the bank, and still.)
    if(this.s>l.s&&this.gap(l)<13&&!this.onward){this.lat=Math.max(-(this.way.half+.2),this.lat-.8*dt);this.speed=0;return}
    this.speed=this.mph*MPH;this.lat=Math.min(this.own,this.lat+.5*dt);
    this.s-=this.speed*dt;
  }
  private onward=false;
}

/** The learner on the lane, by where the car is and how it stands (null: off it). Kept to the part of the lane it was last on. */
export function onLane(way:LaneWay,car:()=>{x:number;z:number;heading:number;speed:number}):()=>LaneLearner|null{
  let last:number|undefined;
  return ()=>{
    const c=car(),q=way.find(c.x,c.z,last)??way.find(c.x,c.z);
    last=q?.s;
    return q&&{s:q.s,lat:q.lat,speed:c.speed*Math.cos(c.heading-way.heading(q.s))};
  };
}

export class LaneUsers implements SimModule{
  readonly id='lane-users';
  readonly users:readonly LaneUser[];
  private readonly sight:{on:LaneSight;back:LaneSight};
  constructor(readonly way:LaneWay,readonly learner:()=>LaneLearner|null,private readonly now:()=>Seconds,private readonly seed=1){
    this.sight={on:new LaneSight(way,1),back:new LaneSight(way,-1)};
    this.users=way.location.lane!.users.map(d=>new LaneUser(d,way,this.sight));
    this.reset();
  }
  get ahead(){return this.sight.on}
  reset():void{
    let a=(this.seed*2654435761)>>>0;
    const random=()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296};
    for(const u of this.users)u.begin(random);
  }
  fixedUpdate(dt:Seconds):void{const l=this.learner();if(l)for(const u of this.users)u.update(l,this.now(),dt)}
  dispose():void{}
}
