// Makes a centre's scenario sets by itself: ways round its streets, the scenarios each has room for, a varied eight (or
// seven), checked against the map and driven; what fails is taken out and another put in, or the set is thrown away.
//
//   node tools/centres/sets/build.mjs <centre> [--to 6] [--only 5,7] [--ways 90] [--seed 1] [--out <dir>] [--ban <file>] [--traffic]
//
// --traffic: driven with everyday traffic too (three drives, about 14 minutes for a set that passes): kept with the set (drives), so
// that check.mjs --drives need not drive it again. Writes <dir>/<centre>-<n>.json (the form of content/sets) and <dir>/<centre>.log.json (what was tried, and why each
// try failed). The full checks come after (check.mjs). See README.md here.
import fs from 'node:fs';
import {dist} from '../draft/lib.mjs';
import {setEngine,ready,survey,clearWays} from './engine.mjs';
import {loops} from './loops.mjs';
import {atTurn,choose,family,spots,TWO} from './choose.mjs';
import {writeSet,titleOf,pretty} from './write.mjs';
import {AT_GO,practised,judgeKit,knownShare,onTheMap,lines,driven,mark,TRAFFIC as DRIVES} from './judge.mjs';
import {num} from './centre.mjs';
import {AT_PLACE,sameTurn,tidy} from './keys.mjs';
import {MOST,NEW_PLACES,askOfOffer,asksOf,newPlaces,placeOf,sameAsk} from './number.mjs';
import {cornerOf,alongShift} from './ways.mjs';
import {memory,ofCode} from './givenUp.mjs';
import {remedy} from './remedies.mjs';

const TRAFFIC=process.argv.includes('--traffic'),args=process.argv.slice(2).filter(a=>a!=='--traffic'),opt=(k,d)=>{const i=args.indexOf(`--${k}`);return i<0?d:args.splice(i,2)[1]};
const TO=+opt('to',MOST),ONLY=opt('only',null)?.split(',').map(Number),WAYS=+opt('ways',90),SEED=+opt('seed',1),OUT=opt('out','content/sets'),BAN=opt('ban',null),key=args[0];
const t0=Date.now(),mins=()=>((Date.now()-t0)/60000).toFixed(1),say=(...a)=>console.log(`[${mins()}]`,...a);
const E=await setEngine(),K=await judgeKit(E);let C=await ready(E,key);
if(C.ev)K.known=new Set(C.knownRoads.keys());
fs.mkdirSync(OUT,{recursive:true});

// What the centre's sets have already: neither the same scenarios, nor the same mix again.
const FAMILY=[[/pulling up/i,'pull'],[/moving off/i,null],[/mini-roundabout/i,'mini'],[/roundabout/i,'ring'],[/lights/i,'lights'],[/zebra/i,'zebra'],[/pedestrian crossing/i,'crossing'],[/stepping/i,'walker'],[/meeting/i,'meeting'],[/stopped bus/i,'bus'],[/roadworks/i,'works'],[/crossing the side|into a side road/i,'side-walker'],[/right turn|turning right|turn right|right into/i,'right'],[/left/i,'emerge-left']];
const familyOf=c=>/emerging|leaving/i.test(c.title)?`emerge-${c.turn}`:FAMILY.find(([re])=>re.test(c.title))?.[1]??null;
const had={},there=[],taken=new Set(C.sets.map(r=>r.title));
// (Every turn the centre's sets have, its own and those made now: the sets that share one with an offer.)
const turns=[],SAME=12,sharesOn=W=>o=>{
  if(!atTurn(family(o)))return [];
  if(o.sharesOf!==turns.length){const p=W.at(o.stops.at(-1));o.sharing=[...new Set(turns.filter(t=>t.turn===o.challenge.turn&&dist(t.at,p)<SAME).map(t=>t.set))];o.sharesOf=turns.length}
  return o.sharing;
};
const count=(f,n=1)=>{if(f)had[f]=(had[f]??0)+n};
for(const r of C.sets)for(const c of r.challenges){const f=familyOf(c);count(f);const last=c.stages.at(-1).id;if(f)there.push({f,at:c.place[last].pause.at,turn:c.turn});if(atTurn(f))turns.push({set:r.id,at:c.place[last].pause.at,turn:c.turn})}
const isThere=(W,o)=>there.some(t=>t.f===family(o)&&(f=>f)(dist(W.at(o.stops.at(-1)),t.at)<26)&&(!t.turn||!o.goes||t.turn===o.goes));

// Along a straight there is no junction to tell two places apart by: another set's of the same kind is kept this far from (metres);
// CLOSER only for a set that cannot be made otherwise (a centre whose few known junctions are all near one another);
// looked for more widely then too, whatever kinds it takes.
const STRAIGHT=60,CLOSER=30,STRAIGHTS=new Set(['pull','walker','meeting','works']),stood=there.filter(t=>STRAIGHTS.has(t.f));
let apartBy=STRAIGHT;
const near=(W,o)=>STRAIGHTS.has(family(o))&&stood.some(t=>t.f===family(o)&&dist(W.at(o.stops.at(-1)),t.at)<apartBy);
const corners_=new Set(),surveys=[],every=new Map();
// (All the ways there will be, first: the parked cars they squeeze by are taken out once, before anything is set up.)
const waysOf=C=>[0,1,2,3,4,5].map(i=>loops(C,C.G,{want:i?Math.round(WAYS/2):WAYS,seed:(SEED+i)*7919,tries:WAYS*60}));
C=await clearWays(E,key,C,c=>waysOf(c).flat(),say);
const batches=waysOf(C);
function look(){
  const L=batches.shift()??[];let made=0;
  for(const round of L){
    const v=survey(E,C,round,{carFrom:surveys.length});if(!v||K.known&&knownShare(C.place,v.W.path,K.known)<50)continue;made++;if(v.W.moves.some(m=>corners_.has(cornerOf(m)))||C.rough.some(p=>{const n=v.W.near(p);return n.d<2.5&&Math.cos((v.W.head(n.s)-p.heading)*Math.PI/180)>.7}))continue;
    v.offers=v.offers.filter(o=>!isThere(v.W,o));v.round=round;v.no=surveys.length;surveys.push(v);for(const o of v.offers)every.set(o.key,o);
  }
  say(`${made} ways round looked at, ${surveys.length} in all; ${every.size} different scenarios, ${[...every.values()].filter(o=>o.known).length} at known junctions`);
}
look();
const kinds={};for(const o of every.values())kinds[o.kind]=(kinds[o.kind]??0)+1;say(Object.entries(kinds).map(q=>q.join(' ')).join(', '));

/** The roads a route drives, and which way: how alike two ways round are. (One that leaves this map, on an older set's own: the
 * roads its points are on, as far as they are on this one.) */
function roadsOf(r){
  const from=C.net.locate(r.start.x,r.start.z,r.start.headingDeg*Math.PI/180),p=from&&C.net.planThrough(from,r.through,20,12000);
  if(p)return new Set(p.legs.map(l=>`${l.road.id}|${l.dir}`));
  return new Set([r.start,...r.through].flatMap((q,i,all)=>{const t=all[i+1],at=t&&C.net.locate(q.x,q.z,Math.atan2(t.x-q.x,q.z-t.z),true);return at?[`${at.road.id}|${at.dir}`]:[]}));
}
/** The traffic patterns each turn is practised in by itself (undefined: the app's own). */
const ALONE=[undefined,1,2];
/** Whom a question is about, lower than this in the picture on a phone (pixels), is named in the log: to be looked at. */
const LOW=16;
const seen=new Map(),see=list=>list.forEach(q=>seen.set(q,(seen.get(q)??0)+1));
/** Every place the centre's sets have so far (number.mjs). */
const places=new Set(C.sets.flatMap(r=>r.challenges.map(placeOf)));
// (And what the sets made here ask: another exit from the same give way line is not another scenario.)
const asked=[],repeats=(W,o)=>{const a=askOfOffer(W,o);return asked.some(b=>sameAsk(a,b))};
/** Parked cars taken away because of what a drive showed; kept with each set, for a run that is started again. */
const lifted=[],parkedAway=(await E.L('/src/decision/kerbClear.json')).default,takeOut=l=>{const fresh=l.filter(p=>!(parkedAway[C.scene]??[]).some(q=>String(q)===String(p)));lifted.push(...l.filter(p=>!lifted.some(q=>String(q)===String(p))));C.cleared.push(...fresh);parkedAway[C.scene]=[...parkedAway[C.scene]??[],...fresh]};
const standsOf=set=>{asked.push(...asksOf(K.route(set)));set.challenges.forEach(c=>{places.add(placeOf(c));const f=familyOf(c),q=Object.values(c.place).at(-1).pause;if(STRAIGHTS.has(f))stood.push({f,at:{x:q[1],z:q[2]}});if(atTurn(f))turns.push({set:set.id,at:{x:q[1],z:q[2]},turn:c.turn})})};
const used=new Set(),banned=new Set(BAN&&fs.existsSync(BAN)?JSON.parse(fs.readFileSync(BAN,'utf8')).map(tidy):[]),failed=new Map(),loopsDone=C.sets.map(roadsOf),log={centre:key,sets:[],ways:0};
const done=new Set(C.sets.map(r=>num(r.id)));
// A set without its notes (made on another machine): worked out again, from where its scenarios are. Not that it was driven: check.mjs does that anew.
for(const f of fs.readdirSync(OUT)){
  if(OUT==='content/sets'||!f.startsWith(`${key}-`)||!/-\d+\.json$/.test(f)||fs.existsSync(`${OUT}/${f}.keys`))continue;
  const set=JSON.parse(fs.readFileSync(`${OUT}/${f}`,'utf8')),of={},mine=[];
  const said=c=>JSON.stringify([c.like,c.names??{}]),plain=id=>id.replace(/-\d+(?=(-pull-up)?$)/,'');
  for(const [i,c] of set.challenges.entries()){
    // (Moving off goes with the pulling up before it.)
    if(/-move-off$/.test(c.id)&&i&&of[set.challenges[i-1].id]){of[c.id]=of[set.challenges[i-1].id];continue}
    const [,x,z]=Object.values(c.place).at(-1).pause;let best=null;
    for(const v of surveys)for(const o of v.offers){
      // (The same words too: a car from the right and one from the left are two scenarios of one place.)
      if(plain(c.id)!==plain(o.id)||said(c)!==said(o.challenge))continue;const d=dist(v.W.at(o.stops.at(-1)),{x,z});if(d<4&&(!best||d<best.d))best={d,o}}
    if(best){of[c.id]=best.o.key;if(!mine.some(o=>o.key===best.o.key))mine.push(best.o)}
  }
  const r=K.route(set);
  fs.writeFileSync(`${OUT}/${f}.keys`,JSON.stringify({n:num(set.id),title:set.title,keys:mine.map(o=>o.key),families:mine.map(family),spots:mine.flatMap(spots),roads:[...roadsOf(r)],of,size:set.challenges.length,known:mine.filter(o=>o.known).length}));
  say(`${set.id}: made before, ${Object.keys(of).length} of its ${set.challenges.length} scenarios found again`);
}
for(const f of fs.readdirSync(OUT))if(f.startsWith(`${key}-`)&&/-\d+\.json$/.test(f)&&fs.existsSync(`${OUT}/${f}.keys`)){const k=JSON.parse(fs.readFileSync(`${OUT}/${f}.keys`,'utf8'));if(ONLY?.includes(k.n))continue;done.add(k.n);k.keys.forEach(x=>used.add(tidy(x)));k.families.forEach(f=>count(f));takeOut(k.lifted??[]);see(k.spots);standsOf(JSON.parse(fs.readFileSync(`${OUT}/${f}`,'utf8')));taken.add(k.title);loopsDone.push(new Set(k.roads))}
// What failed before a restart is not tried anew: by the same map and the same code only, so what is mended has its scenarios back.
const G=memory(OUT==='content/sets'?null:`${OUT}/given-up.json`,ofCode(C.scene),{failed,banned});
for(const c of G.corners)corners_.add(c);C.rough.push(...G.rough);
const roundOf=v=>v.round.legs.map(l=>`${l.road.id}|${l.dir}`).join(' '),off=v=>G.ways.has(roundOf(v))||v.W.moves.some(m=>G.corners.has(cornerOf(m)))||G.rough.some(p=>{const n=v.W.near(p);return n.d<2.5&&Math.cos((v.W.head(n.s)-p.heading)*Math.PI/180)>.7});
const forget=()=>{let n=0;for(const v of surveys)if(v.offers.length&&off(v)){v.offers=[];n++}return n};
if(G.size)say(`given up before the restart: ${G.size} scenarios and places, ${forget()} ways out`);
/** Where the car stood still too long, at no scenario. */
const jams=[];
const wanted=(ONLY??Array.from({length:TO},(_,i)=>i+1)).filter(n=>!done.has(n));

/** What stops another set: how many of the ways left would have room for one as the rules are, and with each rule in turn left out. */
function limits(apart){
  const ways=surveys.filter(v=>v.offers.length),far=v=>v.offers.filter(o=>near(v.W,o)||repeats(v.W,o)).map(o=>o.key),fits=how=>ways.filter(v=>[8,7].some(count=>choose(v.W,v.offers,{shares:sharesOn(v.W),count,most:TWO,used,banned,exclude:new Set([...apart.get(v.no)??[],...far(v)]),width:180,atKnown:1,...how(v)}))).length;
  return {ways:ways.length,out:surveys.length-ways.length,as_is:fits(()=>({})),none_known:fits(()=>({atKnown:0})),any_distance:fits(v=>({exclude:apart.get(v.no)??new Set()})),repeats:fits(()=>({used:new Set(),shares:()=>[]})),two_shared:fits(()=>({shared:2})),faulty:fits(()=>({banned:new Set()}))};
}
for(const n of wanted){
  const id=`${key}-${n}`,start=Date.now(),tries=[],apart=new Map();let good=null,sinceNew=0,atKnown=2;apartBy=STRAIGHT;
  for(let t=0;t<60&&!good;t++){
    const left=wanted.length-wanted.indexOf(n),knownLeft=new Set([...every.values()].filter(o=>o.known&&!used.has(o.key)&&!banned.has(o.key)).map(o=>o.key)).size;
    // (Lights, crossings and roundabouts are few in most places: shared out, so the last sets have some too.)
    const supply={};for(const o of every.values())if(!used.has(o.key)&&!banned.has(o.key))supply[family(o)]=(supply[family(o)]??0)+1;
    const scarce=Object.keys(supply).filter(f=>supply[f]/left<1.3),rare={families:new Set(scarce),each:Math.max(1,Math.ceil(scarce.reduce((s,f)=>s+supply[f],0)/left))};
    let best=null;
    // (Eight, with one person stepping out at most; eight with two; then seven, the same.)
    for(const [size,many] of [[8,undefined],[8,TWO],[7,undefined],[7,TWO]]){
      for(const v of surveys){
        // (Worked out again only where something about it has changed.)
        // (By where each is on this way: its key stands for a longer stretch of the road, free elsewhere on another way.)
        const out=new Set([...apart.get(v.no)??[],...v.offers.filter(o=>near(v.W,o)||repeats(v.W,o)).map(o=>o.key)]),stamp=`${n}|${apartBy}|${atKnown}|${v.offers.length}|${v.version??0}|${out.size}|${v.offers.reduce((c,o)=>c+(banned.has(o.key)?1:0),0)}`;
        v.best??={};const slot=size+(many?'+':'');if(v.best[slot]?.stamp!==stamp)v.best[slot]={stamp,b:choose(v.W,v.offers,{atKnown,shares:sharesOn(v.W),count:size,most:many,used,banned,had,knownEach:knownLeft/left,exclude:out,sets:loopsDone.length,...(apartBy===CLOSER?{width:600}:{rare,seen,width:180})})};
        const b=v.best[slot].b;if(!b)continue;
        // (Little that is new to the centre: no set at all.)
        if(newPlaces(b.l.flatMap(o=>[o.challenge,...o.also?[o.also.challenge??o.also]:[]]),places).length<NEW_PLACES)continue;
        // (Its own streets, where there are others; and no longer than it need be.)
        // (A way much like another set's, or on roads the others have between them, loses to one that is not, however good its scenarios.)
        const like=Math.max(0,...loopsDone.map(done=>v.round.legs.reduce((s,l)=>s+(done.has(`${l.road.id}|${l.dir}`)?Math.abs(l.to-l.from):0),0)/v.W.length)),old=v.round.legs.reduce((s,l)=>s+(loopsDone.some(done=>done.has(`${l.road.id}|${l.dir}`))?Math.abs(l.to-l.from):0),0)/v.W.length,sc=b.sc-12*like*like-24*old*old-.55*Math.max(0,v.W.length/1000-4)-(v.tried??0)*1.2;
        if(!best||sc>best.sc)best={v,b,sc,size};
      }
      if(best)break;
    }
    if(!best||best.size<8&&sinceNew<2&&batches.length){
      if(batches.length){look();forget();sinceNew++;continue}
      const back=G.second();if(back){say(`${id}: nothing else left: ${back} that failed once with traffic tried again`);continue}
      // (Two at known junctions are the bar. One is enough before the set is left out: the owner, 26 December 2026.)
      if(apartBy===CLOSER&&atKnown===2){say(`${id}: nothing left with two at known junctions: one`);atKnown=1;apartBy=STRAIGHT;continue}
      if(apartBy===CLOSER){tries.push({why:'nothing left that fits'});break}
      say(`${id}: nothing left ${STRAIGHT} m from the other sets' of its kind: ${CLOSER} m`);apartBy=CLOSER;continue;
    }
    if(best.size<8){const back=G.second();if(back){say(`${id}: ${best.size} only: ${back} that failed once with traffic tried again`);continue}}
    const {v}=best;
    v.tried=(v.tried??0)+1;
    const W=v.W,chosen=best.b.l,out=(keys,faults)=>{const set=apart.get(v.no)??new Set();keys.forEach(k=>{set.add(k);G.fail(k,how)});apart.set(v.no,set);tries.push({way:v.no,size:best.size,faults})};
    const title=titleOf(C,W,taken),set=writeSet(C,W,chosen,{id,title}),named=chosen.flatMap(o=>o.also?[o,o]:[o]),keyOf=c=>{const i=set.challenges.findIndex(q=>q.id===c);return i<0?null:named[i].key};
    const took=[],drive=async(route,q)=>{const at=Date.now(),l=await driven(K,route,q);took.push(`${q} ${Math.round((Date.now()-at)/1000)} s`);return l};
    let faults=[],how=null,high={},waits=[];
    try{
      const route=K.route(set),m=await onTheMap(K,route);faults=m.faults;
      if(!faults.length)faults=lines(K,route,m);
      if(!faults.length){K.sizes=[];faults=await drive(route,'plain');waits=K.waits;high=Object.fromEntries(K.sizes.map(s=>[`${s.id}/${s.stage}`,s.high]))}
      if(!faults.length)faults=await drive(route,'alone');
      if(TRAFFIC)for(const q of DRIVES)if(!faults.length)faults=await drive(route,how=q);
      // (And each turn by itself, as a learner practises it: what a whole drive seldom shows. Some five minutes.)
      if(TRAFFIC&&!faults.length){const at=Date.now();for(const p of ALONE)for(const [i,c] of route.challenges.entries())if(!faults.length&&atTurn(family(named[i])))faults=await practised(K,route,c.id,p);took.push(`each turn ${Math.round((Date.now()-at)/1000)} s`)}
    }catch(e){faults=[{challenge:null,check:'made',text:String(e.message).slice(0,200)}]}
    if(!faults.length){good={set,chosen,W,v,size:best.size,title,high,took,waits};break}
    fs.mkdirSync(`${OUT}/failed`,{recursive:true});fs.writeFileSync(`${OUT}/failed/${id}-try${t+1}.json`,pretty(set));
    say(`${id} try ${t+1} (way ${v.no}, ${Math.round(W.length)} m${took.length?`; ${took.join(', ')}`:''}): ${faults.slice(0,4).map(f=>`${f.challenge??'-'} [${f.check}] ${f.text}`).join(' | ').slice(0,420)}`);
    // (Held up by cars parked just past a junction: the same set once more without them. They are gone for the centre's later sets too, and stay so: put.mjs.)
    if(faults.every(f=>f.parked?.length)){const l=faults.flatMap(f=>f.parked);takeOut(l.map(p=>[p.x,p.z]));say(`  once more without ${l.map(p=>`the car parked at (${p.x}, ${p.z})`).join(', ')}`);v.tried--;tries.push({way:v.no,size:best.size,faults});continue}
    // (What has cured such a fault before: the same set once more, that changed. Only where every fault has something left to try.)
    const cures=how&&DRIVES.includes(how)?faults.map(f=>{const i=set.challenges.findIndex(q=>q.id===f.challenge),o=i<0?null:named[i];return o&&!o.also?remedy(o,W,f):null}):[];
    if(cures.length&&cures.every(Boolean)){say(`  once more: ${cures.join('; ')}`);v.tried--;tries.push({way:v.no,size:best.size,faults,cures});continue}
    // (Someone of the everyday traffic in the way at "go": the same set once more with the lane that car joins kept clear. After that the scenario is given up as any other.)
    const kept=faults.every(f=>f.check===AT_GO)?[...new Set(faults.map(f=>f.challenge))].map(c=>{const i=set.challenges.findIndex(q=>q.id===c);return i<0?null:named[i]}).filter(o=>o&&!o.also&&!o.challenge.laneClear):[];
    if(faults.length&&kept.length){kept.forEach(o=>{o.challenge.laneClear=true});say(`  once more with the lane kept clear: ${kept.map(o=>o.challenge.id).join(', ')}`);v.tried--;tries.push({way:v.no,size:best.size,faults});continue}
    // (Off the road, over a line or into something where the way itself goes: that corner, or that stretch the same way, is
    // not driven again; every other way that has it goes too.)
    // (First, though: the shift the centre's published route has at that place, where it has one.)
    const spots=[],corners=new Set(),lend=new Set();
    for(const f of faults){
      if(!f.at||!['off the road','solid','car line'].includes(f.check)||/route-parked/.test(f.text))continue;
      const has=C.sets.flatMap(r=>r.shifts??[]).filter(h=>!C.lent.includes(h)&&Math.min(dist(h.from,f.at),dist(h.to,f.at))<45&&alongShift(W,h));
      if(has.length){has.forEach(h=>lend.add(h));continue}
      const m=W.moves.filter(m=>dist(m.at,f.at)<30).map(m=>({m,d:W.near(f.at,m.s-35,m.s+35).d})).sort((a,b)=>a.d-b.d)[0];
      if(m){corners.add(cornerOf(m.m));corners_.add(cornerOf(m.m))}else{const q=W.near(f.at);spots.push({...f.at,heading:W.head(q.s)})}
    }
    // (Stood still too long, at no scenario of its own, where it did so on another way as well: no way there is driven again.)
    for(const f of faults){
      const m=!f.challenge&&/^stands \d.* car at \((-?[\d.]+), (-?[\d.]+)\) heading (-?\d+)/.exec(f.text);if(!m)continue;
      const here={x:+m[1],z:+m[2],heading:+m[3]};if(jams.some(j=>dist(j,here)<12))spots.push(here);jams.push(here);
    }
    if(lend.size){
      C.lent.push(...lend);let n=0;
      for(const q of surveys){if(!q.offers.length||![...lend].some(h=>alongShift(q.W,h)))continue;const now=survey(E,C,q.round,{carFrom:q.no});n++;q.version=(q.version??0)+1;q.offers=now?now.offers.filter(o=>!isThere(now.W,o)):[];if(now)q.W=now.W;for(const o of q.offers)every.set(o.key,o)}
      say(`  the published route's shift taken: ${[...lend].map(h=>`${h.left} m at (${Math.round(h.to.x)}, ${Math.round(h.to.z)})`).join(', ')}: ${n} ways set up again`);
    }
    if(lend.size&&!corners.size&&!spots.length){tries.push({way:v.no,size:best.size,faults});continue}
    if(corners.size||spots.length){
      const has=q=>q.W.moves.some(m=>corners.has(cornerOf(m)))||spots.some(p=>{const n=q.W.near(p);return n.d<2.5&&Math.cos((q.W.head(n.s)-p.heading)*Math.PI/180)>.7});
      let gone=0;for(const q of surveys)if(q.offers.length&&has(q)){q.offers=[];gone++}
      C.rough.push(...spots);corners.forEach(c=>G.corners.add(c));G.rough.push(...spots);G.keep();say(`  not driven again: ${[...corners,...spots.map(p=>`(${Math.round(p.x)}, ${Math.round(p.z)})`)].join(', ')}: ${gone} ways out`);
      tries.push({way:v.no,size:best.size,faults});continue;
    }
    // (A parked van in someone's way, or the car out round it into another parked car: the van's doing.)
    const van=set.challenges.find(c=>/-meeting(-\d+)?$/.test(c.id))?.id,by=f=>van&&(/route-parked/.test(f.text)||f.check==='parked')?van:f.challenge;
    const keys=[...new Set(faults.map(f=>by(f)&&keyOf(by(f))).filter(Boolean))];
    if(!keys.length||faults.some(f=>/does not finish|^stands \d/.test(f.text))){v.offers=[];G.ways.add(roundOf(v))}
    out(keys,faults);
    // (Where the car would wait is wrong, not who it meets: no other kind at that turn either. Maidstone had four tries at one place.)
    const place=faults.filter(f=>AT_PLACE.has(f.check)).map(f=>f.challenge&&keyOf(f.challenge)).filter(Boolean);for(const k of sameTurn(place,every.keys()))while(!banned.has(k))G.fail(k,null);
    G.keep();
  }
  const secs=Math.round((Date.now()-start)/1000);
  if(!good){const why=limits(apart);say(`${id}: NOT MADE after ${tries.length} tries, ${secs} s; ways with room ${JSON.stringify(why)}`);log.sets.push({id,made:false,why,tries,secs});continue}
  const {set,chosen,W,title,high,took,waits}=good,low=Object.entries(high).filter(([,h])=>h<LOW);standsOf(set);taken.add(title);chosen.forEach(o=>{used.add(o.key);count(family(o));see(spots(o))});const roads=W.round.legs.map(l=>`${l.road.id}|${l.dir}`);loopsDone.push(new Set(roads));
  fs.writeFileSync(`${OUT}/${id}.json`,pretty(set));fs.writeFileSync(`${OUT}/${id}.json.keys`,JSON.stringify({n,...(TRAFFIC?{drives:mark(set)}:{}),...(lifted.length?{lifted}:{}),title,keys:chosen.map(o=>o.key),families:chosen.map(family),spots:chosen.flatMap(spots),roads,of:Object.fromEntries(set.challenges.map((c,i)=>[c.id,chosen.flatMap(o=>o.also?[o.key,o.key]:[o.key])[i]])),high,size:good.size,known:chosen.filter(o=>o.known).length}));
  say(`${id} MADE: ${title}, ${good.size} scenarios, ${(W.length/1000).toFixed(1)} km, ${Math.round(W.round.share*100)}% known, ${chosen.filter(o=>o.known).length} at known junctions; ${chosen.map(o=>o.kind).join(', ')}; ${tries.length} failed tries, ${secs} s; its drives: ${took.join(', ')}`);
  if(waits.length)say(`  warning, long waits: ${waits.join('; ')}`);
  if(low.length)say(`  small in the picture: ${low.map(([k,h])=>`${k} ${h}`).join(', ')}`);
  log.sets.push({id,made:true,high,...(waits.length?{long_waits:waits}:{}),...(apartBy===CLOSER?{closer:CLOSER}:{}),size:good.size,length:Math.round(W.length),share:+W.round.share.toFixed(2),kinds:chosen.map(o=>o.kind),tries,secs});
}
log.cleared=C.cleared;log.lent=C.lent;log.corners=[...corners_];log.minutes=+mins();fs.writeFileSync(`${OUT}/${key}.log.json`,JSON.stringify(log,null,1));
say('done');process.exit(0);
