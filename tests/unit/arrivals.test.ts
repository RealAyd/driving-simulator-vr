import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {ChallengeDef,DecisionRoute,RouteActor} from '../../src/decision/route';
import {frameQuestion,fromCar,ownShot,shows,tallThings,type Frame,type Free,type Lens} from '../../src/decision/framing';
import {layoutCrowd,personPose} from '../../src/world/crowd';
import {withPassedTraffic} from '../../src/decision/passing';
import {withStops} from '../../src/decision/stopLines';
import {decisionPath} from '../../src/decision/plan';
import {drive,loadScene} from './decisionDrive';

/**
 * When the road users of each scenario arrive: people on foot, oncoming traffic, traffic behind, and traffic from the
 * side. The route is driven as the app drives it and, at every decision, this notes how long the car stood waiting for its
 * road user, where each one is then (metres ahead of the car and to its right), how soon it comes into the car's way
 * (`reach`: over where the car goes through the junction; null: it never does) and is out of it again (`clear`), and how long the car
 * stands after the answer before it can go. `ARRIVALS=<route ids or all> [PART=1/4] OUT=<file> npx vitest run tests/unit/arrivals.test.ts`, then
 * `python3 -I tools/centres/arrivals.py <file>` lists those too early, too late or out of sight. With `TRAFFIC=30` (as
 * many as the app has) it also counts what else is in view: other traffic, people and parked cars; and names any other traffic
 * in the scenario's junction, coming towards the car, when the question comes (`junction`: there should be none). The road
 * users a give way waits for come as close as the app has them (decision/passing.ts); `PASSED=1`: gone by already, as they
 * are on a third of drives.
 */
const node=(m:string)=>import(/* @vite-ignore */ m);
const env=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
const wanted=env['ARRIVALS']?.split(',').map(s=>s.trim()),[part,of]=(env['PART']??'0/1').split('/').map(Number) as [number,number],traffic=Number(env['TRAFFIC']??0),gone=env['PASSED']==='1';
/** One route always, to keep what was put right; any others on request. */
const ALWAYS='lanark-1';
const routes=wanted?ALL_ROUTES.filter(r=>wanted.includes('all')||wanted.includes(r.id)).filter((_,i)=>i%of===part):ALL_ROUTES.filter(r=>r.id===ALWAYS);
type Step={t:number;car:{position:{x:number;z:number};heading:number;speed:number};state:string;heldBy:string;actors:Array<{id:string;x:number;z:number;speed:number}>;traffic:Array<{id:string;x:number;z:number;heading:number;speed:number}>};
/** How long after a decision other traffic is looked for across the car's way (seconds). */
const ACROSS=4;
/** How much of the car's next way a road user is timed to (points about 1.3 m apart): through the junction, not on along the
 * road beyond it, where the two only pass each other. */
const JUNCTION=13;
const r1=(n:number)=>Math.round(n*10)/10;
/** The screens a question is seen on, and what its panel (at the left) and the buttons along the top leave free. */
const SCREENS=([['phone',844,390,381],['computer',1280,720,345]] as const).map(([name,w,h,panel]):[string,Free,Lens]=>
  [name,{left:2*panel/w-1,right:1,bottom:-1,top:1-120/h},{halfAcross:95*Math.PI/360,halfUp:Math.atan(Math.tan(95*Math.PI/360)*h/w)}]);

/** Everything the review needs, for each decision on a route. */
async function arrivals(authored:DecisionRoute){
  const {place:area,layout,signs,kerb,keepClear}=await loadScene(authored),way=decisionPath(area,authored,keepClear),route=withPassedTraffic(withStops(area,authored,way),()=>gone?0:1,way);
  const steps:Step[]=[],g=globalThis as {__driveTrace?:(x:object)=>void};
  g.__driveTrace=x=>{const s=x as Step;steps.push({t:s.t,car:{position:{x:s.car.position.x,z:s.car.position.z},heading:s.car.heading,speed:s.car.speed},state:s.state,heldBy:s.heldBy,actors:s.actors.map(a=>({id:a.id,x:a.x,z:a.z,speed:a.speed})),traffic:s.traffic.map(q=>({id:q.id,x:q.x,z:q.z,heading:q.heading,speed:q.speed}))})};
  const run=await drive({},null,traffic,undefined,route,true);
  delete g.__driveTrace;
  // The picture at each question: whether its road user is in it, clear of the panel, by the place's own framing and by the
  // one worked out (decision/framing.ts).
  const tall=tallThings(area,layout);
  const picture=(car:{position:{x:number;z:number};heading:number},s:NonNullable<(typeof run.pauses)[number]['subject']>,frame:Frame)=>{
    const q=fromCar({position:{x:car.position.x,y:0,z:car.position.z},heading:car.heading},s,tall);
    return Object.fromEntries(SCREENS.map(([name,free,lens])=>{
      const began=performance.now(),shot=frameQuestion(frame,q.subject,free,lens,q.tall),ms=performance.now()-began,own=shows(ownShot(frame),q.subject.at,free,lens,q.tall);
      return [name,{own,now:shot?shows(shot,q.subject.at,free,lens,q.tall):own,shot:shot&&[shot.yaw,shot.pitch,shot.back],ms:r1(ms)}];
    }));
  };
  // What else is in view from the car (Look ahead, 60 degrees either side), for how busy a place looks.
  let others:(k:number)=>object=()=>({});
  if(traffic){
    const crowd=layoutCrowd(area,layout,signs);
    others=k=>{
      const s=steps[k]!,c=s.car,seen=(q:{x:number;z:number},far:number)=>{const at=place(c,q),d=Math.hypot(at.ahead,at.right);return d<far&&at.ahead>d*.5};
      const on=s.traffic.map(q=>place(c,q));
      return {busy:{ahead:s.traffic.filter(q=>seen(q,120)).length,behind:on.filter(q=>q.ahead<-3&&q.ahead>-60&&Math.abs(q.right)<9).length,near:on.filter(q=>Math.hypot(q.ahead,q.right)<120).length,
        people:crowd.map(p=>personPose(p,s.t)).filter(p=>seen(p,60)).length,parked:kerb.filter(p=>seen(p,70)).length}};
    };
  }
  const facing=(a:RouteActor,x:number,z:number)=>{
    let best={d:Infinity,h:0};
    for(let i=1;i<a.path.length;i++){const p=a.path[i-1]!,q=a.path[i]!,dx=q.x-p.x,dz=q.z-p.z,l=dx*dx+dz*dz;if(!l)continue;const t=Math.max(0,Math.min(1,((x-p.x)*dx+(z-p.z)*dz)/l)),d=Math.hypot(x-p.x-dx*t,z-p.z-dz*t);if(d<best.d)best={d,h:Math.atan2(dx,-dz)}}
    return best.h;
  };
  const place=(c:Step['car'],a:{x:number;z:number})=>{const dx=a.x-c.position.x,dz=a.z-c.position.z,fx=Math.sin(c.heading),fz=-Math.cos(c.heading);return {ahead:r1(dx*fx+dz*fz),right:r1(-dx*fz+dz*fx)}};
  return run.pauses.map((p,n)=>{
    const c:ChallengeDef=p.at.challenge,k=steps.findIndex(s=>s.t>=p.t),at=p.at.place.pause;
    // Standing before the moment came (from the last answer, where the car was already there); on the move, how far past
    // its point the car was.
    let first=k;while(first>0&&steps[first-1]!.car.speed<.05&&steps[first-1]!.t>(run.pauses[n-1]?.t??-1))first--;
    const waited=at.kind==='stop'?r1(steps[k]!.t-steps[first]!.t):0,late=at.kind==='moving'?place(p.car,at.at).ahead:0;
    // Where the car goes next: the next 45 m of its way.
    const track:Array<{x:number;z:number}>=[];
    for(let i=k,gone=0;i<steps.length&&gone<45;i++){const q=steps[i]!.car.position,b=track.at(-1);if(!b){track.push(q);continue}const d=Math.hypot(q.x-b.x,q.z-b.z);if(d>1){track.push(q);gone+=d}}
    // Other traffic that comes across the car's way in the next ACROSS seconds, or towards it along it: there should be
    // none where the right answer is to go (what is right goes by the scenario's own road users).
    const across=new Map<string,number>();
    for(let i=k;i<steps.length&&steps[i]!.t<p.t+ACROSS;i++)for(const q of steps[i]!.traffic){
      if(q.speed<1||across.has(q.id))continue;
      const n=track.findIndex(b=>Math.hypot(b.x-q.x,b.z-q.z)<1.9);
      if(n<0)continue;
      const a=track[Math.max(0,n-1)]!,b=track[Math.min(track.length-1,n+1)]!;
      if(Math.cos(q.heading-Math.atan2(b.x-a.x,-(b.z-a.z)))<.8)across.set(q.id,r1(steps[i]!.t-p.t));
    }
    // After the answer: until the car moves on, and what held it.
    let j=k;while(j<steps.length&&steps[j]!.car.speed<.5&&steps[j]!.t<(run.pauses[n+1]?.t??Infinity))j++;
    const starts=new Map(c.starts.map(s=>[s.actor,s]));
    return {...(p.subject?{picture:picture(p.car,p.subject,p.at.place.frame)}:{}),route:route.id,challenge:c.id,stage:p.at.stage.id,title:c.title,safe:p.at.stage.safe??null,accepted:p.at.stage.accepted[0],passed:!!c.passed,...others(k),...(across.size?{across:Object.fromEntries(across)}:{}),...(p.quiet.length?{junction:p.quiet}:{}),pause:at.kind,mph:r1(p.car.speed*2.237),waited,late:r1(-late),
      after:r1((steps[Math.min(j,steps.length-1)]?.t??p.t)-p.t),t:r1(p.t),when:p.at.place.when?.actor??null,
      users:route.actors.filter(a=>starts.has(a.id)||a.id===p.at.place.when?.actor).map(a=>{
        const seen=p.actors[a.id]!,since=steps.findIndex(s=>s.actors.some(x=>x.id===a.id)),now=steps[k]?.actors.find(x=>x.id===a.id);
        // Stood in the road on its way there, before the first question about it (not one shown waiting at a junction).
        let stood=0;
        if(since>=0&&a.kind!=='pedestrian'&&!a.waits)for(let i=since+1;i<=k;i++)if((steps[i]!.actors.find(x=>x.id===a.id)?.speed??9)<.5)stood+=steps[i]!.t-steps[i-1]!.t;
        // Into the car's way, and out of it again (until the car itself has gone 45 m).
        const wide=a.kind==='pedestrian'?1.8:1.9;let reach:number|null=null,clear:number|null=null;
        for(let i=k;i<steps.length&&steps[i]!.t<p.t+30;i++){
          const x=steps[i]!.actors.find(q=>q.id===a.id);if(!x)continue;
          if(track.slice(0,JUNCTION).some(q=>Math.hypot(q.x-x.x,q.z-x.z)<wide)){reach??=r1(steps[i]!.t-p.t);clear=r1(steps[i]!.t-p.t)}
          else if(reach!==null)break;
        }
        const turned=((facing(a,seen.x,seen.z)-p.car.heading)*180/Math.PI%360+540)%360-180;
        return {id:a.id,kind:a.kind??'car',speed:a.speed,...place({position:p.car.position,heading:p.car.heading,speed:0},seen),going:Math.round(turned),stood:r1(stood),mps:r1(now?.speed??0),started:seen.started,seenFor:since>=0?r1(p.t-steps[since]!.t):null,reach,clear};
      })};
  });
}

describe('when road users arrive',()=>{
  for(const route of routes)it(route.id,async()=>{
    const list=await arrivals(route);
    expect(list.length).toBeGreaterThan(0);
    if(wanted){
      const {appendFileSync}=await node('node:fs');
      appendFileSync(env['OUT']??'arrivals.jsonl',list.map(x=>JSON.stringify(x)+'\n').join(''));
      return;
    }
    // Asked where it is written, the car on the move; not long after stopping; and no road user stood in the road on its way.
    expect(list.filter(q=>q.late>5).map(q=>`${q.challenge} ${q.stage}: asked ${q.late} m late`)).toEqual([]);
    expect(list.filter(q=>q.waited>12).map(q=>`${q.challenge} ${q.stage}: waited ${q.waited} s`)).toEqual([]);
    expect(list.flatMap(q=>q.users.filter(u=>u.stood>4).map(u=>`${q.challenge} ${q.stage}: ${u.id} stood ${u.stood} s`))).toEqual([]);
  },600_000);
});
