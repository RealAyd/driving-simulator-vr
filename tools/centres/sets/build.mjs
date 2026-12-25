// Makes a centre's scenario sets by itself: ways round its streets, the scenarios each has room for, a varied eight (or
// seven), checked against the map and driven; what fails is taken out and another put in, or the set is thrown away.
//
//   node tools/centres/sets/build.mjs <centre> [--to 10] [--only 5,7] [--ways 90] [--seed 1] [--out <dir>] [--ban <file>]
//
// Writes <dir>/<centre>-<n>.json (the form of content/sets) and <dir>/<centre>.log.json (what was tried, and why each
// try failed). The full checks come after (check.mjs). See README.md here.
import fs from 'node:fs';
import {dist} from '../draft/lib.mjs';
import {setEngine,ready,survey,clearWays} from './engine.mjs';
import {loops} from './loops.mjs';
import {choose,family,spots,TWO} from './choose.mjs';
import {writeSet,titleOf,pretty} from './write.mjs';
import {judgeKit,onTheMap,driven} from './judge.mjs';
import {num} from './centre.mjs';
import {cornerOf} from './ways.mjs';

const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(`--${k}`);return i<0?d:args.splice(i,2)[1]};
const TO=+opt('to',10),ONLY=opt('only',null)?.split(',').map(Number),WAYS=+opt('ways',90),SEED=+opt('seed',1),OUT=opt('out','content/sets'),BAN=opt('ban',null),key=args[0];
const t0=Date.now(),mins=()=>((Date.now()-t0)/60000).toFixed(1),say=(...a)=>console.log(`[${mins()}]`,...a);
const E=await setEngine(),K=await judgeKit(E);let C=await ready(E,key);
fs.mkdirSync(OUT,{recursive:true});

// What the centre's sets have already: neither the same scenarios, nor the same mix again.
const FAMILY=[[/pulling up/i,'pull'],[/moving off/i,null],[/mini-roundabout/i,'mini'],[/roundabout/i,'ring'],[/lights/i,'lights'],[/zebra/i,'zebra'],[/pedestrian crossing/i,'crossing'],[/stepping/i,'walker'],[/meeting/i,'meeting'],[/crossing the side|into a side road/i,'side-walker'],[/right turn|turning right|turn right|right into/i,'right'],[/left/i,'emerge-left']];
const familyOf=c=>/emerging|leaving/i.test(c.title)?`emerge-${c.turn}`:FAMILY.find(([re])=>re.test(c.title))?.[1]??null;
const had={},there=[],taken=new Set(C.sets.map(r=>r.title));
const count=(f,n=1)=>{if(f)had[f]=(had[f]??0)+n};
for(const r of C.sets)for(const c of r.challenges){const f=familyOf(c);count(f);const last=c.stages.at(-1).id;if(f)there.push({f,at:c.place[last].pause.at,turn:c.turn})}
const isThere=(W,o)=>there.some(t=>t.f===family(o)&&(f=>f)(dist(W.at(o.stops.at(-1)),t.at)<26)&&(!t.turn||!o.goes||t.turn===o.goes));

const corners_=new Set(),surveys=[],every=new Map();
// (All the ways there will be, first: the parked cars they squeeze by are taken out once, before anything is set up.)
const waysOf=C=>[0,1,2,3].map(i=>loops(C,C.G,{want:i?Math.round(WAYS/2):WAYS,seed:(SEED+i)*7919,tries:WAYS*60}));
C=await clearWays(E,key,C,c=>waysOf(c).flat(),say);
const batches=waysOf(C);
function look(){
  const L=batches.shift()??[];let made=0;
  for(const round of L){
    const v=survey(E,C,round,{carFrom:surveys.length});if(!v)continue;made++;if(v.W.moves.some(m=>corners_.has(cornerOf(m))))continue;
    v.offers=v.offers.filter(o=>!isThere(v.W,o));v.round=round;v.no=surveys.length;surveys.push(v);for(const o of v.offers)every.set(o.key,o);
  }
  say(`${made} ways round looked at, ${surveys.length} in all; ${every.size} different scenarios, ${[...every.values()].filter(o=>o.known).length} at known junctions`);
}
look();
const kinds={};for(const o of every.values())kinds[o.kind]=(kinds[o.kind]??0)+1;say(Object.entries(kinds).map(q=>q.join(' ')).join(', '));

/** The roads a route drives, and which way: how alike two ways round are. */
function roadsOf(r){const p=C.net.planThrough(C.net.locate(r.start.x,r.start.z,r.start.headingDeg*Math.PI/180),r.through,20,12000);return new Set((p?.legs??[]).map(l=>`${l.road.id}|${l.dir}`))}
const seen=new Map(),see=list=>list.forEach(q=>seen.set(q,(seen.get(q)??0)+1));
const used=new Set(),banned=new Set(BAN&&fs.existsSync(BAN)?JSON.parse(fs.readFileSync(BAN,'utf8')):[]),failed=new Map(),loopsDone=C.sets.map(roadsOf),log={centre:key,sets:[],ways:0};
const done=new Set(C.sets.map(r=>num(r.id)));
for(const f of fs.readdirSync(OUT))if(f.startsWith(`${key}-`)&&/-\d+\.json$/.test(f)&&fs.existsSync(`${OUT}/${f}.keys`)){const k=JSON.parse(fs.readFileSync(`${OUT}/${f}.keys`,'utf8'));if(ONLY?.includes(k.n))continue;done.add(k.n);k.keys.forEach(x=>used.add(x));k.families.forEach(f=>count(f));see(k.spots);taken.add(k.title);loopsDone.push(new Set(k.roads))}
const wanted=(ONLY??Array.from({length:TO},(_,i)=>i+1)).filter(n=>!done.has(n));

for(const n of wanted){
  const id=`${key}-${n}`,start=Date.now(),tries=[],apart=new Map();let good=null,sinceNew=0;
  for(let t=0;t<60&&!good;t++){
    const left=wanted.length-wanted.indexOf(n),knownLeft=new Set([...every.values()].filter(o=>o.known&&!used.has(o.key)&&!banned.has(o.key)).map(o=>o.key)).size;
    // (Lights, crossings and roundabouts are few in most places: shared out, so the last sets have some too.)
    const supply={};for(const o of every.values())if(!used.has(o.key)&&!banned.has(o.key))supply[family(o)]=(supply[family(o)]??0)+1;
    const scarce=Object.keys(supply).filter(f=>supply[f]/left<1.3),rare={families:new Set(scarce),each:Math.max(1,Math.ceil(scarce.reduce((s,f)=>s+supply[f],0)/left))};
    let best=null;
    // (Eight, with one person stepping out at most; eight with two; then seven.)
    for(const [size,many] of [[8,undefined],[8,TWO],[7,undefined]]){
      for(const v of surveys){
        // (Worked out again only where something about it has changed.)
        const out=apart.get(v.no)??new Set(),stamp=`${n}|${v.offers.length}|${v.version??0}|${out.size}|${v.offers.reduce((c,o)=>c+(banned.has(o.key)?1:0),0)}`;
        v.best??={};const slot=size+(many?'+':'');if(v.best[slot]?.stamp!==stamp)v.best[slot]={stamp,b:choose(v.W,v.offers,{count:size,most:many,used,banned,had,knownEach:knownLeft/left,exclude:out,rare,seen,sets:loopsDone.length,width:180})};
        const b=v.best[slot].b;if(!b)continue;
        // (Its own streets, where there are others; and no longer than it need be.)
        // (A way much like another set's loses to one that is not, however good its scenarios.)
        const like=Math.max(0,...loopsDone.map(done=>v.round.legs.reduce((s,l)=>s+(done.has(`${l.road.id}|${l.dir}`)?Math.abs(l.to-l.from):0),0)/v.W.length)),sc=b.sc-12*like*like-.55*Math.max(0,v.W.length/1000-4)-(v.tried??0)*1.2;
        if(!best||sc>best.sc)best={v,b,sc,size};
      }
      if(best)break;
    }
    if(!best||best.size<8&&sinceNew<2&&batches.length){if(!batches.length){tries.push({why:'nothing left that fits'});break}look();sinceNew++;continue}
    const {v}=best;
    // (A corner on it has been eased since it was looked at: looked at again first.)
    if(v.stale){v.stale=false;v.version=(v.version??0)+1;t--;const now=survey(E,C,v.round,{carFrom:v.no});if(now){v.W=now.W;v.offers=now.offers.filter(o=>!isThere(v.W,o))}else v.offers=[];continue}
    v.tried=(v.tried??0)+1;
    // Set up again with the car moved over where it waits too near the middle of its road.
    let W=v.W,chosen=best.b.l;const over=chosen.flatMap(o=>o.over?[{from:{x:o.over[0],z:o.over[1]},to:{x:o.over[2],z:o.over[3]},left:o.over[4]}]:[]),out=(keys,faults)=>{const set=apart.get(v.no)??new Set();keys.forEach(k=>{set.add(k);const c=(failed.get(k)??0)+1;failed.set(k,c);if(c>=2)banned.add(k)});apart.set(v.no,set);tries.push({way:v.no,size:best.size,faults})};
    if(over.length){
      const again=survey(E,C,{...v.round,shifts:over},{carFrom:v.no,settled:true});
      const found=chosen.map(o=>again?.offers.filter(q=>q.key===o.key&&Math.abs(q.said-o.said)<40).sort((a,b)=>Math.abs(a.said-o.said)-Math.abs(b.said-o.said))[0]);
      const lost=chosen.filter((_,i)=>!found[i]);if(lost.length){out(lost.map(o=>o.key),lost.map(o=>({check:'moved over',challenge:o.id,text:'does not stand once the car keeps to its side'})));continue}
      W=again.W;chosen=found.map((o,i)=>({...o,over:chosen[i].over}));
    }
    const title=titleOf(C,W,taken),set=writeSet(C,W,chosen,{id,title}),named=chosen.flatMap(o=>o.also?[o,o]:[o]),keyOf=c=>{const i=set.challenges.findIndex(q=>q.id===c);return i<0?null:named[i].key};
    let faults=[];
    try{
      const route=K.route(set),m=await onTheMap(K,route);faults=m.faults;
      if(!faults.length)faults=await driven(K,route,'plain');
      if(!faults.length)faults=await driven(K,route,'alone');
    }catch(e){faults=[{challenge:null,check:'made',text:String(e.message).slice(0,200)}]}
    if(!faults.length){good={set,chosen,W,v,size:best.size,title};break}
    fs.mkdirSync(`${OUT}/failed`,{recursive:true});fs.writeFileSync(`${OUT}/failed/${id}-try${t+1}.json`,pretty(set));
    say(`${id} try ${t+1} (way ${v.no}, ${Math.round(W.length)} m): ${faults.slice(0,4).map(f=>`${f.challenge??'-'} [${f.check}] ${f.text}`).join(' | ').slice(0,420)}`);
    // (Off the road, or into something, at a corner between two streets: the car is moved over there from now on, on every
    // way, away from the side it went off; and where that is not enough, that corner is not taken again.)
    const corners=new Set();
    for(const f of faults){
      if(!f.at||!['off the road','solid'].includes(f.check)||/route-parked/.test(f.text))continue;
      // (The pass it was on, where the way comes by twice: the one its place is nearest to.)
      const m=W.moves.filter(m=>dist(m.at,f.at)<30).map(m=>({m,d:W.near(f.at,m.s-35,m.s+35).d})).sort((a,b)=>a.d-b.d)[0];if(!m)continue;
      const c=cornerOf(m.m);if(corners.has(c))continue;corners.add(c);
      const side=W.near(f.at,m.m.s-40,m.m.s+40).across,had=C.corners.get(c)??0,next=Math.round((had+(f.check==='solid'?-1:1)*(side<0?-.4:.4))*10)/10;
      if(Math.abs(next)>.9||had&&Math.sign(next-had)!==Math.sign(had)){corners_.add(c);say(`  corner left out: ${c}`)}else{C.corners.set(c,next);say(`  corner eased ${next}: ${c}`)}
    }
    if(corners.size){for(const q of surveys)if(q.W.moves.some(m=>corners.has(cornerOf(m)))){if(q.W.moves.some(m=>corners_.has(cornerOf(m)))){q.offers=[];continue}q.stale=true}tries.push({way:v.no,size:best.size,faults});continue}
    // (A parked van in someone's way, or the car out round it into another parked car: the van's doing.)
    const van=set.challenges.find(c=>/-meeting(-\d+)?$/.test(c.id))?.id,by=f=>van&&(/route-parked/.test(f.text)||f.check==='parked')?van:f.challenge;
    const keys=[...new Set(faults.map(f=>by(f)&&keyOf(by(f))).filter(Boolean))];
    if(!keys.length||faults.some(f=>/does not finish/.test(f.text)))v.offers=[];
    out(keys,faults);
  }
  const secs=Math.round((Date.now()-start)/1000);
  if(!good){say(`${id}: NOT MADE after ${tries.length} tries, ${secs} s`);log.sets.push({id,made:false,tries,secs});continue}
  const {set,chosen,W,title}=good;taken.add(title);chosen.forEach(o=>{used.add(o.key);count(family(o));see(spots(o))});const roads=W.round.legs.map(l=>`${l.road.id}|${l.dir}`);loopsDone.push(new Set(roads));
  fs.writeFileSync(`${OUT}/${id}.json`,pretty(set));fs.writeFileSync(`${OUT}/${id}.json.keys`,JSON.stringify({n,title,keys:chosen.map(o=>o.key),families:chosen.map(family),spots:chosen.flatMap(spots),roads,ids:set.challenges.map(c=>c.id),known:chosen.filter(o=>o.known).length}));
  say(`${id} MADE: ${title}, ${good.size} scenarios, ${(W.length/1000).toFixed(1)} km, ${Math.round(W.round.share*100)}% known, ${chosen.filter(o=>o.known).length} at known junctions; ${chosen.map(o=>o.kind).join(', ')}; ${tries.length} failed tries, ${secs} s`);
  log.sets.push({id,made:true,size:good.size,length:Math.round(W.length),share:+W.round.share.toFixed(2),kinds:chosen.map(o=>o.kind),tries,secs});
}
log.cleared=C.cleared;log.corners=[...C.corners];log.minutes=+mins();fs.writeFileSync(`${OUT}/${key}.log.json`,JSON.stringify(log,null,1));
say('done');process.exit(0);
