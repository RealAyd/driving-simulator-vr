import {expect,it} from 'vitest';
import {ACTION_SIGNAL} from '../../src/decision/actions';
import {commitFor} from '../../src/decision/commit';
import {decisionPath,ringWays,turnsOn} from '../../src/decision/plan';
import type {DecisionRoute} from '../../src/decision/route';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {withStops} from '../../src/decision/stopLines';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import {loadScene} from './decisionDrive';

type Side='left'|'right'|'off';
/** Shown over a stretch of the way (metres), and who by: the car, or the learner's right answer. */
export interface Shown{from:number;to:number;side:Side;answer:boolean}
type Inside={phase:string;challenge:number;stage:string;released:boolean;s(p:object):number;assist:{placedAt(s:number):void};begin(s:number|null):void;update():void;submit(a:readonly string[]):void;continue():void};

/** A set's way driven metre by metre, every question answered (right, or as `answers` has it) as the car comes to it: the signal along it, and the turns it makes. */
export async function signalsAlong(written:DecisionRoute,answers:Record<string,readonly string[]>={}){
  const {place,keepClear}=await loadScene(written),path=decisionPath(place,written,keepClear)!,route=withStops(place,written,path),rings=ringWays(place,path),turns=turnsOn(place,path,rings);
  const cum=[0];for(let i=1;i<path.length;i++)cum.push(cum[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  const length=cum.at(-1)!,at=(v:number)=>{const d=Math.max(0,Math.min(length,v));let a=1,b=cum.length-1;while(a<b){const m=(a+b)>>1;if(cum[m]!<d)a=m+1;else b=m}const p=path[a-1]!,q=path[a]!,t=(d-cum[a-1]!)/(cum[a]!-cum[a-1]!||1);return {x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t}};
  const heading=(d:number)=>{const a=at(d-1),b=at(d+1);return Math.atan2(b.x-a.x,a.z-b.z)};
  let s=0,signal:Side='off',answer=false;const still=()=>{},shown:Shown[]=[];
  const scene={car:()=>({...at(s),heading:heading(s),speed:8,steerAngle:0}),actor:()=>undefined,traffic:()=>[],junctions:()=>[],setSignal:(v:Side)=>{signal=v;answer=false},say:still,freeze:still,paused:still,finished:still,holdLights:still} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,path,LEARNER_CAR,scene,rings,[],turns) as unknown as Inside;
  const questions=route.challenges.flatMap((c,n)=>c.stages.map((st,i)=>({n,c,st,at:runner.s(c.place[st.id]!.pause.at),last:i===c.stages.length-1})));
  runner.begin(null);
  let next=0;
  for(;s<length;s++){
    const q=questions[next],was=questions[next-1];
    // (The question in hand, or the one before it still being driven through: until the runner would go on to the next.)
    const over=!q||!was||was.n===q.n||s>=runner.s(was.c.endAt),now=over&&q?q:was!;
    runner.challenge=now.n;runner.stage=now.st.id;runner.released=now===was&&was.last;runner.phase='drive';runner.assist.placedAt(s);
    runner.update();
    if(q&&s>=q.at){
      runner.challenge=q.n;runner.stage=q.st.id;runner.released=false;runner.phase='paused';const said=answers[`${q.c.id}/${q.st.id}`]??q.st.accepted[0]!;runner.submit(said);
      if(said.some(a=>ACTION_SIGNAL[a]))answer=true;
      runner.continue();next++;
    }
    const last=shown.at(-1);
    if(last&&last.side===signal&&last.answer===answer)last.to=s;else shown.push({from:s,to:s,side:signal,answer});
  }
  return {route,rings,turns,questions,shown,length,at,heading,ends:route.challenges.map(c=>({c,from:Math.min(...c.stages.map(st=>runner.s(c.place[st.id]!.pause.at))),to:runner.s(c.endAt)}))};
}

/** On this far before a turn at the least, and off this far past its end at the most (metres). */
const LEAST=35,OFF=6;
const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));

/** What is wrong with the signals of a set: a turn without its own, too late or too long; or a signal of the car's own for no turn. */
export function wrongSignals(d:Awaited<ReturnType<typeof signalsAlong>>):string[]{
  const wrong:string[]=[],lit=(side:Side,s:number)=>d.shown.some(v=>v.side===side&&v.from<=s&&v.to>=s);
  for(const t of d.turns){
    // (A road the question calls straight on, bending: nobody signals.)
    if((t.by<1||t.unsaid)&&d.ends.some(e=>e.from-10<=t.at&&e.to+10>=t.at&&commitFor(e.c.title,e.c.turn,1)?.direction==='ahead'))continue;
    const what=`${t.side} at ${Math.round(t.at)} m (${Math.round(t.by*180/Math.PI)} degrees)`,on=d.shown.find(v=>v.side===t.side&&v.from<=t.at+(v.answer?12:0)&&v.to>=t.at-3);
    if(!on){wrong.push(`no signal: ${what}`);continue}
    if(on.answer)continue;
    // In good time, but for what is in the way: the turn or the roundabout before, a side road on that side, the last answer's own signal, a question still to answer.
    const free=Math.max(t.from,...d.shown.filter(v=>v.side!=='off'&&v.side!==t.side&&v.from<on.from||v.answer&&v.from<on.from&&v.side!=='off').map(v=>v.to),...d.questions.filter(q=>q.at<t.at&&(/ahead/i.test(q.c.instruction)||q.st.buttons.some(b=>ACTION_SIGNAL[b]))).map(q=>q.at));
    if(on.from>Math.max(t.at-LEAST,free)+3)wrong.push(`late, ${Math.round(t.at-on.from)} m before: ${what}`);
    // (On already for the turn before, for a roundabout, or at lights that change too late for a question to ask for it.)
    if(on.from<t.from-1&&!d.turns.some(u=>u.side===t.side&&u.at<t.at&&u.to>=t.from-1.5&&u.to>=on.from)&&!d.rings.some(r=>r.on<t.at+25&&r.off>on.from-5)
      &&!d.ends.some(e=>e.from<=t.at&&e.to>=t.at&&Object.values(e.c.place).some(p=>p.lights==='late-amber')))wrong.push(`early, ${Math.round(t.at-on.from)} m before: ${what}`);
    if(lit(t.side,t.to+OFF)&&!d.turns.some(u=>u!==t&&u.side===t.side&&u.from<=t.to+OFF&&u.at>t.at)&&!d.rings.some(r=>r.on-60<t.to+OFF&&r.off>t.to)&&d.shown.find(v=>v.from<=t.to+OFF&&v.to>=t.to+OFF)?.answer===false)wrong.push(`still on ${OFF} m past it: ${what}`);
  }
  // The way bends to that side while it is on, or a roundabout is there.
  for(const v of d.shown){
    if(v.answer||v.side==='off'||d.rings.some(r=>r.on<v.to+60&&r.off>v.from-15))continue;
    let most=0;for(let s=v.from;s<=v.to;s+=2)most=Math.max(most,wrap(d.heading(s+20)-d.heading(Math.max(1,s-10)))*(v.side==='right'?1:-1));
    if(most<.44)wrong.push(`a signal for no turn: ${v.side}, ${Math.round(v.from)} to ${Math.round(v.to)} m`);
  }
  return wrong;
}

/** One share of all the sets, each checked. */
export function checkSignals(part:number,of:number):void{
  it.each(DECISION_ROUTES.filter((_,i)=>i%of===part).map(r=>[r.id,r] as const))('%s',async(_,route)=>{
    expect(wrongSignals(await signalsAlong(route))).toEqual([]);
  },120_000);
}
