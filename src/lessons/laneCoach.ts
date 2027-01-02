import type {Seconds,Vec2} from '../contracts';
import {learnerIn,type LaneLearner,type LaneUser,type LaneUsers} from '../actors/laneUsers';
import type {Bend} from '../world/lanes/sight';
import type {LaneWay} from '../world/lanes/way';
import type {RoutineStep} from './instructor';
import {backPath,lanePath} from './lanePath';

/**
 * What the instructor coaches on a country lane (syllabus.ts, Country roads): slow enough for each bend to stop in half of
 * what is seen; meeting those who come the other way; room and patience for those on foot, on a bicycle and on a tractor; mud.
 * The figures are ours (a draft, not reviewed by an ADI), but the stopping distances: the Highway Code's (rule 126).
 */

/** Over the speed for a bend by this share and this much (m/s) for this long (seconds) is too fast for it. */
const OVER=1.12,OVER_BY=.9,OVER_FOR=.5;
/** Told of it this long before (seconds), where braking harder than this would be needed (m/s²). */
const AHEAD=[1.2,2,2.8] as const,FIRM=1.9;
/** By someone on foot at no more than this (10 mph), by a cyclist (15 mph), and over mud (20 mph); with a little over (m/s). */
const BY_WALKER=4.5,BY_CYCLIST=6.7,ON_MUD=8.9,GIVE=.7;
/** Behind someone slower: no nearer than this (metres), and this many seconds. */
const NEAREST=5,SECONDS=1.1;
/** The room to leave someone on foot or on a bicycle (metres: rule 163 has 1.5 for a cyclist, 2 for one walking in the road). */
const ROOM=1.5;
/** Mud is spoken of from this far (metres). */
const MUD_AHEAD=60;

export const LANE_WORDS={
  bend:'Slow down: you can\'t see round this bend.',
  in:'Someone\'s coming: pull into the passing place on your left.',
  opposite:'Someone\'s coming: stop opposite the passing place on your right.',
  back:'There\'s no room to pass here. Look all round, then reverse to the last passing place.',
  through:'They\'re waiting for you: drive on slowly.',
  coming:'Someone\'s coming: stop and leave them room.',
  walker:'Someone\'s walking on your side: slow right down and give them room.',
  behind:'Hold back and give them room. Pass when they pull in.',
  mud:'Mud on the road: slow down, and brake gently.',
  end:'That\'s the end of the lane. Pull into the lay-by on the left, please.'
} as const;
/** The speeds named for a bend (mph): what can be seen there says which. */
export const BEND_MPH=[10,15,20,25,30,35] as const;
/** What to say at a bend, with the speed that would do for the least that is seen in it (m/s, rounded down to five). */
export const bendWords=(speed:number)=>`${LANE_WORDS.bend} ${BEND_MPH.reduce<number>((n,v)=>speed*2.237>=v?v:n,BEND_MPH[0])} mph would do here.`;
/** What to work on, said as "Next time, …" (and in the report). */
export const LANE_COACHING={
  bend:'slow down before the bend: be able to stop in half the distance you can see',
  meeting:'slow down as soon as you see someone coming, and use the nearest passing place',
  walker:'pass people on foot at 10 mph or less, with plenty of room',
  cyclist:'pass cyclists slowly, with plenty of room',
  behind:'hold back from the one in front until there is room to pass',
  mud:'slow down for mud on the road',
  look:'look all round before you reverse',
  layby:'pull right into the lay-by, off the lane'
} as const;

export interface LaneCoachInput{
  way:LaneWay;users:LaneUsers;
  learner:()=>LaneLearner|null;
  now:()=>Seconds;
  /** The learner has just looked all round. */
  looked:()=>boolean;
  /** What this lesson coaches. */
  has:(c:'bends'|'meeting'|'road-users')=>boolean;
  reminders:boolean;
  say:(text:string)=>void;unsay:(text:string)=>void;
  /** For the report: something done well, or to work on. */
  good:(text:string)=>void;workOn:(advice:string,safety:boolean)=>void;
}

export class LaneCoach{
  readonly bends:Bend[];
  /** Done, and done well: bends, those met, and mud. */
  readonly tally={bends:0,slow:0,met:0,well:0};
  private bend=0;private over=0;private told=new Set<string>();private last=-99;
  private judged=new Set<string>();private close=new Map<string,number>();private mud=new Map<number,{most:number;done:boolean}>();
  private asked:{text:string;holds:()=>boolean}|null=null;
  private praised=-99;
  constructor(private readonly input:LaneCoachInput){
    const end=input.way.location.lane!.places.find(p=>p.kind==='end')!;
    this.bends=input.users.ahead.bends(50,end.at-30);
  }

  private tell(key:string,text:string,holds:()=>boolean){
    const now=this.input.now();
    if(!this.input.reminders||this.told.has(key)||now-this.last<1.5)return;
    this.told.add(key);this.last=now;
    if(this.asked&&!this.asked.holds())this.input.unsay(this.asked.text);
    this.asked={text,holds};this.input.say(text);
  }
  /** (Every meeting has its word; bends, now and then.) */
  private praise(every=25){const now=this.input.now();if(now-this.praised<every||this.meeting()&&this.input.has('meeting'))return;this.praised=now;this.input.say(this.tally.well%2?'Well done, that was good.':'Good.')}
  private fault(advice:string,safety:boolean,say=true){this.input.workOn(advice,safety);if(say&&this.input.now()-this.praised>6){this.praised=this.input.now();this.input.say(`Next time, ${advice}.`)}}

  /** The one coming the other way that is being met. */
  private meeting():LaneUser|null{return this.input.users.users.find(u=>u.visible&&u.def.kind==='oncoming'&&u.seenAt!==null&&u.passedAt===null&&!!u.meeting)??null}
  private slower():LaneUser|null{const l=this.input.learner();return l?this.input.users.users.find(u=>u.visible&&u.def.kind==='ahead'&&u.passedAt===null&&u.s>l.s&&u.s-l.s<60&&u.seenAt!==null)??null:null}
  private onFoot():LaneUser|null{const l=this.input.learner();return l?this.input.users.users.find(u=>u.visible&&u.def.kind==='walker'&&u.passedAt===null&&u.s>l.s&&u.seenAt!==null)??null:null}
  private gap(u:LaneUser,l:LaneLearner){return u.s-l.s-u.halfLength-2.15}

  update(dt:Seconds):void{
    const l=this.input.learner();
    if(!l)return;
    const {users}=this.input,see=users.ahead;
    if(this.asked&&!this.asked.holds()){this.input.unsay(this.asked.text);this.asked=null}

    // Bends: each judged once the car is out of it.
    while(this.bend<this.bends.length&&l.s>this.bends[this.bend]!.to){
      const b=this.bends[this.bend++]!,fast=this.over>=OVER_FOR;
      this.tally.bends++;this.over=0;
      if(this.input.has('bends')){if(fast)this.fault(LANE_COACHING.bend,true);else{this.tally.slow++;this.tally.well++;if(this.tally.slow%3===1)this.praise()}}
      this.told.delete(`bend-${b.from}`);
    }
    const b=this.bends[this.bend];
    if(b&&l.speed>2){
      if(l.s>b.from-4&&l.speed>see.speed(l.s)*OVER+OVER_BY)this.over+=dt;
      // (Said where the speed it has will be too much soon, and it is not braking for it enough.)
      const soon=AHEAD.some(t=>{const d=l.speed*t,v=see.speed(l.s+d);return l.s+d>b.from-2&&l.s+d<b.to&&l.speed>v+1&&(l.speed*l.speed-v*v)/(2*Math.max(3,d))>FIRM});
      // (Or in it, and too fast for what is seen there.)
      if((soon||this.over>.25)&&this.input.has('bends')){const from=l.speed;this.tell(`bend-${b.from}`,bendWords(see.speed(Math.max(l.s,b.worst))),()=>{const q=this.input.learner();return !!q&&q.s<b.to&&q.speed>from*.7})}
    }

    // One coming the other way.
    const m=this.meeting();
    if(m&&this.input.has('meeting')){
      const ask=m.meeting!.ask,text=ask==='wait'?(m.meeting!.place?null:LANE_WORDS.coming):LANE_WORDS[ask];
      const place=m.meeting!.place?.id??'';
      if(text&&!(ask==='in'&&m.meeting!.place&&learnerIn(this.input.way,m.meeting!.place,l)))this.tell(`${m.id}-${ask}-${place}`,text,()=>m.passedAt===null&&m.meeting?.ask===ask);
    }
    // (Backing up, for one coming: a look all round first. Judged as the car begins to.)
    if(m?.meeting?.ask==='back'&&this.input.has('meeting')&&l.speed<-.4&&!this.judged.has(`${m.id}-look`)){this.judged.add(`${m.id}-look`);if(!this.input.looked())this.fault(LANE_COACHING.look,true)}
    const f=this.onFoot();
    if(f&&this.input.has('road-users')&&f.s-l.s<55)this.tell(`${f.id}`,LANE_WORDS.walker,()=>f.passedAt===null&&(this.input.learner()?.speed??0)>BY_WALKER);
    const a=this.slower();
    if(a&&this.input.has('road-users')){
      const gap=this.gap(a,l),near=gap<Math.max(NEAREST,l.speed*SECONDS)&&l.speed>1&&Math.abs(a.lat-l.lat)<a.halfWidth+1.4;
      if(gap<Math.max(14,l.speed*2.4))this.tell(a.id,LANE_WORDS.behind,()=>a.passedAt===null);
      this.close.set(a.id,(this.close.get(a.id)??0)+(near?dt:0));
    }
    for(const u of users.users)if(!u.backedUp&&u.meeting&&(u.meeting.ask==='in'||u.meeting.ask==='opposite'||u.meeting.ask==='back'))this.hadPlace.add(u.id);
    // Each judged once the learner is by (or it has turned off).
    for(const u of users.users){
      if(this.judged.has(u.id)||u.passedAt===null&&!(u.state==='gone'&&u.def.kind==='ahead'))continue;
      this.judged.add(u.id);
      const meets=u.def.kind==='oncoming';
      if(!this.input.has(meets?'meeting':'road-users'))continue;
      this.tally.met++;
      const faults:string[]=[];
      // (It had to back up though there was a place for the learner to use; or the learner never slowed.)
      if(meets){if(u.backedUp&&this.hadPlace.has(u.id)||u.passing.speed>5.5)faults.push(LANE_COACHING.meeting)}
      else if(u.body==='walker'){if(u.passing.speed>BY_WALKER+GIVE||u.passing.room<.8)faults.push(LANE_COACHING.walker)}
      else{
        if((this.close.get(u.id)??0)>1.2)faults.push(LANE_COACHING.behind);
        if(u.passing.beside&&(u.passing.speed>BY_CYCLIST+GIVE||u.passing.room<ROOM-.2))faults.push(LANE_COACHING.cyclist);
      }
      const who={car:'a car',van:'a van',tractor:'a tractor',cyclist:'a cyclist',walker:'someone on foot'}[u.body];
      if(faults.length)for(const [k,x] of faults.entries())this.fault(x,true,k===0);
      else{this.tally.well++;this.input.good(`${meets?'Meeting':'Patient with'} ${who}${meets?'':', with room'}.`);this.praise(4)}
    }

    // Mud.
    if(this.input.has('road-users'))for(const [k,q] of this.input.way.location.lane!.mud.entries()){
      const from=q.at-q.length/2,to=q.at+q.length/2;
      if(l.s>from-MUD_AHEAD&&l.s<from&&see.at(l.s)>from-l.s&&l.speed>ON_MUD*.8)this.tell(`mud-${k}`,LANE_WORDS.mud,()=>{const p=this.input.learner();return !!p&&p.s<to&&p.speed>ON_MUD*.8});
      const was=this.mud.get(k)??{most:0,done:false};
      if(l.s>from&&l.s<to)was.most=Math.max(was.most,l.speed);
      if(l.s>to&&!was.done&&was.most>0){was.done=true;if(was.most>ON_MUD+GIVE)this.fault(LANE_COACHING.mud,false);else{this.tally.well++;this.input.good('Slowing down for the mud.')}}
      this.mud.set(k,was);
    }
  }
  /** Those the learner had a place to meet at, or to go back to, before they backed up themselves. */
  private readonly hadPlace=new Set<string>();

  /** The bends, all together, for the report. */
  summary():string[]{const {bends,slow}=this.tally;return this.input.has('bends')&&slow?[`${slow} of ${bends} bends: slow enough to stop in what you could see.`]:[]}
  /** Stopped at the end: in the lay-by. */
  pulledUp():void{
    const l=this.input.learner(),p=this.input.way.location.lane!.places.find(p=>p.kind==='end')!;
    if(l&&learnerIn(this.input.way,p,l))this.input.good('Final pull-up: in the lay-by, off the lane.');else this.input.workOn(LANE_COACHING.layby,false);
  }

  /** What to do now, step by step: for the meeting in hand, the one ahead, or the next bend. */
  steps():RoutineStep[]|null{
    const l=this.input.learner();
    if(!l)return null;
    const out:RoutineStep[]=[],add=(label:string,done:boolean,wrong=false)=>out.push({label,state:wrong?'wrong':done?'done':'todo'});
    const m=this.input.has('meeting')?this.meeting():null,f=this.input.has('road-users')?this.onFoot():null,a=this.input.has('road-users')?this.slower():null;
    if(m){
      const {ask,place}=m.meeting!,still=Math.abs(l.speed)<.5;
      if(ask==='through')add('Drive on slowly',false);
      else if(ask==='back'){add('Look all round',this.input.looked());add('Reverse to the passing place',false)}
      else{
        add('Slow down',l.speed<5);
        if(ask==='in'||place?.side==='left')add('Into the passing place',!!place&&learnerIn(this.input.way,place,l));
        else if(place)add('Stop opposite the passing place',still);
        else add('Stop',still);
        add('Let them past',false);
      }
    }else if(f&&f.s-l.s<55){add('Slow right down',l.speed<=BY_WALKER+GIVE);add('Give them room',this.gap(f,l)<3&&f.passing.beside)}
    else if(a){add('Hold back',this.gap(a,l)>Math.max(NEAREST,l.speed*SECONDS));add('Pass when they pull in',false)}
    else{
      const b=this.bends[this.bend];
      if(!b||!this.input.has('bends')||b.from-l.s>45)return null;
      add('Slow for the bend',l.speed<=this.input.users.ahead.speed(Math.max(l.s,Math.min(b.worst,l.s+l.speed*1.5)))*OVER+OVER_BY);
    }
    const next=out.find(k=>k.state==='todo');
    if(next)next.state='next';
    return out;
  }

  /** The line for assisted steering, and where that changes: into the place on the left while one is to be let by. */
  private intoId='';
  steering():{key:string;path:()=>Vec2[];back:()=>Vec2[]|null}{
    const l=this.input.learner(),m=this.meeting(),meet=m?.meeting,place=meet?.place??null,into=place?.side==='left'&&meet!.ask!=='back'&&l&&l.s<place.at-place.length/2-1?place:null;
    if(into)this.intoId=into.id;
    else if(this.intoId&&l){const p=this.input.way.place(this.intoId)!;if(l.s>p.at+p.length/2+9)this.intoId=''}
    const back=meet?.ask==='back'?place:null;
    return {key:`${this.intoId}|${back?.id??''}`,path:()=>lanePath(this.input.way,this.input.way.place(this.intoId)??(back?.side==='left'?back:null)),back:()=>back&&l?backPath(this.input.way,l.s,back):null};
  }
}
