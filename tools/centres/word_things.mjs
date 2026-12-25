// Whether a line, light, crossing, lane, roundabout or road that the words of a scenario name is there: every text of it (what the
// learner hears, the line under the question, the answer, and what each wrong answer is told and shows in the result), against
// what is painted and put up as the app has it. No drives: a minute or two for all. A line is a place to look at, not always a fault.
// (Who is where, and which way they go: word_facts.mjs and word_reads.mjs. Directions and signals: word_checks.mjs.)
//
//   node tools/centres/word_things.mjs <route ids or all> [--part 1/3] [--json <file>] [--kind line]
//
// - line: a line, a give way line or a stop line said, and none painted, or one of the other sort.
// - lights, crossing, zebra: said, and none on the way there.
// - round: a roundabout or a mini-roundabout said, and there is none, or it is the other sort.
// - lane: a right-hand or left-hand lane said, on a road with one lane each way; near and far: the two sides of a road said
//   to have traffic both ways, and it is one-way there.
// - dual: a dual carriageway, one-way road, island or central reservation said, and there is none.
// - crossroads: said, and no road goes on across.
// - road: a road named that is not near.
// - along: a road user said to come along (or on) a road that their way is not on; or the drivers or the traffic on a road the car is not by.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {engine,cumOf,at,project,dist} from './draft/lib.mjs';

const RAD=180/Math.PI,wrap=d=>((d+540)%360)-180,plain=t=>t.normalize('NFD').replace(/\p{M}/gu,'').replace(/\bSaint\b/g,'St').replace(/’/g,"'").replace(/^the /i,'').toLowerCase();
/** What the words speak of lies from this far behind the place of the question to this far on (metres). */
const BACK=30,ON=140;
/** A road named is this near (metres): someone may be said to come from it. */
const NEAR=300;
/** And lights or a roundabout that traffic is said to come from, this near (metres). */
const FAR=350;
/** A road the car is by (metres). */
const BESIDE=45;
const KINDS='Road|Street|Lane|Avenue|Way|Drive|Close|Crescent|Terrace|Place|Hill|Grove|Gardens|Parade|Walk|Bank|Brae|Row|Square|Bypass|Boulevard|Embankment|Causeway|Park|View|Court|Rise|Mews|Green|Broadway';
const NAME=new RegExp(`\\b((?:[A-Z][\\w'’.-]*\\s)+(?:${KINDS}))\\b(?! (?:roundabout|mini-roundabout|lights|Lights|Roundabout|crossing|station|bridge|crossroads))`,'g');

const ALONG=new RegExp(`\\b((?:[a-z]+ (?:car|van|lorry|bus|taxi))|cyclist|drivers|traffic)(?: (?:was|were|is|are|had))?(?: (?:coming|driving|still|already|going|close))* (?:along|on|down|up) ((?:[A-Z][\\w'’.-]*\\s)+(?:${KINDS}))\\b(?! (?:roundabout|mini-roundabout|lights|Lights|Roundabout|crossing|station|bridge|crossroads))`,'g');

/** The texts of a scenario, each with its stage and what it is. */
export const textsOf=c=>[{stage:null,what:'title',text:c.title},{stage:null,what:'where',text:c.where},{stage:null,what:'heard',text:c.instruction},{stage:null,what:'still',text:c.still},
  ...c.stages.flatMap(s=>[{stage:s.id,what:'state',text:c.place[s.id]?.state},{stage:s.id,what:'answer',text:s.explain},...Object.values(s.labels??{}).map(text=>({stage:s.id,what:'button',text})),
    ...s.rules.flatMap(r=>[{stage:s.id,what:'fault',text:r.fault?.title},{stage:s.id,what:'fault',text:r.fault?.message}])])].filter(t=>t.text);

/** What of `text` is not there. `here`: what is on the way there (see `main`). */
export function notThere(text,here){
  const out=[],flag=(kind,why)=>out.push({kind,why}),lines=here.lines,has=(...k)=>lines.some(l=>k.includes(l.kind)&&l.painted!==false);
  const lights=here.lights.length>0||lines.some(l=>l.kind==='lights'||l.kind==='crossing');
  if(/give way line/.test(text)){if(!has('give-way','mini','zebra'))flag('line',`a give way line: ${has('stop')?'it is a STOP line':'none'}`)}
  else if(/stop line/.test(text)){if(!has('lights','crossing','stop'))flag('line','a stop line: none')}
  else if(/\b(?:at|to|behind|past|over|of) the line\b/.test(text)){
    if(!has('give-way','mini','lights','crossing','stop','zebra'))flag('line','the line: none');
    else if(/\b(?:red|green) lights?\b|\blights?\b/.test(text)&&!has('lights','crossing'))flag('line','the line at the lights: none painted');
  }
  // (Lights and roundabouts by name, where someone comes from, may be further off.)
  const t=text.replace(/(?:from|out of|off|clear of|(?:west|east|north|south) of|towards) (?:the|its) lights/g,m=>here.farLights?'':m).replace(/(?:[A-Z][\w'’-]*\s)+(?:West |East |North |South )?lights/g,m=>here.farLights?'':m).replace(/hazard lights?|headlights?|lights? (?:on|off) your|brake lights?/gi,'');
  if(/\blights\b|\b(?:red|green) light\b/i.test(t)&&!lights)flag('lights','no lights');
  if(/\bzebra\b/i.test(text)&&!here.crossings.some(c=>c.kind==='zebra'))flag('zebra','no zebra crossing');
  else if(/\bthe crossing\b|\bcrossing'?s'? lights|\bcrossings\b/i.test(text)&&!here.crossings.length)flag('crossing','no crossing');
  const g=here.farRounds?text.replace(/(?:from|out of|off|clear of|past|by|(?:west|east|north|south) of|towards) (?:the|its) (?:mini-)?roundabout/g,'').replace(/(?:[A-Z][\w'’-]*\s)+(?:mini-)?[Rr]oundabout/g,''):text;
  if(/mini-roundabout/i.test(g)){if(!here.rounds.some(g=>g.mini))flag('round',`a mini-roundabout: ${here.rounds.length?'it is a roundabout':'none'}`)}
  else if(/\broundabout\b/i.test(g)&&!here.rounds.some(g=>!g.mini))flag('round',`a roundabout: ${here.rounds.length?'it is a mini-roundabout':'none'}`);
  if(/\b(?:left|right|left-hand|right-hand|outside|inside) lane\b|lane arrow/.test(text)&&here.lanes<2)flag('lane',`"${/\S+ lane\b/.exec(text)[0]}": one lane this way`);
  if(here.joins&&/\bfar lane\b|\bnear lane\b/.test(text)&&here.joins.oneway)flag('near and far',`${here.joins.name??'the road it joins'} is one-way there${here.joins.twin?' (one side of a dual carriageway)':''}`);
  if(/dual carriageway|central reservation|other carriageway/i.test(text)&&!here.dual)flag('dual','no dual carriageway');
  if(/one-way/i.test(text)&&!here.oneway)flag('dual','no one-way road');
  if(/\bisland\b/i.test(text)&&!here.dual&&!here.oneway&&!here.rounds.length)flag('dual','no island');
  if(/\bcrossroads\b/i.test(text)&&!here.crossroads)flag('crossroads','no road goes on across');
  for(const m of text.replace(/St\. /g,'St ').matchAll(NAME)){
    // (Words before the name that begin a sentence: "Look into Kings Road", "Where Kings Road …".)
    const words=m[1].split(/\s/);let ok=/^Select (?:Park|Drive)$/.test(m[1]);
    for(let i=0;i<words.length-1&&!ok;i++)ok=here.named(words.slice(i).join(' '));
    if(!ok)flag('road',`"${m[1]}": no road of that name near`);
  }
  // (Stirling 1: "the black car coming along Main Street", from Randolph Terrace; there is a Main Street two streets off.)
  if(here.wayOn)for(const m of text.replace(/St\. /g,'St ').matchAll(ALONG)){
    const who=m[1].toLowerCase(),words=m[2].split(/\s/);
    if(!words.slice(0,-1).some((_,i)=>here.wayOn(who,words.slice(i).join(' '))))flag('along',`"${m[1]} ... ${m[2]}": ${/^(?:drivers|traffic)$/.test(who)?'the car is not by it':'their way is not on it'}`);
  }
  return out;
}

async function main(){
  const args=process.argv.slice(2),opt=k=>{const i=args.indexOf(k);return i<0?undefined:args[i+1]},[part,parts]=(opt('--part')??'1/1').split('/').map(Number),ids=args.filter((a,i)=>!a.startsWith('--')&&!args[i-1]?.startsWith('--')),only=opt('--kind');
  const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),T=await E.L('/src/decision/stopLines.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts'),G=await E.L('/src/world/roadGeometry.ts');
  let read=0;const rows=[];
  for(const r of ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%parts===part-1)){
    const place=E.loadRoads(r),path=E.decisionPath(place,r,[]);if(!path){console.log(`${r.id}: no way planned`);continue}
    const cum=cumOf(path),way=new T.Way(path),lines=T.linesOn(place,way),app=T.withStops(place,r,path),pts=placeRoutePoints(app,path),roads=place.roads.map(o=>({o,cum:cumOf(o.centreline),half:G.roadHalfWidth(o)}));
    const unpainted=new Set(place.crossings.filter(c=>c.line===false).map(c=>c.id)),rings=E.roundaboutRings(place).map(g=>({p:g.position,r:g.reach,mini:false})),minis=place.junctions.filter(j=>j.kind==='mini-roundabout').map(j=>({p:j.position,r:j.radius,mini:true}));
    const under=(p,h,reach=1)=>roads.map(x=>({...x,q:project(x.o.centreline,x.cum,p)})).filter(x=>x.q&&x.q.d<x.half+reach).map(x=>{const g=at(x.o.centreline,x.cum,x.q.s),d=Math.abs(wrap((Math.atan2(g.dx,-g.dz)-h)*RAD));return {...x,along:Math.min(d,180-d),back:d>90}}).sort((a,b)=>(a.along>35)-(b.along>35)||a.q.d-b.q.d);
    const head=s=>{const a=at(path,cum,Math.max(0,s-2)),b=at(path,cum,Math.min(cum.at(-1),s+2));return Math.atan2(b.x-a.x,-(b.z-a.z))};
    app.challenges.forEach((c,n)=>{
      const s=c.stages.map(x=>pts.get(c.place[x.id].pause.at)),first=Math.min(...s),end=Math.max(pts.get(c.endAt)??0,...s),from=first-BACK,to=Math.max(end+15,first+(c.place[c.stages[0].id].pause.kind==='moving'?ON:40));
      const spots=[];for(let v=Math.max(0,from);v<=Math.min(cum.at(-1),to);v+=4)spots.push(at(path,cum,v));
      const near=(p,d)=>spots.some(q=>dist(p,q)<d);
      const stand=s.at(-1),h=head(stand),own=under(at(path,cum,stand),h)[0],past=Math.min(cum.at(-1),end),gone=under(at(path,cum,past),head(past))[0];
      const twin=x=>x&&roads.some(y=>y.o!==x.o&&y.o.oneway&&y.o.name===x.o.name&&(()=>{const p=at(x.o.centreline,x.cum,Math.min(x.cum.at(-1),x.q?.s??0)),q=project(y.o.centreline,y.cum,p);return q&&q.d>x.half&&q.d<25})());
      const roadsHere=roads.filter(x=>spots.some((p,i)=>i%2===0&&(project(x.o.centreline,x.cum,p)?.d??99)<30));
      const turned=c.turn?Math.abs(wrap((head(past)-h)*RAD))>35:false;
      // The arms at the junction by where it waits: one that goes on ahead, and both sides.
      const J=(()=>{for(let v=stand;v<Math.min(cum.at(-1),stand+30);v+=1){const p=at(path,cum,v),hit=roads.find(x=>(project(x.o.centreline,x.cum,p)?.d??99)<2.5&&!under(p,h,0).some(u=>u.o===x.o&&u.along<30));if(hit)return p}return at(path,cum,stand+10)})();
      const arm=deg=>[14,20,26].some(d=>{const a=h+deg/RAD,p={x:J.x+Math.sin(a)*d,z:J.z-Math.cos(a)*d};return under(p,a,2).some(x=>x.along<40)});
      const names=new Map(roads.filter(x=>x.o.name&&spots.some((p,i)=>i%5===0&&(project(x.o.centreline,x.cum,p)?.d??999)<NEAR)).map(x=>[plain(x.o.name),1]));
      const alike=(k,all)=>all.some(n=>n===k||n.endsWith(` ${k}`)||n.startsWith(`${k} `)||k.endsWith(` ${n}`)||n.replace(/[^a-z ]/g,'')===k.replace(/[^a-z ]/g,''));
      const by=roads.filter(x=>x.o.name&&spots.some((p,i)=>i%2===0&&(project(x.o.centreline,x.cum,p)?.d??999)<BESIDE)).map(x=>plain(x.o.name));
      // (The roads each road user of this scenario goes along, by what the words call it.)
      const ways=new Map();for(const st of c.starts){const a=r.actors.find(q=>q.id===st.actor);if(!a)continue;const w=cumOf(a.path),on=ways.get(a.name)??ways.set(a.name,[]).get(a.name);
        for(let v=0;v<=w.at(-1);v+=6){const p=at(a.path,w,v),q=at(a.path,w,Math.min(w.at(-1),v+1)),g=v+1>w.at(-1)?p:q;for(const x of under(p,Math.atan2(g.dx??0,-(g.dz??-1)),1.5))if(x.o.name)on.push(plain(x.o.name))}}
      const here={
        wayOn:(who,name)=>{const all=/^(?:drivers|traffic)$/.test(who)?by:ways.get(who);return !all||!all.length||alike(plain(name),all)},
        lines:lines.filter(l=>l.s>from&&l.s<to).map(l=>({kind:l.line.kind,painted:!(l.line.kind==='crossing'&&unpainted.has(l.line.id.replace(/--?1$/,'')))})),
        lights:place.signals.filter(g=>near(g.position,30)),crossings:place.crossings.filter(x=>{const o=roads.find(y=>y.o.id===x.roadId);return o&&near(at(o.o.centreline,o.cum,x.along),28)}),
        farLights:place.signals.some(g=>near(g.position,FAR)),farRounds:[...rings,...minis].some(g=>near(g.p,FAR)),
        rounds:[...rings,...minis].filter(g=>near(g.p,g.r+12)),lanes:own?own.o.oneway?own.o.lanes.count:own.o.lanes.count/2:1,
        joins:turned&&gone&&own&&gone.o!==own.o?{name:gone.o.name,oneway:!!gone.o.oneway,twin:twin(gone)}:null,
        dual:roadsHere.some(x=>x.o.oneway&&twin({...x,q:project(x.o.centreline,x.cum,at(path,cum,stand))})),oneway:roadsHere.some(x=>x.o.oneway),
        crossroads:[0,20,-20].some(arm)&&[90,70,110].some(arm)&&[-90,-70,-110].some(arm),
        named:t=>{const k=plain(t);return names.has(k)||[...names.keys()].some(n=>n.endsWith(` ${k}`)||n.startsWith(`${k} `)||k.endsWith(` ${n}`)||n.replace(/[^a-z ]/g,'')===k.replace(/[^a-z ]/g,''))}
      };
      for(const t of textsOf(c)){read++;for(const f of notThere(t.text,here))if(!only||f.kind===only)rows.push({route:r.id,scenario:c.id,...t,...f})}
    });
  }
  const by=new Map();for(const x of rows)by.set(x.kind=x.kind,1);
  if(opt('--json'))fs.writeFileSync(opt('--json'),JSON.stringify({read,rows}));
  else for(const x of rows)console.log(`${x.route}/${x.scenario}${x.stage?`/${x.stage}`:''} [${x.kind}] ${x.why} | ${x.text}`);
  console.log(`${read} texts read, ${rows.length} to look at`);
  await E.vite.close();process.exit(0);
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href)await main();
