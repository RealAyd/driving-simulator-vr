import type {EventSink,Seconds,SimModule} from '../contracts';
import {RoadNetwork,type RoadPos,type Route,type RouteLeg,type RouteStep} from './route';
import {stopPlace} from './pullUp';
import {pointAtAlong,roadHalfWidth,sampleRoad} from '../world/roadGeometry';
import {canTurn} from './canTurn';
import {standsAtLine} from '../assessment/giveWayLines';
import {isTellMeAnswer,type ShowMeQuestion,type TellMeQuestion} from './vehicleChecks';
import {Manoeuvre,isBayPark,type ManoeuvreFault,type ManoeuvreInput,type ManoeuvreKind} from './manoeuvres';

/**
 * The examiner on a mock test: the briefing, each direction in good time before the junction (spoken and shown),
 * and a check that the learner took the road asked for. A wrong turn is not a fault in itself: the examiner says so
 * and gives new directions from where the car is. After the route, the learner is asked to pull up on the left;
 * stopping ends the test.
 */

export interface ExaminerLearner{x:number;z:number;heading:number;speed:number;
  /** Traffic stopped close in front (queueing, not pulling up). */
  blocked?:boolean;
  /** Stopped at a red light: waiting, not pulling up. */
  atLights?:boolean}
/** Told about each direction and how it went (the mock test assessor scores the manoeuvres). */
export interface ExaminerListener{
  direction?(step:RouteStep):void;
  done?(step:RouteStep,followed:boolean):void;
  pullUp?():void;
  /** Stopped at the side of the road after the pull-up request: the test ends here. */
  pulledUp?():void;
  /** The tell me question was answered (before driving). */
  tellMe?(question:TellMeQuestion,correct:boolean,answer:string):void;
  /** The show me question was asked (while driving). */
  showMe?(question:ShowMeQuestion):void;
  /** A manoeuvre (or the emergency stop) was asked for, and how it went once finished (`skipped`: not done, no place for it
   * or driven past it). */
  manoeuvreStart?(kind:ManoeuvreKind):void;
  manoeuvreDone?(kind:ManoeuvreKind,faults:readonly ManoeuvreFault[],notes:readonly string[],skipped?:boolean):void;
}

/** So many routes are looked at for a mock test (a small area has few good ones); one that scores this near its length is taken. */
const TRIES=24,GOOD=.9;
/** Metres driven for the first time count whole, the second time this much; more often than that, against the route. */
const SECOND=.4,MORE=-.5,PIECE=10;
/** After the last direction the road carries on at least this far with no turn (metres): room to be asked to pull up, and to do it.
 * Without it a route counts this much less; so far on the way is planned. */
const PULL_UP_ROOM=175,NO_ROOM=400,ONWARD=320;
/** A way this long (metres) has at least so many directions, or counts so much less: another as long is taken before it. */
const LONG=2000,FEW=5;
/** The last direction has at least this much road after it (metres). */
const ROAD_AFTER=20;

/**
 * A mock test's way: the longest of several with the least driven again, ending where there is road enough to pull up. Preview and
 * examiner must make the same choice, so all of it goes by the seed. `room`: nothing is asked for within so far of the start (metres);
 * where every way does, there is none (no steps, no legs).
 */
export function planMock(net:RoadNetwork,pos:RoadPos,length:number,seed:number,room=0):Route{
  const own=longest(net,pos,length,seed,room),links=own.score<length*GOOD?net.withLinks():null;
  // (Too short by the streets alone: by the short slip roads between them too, if that is longer. Wakefield, Albert Drive, no left turn at its end.)
  const by=links&&longest(links,pos,length,seed,room);
  return (by?.route&&by.score>own.score&&by.route.length>=(own.route?.length??0)?by.route:own.route)??(room>0?{steps:[],legs:[],length:0}:net.plan(pos,length,seed));
}
function longest(net:RoadNetwork,pos:RoadPos,length:number,seed:number,room:number):{route:Route|null;score:number}{
  let best:Route|null=null,most=-Infinity;
  for(let k=0;k<TRIES;k++){
    // (The usual mix first, no street again: in most towns that is a whole test.)
    const {route,score:worth}=ended(net,net.plan(pos,length+NO_ROOM,seed+k*7919,{canTurn:legs=>canTurn(net,legs),...(k<4?{}:{again:true})}));
    if(room>0&&!((route.steps[0]?.distance??0)>=room))continue;
    const score=worth-(route.length>=LONG&&route.steps.length<FEW?NO_ROOM:0);
    if(score>most){best=route;most=score}
    if(most>=length*GOOD)break;
  }
  return {route:best,score:most};
}
/** A route up to where it is best ended, and what it is worth (metres). */
function ended(net:RoadNetwork,route:Route):{route:Route;score:number}{
  const driven=new Map<string,number>(),worth:number[]=[],ends:number[]=[];
  let sum=0,so=0;
  for(const l of route.legs){
    const from=Math.min(l.from,l.to),to=Math.max(l.from,l.to);
    for(let p=Math.floor(from/PIECE);p*PIECE<to;p++){
      const key=`${l.road.id}|${p}`,n=driven.get(key)??0,m=Math.min(to,(p+1)*PIECE)-Math.max(from,p*PIECE);
      driven.set(key,n+1);sum+=m*(n===0?1:n===1?SECOND:MORE);
    }
    ends.push(so+=to-from);worth.push(sum);
  }
  let best:{route:Route;score:number}={route,score:route.length>0?-NO_ROOM:-Infinity};
  route.steps.forEach((s,i)=>{
    const leg=ends.findIndex(e=>Math.abs(e-s.distance)<.5),next=route.legs[leg+1];
    if(leg<0||!next)return;
    const legs=onward(net,{road:next.road,dir:next.dir,along:next.from,next:net.after(route.legs.slice(0,leg+2))});
    // (Not with a turn into a road of a few metres: with no way beyond it the car drove past, to the end of the close, and stood there.)
    if(lengthOf(legs)<ROAD_AFTER)return;
    const score=worth[leg]!-(roomToPullUp(legs)?0:NO_ROOM);
    if(score>best.score)best={route:{steps:route.steps.slice(0,i+1),legs:[...route.legs.slice(0,leg+1),...legs],length:s.distance},score};
  });
  return best;
}
const lengthOf=(legs:readonly RouteLeg[])=>legs.reduce((n,l)=>n+Math.abs(l.to-l.from),0),roomToPullUp=(legs:readonly RouteLeg[])=>lengthOf(legs)>=PULL_UP_ROOM;
/** Whether a route ends where there is road enough to be asked to pull up, and to do it. */
export const endsWithRoom=(net:RoadNetwork,route:Route):boolean=>{const l=route.legs.at(-1);return !!l&&roomToPullUp(onward(net,{road:l.road,dir:l.dir,along:l.from}))};
/** On along the road, short of its end where it leads nowhere (the barrier at the edge of the area, a hedge), and short of where it
 * turns: nobody is told of a turn after the last direction. */
function onward(net:RoadNetwork,pos:RoadPos):RouteLeg[]{
  const {legs,ends}=net.wayAhead(pos,null,ONWARD,undefined,undefined,net.scraps),turn=legs.findIndex((l,i)=>i>0&&turned(legs[i-1]!,l)>.6),on=turn<0?legs:legs.slice(0,turn),last=on.at(-1);
  return turn<0&&!ends||!last?on:[...on.slice(0,-1),{...last,to:last.to-last.dir*Math.min(SHORT_OF_END,Math.abs(last.to-last.from)/2)}];
}
const SHORT_OF_END=14;
/** How much the way turns from one leg to the next (radians). */
const turned=(a:RouteLeg,b:RouteLeg)=>{
  const p=pointAtAlong(a.road,a.to).direction,q=pointAtAlong(b.road,b.from).direction,d=(p.x*q.x+p.z*q.z)*a.dir*b.dir;
  return Math.acos(Math.max(-1,Math.min(1,d)));
};

export const TELL_ME_INTRO='Before we start, I\'m going to ask you a vehicle safety question.';
export const BRIEFING='This is your mock driving test. Please follow the road ahead, unless traffic signs direct you otherwise or I ask you to turn. I\'ll give you directions in good time. Move off when you\'re ready.';
export const PULL_UP='Please pull up on the left at the next safe and convenient place.';
export const END='Thank you. That\'s the end of your test.';
export const REDIRECT='That\'s fine, I\'ll give you new directions.';

/** Spoken this far before the junction (metres): about five seconds at 30 mph, more where roads are quicker. */
const ANNOUNCE=70;
/** A manoeuvre is asked for only this far (metres) from the next junction on the route: room to do it. */
const QUIET=90;
/** The manoeuvre asked for instead of one the streets have no place for. */
const OTHER:Partial<Record<ManoeuvreKind,ManoeuvreKind>>={'parallel-park':'pull-up-right','pull-up-right':'parallel-park'};
/** A link after a junction: the road that begins within this far of it is still where that turn leads (metres). */
const LINK=45;
/** Standing this long at the kerb behind stopped traffic is having pulled up there, not queueing (s). */
const QUEUE=30;
/** And this long at a give way line, waiting for whoever is coming. */
const AT_LINE=15;
/** A junction this close after the one just announced (metres along the route) is announced with it. */
const CLOSE_AFTER=90;
/** A junction this close after another: the learner is through the first one sooner (and may be into this one). */
const QUICK_AFTER=40;

/** After the last manoeuvre of a lesson on them (metres), and how often its route is made longer for one with no room yet. */
const LAST_STRETCH=300,LONGER=4;
/** Pulling up is asked for this far after the last turn (metres). */
const PULL_UP_AFTER=60;
/** So much longer to stand before it is pulling up, once the one in the way is out of it (s). */
const GO_ON=4;
/** A new direction after the request is heard for this long (s), and slowed down for from there to the speed of a turn (m/s, m/s²). */
const HEARD=3,TURN_SPEED=4,TURN_BRAKING=2.5;
/** New directions are looked for with this much road left beyond that (metres). */
const TURNING_LEFT=40;
/** Along a road, not across it: how nearly the car points its way (the cosine). */
const ALONG=.8;


export class Examiner implements SimModule{
  readonly id='examiner';
  steps:RouteStep[]=[];
  /** The planned way (for assisted steering along the route). */
  legs:RouteLeg[]=[];
  index=0;
  /** The step announced together with the one before it (not said again when it comes). */
  private toldAhead=-1;
  phase:'tell-me'|'briefing'|'driving'|'manoeuvre'|'pull-up'|'stopping'|'finished'='briefing';
  /** The manoeuvre being done (phase 'manoeuvre'). */
  manoeuvre:Manoeuvre|null=null;
  private manoeuvresDone=0;
  /** Asked for without being done (driven past, no straight for the emergency stop), and times the route was made longer for
   * one still to ask for. */
  private tries=0;
  private longer=0;
  /** Metres of the route after its last direction. */
  private tail=0;
  /** When a place for the next manoeuvre was last looked for. */
  private placeTried=0;
  /** The last thing said (the Task button repeats it). */
  lastSaid='';
  private time=0;
  private spoken=false;
  private near=false;
  /** Closest the car has come to the current junction (metres). */
  private closest=Infinity;
  private offRoute=0;
  /** When new directions were last given (they are not given again for a while, and said briefly). */
  private lastRedirect=-Infinity;
  private stoppedFor=0;
  private sincePullUp=0;
  /** Something stood just in front of the learner a step ago. */
  private wasBlocked=false;
  /** The metres of the test done before the way now followed was planned. */
  private planFrom=0;
  private routeDone=0;
  private pullUpAsked=false;
  private tellMeAsked=false;
  private showMeAsked=false;
  /** Seconds since the last direction (the show me question waits for a quiet stretch). */
  private sinceDirection=0;

  constructor(private readonly net:RoadNetwork,private readonly learner:()=>ExaminerLearner,private readonly options:{
    target:number;seed:number;say:(text:string)=>void;events:EventSink;onComplete:()=>void;listener?:ExaminerListener;
    /** A new route was planned (at the start, and after a wrong turn): `legs` has the way to follow. */
    onPlan?:()=>void;
    /** Vehicle safety questions for this test: one tell me (asked before driving, answered on screen with
     *  `answerTellMe`) and one show me (while driving). Without them the test starts with the briefing. */
    tellMe?:TellMeQuestion;showMe?:ShowMeQuestion;
    /** Shows the tell me question's choices (the answer comes back through `answerTellMe`). */
    askTellMe?:(question:TellMeQuestion)=>void;
    /** Plans the route instead of the usual mix of junctions (a lesson's route). */
    planner?:(start:RoadPos,target:number,seed:number)=>Route;
    /** What is said to begin, to ask for the pull-up, and at the end (an instructor's words on a lesson). */
    words?:{briefing?:string;pullUp?:string;end?:string};
    /** A junction to be told on its own, not with the one close after it (how to signal there is said with it). */
    alone?:(step:RouteStep)=>boolean;
    /** Driven to the route's end before the pull-up, not only to its last direction (what the lesson is about may be on the
     * road after it). */
    toTheEnd?:boolean;
    /** Manoeuvres to ask for, in order, spread over the drive (manoeuvres.ts), and what they need from the car. */
    manoeuvres?:readonly ManoeuvreKind[];
    manoeuvreInput?:Omit<ManoeuvreInput,'say'>;
    /** The manoeuvres on their own: each asked for as soon as the car is moving, and the drive ends after the last
     *  (one not asked for, nowhere suitable yet, is asked for again further on). */
    manoeuvresOnly?:boolean}){}

  private get briefing(){return this.options.words?.briefing??BRIEFING}
  private get pullUpWords(){return this.options.words?.pullUp??PULL_UP}
  private get endWords(){return this.options.words?.end??END}

  private say(text:string){this.lastSaid=text;this.options.say(text)}
  private key=(r:{name?:string|undefined;id:string})=>r.name??r.id;

  /** `room`: only a way with a direction to give, the first no nearer than this (metres); without one, the way stays as it is. */
  private plan(length:number,seed:number,room=0):boolean{
    const l=this.learner();
    const pos=this.net.locate(l.x,l.z,l.heading);
    if(!pos)return false;
    const route=this.options.planner?this.options.planner(pos,length,seed):planMock(this.net,pos,length,seed,room);
    if(room>0&&!((route.steps[0]?.distance??0)>=room))return false;
    this.tail=route.length-(route.steps.at(-1)?.distance??0);
    // (Nowhere to be sent from here: on along the road, for as far as it goes.)
    this.steps=route.steps;this.legs=route.legs.length?route.legs:onward(this.net,pos);this.planFrom=this.routeDone;
    this.index=0;this.toldAhead=-1;this.spoken=false;this.near=false;this.offRoute=0;this.closest=Infinity;
    this.options.onPlan?.();
    return true;
  }

  reset():void{
    this.time=0;this.planFrom=0;this.phase=this.options.tellMe?'tell-me':'briefing';this.stoppedFor=0;this.sincePullUp=0;this.routeDone=0;this.lastSaid='';this.pullUpAsked=false;
    this.tellMeAsked=false;this.showMeAsked=false;this.sinceDirection=0;this.lastRedirect=-Infinity;this.manoeuvre=null;this.manoeuvresDone=0;this.tries=0;this.longer=0;this.placeTried=0;
    this.plan(this.options.target,this.options.seed);
  }

  /** The learner's answer to the tell me question (one of the choices shown); then the drive begins. */
  answerTellMe(answer:string):void{
    const q=this.options.tellMe;
    if(this.phase!=='tell-me'||!q)return;
    this.options.listener?.tellMe?.(q,isTellMeAnswer(q,answer),answer);
    this.phase='briefing';this.time=0;
  }

  /** Standing at the line at the end of a road: giving way, not pulling up there. */
  private atLine(l:ExaminerLearner):boolean{return this.stoppedFor<=AT_LINE&&standsAtLine(this.net.location,l)}

  /** Whether a road is one the way goes on to just after a junction (into a short link first, the road beyond it is where the car soon is). */
  private goesOnto(step:RouteStep,pos:RoadPos):boolean{
    let so=0;
    for(const l of this.legs){
      if(so>step.distance-.5&&so<step.distance+LINK&&l.road===pos.road&&l.dir===pos.dir)return true;
      so+=Math.abs(l.to-l.from);
    }
    return false;
  }

  /** Say the current direction (or the last thing said) again. */
  repeat():void{if(this.lastSaid)this.options.say(this.lastSaid)}

  fixedUpdate(dt:Seconds):void{
    this.time+=dt;
    const l=this.learner();
    if(this.phase==='tell-me'){
      // Asked once, then waiting for the answer (the car is parked).
      if(this.time>.3&&!this.tellMeAsked){
        this.tellMeAsked=true;
        this.say(`${TELL_ME_INTRO} ${this.options.tellMe!.question}`);
        this.options.events.emit('examiner.question',{kind:'tell-me',id:this.options.tellMe!.id});
        this.options.askTellMe?.(this.options.tellMe!);
      }
      return;
    }
    if(this.phase==='briefing'){
      if(this.time>.3){this.say(this.briefing);this.phase='driving'}
      return;
    }
    if(this.phase==='manoeuvre'){
      const m=this.manoeuvre!;
      m.update(dt);
      if(m.done){
        this.manoeuvre=null;
        const only=!!this.options.manoeuvresOnly;
        // (A bay park with no free bay: nothing else to try in the car park, so the drive ends.)
        if(only&&m.skipped&&isBayPark(m.kind)){this.phase='stopping';this.time=0;this.say(this.endWords);return}
        // Not done, on a lesson: asked for again further on (once more, on a lesson with others to come).
        const again=m.skipped&&!!this.options.words&&(only||++this.tries<2);
        if(!again){this.manoeuvresDone++;this.tries=0}
        this.options.listener?.manoeuvreDone?.(m.kind,m.faults,m.notes,m.skipped);
        this.options.events.emit('examiner.manoeuvre',{kind:m.kind,done:!m.skipped,faults:m.faults.length});
        if(only&&this.manoeuvresDone>=(this.options.manoeuvres?.length??0)){this.phase='stopping';this.time=0;this.say(this.endWords);return}
        // On from here: the rest of the route planned from where the car now is.
        this.phase='driving';this.sinceDirection=0;
        // (A lesson on them, all done: a last short stretch.)
        const all=!!this.options.words&&this.manoeuvresDone>=(this.options.manoeuvres?.length??0);
        this.plan(all?LAST_STRETCH:Math.max(600,this.options.target-this.routeDone),this.options.seed+101*this.manoeuvresDone+13*this.tries);
      }
      return;
    }
    if(this.phase==='driving'){
      this.sinceDirection+=dt;
      const step=this.steps[this.index];
      // A manoeuvre, spread over the drive: once that share of the route is done, on a quiet stretch (moving, no
      // direction coming up).
      const kinds=this.options.manoeuvres??[],input=this.options.manoeuvreInput;
      const next=kinds[this.manoeuvresDone];
      // (A lesson: one after each junction. A test: spread over the drive.)
      const share=this.options.words?1:Math.min(this.steps.length-1,Math.ceil((this.manoeuvresDone+1)*this.steps.length/(kinds.length+1)));
      // (A bay park on its own: asked for at once, from a standstill in the car park's aisle.)
      const atOnce=!!next&&!!this.options.manoeuvresOnly&&isBayPark(next);
      if(next&&input&&(atOnce||(this.options.manoeuvresOnly||this.index>=Math.max(1,share))&&this.sinceDirection>3&&l.speed>3&&!this.spoken&&(!step||Math.hypot(l.x-step.at.x,l.z-step.at.z)>QUIET))){
        const kind=atOnce?next:this.manoeuvreHere(next,input,l);
        if(kind){
          this.manoeuvre=new Manoeuvre(kind,{...input,say:text=>this.say(text)});
          this.phase='manoeuvre';
          this.options.listener?.manoeuvreStart?.(kind);
          this.options.events.emit('examiner.manoeuvre',{kind,done:false});
          return;
        }
      }
      // The show me question: once, after the first manoeuvre, on a quiet stretch (moving, nothing to do for a while).
      const q=this.options.showMe;
      if(q&&!this.showMeAsked&&this.index>=1&&this.sinceDirection>8&&l.speed>3&&(!step||Math.hypot(l.x-step.at.x,l.z-step.at.z)>130)){
        this.showMeAsked=true;
        this.say(q.question);
        this.options.events.emit('examiner.question',{kind:'show-me',id:q.id});
        this.options.listener?.showMe?.(q);
      }
      // A manoeuvre of the lesson still to ask for (nowhere had room for it): further on for a place that has.
      if(!step&&next&&this.options.words&&this.longer<LONGER){this.longer++;this.plan(600,this.options.seed+59*this.longer);if(this.steps.length)return}
      if(!step){this.phase='pull-up';this.sincePullUp=0;return}
      // (From the ring's edge at a roundabout bigger than a mini: its middle is tens of metres from where cars go.)
      const ring=step.kind==='roundabout'?this.net.location.junctions.find(j=>j.id.startsWith('ring-')&&Math.hypot(j.position.x-step.at.x,j.position.z-step.at.z)<2):undefined;
      const d=Math.max(0,Math.hypot(l.x-step.at.x,l.z-step.at.z)-(ring?ring.radius:0));
      // In good time: before the junction (or straight after the last manoeuvre when the next one is close).
      if(!this.spoken&&d<ANNOUNCE+Math.max(0,l.speed-9)*4){
        this.spoken=true;
        // The next junction straight after this one (too close to be told after this turn in good time): both at
        // once, as examiners do ("Take the next road on the left, then at the end of the road, turn right").
        const after=this.steps[this.index+1];
        if(after&&after.distance-step.distance<CLOSE_AFTER&&!this.options.alone?.(step)){
          this.say(`${step.say} ${/^Then /.test(after.say)?after.say:`Then ${after.say[0]!.toLowerCase()}${after.say.slice(1)}`}`);
          this.toldAhead=this.index+1;
        }else this.say(step.say);
        this.sinceDirection=0;
        this.options.events.emit('examiner.direction',{text:step.say,turn:step.turn,step:this.index});
        this.options.listener?.direction?.(step);
      }
      this.closest=Math.min(this.closest,d);
      if(d<20)this.near=true;
      const pos=this.net.locate(l.x,l.z,l.heading);
      // Through the junction: it came within 20 m and is now well past its closest point (just past it when the next
      // junction is only a few metres on: the learner is soon into that one too).
      const after=this.steps[this.index+1];
      const quick=!!after&&after.distance-step.distance<QUICK_AFTER;
      if(this.near&&d>this.closest+(quick?3:10)&&pos){
        // On the road asked for, and along it (not crossing near it, or off the end of the map beside it); or
        // already into the next one close after it.
        const along=(pos.fit?.alignment??1)>.7&&(pos.fit?.distance??0)<8;
        const followed=along&&(this.key(pos.road)===this.key(step.to.road)||this.goesOnto(step,pos)||quick&&this.key(pos.road)===this.key(after!.to.road));
        // Still crossing (the far carriageway of a dual carriageway, turning right) or on a short link in the
        // junction (a slip or a stub between carriageways, often unnamed): not decided until it is along a road
        // proper, or well past.
        // (Nor where the road asked for has not yet parted from the one the car seems to be on: a fork, "bear right".)
        const together=sampleRoad(step.to.road,l.x,l.z).distance<roadHalfWidth(step.to.road)+1;
        if(!followed&&(!along||!pos.road.name||this.net.length(pos.road)<40||together)&&d<this.closest+60)return;
        this.options.listener?.done?.(step,followed);
        this.routeDone=this.planFrom+step.distance;
        if(followed){
          this.index++;this.spoken=false;this.near=false;this.offRoute=0;this.closest=Infinity;
          // Already told (with the last one): it counts as given now, without saying it again.
          const next=this.steps[this.index];
          if(next&&this.toldAhead===this.index){
            this.spoken=true;this.sinceDirection=0;
            this.options.events.emit('examiner.direction',{text:next.say,turn:next.turn,step:this.index,told:'with the last'});
            this.options.listener?.direction?.(next);
            // And the one after it, if that is close too (three junctions in a row): told now.
            const after=this.steps[this.index+1];
            if(after&&after.distance-next.distance<CLOSE_AFTER&&!this.options.alone?.(next)){
              this.say(/^Then /.test(after.say)?after.say:`Then ${after.say[0]!.toLowerCase()}${after.say.slice(1)}`);
              this.toldAhead=this.index+1;
            }
          }
        }
        else this.redirect(step);
        return;
      }
      // Gone another way before reaching the junction (more than a few seconds on a road not on the route).
      if(pos&&!this.near){
        // (Any road the route follows to this junction: a road's name can change along the way with no turn.)
        const onRoute=[step.from.road,step.to.road,...this.legs.map(g=>g.road)].some(r=>this.key(r)===this.key(pos.road));
        this.offRoute=onRoute||l.speed<1?0:this.offRoute+dt;
        // (Not again within 20 s of the last new directions: driving on to find a way back is fine.)
        if(this.offRoute>5&&this.time-this.lastRedirect>20)this.redirect(step);
      }
      return;
    }
    if(this.phase==='pull-up'){
      this.sincePullUp+=l.speed*dt;
      // Some distance after the last turn, then the request (sooner if the road ahead ends: never driven into a
      // dead end or off the edge of the map to find a place).
      const pos=this.pullUpAsked?null:this.net.locate(l.x,l.z,l.heading);
      if((this.sincePullUp>Math.max(PULL_UP_AFTER,this.options.toTheEnd?this.tail:0)||!!pos&&this.net.roomAhead(pos)<120)&&!this.pullUpAsked){
        this.pullUpAsked=true;
        this.say(this.pullUpWords);
        this.options.events.emit('examiner.direction',{text:this.pullUpWords,turn:'pull-up'});
        this.options.listener?.pullUp?.();
      }
      // Driven on well past the request (or towards the end of the road): new directions, then the request again
      // later, never left to drive on into a dead end or the edge of the area.
      // (Only where the car is along a road: passing the mouth of a cul-de-sac, that was the nearest, and the new way turned off a few
      // metres in front of a car at 28 mph. And while there is room to hear the direction and slow down for it.)
      const room=l.speed*HEARD+Math.max(0,l.speed*l.speed-TURN_SPEED*TURN_SPEED)/(2*TURN_BRAKING),here=()=>{const p=this.net.locate(l.x,l.z,l.heading);return p&&(p.fit?.alignment??1)>ALONG?p:null};
      const runningOut=()=>{const p=here();return !!p&&this.net.roomAhead(p)<Math.max(60,room+TURNING_LEFT)};
      if(this.pullUpAsked&&(this.sincePullUp>400||this.sincePullUp>120&&l.speed>3&&runningOut())&&here()){
        if(this.plan(600,this.options.seed+this.steps.length+Math.round(this.time),Math.max(1,room))){this.pullUpAsked=false;this.phase='driving';this.sinceDirection=0;return}
        this.sincePullUp=0;
      }
      if(this.pullUpAsked){
        // (Whoever was in the way has only just gone by, or is still going by: the learner waited for them, and goes on now.)
        this.stoppedFor=l.speed>=.3||l.atLights?0:this.wasBlocked&&!l.blocked?-GO_ON:this.stoppedFor+dt;
        this.wasBlocked=!!l.blocked;
        // Stopped at the side of the road; or stopped a while out in the road with nothing in front (a poor
        // place, but it is where the learner chose). Waiting in a queue is not pulling up.
        const place=stopPlace(this.net.location,l.x,l.z,l.heading);
        const atSide=!!place&&!place.rightSide&&place.kerbGap<1.6;
        if(this.stoppedFor>(atSide?l.blocked?QUEUE:this.atLine(l)?AT_LINE:2:6)&&(atSide||!l.blocked)){
          this.phase='stopping';this.time=0;
          this.options.listener?.pulledUp?.();
          this.say(this.endWords);
        }
      }
      return;
    }
    if(this.phase==='stopping'&&this.time>2.5){this.phase='finished';this.options.onComplete()}
  }

  /**
   * The manoeuvre to ask for here, if there is a place for it just ahead (asked a few times a second; null: not yet, drive on). A
   * test has one of the parallel park and pulling up on the right: once two thirds of the way round with nowhere for the one
   * chosen, whichever the street has room for. (A lesson asks for its own.)
   */
  private manoeuvreHere(kind:ManoeuvreKind,input:Omit<ManoeuvreInput,'say'>,l:ExaminerLearner):ManoeuvreKind|null{
    if(this.time-this.placeTried<.3)return null;
    this.placeTried=this.time;
    const can=(k:ManoeuvreKind)=>Manoeuvre.canAsk(k,input.location,input.parked,l);
    if(can(kind))return kind;
    const other=this.options.words?undefined:OTHER[kind];
    return other&&this.index>=this.steps.length*2/3&&can(other)?other:null;
  }

  private redirect(step:RouteStep){
    this.options.events.emit('examiner.redirected',{expected:step.to.road.name??step.to.road.id});
    const remaining=Math.max(300,this.options.target-this.routeDone);
    // "That's fine…" once in a while; new directions soon after the last just give the next direction.
    const reassure=this.time-this.lastRedirect>60;
    this.lastRedirect=this.time;
    if(this.plan(remaining,this.options.seed+this.steps.length+Math.round(this.time))){
      // With the next direction straight away if it is close (one sentence, not one cut short by the other).
      const next=this.steps[0],l=this.learner();
      if(next&&Math.hypot(l.x-next.at.x,l.z-next.at.z)<ANNOUNCE*1.3){
        this.spoken=true;
        this.say(reassure?`${REDIRECT} ${next.say}`:next.say);
        this.options.events.emit('examiner.direction',{text:next.say,turn:next.turn,step:0});
        this.options.listener?.direction?.(next);
      }else if(reassure)this.say(REDIRECT);
    }else{
      // Off any road: carry on; directions resume once the car is back on one.
      this.offRoute=0;
    }
  }

  dispose():void{}
}
