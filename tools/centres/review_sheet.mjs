// A short sheet for reviewing a route's scenarios without opening its files: what is said, what is right and what is
// marked, next to what the map shows there. Lines starting "??" are where the two do not agree: look at those first.
//
//   node tools/centres/review_sheet.mjs <route-id> [...] [--out <dir>]     (one <route-id>.md each; else printed)
//
// Most scenarios share their marking, only the names differ: with --out each different one is written once, in sets.md
// (ROAD and WHO for the names), and the sheets give its number and the names used.
//
// The words are the route's; everything after "map:" and "who:" is measured from the scene and the planned way.
import {asAsked,askedKit} from './asked.mjs';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {engine,cumOf,at,project,dist,roadAt,hdg,sceneFeatures} from './draft/lib.mjs';

/** What a sheet is worked out with; `E`: draft/lib.mjs's engine, or the set builder's own. */
export async function sheetKit(E){
  const [{samples,metresToMeet},{prepareRoundabouts},{placeRoutePoints}]=await Promise.all(['/src/decision/gap.ts','/src/world/roundabouts.ts','/src/decision/routePoints.ts'].map(p=>E.L(p)));
  return {E,samples,metresToMeet,prepareRoundabouts,placeRoutePoints,...await askedKit(E)};
}

const r0=Math.round,wrap=d=>((d+540)%360)-180;
const nameOf=r=>r?.name??(r?`(unnamed: ${r.id.replace(/-\d+(-\w+)?$/,'')})`:'?');
const segDist=(p,a,b)=>{const ex=b.x-a.x,ez=b.z-a.z,l=ex*ex+ez*ez||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*ex+(p.z-a.z)*ez)/l));return Math.hypot(a.x+ex*t-p.x,a.z+ez*t-p.z)};
const roadDist=(r,p)=>{let d=Infinity;for(let i=1;i<r.centreline.length;i++)d=Math.min(d,segDist(p,r.centreline[i-1],r.centreline[i]));return d};
const KIND=/\b(?:[A-Z][\w'’.-]*\s+)+(?:Road|Street|Lane|Avenue|Way|Drive|Close|Crescent|Terrace|Place|Hill|Grove|Gardens|Parade|Walk|Bank|Brae|Row|Square|Bypass|Broadway|Boulevard|Embankment|Causeway|Wynd|Loan|Gate)\b/g;
const short=t=>(t??'').replace(/\s+/g,' ').trim();
const sets=new Map();
/** The number of this marking (its words with the names taken out), the first of its kind kept for sets.md. */
function setOf(text,names,who,where){
  let t=text;for(const n of [...names].sort((a,b)=>b.length-a.length))t=t.split(n).join('ROAD');
  t=t.replaceAll(KIND,'ROAD').replace(/(?:ROAD(?: and | & )?)+/g,'ROAD');if(who)t=t.split(who).join('WHO');
  t=t.replace(/\b(?:white|red|blue|black|grey|silver|green|yellow|orange|purple|brown|dark \w+) (car|van)\b/g,'WHO');
  if(!sets.has(t))sets.set(t,{n:sets.size+1,where});
  return sets.get(t).n;
}
const A={'mirror-interior':'int','mirror-left':'left mirror','mirror-right':'right mirror','signal-left':'SIGNAL L','signal-right':'SIGNAL R','look-left':'look L','look-right':'look R'};
const act=a=>A[a]??a;
/** Where someone is from the driver's seat: ahead, left, right, behind (degrees off the way the car faces). */
const side=b=>Math.abs(b)<25?'ahead':Math.abs(b)>155?'behind':b>0?(b>110?'behind right':b<60?'ahead right':'right'):(b<-110?'behind left':b>-60?'ahead left':'left');

/** A route's sheet, and each thing in it to look at with its scenario. `path`: its way, where that is planned already;
 * `numbered`: each different marking by its number in sets.md. */
export async function sheet({E,samples,metresToMeet,prepareRoundabouts,placeRoutePoints,...lines},route,{path:planned=null,scene=null,numbered=false}={}){
  const id=route.id,{place:asMapped,keepClear}=scene??await E.loadScene(route),place=prepareRoundabouts?.(asMapped)??asMapped,found=[];
  const path=planned??E.decisionPath(asMapped,route,keepClear),cum=cumOf(path),F=sceneFeatures(E,asMapped),asked=asAsked(lines,asMapped,route,path);
  const stops=(asMapped.furniture??[]).filter(f=>f.kind==='bus-stop');
  const known=new Set(asMapped.roads.map(r=>r.name).filter(Boolean));
  const road=s=>roadAt(asMapped.roads,at(path,cum,s))?.road,head=s=>{const q=at(path,cum,s);return hdg(q.dx,q.dz)};
  const out=[`# ${id}: ${route.title}`,`${route.challenges.length} scenarios, ${(cum.at(-1)/1000).toFixed(1)} km. Briefing: ${short(route.briefing).slice(0,160)}`,''];
  // (Where each direction is said, as the app places it: looked for 2500 m ahead at most, one after a longer gap was put at the wrong place, and all after it.)
  const points=placeRoutePoints(route,path);
  route.challenges.forEach((c,n)=>{
    const flags=[],sI=points.get(c.instructAt);
    const p0=c.place[c.stages[0].id].pause.at,sP=project(path,cum,p0,sI-5,sI+900).s,sE=Math.max(sP+4,project(path,cum,c.endAt,sP,sP+900).s);
    const said=short(c.instruction),turning=wrap(head(Math.min(cum.at(-1),sE))-head(Math.max(0,sP-12)));
    const way=turning>30?'right':turning<-30?'left':'ahead',own=road(sI),there=road(sP-3),into=road(Math.min(cum.at(-1),sE));
    const limit=r=>r?.speedLimitMph??'?';
    // What is there: lights, a crossing, a roundabout, near where the car stops or just beyond.
    const near=(q,ahead)=>{const w=project(path,cum,q,Math.max(0,sP-15),sP+ahead);return w&&w.d<14&&w.s>=sP-15?w.s-sP:null};
    const lights=F.stops.map(q=>({q,d:near(q,40)})).filter(x=>x.d!==null&&Math.abs(wrap(x.q.heading-head(sP+Math.max(0,x.d))))<60);
    const cross=F.cross.map(q=>({q,d:near(q,35)})).filter(x=>x.d!==null);
    const mini=F.minis.map(q=>({q,d:near(q,35)})).filter(x=>x.d!==null),ring=F.rings.map(q=>{const w=project(path,cum,q,Math.max(0,sP-10),sP+70);return {q,d:w&&w.d<q.r+6?w.s-sP-q.r:null}}).filter(x=>x.d!==null&&!mini.some(m=>dist(m.q,x.q)<4));
    // Roads the car passes on the way there, and whether its own road goes on past the junction.
    const mouths=[];
    for(const r of asMapped.roads)for(const [e,b] of [[r.centreline[0],r.centreline[1]],[r.centreline.at(-1),r.centreline.at(-2)]]){
      const w=project(path,cum,e,sI,sE);if(!w||w.d>9||w.s<=sI+2||w.s>=sE-1)continue;
      const q=at(path,cum,w.s),off=(b.x-e.x)*-q.dz+(b.z-e.z)*q.dx,l=dist(b,e)||1;if(Math.abs(off)/l<.45)continue;
      const nm=nameOf(r);if(nm===nameOf(road(w.s-6))||mouths.some(m=>m.nm===nm&&Math.abs(m.s-w.s)<25))continue;
      mouths.push({nm,s:w.s,side:off>0?'R':'L'});
    }
    const jx=(()=>{let best=sP;let turn=0;for(let s=sP-5;s<sE;s+=2){const t=Math.abs(wrap(head(Math.min(cum.at(-1),s+6))-head(Math.max(0,s-6))));if(t>turn){turn=t;best=s}}return {s:best,turn}})();
    const J=at(path,cum,jx.s),hP=head(Math.max(0,sP-3)),beyond={x:J.x+Math.sin(hP*Math.PI/180)*22,z:J.z-Math.cos(hP*Math.PI/180)*22};
    const goesOn=asMapped.roads.find(r=>roadDist(r,beyond)<5&&r.id!==into?.id&&(()=>{let bi=1,bd=Infinity;for(let i=1;i<r.centreline.length;i++){const d=segDist(beyond,r.centreline[i-1],r.centreline[i]);if(d<bd){bd=d;bi=i}}const a=r.centreline[bi-1],b=r.centreline[bi];const h=hdg(b.x-a.x,b.z-a.z);const g=Math.abs(wrap(h-hP));return g<35||g>145})());
    // The words against the map.
    const dirSaid=/\b(?:turn|on the|keep) (left|right)\b/i.exec(said)?.[1]?.toLowerCase()??null,pull=/pull up/i.test(said),round=/roundabout/i.test(said);
    if(dirSaid&&!pull&&!round&&way!==dirSaid)flags.push(`says ${dirSaid}, the car goes ${way} (${r0(turning)}°)`);
    if(/follow the road ahead|straight ahead|straight on/i.test(said)&&way!=='ahead'&&!round)flags.push(`says ahead, the car goes ${way} (${r0(turning)}°)`);
    if(/traffic lights|at the lights/i.test(said)&&!lights.length)flags.push('says lights: none on the map there');
    if(round&&!mini.length&&!ring.length)flags.push('says roundabout: none found there');
    if(/mini/i.test(said)&&round&&!mini.length)flags.push('says mini-roundabout: not a mini on the map');
    if(/end of the road/i.test(said)&&goesOn)flags.push(`says "end of the road": a road goes on ahead (${nameOf(goesOn)})`);
    if(/end of the road/i.test(said)){const before=mouths.filter(m=>m.s<jx.s-14&&Math.abs(wrap(head(Math.min(sE,m.s+15))-head(m.s-15)))>40);if(before.length)flags.push(`says "end of the road": the car turns off before it, at ${before[0].nm}`)}
    if(sP-sI<28&&!/moving-off|move-off/.test(c.id)&&n>0&&said&&!/follow the road ahead|move off/i.test(said))flags.push(`said only ${r0(sP-sI)} m before the stop`);
    const text=[said,c.where,c.title,...Object.values(c.place).map(p=>p.state),...c.stages.flatMap(s=>[s.explain,...s.rules.map(r=>r.fault?.message)])].map(short).join(' | ');
    if(/[—–]/.test(text))flags.push('a long dash in the words');
    const named=[...new Set([...text.matchAll(KIND)].map(m=>m[0].replace(/^(?:The|At|In|On|From|Into|Along|Up|Down|Past|Mirrors|Right|Left|Look|Check|Turn|Take|After|Before|When|With|Your|Out|Of|To|And|For)\s+/,'')))];
    // (KIND finds part of some names: "Boulevard" of Boulevard St Brieuc, "Drive" of The Drive, "Spring Gardens" of a name in two languages. Such
    // a part is right where all of it stands inside a road's whole name, or its name in one of the languages, everywhere the words have it.)
    const whole=[...known].flatMap(k=>[k,...k.split(' / ')]).map(k=>k.toLowerCase()),low=text.toLowerCase(),places=q=>{const l=[];for(let i=low.indexOf(q);i>=0;i=low.indexOf(q,i+1))if(!/[a-z]/.test(low[i-1]??' ')&&!/[a-z]/.test(low[i+q.length]??' '))l.push([i,i+q.length]);return l};
    const inWhole=nm=>{const q=nm.toLowerCase(),around=whole.filter(k=>k.includes(q)).flatMap(places),all=places(q);return all.length>0&&all.every(([i,j])=>around.some(([a,b])=>a<=i&&j<=b))};
    for(const nm of named){if(known.has(nm)||inWhole(nm))continue;const w=nm.split(' ').slice(-2).join(' ');if([...known].some(k=>k===w||k.endsWith(w)&&nm.endsWith(k)))continue;flags.push(`names "${nm}": not a road in this scene`)}
    for(const nm of named.filter(k=>known.has(k))){const d=Math.min(...asMapped.roads.filter(r=>r.name===nm).map(r=>roadDist(r,at(path,cum,sP))));if(d>220&&!short(c.where).includes(nm))flags.push(`names ${nm}, ${r0(d)} m away`)}
    for(const m of text.matchAll(/\b(\d0) ?mph\b/g))if(![limit(own),limit(there),limit(into)].includes(Number(m[1])))flags.push(`says ${m[1]} mph; the map has ${[...new Set([limit(own),limit(there),limit(into)])].join('/')}`);
    // Pulling up or moving off: what is close to the car there.
    const spot=/pull|move|moving/.test(c.id)||pull;
    const by=spot?[...stops.map(b=>({w:`bus stop ${b.name??''}`.trim(),d:dist(b.position,p0)})),...F.cross.map(q=>({w:`${q.kind} crossing`,d:dist(q,p0)})),...asMapped.roads.flatMap(r=>[r.centreline[0],r.centreline.at(-1)].map(e=>({w:`end of ${nameOf(r)}`,d:dist(e,p0),r}))).filter(e=>nameOf(e.r)!==nameOf(there)).map(({w,d})=>({w,d}))].filter(b=>b.d<30).sort((a,b)=>a.d-b.d).slice(0,3):[];
    out.push(`## ${n+1}. ${c.id} (${c.title}) | ${short(c.where)}`,`said: "${said}" ${r0(sP-sI)} m before the stop`);
    out.push(`map: ${nameOf(own)}${there&&nameOf(there)!==nameOf(own)?` then ${nameOf(there)}`:''} (${limit(there)}) -> ${nameOf(into)} (${limit(into)}), goes ${way} ${r0(turning)}°`
      +(lights.length?`; lights at ${r0(lights[0].d)} m`:'')+(cross.length?`; ${cross.map(x=>`${x.q.kind} crossing at ${r0(x.d)} m`).join(', ')}`:'')+(mini.length?`; mini at ${r0(mini[0].d)} m`:'')+(ring.length?`; roundabout at ${r0(ring[0].d)} m`:'')
      +(way==='ahead'?'':goesOn?`; ahead goes on: ${nameOf(goesOn)}`:'; no road ahead')+(mouths.length?`; passes ${mouths.slice(0,5).map(m=>`${m.nm} ${m.side} ${r0(m.s-sP)} m`).join(', ')}`:'')+(by.length?`; near: ${by.map(b=>`${b.w} ${r0(b.d)} m`).join(', ')}`:''));
    for(const st of c.stages){
      const pl=c.place[st.id],q=pl.pause.at,sQ=project(path,cum,q,sI-5,sE+20).s,Q=at(path,cum,sQ),hQ=hdg(Q.dx,Q.dz);
      const who=pl.when&&route.actors.find(a=>a.id===pl.when.actor);let line='';
      if(who){
        const w=asked.challenges[n].place[st.id].when.at,b=wrap(hdg(w.x-Q.x,w.z-Q.z)-hQ),pc=cumOf(who.path),along=project(who.path,pc,w).s;
        const meet=metresToMeet(samples(path.map(v=>({x:v.x,z:v.z})),sQ,Math.max(sE,sQ+35)),who.path,along),t=meet===null?null:meet/who.speed;
        const facing=wrap(hdg(...(({dx,dz})=>[dx,dz])(at(who.path,pc,along)))-hQ);
        line=` | who: ${who.name}, ${r0(dist(w,Q))} m ${side(b)}, on ${nameOf(roadAt(asMapped.roads,w)?.road)}, ${Math.abs(facing)<45?'going the car\'s way':Math.abs(facing)>135?'coming towards it':facing>0?'going left to right':'going right to left'}, ${t===null?'no longer meets the car\'s way':`${t.toFixed(1)} s from the car's way`}`;
        if(st.safe==='wait'&&t===null)flags.push(`${st.id}: waiting is right, but the ${who.name} never comes to the car's way`);
        if(st.safe==='go'&&t!==null&&t>.5&&t<4&&who.kind!=='pedestrian')flags.push(`${st.id}: going is right with the ${who.name} ${t.toFixed(1)} s away`);
        const words=short(`${pl.state} ${st.explain} ${st.rules.filter(r=>r.kind==='unsafe').map(r=>r.fault.message).join(' ')}`),saysSide=/from (?:your|the) (left|right)|on (?:your|the) (left|right)/i.exec(words),ws=(saysSide?.[1]??saysSide?.[2])?.toLowerCase();
        if(ws&&st.safe==='wait'){const s=side(b);if((s.includes('left')||s.includes('right'))&&!s.includes(ws)&&Math.abs(b)>35)flags.push(`${st.id}: words say from the ${ws}, it is ${s}`)}
      }
      const uns=st.rules.filter(r=>r.kind==='unsafe'),oth=st.rules.filter(r=>r.kind!=='unsafe'&&r.fault);
      const lines=[`answer: ${st.accepted.map(a=>a.map(act).join(' > ')).slice(0,3).join('  OR  ')}${st.accepted.length>3?` (+${st.accepted.length-3} more ways)`:''}`,
        ...oth.map(r=>`${r.id}=${r.fault.level}${r.needs?` (${act(r.action)} needs ${r.needs.map(act).join(' + ')})`:''}: ${short(r.fault.message)}`),...uns.map(r=>`UNSAFE ${act(r.action)}=${r.fault.level}: ${short(r.fault.message)}`),`explain: ${short(st.explain)}`];
      const says=[...new Set([...lines.join(' ').matchAll(KIND)].map(m=>m[0]))];
      out.push(`${st.id} (${pl.pause.kind}, right: ${st.safe})${line}`,`  state: ${short(pl.state)}`);
      if(numbered)out.push(`  marking: set ${setOf(lines.join('\n'),[...known].filter(k=>lines.join(' ').includes(k)),who?.name,`${id} ${c.id}/${st.id}`)}${says.length?`, names ${says.join(', ')}`:''}`);
      else out.push(...lines.map(l=>`  ${l}`));
      const need=st.rules.find(r=>r.kind==='required'&&(r.anyOf??[]).some(a=>/^signal-/.test(a)));
      if(need&&!round&&(way==='left'||way==='right')&&!need.anyOf.includes(`signal-${way}`))flags.push(`${st.id}: needs ${need.anyOf.join('/')}, the car goes ${way}`);
    }
    for(const f of [...new Set(flags)]){out.push(`?? ${f}`);found.push({challenge:c.id,text:f})}
    out.push('');
  });
  return {text:out.join('\n'),found};
}

if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2),o=args.indexOf('--out'),dir=o<0?null:args.splice(o,2)[1];
  if(!args.length){console.error('Usage: node tools/centres/review_sheet.mjs <route-id> [...] [--out <dir>]');process.exit(2)}
  if(dir)fs.mkdirSync(dir,{recursive:true});
  const E=await engine(),kit=await sheetKit(E),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts');
  for(const id of args){
    const route=ALL_ROUTES.find(r=>r.id===id);
    if(!route){console.error(`no route ${id}`);process.exitCode=1;continue}
    const {text,found}=await sheet(kit,route,{numbered:!!dir});
    if(dir){fs.writeFileSync(`${dir}/${id}.md`,text);console.log(`${id}: ${found.length} to look at, ${r0(text.length/1000)} kB`)}else console.log(text);
  }
  if(dir)fs.writeFileSync(`${dir}/sets.md`,[...sets].map(([t,{n,where}])=>`## set ${n} (first in ${where})\n${t}\n`).join('\n'));
  await E.vite.close();process.exit(process.exitCode??0);
}
