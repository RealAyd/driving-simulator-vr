// Where the words of a question (the line under it, its answer and what a wrong answer is told) do not fit what is there as it
// comes. Reads the files of word_facts.mjs. A line is a place to look at, not always a fault.
//
//   node tools/centres/word_reads.mjs <folder of word_facts.mjs> [route ids] [--kind side] [--json <file>]
//
// - colour: a car or van named in a colour none here has; nobody: one named who is not there.
// - side: from the right, or on your right, and it is on the left (and the other way round).
// - coming: "coming" or "close", and it stands, goes away, or is far off; gone: "had gone by", and it is still to come.
// - foot: on the crossing, stepping off, across: not where the person is.
// - lights: red or green, and they are not.
// - round: a mini-roundabout called a roundabout, or the other way round; none near.
// - on: the car on another road than the words say. still: "stopped" or "waiting" on the move, "approaching" at a stand.
// - beside: a side road said to be on the left, ahead or behind that is not; past one that is still to come.
// - line: the crossing just ahead, in front of you or still at, and another stop line is between the car and it (a junction's, before it).
// - thing: a parked car, or one ahead or behind, that is not there.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {engine,at,cumOf,project,dist} from './draft/lib.mjs';

const RAD=180/Math.PI,wrap=d=>((d+540)%360)-180,r0=Math.round,plain=t=>t.normalize('NFD').replace(/\p{M}/gu,'').replace(/\bSaint\b/g,'St').replace(/’/g,"'").toLowerCase().replace(/^the /,'').replace(/(.)\1+/g,'$1');
const COLOURS='silver|grey|white|black|blue|red|green|yellow|orange|brown|purple|beige|gold|maroon|pink',NAMED=new RegExp(`\\b(${COLOURS}) (car|van|lorry|bus|taxi)\\b`,'g');
/** Metres to the side of the way the car faces (+ right) and ahead of it, and the bearing (degrees, + right). */
export function seen(car,q){const dx=q.x-car.x,dz=q.z-car.z,f={x:Math.sin(car.heading),z:-Math.cos(car.heading)};const ahead=dx*f.x+dz*f.z,right=-dx*f.z+dz*f.x;return {ahead,right,bearing:Math.atan2(right,ahead)*RAD,far:Math.hypot(dx,dz)}}

/** What does not fit at one question: `s` its stage, `q` its facts, `who` the road users by id, `road` the car's own and where on foot is. */
export function misfits({s,q,who,on,foot,roadNames,loop=false}){
  const out=[],flag=(kind,text)=>out.push({kind,text});
  const state=s.state,told=[state,s.explain,...s.messages.filter(Boolean)].join(' '),car=q.car,here=Object.entries(q.actors).map(([id,a])=>({...a,id,...who.get(id)}));
  // Who is named.
  for(const name of new Set([...told.matchAll(NAMED)].map(m=>m[0]))){
    const all=[...who.values()].filter(a=>a.name===name);
    if(!all.length)flag('colour',`"${name}": nobody on the route is one (${[...new Set(here.map(a=>a.name))].join(', ')||'none here'})`);
    else if(s.safe==='wait'&&!here.some(a=>a.name===name))flag('nobody',`"${name}" is not there`);
  }
  const main=s.when&&q.actors[s.when.actor]?{...q.actors[s.when.actor],...who.get(s.when.actor)}:null;
  const own=main&&[state,s.explain,...s.messages.filter(m=>m?.includes(main.name)&&main.kind!=='pedestrian')].join(' ').split(/(?<=[.:;]) /).filter(t=>main.kind==='pedestrian'?/pedestrian|someone|person/i.test(t):t.includes(main.name)).join(' ').replace(/(?:nothing|no one|nobody).*$/i,'');
  if(main&&own){
    const v=seen(car,main),going={x:Math.sin(main.heading),z:-Math.cos(main.heading)},to=-(going.x*(main.x-car.x)+going.z*(main.z-car.z))/Math.max(1,v.far);
    if(main.kind!=='pedestrian'){
      const side=/(?:from (?:your |the )?|on your )(left|right)/i.exec(own);
      if(side&&s.safe==='wait'&&Math.abs(v.bearing)>12&&Math.abs(v.bearing)<168&&(v.bearing>0?'right':'left')!==side[1].toLowerCase())flag('side',`"${side[0]}": it is ${r0(Math.abs(v.bearing))} degrees to the ${v.bearing>0?'right':'left'}, ${r0(v.far)} m off`);
      if(s.safe==='wait'&&/\bcoming\b|was close/.test(own)){
        if(main.speed<.5)flag('coming',`the ${main.name} stands still, ${r0(v.far)} m off`);
        else if(to<-.5&&v.far>8)flag('coming',`the ${main.name} goes away from the car, ${r0(v.far)} m off`);
        else if(v.far/main.speed>8&&/close/.test(own))flag('coming',`"close": the ${main.name} is ${r0(v.far)} m off at ${main.speed} m/s`);
      }
      // (Just clear of the car's way, it may still face it.)
      if(s.safe==='go'&&(!q.gone||v.far>14)&&/had (?:gone|passed|turned)/.test(own)&&to>.7&&v.far>6&&main.speed>.5)flag('gone',`the ${main.name} is still coming, ${r0(v.far)} m off`);
      if(/\bwait(?:s|ing)\b/.test(own.replace(/(?:behind|while) .*$/,''))&&/car waits|car waiting/.test(own)&&main.speed>1)flag('coming',`"waiting": the ${main.name} goes at ${main.speed} m/s`);
      if(/towards you|other way|opposite/.test(own)&&s.safe==='wait'&&Math.abs(v.bearing)>75)flag('side',`"towards you": it is ${r0(Math.abs(v.bearing))} degrees to the ${v.bearing>0?'right':'left'}`);
    }else if(foot){
      // (A stride: stepping off is within one of the kerb, either side of it.)
      if(/on the (?:zebra )?crossing|was crossing|someone crossing|Someone is crossing/.test(own)&&s.safe==='wait'&&foot.off>.8)flag('foot',`"${/on the (?:zebra )?crossing|(?:was |someone |is )crossing/i.exec(own)[0]}": ${foot.off.toFixed(1)} m off the road`);
      if(/stepping/.test(own)&&foot.off>1.6)flag('foot',`"stepping": still ${foot.off.toFixed(1)} m from the road`);
      if(/stepping/.test(own)&&foot.off<-1.6)flag('foot',`"stepping": ${(-foot.off).toFixed(1)} m out in the road already`);
      if(s.safe==='go'&&/\bacross\b(?! your)/.test(own)&&foot.off<-.6)flag('foot',`"across": still ${(-foot.off).toFixed(1)} m in the road`);
      if(s.safe==='go'&&/(?:passed|past|across) your/.test(own)&&foot.way!==null&&foot.way<1.2)flag('foot',`"past your side": ${foot.way.toFixed(1)} m from the car's way`);
      if(main.speed<.2&&/was crossing|stepping|is crossing/.test(own))flag('foot',`"${/was crossing|stepping|is crossing/.exec(own)[0]}": stands still`);
    }
  }
  const close=/crossing just ahead|crossing in front of you|[Ss]till at the crossing/.exec(`${state} ${s.explain}`);
  if(close&&foot?.line!=null)flag('line',`"${close[0]}": a junction's stop line is ${r0(foot.line)} m ahead, the one on foot ${r0(foot.meets)} m`);
  // The lights that face the car, the nearest ahead of it.
  const lamps=q.lights.map(l=>({...l,...seen(car,l),turn:Math.abs(wrap((l.heading-car.heading)*RAD)),off:s.lightsAt?dist(l,s.lightsAt):99}));
  // (The scenario's own, by the place it names, round a bend too; or the nearest facing the car.)
  const facing=lamps.filter(l=>l.off<9&&l.ahead>-4).sort((a,b)=>a.off-b.off)[0]
    ??lamps.filter(l=>l.turn<50&&l.ahead>-4&&Math.abs(l.right)<Math.max(9,l.ahead*.3)).sort((a,b)=>a.far-b.far)[0];
  // (Waiting in the junction, they are behind the car.)
  const past=/in the junction|^turning |still waiting to turn|waiting at the lights to turn right/i.test(`${state} ${s.explain}`);
  const says=/(?:are|is|at|on|turned|were) (red|green)\b/.exec(state);
  if(says&&/light|red|green/.test(state)){
    if(!facing){if(!past)flag('lights',`"${says[0]}": no lights face the car here`)}
    else if(facing.state!==says[1])flag('lights',`"${says[0]}": they are ${facing.state}, ${r0(facing.far)} m ahead`);
  }
  const answer=/lights(?: \w+){0,3} were (red|green)/.exec(s.explain);
  if(answer&&facing&&facing.state!==answer[1])flag('lights',`answer "${answer[0]}": they are ${facing.state}, ${r0(facing.far)} m ahead`);
  if(answer&&!facing&&!past)flag('lights',`answer "${answer[0]}": no lights face the car here`);
  // Roundabouts, by the nearest one ahead.
  const said=[...new Set([...`${state} ${s.explain} ${s.instruction??''}`.matchAll(/(mini-)?roundabout/g)].map(m=>!!m[1]))];
  if(said.length){
    const g=q.rounds.map(g=>({...g,...seen(car,g)})).filter(g=>g.ahead>-g.r-3).sort((a,b)=>(a.far-a.r)-(b.far-b.r))[0];
    if(!g){if(!loop&&/(?:at|approaching|line of) [^.]*roundabout/i.test(state))flag('round','no roundabout near')}
    else if(!said.includes(g.mini))flag('round',`called a ${said[0]?'mini-roundabout':'roundabout'}: the next, ${r0(g.far)} m on, is a ${g.mini?'mini-roundabout':'roundabout'}`);
  }
  // The car's own road, and whether it moves.
  const own1=/^(?:On|Waiting on|Stopped at the kerb on|At the end of|Still at the end of) (.+?)(?=, | to turn|\.|$| at the| past)/.exec(state)?.[1];
  if(own1&&/^[A-Z]/.test(own1)&&on.length&&!on.map(plain).some(n=>n===plain(own1)||n.includes(plain(own1))||plain(own1).includes(n)))flag('on',`"${own1}": the car is on ${on.join(', ')}${roadNames.has(plain(own1))?'':' (no road of that name here)'}`);
  if(/^(?:Stopped|Still|Waiting)/.test(state)&&car.speed>.5)flag('still',`"${state.split(' ')[0]}": the car goes at ${car.speed} m/s`);
  if(/^Approaching|^Coming up/.test(state)&&car.speed<.3)flag('still',`"${state.split(' ')[0]}": the car stands still`);
  if(/short of where the pedestrian crossed/.test(state)&&foot&&foot.meets!==null&&(foot.meets<2||foot.meets>40))flag('foot',`"short of where the pedestrian crossed": the car is ${foot.meets<0?`${(-foot.meets).toFixed(0)} m past it`:`${foot.meets.toFixed(0)} m from it`}`);
  // Things.
  if(/parked/i.test(`${state} ${s.explain}`)){
    const p=q.parked.map(b=>seen(car,b)).filter(b=>b.ahead>-8&&b.far<65),side=/parked[^.]* on (?:the|your) (left|right)/i.exec(`${state} ${s.explain}`)?.[1];
    if(!p.filter(b=>!side||(b.right>0)===(side==='right')).length)flag('thing',`"parked": none ${side?`on the ${side} `:''}near ahead`);
  }
  const rear=/\b(?:car|van|cyclist) (?:was |is )?behind/.test(`${state} ${s.explain}`),front=/\b(?:car|van|bus) (?:in front|ahead)\b/.test(`${state} ${s.explain}`);
  if(rear&&!here.some(a=>{const v=seen(car,a);return v.ahead<0&&Math.abs(v.right)<15&&v.far<95&&Math.abs(wrap((a.heading-car.heading)*RAD))<45}))flag('thing','"behind": nobody is');
  if(front&&!here.some(a=>{const v=seen(car,a);return v.ahead>0&&Math.abs(v.right)<8&&v.far<60}))flag('thing','"ahead": nobody is');
  return out;
}

/** How far on from the car its way and a walker's cross (metres; null: they do not within 60 m either way). */
function crosses(way,cum,car,walk){
  const from=project(way,cum,car).s;let best=null;
  for(let i=1;i<way.length;i++)if(cum[i]>from-60&&cum[i-1]<from+60)for(let j=1;j<walk.length;j++){
    const a=way[i-1],b=way[i],c=walk[j-1],d=walk[j],k=(b.x-a.x)*(d.z-c.z)-(b.z-a.z)*(d.x-c.x);if(!k)continue;
    const u=((c.x-a.x)*(d.z-c.z)-(c.z-a.z)*(d.x-c.x))/k,v=((c.x-a.x)*(b.z-a.z)-(c.z-a.z)*(b.x-a.x))/k;
    if(u>=0&&u<=1&&v>=0&&v<=1){const s=cum[i-1]+u*(cum[i]-cum[i-1])-from;if(best===null||Math.abs(s)<Math.abs(best))best=s}
  }
  return best;
}

/** The first stop line that faces the car on its way to where a walker crosses, more than BEFORE short of it: not the crossing's own
 * (metres on from the car's front; null: none). */
const BEFORE=12,FRONT=2;
function lineBefore(place,way,cum,car,meets){
  if(!(meets>0))return null;
  const from=project(way,cum,car).s;let first=null;
  for(const stop of place.signals.flatMap(g=>g.stops)){
    const line=place.roads.find(o=>o.id===stop.roadId)?.centreline;if(!line)continue;
    const along=cumOf(line),p=at(line,along,stop.along),on=project(way,cum,p,from,from+meets),w=at(way,cum,on.s);
    if(on.d<5&&(p.dx*w.dx+p.dz*w.dz)*stop.dir>.7&&on.s>from+FRONT&&from+meets-on.s>BEFORE&&(first===null||on.s-from-FRONT<first))first=on.s-from-FRONT;
  }
  return first;
}

/** What the words say of side roads against where they are: `near` gives a named road's points as seen from the car, `pulls` how far on
 * its end the stop of a pull-up is past the road's mouth (metres; null: it is not on the way). */
export function besideMisfits(state,explain,near,pulls){
  const out=[],flag=text=>out.push({kind:'beside',text}),NAME="((?:[A-Z][\\w'’.-]*)(?: [A-Z][\\w'’-]*)*)";
  for(const m of state.matchAll(new RegExp(`${NAME}(?: just| turning)?(?: (ahead|behind))?(?: just)? on the (left|right)`,'g'))){
    const at=near(m[1]);if(!at.length)continue;
    const side=k=>at.filter(v=>(k==='right'?v.right>6:v.right<-6)&&v.far<140).length,first=at.reduce((a,b)=>b.far<a.far?b:a);
    if(!side(m[3])&&side(m[3]==='right'?'left':'right')>2)flag(`"${m[0]}": it is on the ${m[3]==='right'?'left':'right'}`);
    if(m[2]&&(first.ahead>0)!==(m[2]==='ahead')&&Math.abs(first.ahead)>5)flag(`"${m[0]}": it is ${r0(Math.abs(first.ahead))} m ${first.ahead>0?'ahead':'behind'}`);
  }
  for(const m of state.matchAll(new RegExp(`(?<!crossing )(?:past|passed) (?:the )?${NAME}`,'g'))){
    const at=near(m[1].replace(/[.]$/,''));if(!at.length)continue;const first=at.reduce((a,b)=>b.far<a.far?b:a);
    if(first.ahead>8)flag(`"${m[0]}": it is ${r0(first.ahead)} m ahead`);
  }
  for(const m of explain.matchAll(new RegExp(`^Choose a place [^;]*?\\b(past|before|short of) (?:the )?${NAME}`,'g'))){
    const by=pulls(m[2].replace(/[.]$/,''));if(by===null)continue;
    if(m[1]==='past'?by<0:by>0)flag(`"${m[1]} ${m[2]}": the car stops ${r0(Math.abs(by))} m ${by<0?'before':'past'} it`);
  }
  return out;
}

async function main(){
  const args=process.argv.slice(2),opt=k=>{const i=args.indexOf(k);return i<0?undefined:args[i+1]},[folder,...ids]=args.filter((a,i)=>!a.startsWith('--')&&!args[i-1]?.startsWith('--'));
  const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),G=await E.L('/src/world/roadGeometry.ts'),rows=[];let questions=0,read=0;
  for(const r of ALL_ROUTES){
    const file=path.join(folder,`${r.id}.json`);if(ids.length&&!ids.includes(r.id)||!fs.existsSync(file))continue;
    const facts=JSON.parse(fs.readFileSync(file,'utf8')),place=E.loadRoads(r),way=E.decisionPath(place,r,[]),cum=cumOf(way),who=new Map(r.actors.map(a=>[a.id,a]));read++;
    if(!facts.done)rows.push({route:r.id,kind:'drive',text:'the drive did not finish'});
    const cums=new Map(place.roads.map(o=>[o.id,cumOf(o.centreline)])),to=(o,p)=>project(o.centreline,cums.get(o.id),p),roadNames=new Set(place.roads.filter(o=>o.name).map(o=>plain(o.name)));
    for(const q of facts.at){
      const c=r.challenges.find(c=>c.id===q.scenario),st=c?.stages.find(s=>s.id===q.stage);if(!st)continue;questions++;
      const pl=c.place[q.stage],s={state:pl.state??'',when:pl.when,safe:st.safe,explain:st.explain,messages:st.rules.map(x=>x.fault?.message),instruction:c.still??c.instruction,lightsAt:c.lights};
      const on=[...new Set(place.roads.map(o=>({o,d:to(o,q.car)?.d??99})).filter(x=>x.d<G.roadHalfWidth(x.o)+1).flatMap(x=>[x.o.name]).filter(n=>n&&!/^[AB]\d+$/i.test(n)).map(plain))];
      const p=pl.when&&q.actors[pl.when.actor],foot=p&&who.get(pl.when.actor)?.kind==='pedestrian'?{off:Math.min(...place.roads.map(o=>(to(o,p)?.d??99)-G.roadHalfWidth(o))),way:project(way,cum,p,...(k=>[k,k+30])(project(way,cum,q.car).s))?.d??null,meets:crosses(way,cum,q.car,who.get(pl.when.actor).path)}:null;
      if(foot)foot.line=lineBefore(place,way,cum,q.car,foot.meets);
      // (A wide one-way circle, which the app does not know for a roundabout: Blyth 1, Broadway Circle.)
      const loop=place.roads.filter(o=>o.oneway&&(to(o,q.car)?.d??99)<30).length>=3;
      const named=n=>place.roads.filter(o=>o.name&&plain(o.name)===plain(n)),near=n=>named(n).flatMap(o=>o.centreline.flatMap((p,i,l)=>i?[0,.25,.5,.75,1].map(u=>seen(q.car,{x:l[i-1].x+(p.x-l[i-1].x)*u,z:l[i-1].z+(p.z-l[i-1].z)*u})):[]));
      const pulls=n=>{const stop=facts.at.filter(x=>x.scenario===q.scenario).at(-1),here=project(way,cum,q.car).s,end=project(way,cum,stop.car,here-20,here+300)?.s;if(end===undefined)return null;
        const by=named(n).flatMap(o=>[o.centreline[0],o.centreline.at(-1)]).map(p=>project(way,cum,p,here-150,here+300)).filter(x=>x&&x.d<9).map(x=>end-x.s).sort((a,b)=>Math.abs(a)-Math.abs(b))[0];return by??null};
      for(const m of [...misfits({s,q,who,on,foot,roadNames,loop}),...besideMisfits(s.state,st.explain,near,pulls)])rows.push({route:r.id,scenario:q.scenario,stage:q.stage,...m,state:s.state,explain:st.explain});
    }
  }
  const kind=opt('--kind'),shown=rows.filter(x=>!kind||x.kind===kind),by={};for(const x of rows)by[x.kind]=(by[x.kind]??0)+1;
  for(const x of shown)console.log(`${x.route}/${x.scenario}/${x.stage} [${x.kind}] ${x.text} | ${x.state} | ${x.explain}`);
  console.log(`${read} routes, ${questions} questions, ${rows.length} lines: ${Object.entries(by).map(([k,n])=>`${k} ${n}`).join(', ')||'none'}`);
  if(opt('--json'))fs.writeFileSync(opt('--json'),JSON.stringify(rows));
  await E.vite.close();process.exit(0);
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href)await main();
