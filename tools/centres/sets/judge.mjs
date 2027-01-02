// What is wrong with a set, found the way the checks find it but in one process: first against the map (seconds), then
// by driving it. Each fault names its scenario where it can, so the builder can take that one out and put in another.
import {inTheWay} from './atGo.mjs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {roadAt,cumOf,at,dist,project} from '../draft/lib.mjs';
import {wordChecks,mouthsOf,appOf} from '../word_checks.mjs';
import {pullUpProblems} from '../pullUpPlace.mjs';
import {borrowed} from './kinds.mjs';
import {carLine,lineKit,sayLine} from '../car_line.mjs';
import {overAtLine,overKit,sayOver} from '../over_at_line.mjs';
import {clearKit,standClear} from '../stand_clear.mjs';
import {skipOn} from './skipAhead.mjs';
import {fair} from './fair.mjs';
import {longWaits} from './waits.mjs';
import {parkedPast,sayParked,spotOf} from './parkedPast.mjs';
import {sheet,sheetKit} from '../review_sheet.mjs';

/** The gear, which review_sheet.mjs takes for a road: check.mjs lets it by too (REASONS). */
export const GEAR=/^names "Select Drive": not a road in this scene$/;
const fault=(challenge,check,text)=>({challenge,check,text});
/** Where a way jinks: one point well aside of a line the two before and the two after keep to. */
export function jinks(path){
  const out=[];for(let i=2;i<path.length-2;i++){const a=path[i-2],b=path[i+2],l=dist(a,b)||1,off=p=>((b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x))/l;if(l<20&&Math.abs(off(path[i]))>.6&&Math.max(Math.abs(off(path[i-1])),Math.abs(off(path[i+1])))<.3)out.push(path[i])}
  return out;
}
const segD=(a,b,p)=>{const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l));return Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z)};

export async function judgeKit(E){
  const stale=borrowed((await E.L('/src/decision/routes/index.ts')).RULED_ROUTES);if(stale.length)throw new Error(`kinds.mjs borrows markings that have changed:\n${stale.join('\n')}`);
  const [D,passing,build,routes,assess,actors,obstacles]=await Promise.all(['/tests/unit/decisionDrive.ts','/src/decision/passing.ts','/src/decision/sets/build.ts','/src/decision/routes/index.ts','/src/decision/assess.ts','/src/actors/ownWays.ts','/src/world/obstacles.ts'].map(p=>E.L(p)));
  const ruled=new Map(routes.RULED_ROUTES.map(r=>[r.id,r]));
  return {E,D,comingNear:(await E.L('/src/decision/comingNear.ts')).comingNear,withStops:(await E.L('/src/decision/stopLines.ts')).withStops,lineKit:await lineKit(E),sheetKit:await sheetKit(E),overKit:await overKit(E),clearKit:await clearKit(E),...(await E.L('/src/decision/onFootAt.ts')),...(await E.L('/src/decision/plainGreen.ts')),...passing,assessStage:assess.assessStage,ownWays:actors.ownWays,StaticObstacles:obstacles.StaticObstacles,route:set=>build.fromWritten(set,id=>ruled.get(id))};
}
const whose=(route,actor)=>route.challenges.find(c=>c.starts.some(s=>s.actor===actor))?.id??null;

/** How much of a way is on known roads (percent), measured as check_route.mjs does, along the way driven: by whole roads it came to up to 4 points more. */
export function knownShare(place,path,known){
  let all=0,on=0;
  for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],l=dist(a,b),q=roadAt(place.roads,{x:(a.x+b.x)/2,z:(a.z+b.z)/2});all+=l;if(q&&known.has(q.road.id))on+=l}
  return Math.round(on/all*100);
}
/** Against the map: the words and places (word_checks.mjs), pulling up, the marking, and everyone's way clear and on the road. */
export async function onTheMap(K,route){
  const {E,D}=K,S=await D.loadScene(route),{place,kerb,keepClear}=S,out=[],path=E.decisionPath(place,route,keepClear);
  if(!path)return {faults:[fault(null,'plan','the way cannot be planned')],path:null,S};
  for(const f of wordChecks(E,route,place,path,await mouthsOf(E,place),await appOf(E,route,place,path)))out.push(fault(f.challenge,`words ${f.kind}`,f.text));
  for(const c of route.challenges){
    for(const p of pullUpProblems(place,c,path))out.push(fault(c.id,'pull-up',p));
    for(const [i,st] of c.stages.entries())if(i&&K.plainGreen(c,st.id)&&!c.place[st.id].when)out.push(fault(c.id,'plain green',`${st.id}: nothing is asked at lights that have turned green with nobody there`));
    const history=new Map();
    for(const st of c.stages){for(const seq of st.accepted){const bad=K.assessStage(c,st.id,seq,history).faults;if(bad.length)out.push(fault(c.id,'marking',`${st.id}: ${seq.join(' ')}: ${bad[0].title}`))}history.set(st.id,st.accepted[0])}
  }
  for(const f of (await sheet(K.sheetKit,route,{path,scene:S})).found)if(!GEAR.test(f.text))out.push(fault(f.challenge,'review sheet',f.text));
  for(const o of overAtLine(K.overKit,route,S,path))out.push(fault(o.challenge,'over the middle',`${o.stage}: ${sayOver(o)}`));
  if(K.known){const share=knownShare(place,path,K.known);if(share<50)out.push(fault(null,'known roads',`${share}% on known roads`))}
  for(const f of standClear(K.clearKit,route,S,path))out.push(fault(f.challenge,f.check,f.text));
  out.push(...fair(K.clearKit,route,S,path));
  for(const f of skipOn(K,route,place,path))if(!f.driven)out.push(fault(f.challenge,'skip ahead',f.text));
  for(const f of K.onFoot(place,K.withStepsOff(place,route))){
    const [,c,s]=f.id.split('/'),said=route.challenges.find(q=>q.id===c).stages.find(q=>q.id===s).explain;
    if(f.is==='still')out.push(fault(c,'on foot',`${s}: still in the road as the answer is to go`));
    else if(/stepping/.test(said))out.push(fault(c,'on foot',`${s}: "${said}": ${f.is==='out'?'well out in the road':'not yet at it'}`));
  }
  const line=(p,k)=>p.some((q,i)=>i&&segD(p[i-1],q,k)<k.halfWidth+1.2),cum=cumOf(path);
  for(const k of kerb)if(line(path,k)){const s=project(path,cum,k).s;out.push(fault(nearest(route,at(path,cum,s)),'parked',`a car parked in the way, ${Math.round(s)} m on`))}
  const road=p=>E.surfaceAt(place,p.x,p.z)?.kind==='carriageway',ways=K.ownWays(place,route.actors.map(a=>({id:a.id,body:a.kind??'car',path:a.path.map(p=>({x:p.x,z:p.z}))})));
  route.actors.forEach((a,i)=>{
    if(kerb.some(k=>line(a.path,k)))out.push(fault(whose(route,a.id),'parked',`a parked car in ${a.id}'s way`));
    if(a.kind==='pedestrian')return;
    for(const p of jinks(a.path))out.push(fault(whose(route,a.id),'jinks',`${a.id} jinks aside at (${Math.round(p.x)}, ${Math.round(p.z)})`));
    const w=ways[i].path,wc=cumOf(w),half=a.kind==='cyclist'?.1:a.kind==='motorbike'?.3:.8;let off=0;
    for(let s=0;s<wc.at(-1);s+=1.3){const q=at(w,wc,s);if(![-1,1].every(k=>road({x:q.x-q.dz*half*k,z:q.z+q.dx*half*k})||road({x:q.x-q.dz*(half-.25)*k,z:q.z+q.dx*(half-.25)*k})))off++}
    if(off>1)out.push(fault(whose(route,a.id),'off the road',`${a.id}: off the road for ${Math.round(off*1.3)} m`));
    const size=a.kind==='cyclist'?[.35,.9]:a.kind==='motorbike'?[.5,1.05]:[.9,2.15];
    for(let s=1;s<wc.at(-1)-6;s+=.8){const q=at(w,wc,s),h=S.obstacles.firstCollision({position:{x:q.x,y:0,z:q.z},heading:Math.atan2(q.dx,-q.dz)},...size);if(h&&!h.startsWith('edge-barrier')){out.push(fault(whose(route,a.id),'solid',`${a.id} meets ${h}, ${Math.round(s)} m along`));break}}
  });
  for(let s=1;s<cum.at(-1)-6;s+=.8){const q=at(path,cum,s),h=S.obstacles.firstCollision({position:{x:q.x,y:0,z:q.z},heading:Math.atan2(q.dx,-q.dz)},.95,2.15);if(h&&!h.startsWith('edge-barrier')){out.push({...fault(nearest(route,q),'solid',`the learner meets ${h}, ${Math.round(s)} m on`),at:{x:q.x,z:q.z}});break}}
  return {faults:out,path,S};
}
const nearest=(route,p)=>{const q=route.challenges.map(c=>({id:c.id,d:Math.min(...Object.values(c.place).map(v=>dist(v.pause.at,p)),dist(c.instructAt,p),dist(c.endAt,p))})).sort((a,b)=>a.d-b.d)[0];return q.d<90?q.id:null};

/** The car over a kerb, the middle line or hatching (car_line.mjs), on the way as onTheMap planned it. */
export const lines=(K,route,{path,S})=>carLine(K.lineKit,route,S.place,S.keepClear,path).map(f=>({...fault(f.stage?f.challenge:null,'car line',sayLine(f)),...(f.stage?{}:{at:{x:f.x,z:f.z}})}));

/** The check that nobody is in the way as the answer is "go" (atGo.mjs): the builder tries such a scenario once more with its lane kept clear. */
export const AT_GO='at go';
/** Still crossing in front of the car on green, they are no further to the side of its middle than this when walking away from it (metres): further, they are by. */
const STILL=1;
/** How far to the side of the car's middle someone is who walks away from it, and is not in front of it any more: null where they are still coming, or before it. */
export function gonePast(car,who,next){
  const fx=Math.sin(car.heading),fz=-Math.cos(car.heading),side=q=>(q.z-car.z)*fx-(q.x-car.x)*fz,now=side(who),then=side(next);
  return Math.abs(now)>STILL&&Math.abs(then)>Math.abs(now)&&now*then>0?Math.abs(now):null;
}
/** The give way and stop lines of a place, each in the middle of its lane. */
export const linesIn=(K,place)=>K.clearKit.controls.junctionMouths(place).map(m=>{const q=K.clearKit.controls.mouthPoint(m,0,m.road.oneway?0:m.road.lanes.width/2);return {x:q.x,z:q.z,heading:Math.atan2(q.dir.x,-q.dir.z)}});
/** What is wrong as one question comes. */
export function pauseWrong(K,p,traffic,path,route,lines){
  const out=[],f=(check,text)=>out.push(fault(p.at.challenge.id,check,text)),w=K.D.misplaced(p),colour=K.D.miscoloured(p);
  if(colour)f('pause',String(colour));
  if(p.at.place.pause.kind==='stop'?p.car.speed>=.06:p.car.speed<=1.5)f('pause',`${p.at.stage.id}: at ${p.car.speed.toFixed(2)} m/s`);
  if(w&&!p.at.challenge.passed)f('pause',w);
  // (Asked about someone still on their way over, on green, who has gone by to the side of the car: Loughborough 5.)
  const a=/turned green|on green/i.test(p.at.place.state)&&p.at.stage.safe!=='go'&&route?.actors.find(a=>a.id===p.at.place.when?.actor&&a.kind==='pedestrian'),o=a&&p.actors[a.id];
  if(o){const cum=cumOf(a.path),s=project(a.path,cum,o).s,by=gonePast({...p.car.position,heading:p.car.heading},o,at(a.path,cum,Math.min(cum.at(-1),s+1)));if(by!==null)f('gone by',`${p.at.stage.id}: ${a.id} is ${by.toFixed(1)} m to the side of the car, walking away`)}
  if(traffic&&p.quiet.length)f('traffic',`${p.at.stage.id}: ${p.quiet.join(', ')} in its junction`);
  // ("Go", and one of the everyday traffic in the way: a learner who waits is right.)
  if(traffic&&p.at.stage.safe==='go'){const cum=cumOf(path),l=inTheWay({...p.car.position,heading:p.car.heading},d=>at(path,cum,Math.min(cum.at(-1),p.along+d)),p.traffic,K.comingNear,lines);if(l.length)f(AT_GO,`${p.at.stage.id}: ${l[0].text}`)}
  return out;
}

/** A drive as tests/unit/decisionDrive.centre.test.ts judges it, each thing wrong on its own. `cut`: ended at the first of them, so nothing of its end. */
export function drivenWrong(K,r,route,path,{traffic=false,skip=false,cut=false,lines}={}){
  const out=[],f=(c,check,text)=>out.push(fault(c,check,text)),keys=route.challenges.flatMap(c=>K.asked(c).map(s=>[c.id,s.id]));
  const got=r.pauses.map(p=>`${p.at.challenge.id}/${p.at.stage.id}`);
  if(!r.result&&!cut){const i=keys.findIndex((k,n)=>got[n]!==k.join('/'));f(keys[Math.max(0,i)]?.[0]??null,'drive',`does not finish: ${r.pauses.length} of ${keys.length} questions, held by ${r.heldBy}`);return out}
  if(!cut&&(!r.result.passed||r.result.faults.length))f(r.result.faults[0]?.challenge??null,'drive',`right answers marked: ${r.result.faults.map(x=>x.title).join(', ')}`);
  if(!cut)keys.forEach((k,i)=>{if(got[i]!==k.join('/')&&!out.some(x=>x.check==='order'))f(k[0],'order',`question ${i+1} is ${got[i]}, not ${k.join('/')}`)});
  for(const p of r.pauses)out.push(...pauseWrong(K,p,traffic,path,route,lines));
  const spot=t=>{const m=/\((-?[\d.]+), (-?[\d.]+)\)/.exec(t);return m?{x:+m[1],z:+m[2]}:null},where=t=>{const p=spot(t);return p&&nearest(route,p)};
  if(r.closest<=2.2)f(whose(route,r.closestWho.split(' at ')[0]),'too near',`${r.closest.toFixed(2)} m: ${r.closestWho}`);
  for(const t of r.offAt.filter((t,i)=>!i||dist(spot(t),spot(r.offAt[i-1]))>15))out.push({...fault(where(t),'off the road',t),at:spot(t)});
  if(r.redRun)f(where(r.redAt[0]),'red light',r.redAt.join('; '));
  for(const t of r.fixedHits)out.push({...fault(where(t),'solid',t),at:spot(t)});
  const cum=cumOf(path),end=at(path,cum,cum.at(-1)-12);if(!cut&&Math.hypot(r.car.position.x-end.x,r.car.position.z-end.z)>=8)f(null,'end','not at the end of the way');
  if(traffic){
    if(r.metWho.length)f(where(r.metWho[0]),'traffic',`touching: ${r.metWho[0]}`);
    if(r.closestTraffic<=.25)f(where(r.closestTrafficWho.split('the car')[1]??''),'traffic',`${r.closestTraffic.toFixed(2)} m: ${r.closestTrafficWho.slice(0,160)}`);
    if(r.longestStand>=47)f(where(r.standAt),'traffic',`stands ${Math.round(r.longestStand)} s: ${r.standAt.slice(0,160)}`);
  }
  if(skip&&!cut&&!r.skips)f(null,'skip','nothing to skip');
  return out;
}

/** The screens a question is seen on, and what the panel and the buttons leave free: as tests/unit/arrivals.test.ts has them. */
const SCREENS=[['phone',844,390,381],['computer',1280,720,345]].map(([name,w,h,panel])=>[name,{left:2*panel/w-1,right:1,bottom:-1,top:1-120/h},{halfAcross:95*Math.PI/360,halfUp:Math.atan(Math.tan(95*Math.PI/360)*h/w)}]);
/** Someone on foot is at least this high in the picture on a phone (pixels of its 390): smaller, they are not found at a first look. */
const FOOT_HIGH=24;
/** Questions published before there was such a rule, in sets that became data since: asked from where they always were. */
const FOOT_BEFORE=new Set(['hendon-london-2/colindale-crossing','high-wycombe-1/cressex-zebra','southampton-maybush-1/green-lane-pedestrian','southampton-maybush-1/romsey-crossing']);
/** Questions whose road user the app cannot get into its picture, on a phone or a computer, or not large enough. */
async function unseen(K,route,run){
  const F=await K.E.L('/src/decision/framing.ts'),{place,layout}=await K.D.loadScene(route),tall=F.tallThings(place,layout),out=[];
  for(const p of run.pauses){
    // (Where the answer is to wait for them. Gone by, they are out of it on the published routes too.)
    if(!p.subject||p.at.stage.safe==='go')continue;
    const q=F.fromCar({position:{x:p.car.position.x,y:0,z:p.car.position.z},heading:p.car.heading},p.subject,tall),frame=p.at.place.frame;
    for(const [name,free,lens] of SCREENS){const shot=F.frameQuestion(frame,q.subject,free,lens,q.tall);if(!F.shows(shot??F.ownShot(frame),q.subject.at,free,lens,q.tall))out.push(fault(p.at.challenge.id,'picture',`${p.at.stage.id}: not in the picture on a ${name}`));
      if(name!=='phone')continue;
      const s=shot??F.ownShot(frame),[foot,top]=q.subject.up??[.1,1.6],on=y=>F.onScreen(F.shotEye(s),s.look,{x:q.subject.at.x,y,z:q.subject.at.z},F.lensOf(s,lens))?.y??0,high=Math.round((on(top)-on(foot))*390/2);
      K.sizes?.push({id:p.at.challenge.id,stage:p.at.stage.id,foot:!!q.subject.foot,high});
      if(q.subject.foot&&high<FOOT_HIGH&&!FOOT_BEFORE.has(`${route.id}/${p.at.challenge.id}`))out.push(fault(p.at.challenge.id,'picture',`${p.at.stage.id}: ${high} pixels high on a phone, under ${FOOT_HIGH}`))}
  }
  return out;
}

/** What a set asks, whatever its number, the app's code it was driven on and the rules here: its drives stand for it as long as this is the same. */
let code=null;
export const mark=set=>createHash('sha256').update(JSON.stringify({...set,id:''})).update(code??=execFileSync('git',['rev-parse','HEAD:src','HEAD:tools/centres/sets/judge.mjs'],{encoding:'utf8'}).trim()).digest('hex').slice(0,16);
/** The three drives with everyday traffic (tests/unit/decisionDrive.centre.test.ts has the same three, and the same rules): the one most sets fail in first. */
export const TRAFFIC=['4','14','skip'];

/** Practised by itself, a question comes within this (seconds): 37 at the most in 77 measured. A minute and more is a car stuck behind others. */
const SOON=55;
export const comesLate=(id,pauses)=>!pauses.length?[fault(id,'comes late','practised by itself, its question never comes')]:pauses[0].t>SOON?[fault(id,'comes late',`practised by itself, its question comes after ${Math.round(pauses[0].t)} s`)]:[];
/** One scenario practised by itself among everyday traffic (`seed`: its pattern; none: the app's own): what is wrong as it is asked to go. `near`: given the nearest vehicle on the move at "go" (metres). */
export async function practised(K,route,id,seed,near){
  const {E,D}=K,{place,keepClear}=await D.loadScene(route),path=E.decisionPath(place,route,keepClear),as=await D.asDriven(route),r=await D.drive({},as.challenges.findIndex(c=>c.id===id),D.EVERYDAY,seed,as);
  near?.(Math.min(...r.pauses.filter(p=>p.at.stage.safe==='go').flatMap(p=>p.traffic.filter(q=>q.speed>=1).map(q=>Math.hypot(q.x-p.car.position.x,q.z-p.car.position.z)))));
  return [...comesLate(id,r.pauses),...r.pauses.flatMap(p=>pauseWrong(K,p,true,path,route,linesIn(K,place))).filter(f=>f.check===AT_GO)];
}

/** The set driven: `how`: plain, 4 or 14 (traffic patterns), skip, or alone (each scenario by itself). */
export async function driven(K,route,how){
  const {E,D}=K,{place,kerb,keepClear}=await D.loadScene(route),path=E.decisionPath(place,route,keepClear),as=await D.asDriven(route);
  if(how==='alone'){
    const out=[];
    for(let i=1;i<as.challenges.length;i++){
      const c=as.challenges[i],r=await D.drive({},i,0,undefined,as);
      if(!r.result||r.pauses.length!==K.asked(c).length)out.push(fault(c.id,'alone',`${r.pauses.length} of ${K.asked(c).length} questions`));
      for(const h of r.fixedHits)out.push(fault(c.id,'alone',`touches ${h}`));
      for(const p of r.pauses){const w=p.at.place.when&&!p.at.challenge.passed&&K.D.misplaced(p);if(w)out.push(fault(c.id,'alone',w))}
    }
    return out;
  }
  // (With traffic a drive takes minutes: it ends at the first thing wrong, by the same rules. Only one that goes to its end can pass.)
  const seed=how==='plain'?undefined:how==='skip'?4:+how;if(Number.isNaN(seed))throw new Error(`${how}: no such drive (plain, alone, skip, or a traffic pattern's number)`);
  const traffic=how==='plain'?0:D.EVERYDAY,rules={traffic:traffic>0,skip:how==='skip',lines:linesIn(K,place)};let asked=0,cut=false;
  const wrong=s=>{const now=s.wrong||s.closest<=2.2||s.closestTraffic<=.25||s.longestStand>=47||s.pauses.slice(asked).some(p=>pauseWrong(K,p,true,path,as,rules.lines).length);asked=s.pauses.length;return cut=!!now};
  const r=await D.drive({},null,traffic,seed,as,how==='skip',undefined,traffic?wrong:undefined);
  if(how==='plain')K.waits=longWaits(r.pauses.map(p=>({id:p.at.challenge.id,t:p.t})),r.driven);
  const found=drivenWrong(K,r,as,path,{...rules,cut});if(cut&&!found.length)throw new Error(`${how}: ended early, and nothing is wrong`);
  // (Lowestoft 4, Leicester Wigston 3: a stream past cars parked just past a junction held the learner there. `parked`: build.mjs takes them away.)
  for(const x of found){const at=x.check==='traffic'&&/^(stands|touching)/.test(x.text)&&spotOf(x.text),l=at?parkedPast(place,kerb,K.clearKit.over.G,path,at):[];if(l.length){x.parked=l;x.text+=`; ${sayParked(l)}`}}
  return [...found,...(how==='plain'?await unseen(K,route,r):[])];
}
