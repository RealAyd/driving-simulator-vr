import type {Vec2} from '../contracts';
import {judgeTurn,type Look} from '../assessment/routine';
import type {Fault,Stage} from './assess';
import {ACTION_SIGNAL} from './actions';

/**
 * Live feedback along a Scenarios route ("App drives"): the car drives itself, the learner presses Signal left,
 * Mirrors and Signal right, and each junction and roundabout on the way is judged lightly as the car gets there, by
 * the same routine the mock test marks (assessment/routine.ts: interior mirror, door mirror, signal, turn; a signal
 * given only as the car turns is late) and the mock test's headings for what was missed (assessment/mockTest.ts).
 * Pure: no scene, no clock, no DOM.
 */

export type LiveTurn='left'|'right'|'ahead';
export interface LiveJunction{
  kind:'turn'|'roundabout';
  turn:LiveTurn;
  /** Path metres where the car comes to it (the turn begins, or the roundabout's give way line). */
  enter:number;
  /** Path metres where the car is clear of it (round the corner, or off the roundabout). */
  exit:number;
}

/** A path's direction this far either side of a point (metres) tells a turn from a gentle bend. */
const SPAN=12;
/** Turning more than this (radians, over 2 SPAN) at a junction is a turn; less is the road bending, or straight on. */
const TURNING=55*Math.PI/180;
/** On a roundabout: turned more than this (radians) by the time the car is off it, it went left or right. */
const ROUND_TURN=45*Math.PI/180;
/** The first exit, turned at least this far left (radians), is a left; nearly straight on, it is ahead. */
const FIRST_TURN=15*Math.PI/180;
/** Junctions this close together on the way (metres) are one. */
const MERGE=20;
/** Roads within this far of a point (metres) are counted as arms of a junction there. */
const ARM_REACH=7;

/** Path metres of the point on a path nearest to `p`. */
export function metresAlong(path:readonly Vec2[],p:Vec2):number{
  let best=Infinity,at=0,s=0;
  for(let i=1;i<path.length;i++){
    const a=path[i-1]!,b=path[i]!,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
    const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l/l)),d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);
    if(d<best){best=d;at=s+t*l}
    s+=l;
  }
  return at;
}

/** Distance along a path at each of its points (metres). */
function cumulative(path:readonly Vec2[]):number[]{
  const s=[0];
  for(let i=1;i<path.length;i++)s.push(s[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  return s;
}
function pointAt(path:readonly Vec2[],cum:readonly number[],s:number):Vec2{
  if(s<=0)return path[0]!;
  const end=cum[cum.length-1]!;
  if(s>=end)return path[path.length-1]!;
  let i=1;while(cum[i]!<s)i++;
  const a=path[i-1]!,b=path[i]!,t=(s-cum[i-1]!)/((cum[i]!-cum[i-1]!)||1);
  return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
}
/** Heading of the way from one point to another (x east, z south: 0 north, clockwise). */
const heading=(a:Vec2,b:Vec2)=>Math.atan2(b.x-a.x,-(b.z-a.z));
/** Signed difference b-a in (-π, π]: positive is to the right. */
const turnBy=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));

/**
 * How many roads meet at a point: a road passing through counts twice, one ending there once (three or more is a
 * junction; two, a bend or the map's way split in two).
 */
export function armsAt(roads:ReadonlyArray<{centreline:readonly Vec2[]}>,p:Vec2,reach=ARM_REACH):number{
  let arms=0;
  for(const r of roads){
    const line=r.centreline;
    if(line.length<2)continue;
    const cum=cumulative(line),len=cum[cum.length-1]!;
    let best=Infinity,at=0;
    for(let i=1;i<line.length;i++){
      const a=line[i-1]!,b=line[i]!,dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1;
      const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l2)),d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);
      if(d<best){best=d;at=cum[i-1]!+t*Math.sqrt(l2)}
    }
    if(best>reach)continue;
    arms+=at<reach||at>len-reach?1:2;
  }
  return arms;
}

/**
 * The junctions and roundabouts on the car's way, in order: a roundabout wherever the way crosses one (the first exit
 * is a left; a later one by how far the car has turned once off it), and a turn wherever the way turns sharply where
 * three or more of `roads` meet (without them, every sharp turn).
 */
export function routeJunctions(path:readonly Vec2[],discs:ReadonlyArray<{x:number;z:number;radius:number}>,roads?:ReadonlyArray<{centreline:readonly Vec2[]}>):LiveJunction[]{
  const junctionAt=roads?(p:Vec2)=>armsAt(roads,p)>=3:null;
  if(path.length<2)return [];
  const cum=cumulative(path),len=cum[cum.length-1]!,step=2;
  const at=(s:number)=>pointAt(path,cum,s);
  const dir=(s:number)=>heading(at(Math.max(0,s-1)),at(Math.min(len,s+1)));
  const out:LiveJunction[]=[];
  // Roundabouts: the stretch of the way within each disc.
  const rounds:Array<{enter:number;exit:number}>=[];
  for(const d of discs){
    let enter=-1;
    for(let s=0;s<=len;s+=1){
      const p=at(s),inside=Math.hypot(p.x-d.x,p.z-d.z)<d.radius;
      if(inside&&enter<0)enter=s;
      if((!inside||s+1>len)&&enter>=0){
        const exit=s;
        if(exit-enter>2){
          const by=turnBy(dir(Math.max(0,enter-6)),dir(Math.min(len,exit+6)));
          // (All the way round, or near enough: a right.)
          const first=roads?exitsPassed(roads,d,at(enter),at(exit))===0:false;
          const turn:LiveTurn=Math.abs(by)>2.4?'right':by>ROUND_TURN?'right':by<-ROUND_TURN||first&&by<-FIRST_TURN?'left':'ahead';
          out.push({kind:'roundabout',turn,enter,exit});rounds.push({enter,exit});
        }
        enter=-1;
      }
    }
  }
  const onRound=(s:number)=>rounds.some(r=>s>=r.enter-MERGE&&s<=r.exit+MERGE);
  // Turns: where the way's direction SPAN metres before and after differs by more than TURNING.
  let best:{s:number;by:number}|null=null;
  const close=()=>{
    if(!best)return;
    const p=at(best.s);
    if(!onRound(best.s)&&(!junctionAt||junctionAt(p))){
      const last=out.filter(j=>j.kind==='turn').at(-1);
      if(!last||best.s-SPAN-last.exit>MERGE)out.push({kind:'turn',turn:best.by>0?'right':'left',enter:Math.max(0,best.s-SPAN/2),exit:Math.min(len,best.s+SPAN)});
    }
    best=null;
  };
  for(let s=SPAN;s<=len-SPAN;s+=step){
    const by=turnBy(heading(at(s-SPAN),at(s-SPAN/3)),heading(at(s+SPAN/3),at(s+SPAN)));
    if(Math.abs(by)>TURNING){if(!best||Math.abs(by)>Math.abs(best.by))best={s,by}}
    else close();
  }
  close();
  return out.sort((a,b)=>a.enter-b.enter);
}

/** Roads cross a roundabout's edge this far outside its disc (metres): where each arm meets it. */
const ARM_RING=4;
/**
 * The arms a car passes going round a roundabout clockwise (as in the UK) from where it comes on to where it leaves:
 * 0 is the first exit.
 */
export function exitsPassed(roads:ReadonlyArray<{centreline:readonly Vec2[]}>,d:{x:number;z:number;radius:number},from:Vec2,to:Vec2):number{
  const R=d.radius+ARM_RING,angle=(p:Vec2)=>Math.atan2(p.x-d.x,-(p.z-d.z));
  const a0=angle(from),span=((angle(to)-a0)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
  const arms:number[]=[];
  for(const r of roads){
    const line=r.centreline;
    for(let i=1;i<line.length;i++){
      const a=line[i-1]!,b=line[i]!,ra=Math.hypot(a.x-d.x,a.z-d.z),rb=Math.hypot(b.x-d.x,b.z-d.z);
      if((ra-R)*(rb-R)>0)continue;
      const t=(R-ra)/((rb-ra)||1);
      arms.push(angle({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}));
    }
  }
  // (Arms within a little of where the car comes on or leaves are those roads themselves.)
  const near=.35;
  return arms.filter(x=>{const off=((x-a0)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);return off>near&&off<span-near}).length;
}

/** What was pressed: a signal switched on or off, or a mirror check (interior and both door mirrors at once). */
export type LivePress={time:number;kind:'signal';side:'left'|'right'|'off'}|{time:number;kind:'mirrors'};

/** One junction's toast, and the fault to keep for the results (none when it went well or needed nothing). */
export interface LiveVerdict{text:string;good:boolean;fault:Fault|null}

/** How far back on the approach (seconds) a signal or a check still counts for the junction coming up. */
const APPROACH=20;

const fault=(heading:string,title:string,message:string,level:Fault['level']='minor'):Fault=>({level,heading,title,message});

/** The signal showing at a time, and since when (null: off). */
function signalAt(presses:readonly LivePress[],time:number):{side:'left'|'right';since:number}|null{
  type On={side:'left'|'right';since:number};
  let on:On|null=null as On|null;
  for(const p of presses){
    if(p.time>time+.05)break;
    if(p.kind!=='signal')continue;
    if(p.side==='off')on=null;
    else if(on?.side!==p.side)on={side:p.side,since:p.time};
  }
  return on;
}
/** Whether a signal this way showed at any time between two times. */
function signalledBetween(presses:readonly LivePress[],side:'left'|'right',from:number,to:number):boolean{
  if(signalAt(presses,from)?.side===side)return true;
  return presses.some(p=>p.kind==='signal'&&p.side===side&&p.time>=from&&p.time<=to+.05);
}
/** Mirror presses as the looks the routine is judged from. */
const looksOf=(presses:readonly LivePress[]):Look[]=>presses.flatMap(p=>p.kind==='mirrors'?['interior','left-door','right-door'].map(target=>({time:p.time,target})):[]);

/**
 * The way to a turn, or on to a roundabout, judged as the car gets there (`time`): the signal for the way it goes (none
 * going straight on at a roundabout), in good time, after the mirrors.
 */
export function judgeApproach(j:LiveJunction,presses:readonly LivePress[],time:number):LiveVerdict{
  const on=signalAt(presses,time),round=j.kind==='roundabout';
  if(j.turn==='ahead'){
    if(on)return {text:'No signal needed here.',good:false,fault:fault('Signals - correctly','A signal for a turn you are not making',
      `A ${on.side} signal on the way to the roundabout going straight ahead: no signal on the way in, then signal left after passing the exit before yours.`)};
    return {text:'Right not to signal here.',good:true,fault:null};
  }
  const turn=j.turn,where=round?'on the way in':'before the turn';
  if(on&&on.side!==turn&&!signalledBetween(presses,turn,time-APPROACH,time))
    return {text:`Missed: that signal was ${on.side}, not ${turn}.`,good:false,fault:fault('Signals - correctly','A signal for the wrong way',
      `Signalled ${on.side} and never ${turn} before going ${turn}: misleading to other road users.`,'serious')};
  if(!on||on.side!==turn)return {text:`Missed: signal ${turn} ${where}.`,good:false,fault:fault('Signals - necessary',`No ${turn} signal`,
    `No ${turn} signal ${round?'on the way to the roundabout':`before turning ${turn}`}. Signal ${turn} in good time, after the mirrors.`)};
  // (Checks count from a little before the signal, however long ago it went on: routine.ts.)
  const r=judgeTurn(turn,looksOf(presses),-Infinity,on.since,time);
  if(!r.interior&&!r.side)return r.mirrorsAfterSignal
    ?{text:'Mirrors first, then signal.',good:false,fault:fault('Use of mirrors - signalling','Signal before the mirrors',`Check the interior mirror and the ${turn} mirror before you signal ${turn}.`)}
    :{text:'Mirrors not checked before turning.',good:false,fault:fault('Use of mirrors - change direction','No mirror check',`No mirror check before signalling and going ${turn}. Check the interior mirror and the ${turn} mirror first.`)};
  if(r.signalLate)return {text:`Signal ${turn} sooner: it came as you turned.`,good:false,fault:fault('Signals - timed','Signal too late',
    `The ${turn} signal came only as you ${round?'went on to the roundabout':'turned'}. Signal in good time, after the mirrors.`)};
  return {text:`Signalled ${turn} in good time.`,good:true,fault:null};
}

/**
 * Leaving a roundabout (`time`: as the car comes off it), going straight on or right: a left signal after passing the
 * exit before the one wanted (Highway Code rule 186), and no right signal still on. Null: nothing to judge (a left,
 * signalled left all the way).
 */
export function judgeLeaving(j:LiveJunction,presses:readonly LivePress[],entered:number,time:number):LiveVerdict|null{
  if(j.kind!=='roundabout'||j.turn==='left')return null;
  const on=signalAt(presses,time);
  if(on?.side==='right')return {text:'Missed: still signalling right as you left.',good:false,fault:fault('Signals - correctly','Still signalling right',
    'Still signalling right leaving the roundabout: misleading to those waiting to come on. Signal left after passing the exit before yours.')};
  if(!signalledBetween(presses,'left',entered,time))return {text:'Missed: signal left after the exit before yours.',good:false,
    fault:fault('Signals - necessary','No left signal to leave','No left signal leaving the roundabout. Signal left after passing the exit before yours.')};
  return {text:'Signalled left to leave in good time.',good:true,fault:null};
}

/**
 * Follows the car along its way and judges each junction as it gets there: `update` with where the car is (path metres)
 * and the time; it returns the verdict to show, if any. `skip` leaves out the stretches judged otherwise (a scenario's
 * own decisions). The faults found are kept for the results.
 */
export class LiveJudge{
  readonly presses:LivePress[]=[];
  readonly faults:Fault[]=[];
  private next=0;
  private entered=new Map<LiveJunction,number>();
  constructor(readonly junctions:readonly LiveJunction[],private readonly skip:(s:number)=>boolean=()=>false){}
  press(p:LivePress):void{this.presses.push(p)}
  /** The signal showing now (by the presses). */
  signal(time:number):'left'|'right'|'off'{return signalAt(this.presses,time)?.side??'off'}
  /** Put to a point on the way (Skip ahead, a practice start): the junctions before it are not judged. */
  placedAt(s:number):void{
    while(this.next<this.junctions.length&&this.junctions[this.next]!.enter<s)this.next++;
    this.entered.clear();
  }
  update(s:number,time:number):LiveVerdict[]{
    const out:LiveVerdict[]=[];
    for(const [j,t] of [...this.entered]){
      if(s<j.exit)continue;
      this.entered.delete(j);
      const v=judgeLeaving(j,this.presses,t,time);
      if(v){out.push(v);if(v.fault)this.faults.push(v.fault)}
    }
    while(this.next<this.junctions.length&&s>=this.junctions[this.next]!.enter){
      const j=this.junctions[this.next++]!;
      if(this.skip(j.enter))continue;
      const v=judgeApproach(j,this.presses,time);
      out.push(v);if(v.fault)this.faults.push(v.fault);
      if(j.kind==='roundabout')this.entered.set(j,time);
    }
    return out;
  }
  /** The signal the car would cancel by itself now (round the corner, or off the roundabout signalling left). */
  cancels(s:number):boolean{
    return this.junctions.some(j=>s>=j.exit&&s<j.exit+4&&j.turn!=='ahead');
  }
}

/** The mirrors a stage shows, in the routine's order (interior first). */
const MIRRORS=['mirror-interior','mirror-left','mirror-right'];

/**
 * A scenario's paused decision answered for the learner ("App drives"): the presses made since the last decision (the
 * mirrors as the ones the stage shows; a signal, where the stage shows that signal), then the stage's model answer
 * without its mirrors and signals. Marked by the stage's own rules as a learner's choice would be (assess.ts).
 */
export function appAnswer(stage:Stage,presses:readonly LivePress[]):string[]{
  const shown=new Set(stage.buttons);
  const done:string[]=[];
  for(const p of presses){
    if(p.kind==='mirrors')done.push(...MIRRORS.filter(m=>shown.has(m)));
    else{const id=p.side==='off'?'signal-off':`signal-${p.side}`;if(shown.has(id))done.push(id)}
  }
  const model=(stage.accepted[0]??[]).filter(a=>!MIRRORS.includes(a)&&!(a in ACTION_SIGNAL));
  return [...done,...model];
}
