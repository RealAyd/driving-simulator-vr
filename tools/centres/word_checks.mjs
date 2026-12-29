// Where a route's words, signals and stopping places do not fit the road: the faults reviewers kept finding by hand
// (December 2026), looked for on every scenario. A line is a place to look at, not always a fault.
//
//   node tools/centres/word_checks.mjs <route ids or all> [--part 1/4] [--json <file>] [--full]
//
// --full: with the parked cars and everything at the kerb, as the app has them (ten times slower): the car's way bends
// round them, which can move a place on a road driven twice to the wrong pass.
//
// - signal: the signal asked for, against the way the car goes (at a roundabout: how far round its exit is; Highway
//   Code 186: right for an exit past straight ahead).
// - late: the direction comes too soon before the question to be heard and acted on (with an earlier place for it).
// - before: between the direction and the question the car goes through another junction the words could be taken for.
// - line: the car waits at a give way line where there is none (its road has priority there).
// - short: it waits to turn right too far short of the road it turns into.
// - crossing: it waits on top of a pedestrian crossing.
// - road: someone "coming along" a road they are not on; side: from the wrong side.
// - mouth: someone on foot starts or ends in the middle of a side road.
// - oncoming: turning right on green with a road opposite, and nothing said about traffic coming from it.
// - pull-up: a stop in a bend, on a fast road, or across from a bus stop.
// - never: the road user a wait is about never comes near the car's way, or is past it already.
// - time: there is time to go before it comes (also after src/decision/passing.ts has brought it nearer).
// - in the way: the answer is go, and a road user is still across the car's way.
// - unsaid: "follow the road ahead", and the car turns off, or the road ends, within the scenario.
// - one-way: a road user drives against a one-way road.
// - place: the app takes a place for another pass of the same road (src/decision/routePoints.ts).
// - still: the car hardly moves between two scenarios, or in the whole route.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {asAsked,askedKit} from './asked.mjs';
import {engine,cumOf,at,project,dist,roadAt,hdg,sceneFeatures} from './draft/lib.mjs';

const r0=Math.round,wrap=d=>((d+540)%360)-180,one=d=>((d%360)+360)%360;
/** "St Isan Road" on the sign is "Saint Isan Road" on the map. */
const saint=t=>t.replace(/\bSaint\b/g,'St');
/** How many junctions a direction covers before the one asked about ("… turn right, then at the traffic lights …"). */
const stepsBefore=t=>(t.match(/,? then |[.?!] +(?=[A-Z])/g)??[]).length;
const short=t=>(t??'').replace(/\s+/g,' ').trim();
const ROAD=/((?:(?:the )?[A-Z][\w'’.-]*\s+)+(?:Road|Street|Lane|Avenue|Way|Drive|Close|Crescent|Terrace|Place|Hill|Grove|Gardens|Parade|Walk|Bank|Brae|Row|Square|Bypass|Broadway|Boulevard|Embankment|Causeway|Park|View|Court|Rise|Mews|Green|Gate|Side|Loan|Wynd)|(?:the )?[AB]\d{1,4})\b/g;
/** Said at least this long before the question (seconds at the road's limit); an earlier place is looked for this far back (metres). */
const HEARD=2.7,EARLIER=75;
/** Pulling up, or following the road, asks for nothing to be found first: heard this far before is enough (metres). */
const PLAIN=12;
/** A roundabout exit this far past straight ahead (degrees) is one to the right; this far short of it, to the left. */
const PAST=35,BEFORE=55;
/** Waiting to turn right, the car stands no further than this short of where it starts to turn (metres). */
const TURN_SHORT=13;
/** With this long before the road user comes (seconds), there was time to go: right across oncoming traffic, out to the left,
 * out to the right. Counted from where the app asks it (asked.mjs). */
const TIME={across:5,left:7,right:8};

/** Every time the way passes within `near` of a point (one for each pass), or the nearest it comes. */
function passes(path,cum,p,near=7){
  const out=[];let run=null,best={d:Infinity,s:0};
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l2));
    const d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z),s=cum[i-1]+t*(cum[i]-cum[i-1]);
    if(d<best.d)best={d,s};
    if(d<near){if(!run||cum[i-1]-run.last>12){run={d,s,last:cum[i]};out.push(run)}else{run.last=cum[i];if(d<run.d){run.d=d;run.s=s}}}
  }
  return out.length?out:[best];
}
/** Where along the way each place of a route is, in the order they are driven (a loop passes many of them twice). */
export function inOrder(path,cum,route){
  const list=route.challenges.flatMap((c,n)=>[{n,k:'said',p:c.instructAt},...c.stages.map(s=>({n,k:s.id,p:c.place[s.id].pause.at})),{n,k:'end',p:c.endAt}]);
  let front=[{s:0,cost:0,from:null,item:null}];
  for(const item of list){
    const next=[];
    for(const q of passes(path,cum,item.p)){
      let best=null;
      for(const f of front){
        if(q.s<f.s-6)continue;
        const cost=f.cost+q.d+(f.item?.n===item.n?(q.s-f.s)/25:(q.s-f.s)/1e4);
        if(!best||cost<best.cost)best={s:Math.max(q.s,f.s),cost,from:f,item};
      }
      if(best)next.push(best);
    }
    front=next.length?next:front.map(f=>({s:f.s,cost:f.cost+50,from:f,item}));
  }
  let f=front.reduce((a,b)=>b.cost<a.cost?b:a);const at=route.challenges.map(()=>({}));
  while(f?.item){at[f.item.n][f.item.k]=f.s;f=f.from}
  return at;
}

/** What to look at on a route: [{challenge, kind, text, to?}] (`to`: a better place, scene metres). */
export function wordChecks(E,route,place,path,mouths,app){
  const cum=cumOf(path),F=sceneFeatures(E,place),where=inOrder(path,cum,route),out=[],end=cum.at(-1);
  const head=(s,b=3)=>{const a=at(path,cum,s-b),c=at(path,cum,s+b);return hdg(c.x-a.x,c.z-a.z)},spot=s=>{const q=at(path,cum,s);return {x:Math.round(q.x*10)/10,z:Math.round(q.z*10)/10}};
  const p=q=>`p(${q.x},${q.z})`,named=r=>r?.name??null,roadOn=q=>roadAt(place.roads,q)?.road,half=r=>r.lanes.count*r.lanes.width/2;
  const islands=[...F.minis.map(m=>({...m,mini:true})),...F.rings.filter(g=>!F.minis.some(m=>dist(m,g)<4))];
  /** The roundabouts the way goes through between two places: where it enters and leaves each. */
  const through=(a,b)=>islands.flatMap(g=>{
    const near=g.r+(g.mini?6:3);let from=null,to=null;
    // (On past `b` while it is still going round.)
    for(let s=Math.max(0,a);s<=end&&(s<=b||to!==null&&s-to<3);s+=1.5){const q=at(path,cum,s);if(dist(q,g)<near){from??=s;to=s}else if(to!==null&&s-to>15)break}
    return from===null?[]:[{g,from,to}];
  });
  const turned=(s,a=9)=>wrap(head(Math.min(end,s+a))-head(Math.max(0,s-a)));
  /** The road that goes straight on from where the car waits, past where it turns, if it is not the one the car takes. */
  const onAhead=(line,turnAt)=>{
    const J=at(path,cum,turnAt),h=head(Math.max(0,line-3))*Math.PI/180,over={x:J.x+Math.sin(h)*22,z:J.z-Math.cos(h)*22};
    return place.roads.find(r=>{const c=cumOf(r.centreline),o=project(r.centreline,c,over);if(!o||o.d>5)return false;const q=at(r.centreline,c,o.s),g=Math.abs(wrap(hdg(q.dx,q.dz)-h*180/Math.PI));return (g<35||g>145)&&!(r.oneway&&g>145)&&project(path,cum,over,turnAt,turnAt+60)?.d>6});
  };
  route.challenges.forEach((c,n)=>{
    const w=where[n],flag=(kind,text,to)=>out.push({challenge:c.id,kind,text,...(to?{to}:{})});
    const said=short(c.instruction),stops=c.stages.filter(s=>c.place[s.id].pause.kind==='stop'),first=w[c.stages[0].id],line=stops.length?w[stops[0].id]:first;
    const moving=/mov(?:e|ing)-off|mov(?:e|ing) off/i.test(`${c.id} ${c.title}`),pull=/pull/i.test(c.id)||/pull up/i.test(said),walk=/pedestrian|crossing|zebra|someone/i.test(c.title)&&!/turn|roundabout|lights,/i.test(c.title);
    const limit=(roadOn(at(path,cum,first))?.speedLimitMph??30)*.447;
    const asks=c.stages[0].accepted[0]??[],signal=asks.includes('signal-right')?'right':asks.includes('signal-left')?'left':null;
    const round=/roundabout/i.test(`${said} ${c.title}`),lights=F.stops.some(q=>{const o=project(path,cum,q,Math.max(0,line-8),line+30);return o&&o.d<9&&Math.abs(wrap(q.heading-head(o.s)))<50});
    // The turn: where the way bends most, just past where the car waits.
    // (The first one: the car may turn again just after.)
    let turnAt=line,turn=0;for(let s=Math.max(0,line-4);s<Math.min(end,Math.max(line+32,(w.end??0)));s+=1.5){const t=turned(s);if(Math.abs(turn)>40&&s-turnAt>12)break;if(Math.abs(t)>Math.abs(turn)){turn=t;turnAt=s}}
    const goes=wrap(head(Math.min(end,turnAt+16))-head(Math.abs(wrap(head(line)-head(Math.max(0,line-8))))>40?line:Math.max(0,line-8)));

    // The signal, against the way the car goes.
    if(round&&!pull&&!moving&&!walk){
      const r=through(line-6,Math.max(line+45,(w.end??line)+5))[0];
      if(r){
        const a=at(path,cum,r.from-7),b=at(path,cum,r.to+7),exit=one(hdg(b.x-r.g.x,b.z-r.g.z)-hdg(a.x-r.g.x,a.z-r.g.z)),off=exit<20?exit+180:exit-180;
        // (And the way the road out goes, against the road in: an exit that sits near the top of the ring can lead off to the
        // side, and one off the top can carry straight on. Only where both say so is the signal wrong.)
        const out=wrap(head(Math.min(end,r.to+18))-head(Math.max(0,r.from-18)));
        if(signal===null&&off>PAST&&out>PAST)flag('signal',`marked as going ahead, but the exit is ${r0(off)}° past straight ahead: signal right`);
        if(signal===null&&off<-BEFORE&&out<-BEFORE)flag('signal',`no signal asked, but the exit is to the left (${r0(-off)}° short of straight ahead)`);
        if(signal==='right'&&off<15&&out<25)flag('signal',`right signal asked, but the exit is ${off<0?`${r0(-off)}° short of`:`only ${r0(off)}° past`} straight ahead`);
        if(signal==='left'&&off>0&&out>0)flag('signal',`left signal asked, but the exit is ${r0(off)}° past straight ahead`);
      }
    }else if(!pull&&!moving&&!walk&&stops.length){
      if(signal==='right'&&goes<15)flag('signal',`right signal asked, but the car goes ${goes<-20?`left (${r0(-goes)}°)`:'ahead'}`);
      if(signal==='left'&&goes>-15)flag('signal',`left signal asked, but the car goes ${goes>20?`right (${r0(goes)}°)`:'ahead'}`);
      if(signal===null&&Math.abs(goes)>45&&onAhead(line,turnAt))flag('signal',`no signal asked, but the car goes ${goes>0?'right':'left'} (${r0(Math.abs(goes))}°), and a road goes on ahead (${named(onAhead(line,turnAt))??'unnamed'})`);
    }

    // The direction: in good time, and not before a junction it could be taken for.
    if(n>0&&said&&!moving){
      const last=where[n-1].end??0,gap=first-w.said;
      const rings=through(w.said+3,first-3).filter(r=>r.to<line-3),between=[...rings.map(r=>({s:r.to,what:r.g.mini?'a mini-roundabout':'a roundabout'}))];
      for(let s=w.said+8;s<Math.min(first,line-14);s+=3){const t=turned(s);if(Math.abs(t)>50&&!between.some(b=>Math.abs(b.s-s)<30)&&!rings.some(r=>s>r.from-12&&s<r.to+18)&&mouths.some(m=>dist(m.at,at(path,cum,s))<14))between.push({s:s+9,what:`a ${r0(Math.abs(t))}° turn ${t>0?'right':'left'}`})}
      // (A direction in two parts is meant for the first of them; and someone stepping out past a junction is met after the turn
      // the direction was for.)
      for(const b of between.sort((a,b)=>a.s-b.s).slice(stepsBefore(said)+(walk&&/exit|turn|next road/i.test(said)?1:0)))flag('before',`"${said}" is said ${r0(b.s-w.said)} m before ${b.what} that is not the one meant`,b.s+6<first-20?spot(b.s+4):undefined);
      if(gap<(pull||/follow the road ahead/i.test(said)?PLAIN:HEARD*limit)&&!walk&&!between.length){
        const early=Math.max(last+2,first-EARLIER);let to=null;
        // (No earlier than the last junction on the way there.)
        for(let s=w.said;s>=early;s-=3){if(through(s-1,s+1).length||Math.abs(turned(s))>40)break;to=s}
        flag('late',`"${said}" is said ${r0(gap)} m before the question (${(gap/limit).toFixed(1)} s)${to!==null&&w.said-to>8?'':'; no better place on this road'}`,to!==null&&w.said-to>8?spot(to):undefined);
      }
    }

    // Where it waits.
    if(/emerg|leaving/i.test(c.title)&&!round&&!lights&&stops.length&&!/moving|crossing/i.test(c.title)&&!c.stages.some(s=>s.rules.some(r=>r.id==='turned-across'))){
      const q=at(path,cum,line),mine=mouths.some(m=>{const o=project(path,cum,m.at,Math.max(0,line-3),line+30);return dist(m.at,q)<11&&Math.abs(wrap(m.heading-head(line)))<55||!!o&&o.d<4.5&&Math.abs(wrap(m.heading-head(o.s-3)))<55});
      if(!mine){const theirs=mouths.filter(m=>dist(m.at,q)<30).map(m=>named(m.road)).filter(Boolean);flag('line',`waits at a give way line, but its road has none there${theirs.length?` (${[...new Set(theirs)].join(', ')} has)`:''}`)}
    }
    if(signal==='right'&&!round&&!moving&&stops.length&&goes>30&&!/emerg|leaving|lights/i.test(c.title)){
      let s=line;while(s<line+45&&Math.abs(wrap(head(s,2)-head(line,2)))<12)s+=1;
      if(s-line>TURN_SHORT)flag('short',`waits to turn right ${r0(s-line)} m short of where it turns`,spot(s-7));
    }
    for(const st of stops){
      const s=w[st.id],on=F.cross.find(k=>{const o=project(path,cum,k,Math.max(0,s-4),s+4);return o&&o.d<3&&Math.abs(o.s-s)<3.4});
      if(on){flag('crossing',`${st.id}: waits on top of the ${on.kind} crossing`);break}
    }

    // Who a wait is about: coming, and near enough to wait for; and out of the way when the answer is to go.
    for(const st of c.stages){
      const pl=c.place[st.id],who=pl.when&&route.actors.find(a=>a.id===pl.when.actor);if(!who||pl.pause.kind!=='stop')continue;
      const s=w[st.id],Q0=at(path,cum,s),way=app.samples(path,s,s+45),wc=cumOf(who.path),is=project(who.path,wc,app.asked.challenges[n].place[st.id].when.at)?.s??0,foot=who.kind==='pedestrian';
      if(st.safe==='wait'&&!foot){
        const m=app.metresToMeet(way,who.path,is);
        if(m===null&&!(moving&&project(who.path,wc,Q0,is)?.d<4))flag('never',`${st.id}: the car waits for the ${who.name}, which never comes near its way${app.metresToMeet(way,who.path,0)===null?'':', or is past it by then'}`);
        else if(m!==null&&!lights&&!round&&!moving&&!pull&&!walk){
          const t=m/who.speed,kind=/emerg|leaving/i.test(c.title)?(signal??'right'):signal==='right'?'across':null;
          if(kind&&t>TIME[kind])flag('time',`${st.id}: the car waits for the ${who.name}, ${t.toFixed(1)} s away as the app asks it: time to go`);
        }
      }
      if(st.safe==='go'){
        const q=at(who.path,wc,is),near=way.slice(foot?2:3,foot?14:26).findIndex(k=>dist(k,q)<(foot?1.6:2.1));
        // (Not one driving on ahead of the car, the same way.)
        const same=Math.abs(wrap(hdg(q.dx,q.dz)-head(s+Math.max(0,near)+3)))<50;
        if(near>=0&&!(same&&!foot))flag('in the way',`${st.id}: the answer is to go, with the ${who.name} ${near+(foot?2:3)} m on in the car's way`);
      }
    }
    // Against a one-way road.
    for(const a of route.actors.filter(a=>a.kind!=='pedestrian'&&c.starts.some(q=>q.actor===a.id))){
      const wc=cumOf(a.path);let run=0,on=null;
      for(let s=1;s<wc.at(-1)-1&&run<10;s+=2){
        const q=at(a.path,wc,s),r=roadOn(q);
        const o=r?.oneway?project(r.centreline,cumOf(r.centreline),q):null,k=o?at(r.centreline,cumOf(r.centreline),o.s):null;
        // (Not where the two halves of a road come together, and it is on its own.)
        const own=k&&place.roads.some(x=>{if(x===r||!x.oneway)return false;const c=cumOf(x.centreline),u=project(x.centreline,c,q);if(!u||u.d>half(x))return false;const v=at(x.centreline,c,u.s);return Math.abs(wrap(hdg(v.dx,v.dz)-hdg(q.dx,q.dz)))<40});
        if(k&&!own&&o.d<half(r)-.4&&Math.abs(wrap(hdg(k.dx,k.dz)-hdg(q.dx,q.dz)))>130){run+=2;on=r}else run=0;
      }
      if(run>=10)flag('one-way',`the ${a.name} drives against ${named(on)??'a one-way road'}`);
    }
    // Following the road, with a turn off it on the way.
    if(/follow the road|straight (?:on|ahead)/i.test(said)&&!round&&!moving&&n>0){
      for(let s=w.said+4;s<(w.end??line);s+=3){
        const t=turned(s);if(Math.abs(t)<55)continue;
        const own=mouths.some(m=>dist(m.at,at(path,cum,s))<14&&Math.abs(wrap(m.heading-head(Math.max(0,s-8))))<45),on=onAhead(s-6,s);
        if(own||on){flag('unsaid',`"${said}", and ${r0(s-w.said)} m on the car turns ${t>0?'right':'left'} (${r0(Math.abs(t))}°)${own?' at the end of its road':`, with ${named(on)??'a road'} going on ahead`}`);break}
      }
    }
    // Where the app takes its places to be.
    for(const [k,q] of [['said',c.instructAt],...c.stages.map(s=>[s.id,c.place[s.id].pause.at]),['end',c.endAt]]){
      const its=app.points.get(q);
      if(its!==undefined&&Math.abs(its-w[k])>12)flag('place',`${k==='said'?'the direction':k}: the app takes it ${r0(Math.abs(its-w[k]))} m too ${its<w[k]?'early':'late'} (the road is driven twice)`);
    }
    if(n>0&&!moving&&first-where[n-1][route.challenges[n-1].stages[0].id]<25)flag('still',`the car has gone ${r0(first-where[n-1][route.challenges[n-1].stages[0].id])} m since the scenario before`);

    // The words about who is there.
    for(const st of c.stages){
      const pl=c.place[st.id],who=pl.when&&route.actors.find(a=>a.id===pl.when.actor);if(!who||who.kind==='pedestrian')continue;
      // (What is said of them by name: not where to look, nor that nothing more was coming.)
      const words=[pl.state,st.explain,...st.rules.map(r=>r.fault?.message??'')].flatMap(t=>short(t).split(/(?<=[.:;]) /)).filter(t=>t.includes(who.name.split(' ').at(-1))).map(t=>t.replace(/(?:nothing|no one|nobody).*$/i,'')).join(' '),wc=cumOf(who.path),is=project(who.path,wc,pl.when.at).s;
      const roads=new Set();for(let s=Math.max(0,is-75);s<=Math.min(wc.at(-1),is+12);s+=6){const o=roadOn(at(who.path,wc,s)),r=named(o),ref=/^([ab]\d{1,4})-/.exec(o?.id??'')?.[1];if(r)roads.add(saint(r));if(ref)roads.add(ref.toUpperCase())}
      for(const m of words.matchAll(new RegExp(`(?:coming|came|come) (?:along|down|up) (?:the )?${ROAD.source}`,'g'))){
        const said=saint(m[1].replace(/^the /,''));if(roads.has(said)||!roads.size||[...roads].some(r=>r.includes(said)||said.includes(r)))continue;
        flag('road',`${st.id}: the words have the ${who.name} on ${said}; it is on ${[...roads].join(', ')}`);break;
      }
      if(st.safe==='wait'&&c.place[st.id].pause.kind==='stop'){
        const s=w[st.id],Q=at(path,cum,s),at_=app.asked.challenges[n].place[st.id].when.at,b=wrap(hdg(at_.x-Q.x,at_.z-Q.z)-head(s)),m=/from (?:your |the )?(left|right)/i.exec(words);
        if(m&&Math.abs(b)>30&&Math.abs(b)<150&&(b>0?'right':'left')!==m[1].toLowerCase())flag('side',`${st.id}: the words say from the ${m[1].toLowerCase()}; it is ${r0(Math.abs(b))}° to the ${b>0?'right':'left'}`);
      }
    }
    const foot=route.actors.filter(a=>a.kind==='pedestrian'&&c.starts.some(s=>s.actor===a.id));
    for(const a of foot){
      const mid=roadOn(at(path,cum,line));
      for(const [name,q] of [['starts',a.path[0]],['ends',a.path.at(-1)]]){
        const r=place.roads.find(r=>r!==mid&&named(r)!==named(mid)&&!/-ring|roundabout/.test(r.id)&&(()=>{const o=project(r.centreline,cumOf(r.centreline),q);return o&&o.d<half(r)-.6&&o.s>.5&&o.s<cumOf(r.centreline).at(-1)-.5})());
        if(r)flag('mouth',`the ${a.name} ${name} in the middle of ${named(r)??'a side road'}`);
      }
    }
    if(lights&&signal==='right'&&!round&&goes>30){
      const J=at(path,cum,turnAt),h=head(Math.max(0,line-3))*Math.PI/180,over={x:J.x+Math.sin(h)*22,z:J.z-Math.cos(h)*22};
      const opposite=place.roads.find(r=>{const o=project(r.centreline,cumOf(r.centreline),over);if(!o||o.d>5)return false;const q=at(r.centreline,cumOf(r.centreline),o.s),g=Math.abs(wrap(hdg(q.dx,q.dz)-h*180/Math.PI));return (g<35||g>145)&&!(r.oneway&&g<35)});
      const go=c.stages.filter(s=>s.safe==='go'),words=short(go.map(s=>`${s.explain} ${s.rules.map(r=>r.fault?.message??'').join(' ')}`).join(' '));
      if(opposite&&go.length&&!/oncoming|towards you|give way|other way|opposite/i.test(words))flag('oncoming',`turns right on green with ${named(opposite)??'a road'} opposite, and nothing is said about traffic coming from it`);
    }
    if(pull&&stops.length){
      const s=line,bend=Math.max(...[-14,-7,0,7,14].map(k=>Math.abs(turned(Math.max(10,s+k),8)))),fast=roadOn(at(path,cum,s))?.speedLimitMph??30,bus=(place.furniture??[]).filter(f=>f.kind==='bus-stop').map(f=>dist(f.position,at(path,cum,s))).sort((a,b)=>a-b)[0];
      if(bend>18)flag('pull-up',`stops where the road bends ${r0(bend)}°`);
      if(fast>=50)flag('pull-up',`stops on a ${fast} mph road`);
      if(bus<11)flag('pull-up',`stops ${r0(bus)} m from a bus stop`);
    }
  });
  return out.map(f=>({route:route.id,...f,...(f.to?{text:`${f.text} -> ${p(f.to)}`}:{})}));
}

/** What the app itself works with, as wordChecks takes it. */
export async function appOf(E,route,place,path){
  const {metresToMeet,samples}=await E.L('/src/decision/gap.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts');
  return {metresToMeet,samples,points:placeRoutePoints(route,path),asked:asAsked(await askedKit(E),place,route,path)};
}
/** The give way and stop lines of a scene, as wordChecks takes them. */
export async function mouthsOf(E,place){
  const {junctionMouths,mouthPoint}=await E.L('/src/world/junctionControls.ts');
  return junctionMouths(place).map(m=>{const q=mouthPoint(m,0,m.road.oneway?0:m.road.lanes.width/2);return {at:{x:q.x,z:q.z},heading:hdg(q.dir.x,q.dir.z),road:m.road,kind:m.kind}});
}

if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2),full=args.includes('--full')&&!!args.splice(args.indexOf('--full'),1),opt=k=>{const i=args.indexOf(k);return i<0?null:args.splice(i,2)[1]},json=opt('--json'),[part,of]=(opt('--part')??'1/1').split('/').map(Number);
  if(!args.length){console.error('Usage: node tools/centres/word_checks.mjs <route ids or all> [--part 1/4] [--json <file>] [--full]');process.exit(2)}
  const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts');
  const routes=(args.includes('all')?ALL_ROUTES:args.map(id=>ALL_ROUTES.find(r=>r.id===id)??(console.error(`no route ${id}`),process.exitCode=1,null)).filter(Boolean)).filter((_,i)=>i%of===part-1);
  let found=0;
  for(const route of routes){
    const app=full?await E.loadScene(route):null,place=app?.place??E.loadRoads(route),path=E.decisionPath(place,route,app?.keepClear??[]);
    if(!path){console.log(`${route.id}: no way`);continue}
    const list=wordChecks(E,route,place,path,await mouthsOf(E,place),await appOf(E,route,place,path));found+=list.length;
    for(const f of list)console.log(`${f.route} ${f.challenge} [${f.kind}] ${f.text}`);
    if(json)fs.appendFileSync(json,list.map(f=>JSON.stringify(f)+'\n').join(''));
  }
  console.log(`${routes.length} routes, ${found} to look at`);
  await E.vite.close();process.exit(process.exitCode??0);
}
