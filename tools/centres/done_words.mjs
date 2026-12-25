// Lists the scenarios whose direction is over by their first question: "At the roundabout, take the third exit", and the question,
// at the crossing after it, still had it on the screen (Canterbury 1, Watling Street). Writes src/decision/doneWords.ts, which
// src/decision/ownerRules.ts has the question show instead; run again after moving a direction, a question or a junction.
//
//   node tools/centres/done_words.mjs [--check] [--show]
import fs from 'node:fs';
import {engine,cumOf,at,dist,hdg,sceneFeatures} from './draft/lib.mjs';
import {inOrder,mouthsOf} from './word_checks.mjs';
const E=await engine(),{AUTHORED_ROUTES}=await E.L('/src/decision/routes/index.ts');
const SHOW=process.argv.includes('--show'),CHECK=process.argv.includes('--check'),found=[];
const wrap=d=>((d+540)%360)-180;
/** A direction's parts, in order: "At the first mini-roundabout, turn left. At the second, turn right, please." has two. */
const parts=t=>t.split(/,? then |[.?!] +(?=[A-Z])/).map(p=>/roundabout|the (?:first|second),/i.test(p)?'ring':/crossroads|end of the road|road on the|turn (?:left|right)/i.test(p)&&!/lights/i.test(p)?'turn':/lights/i.test(p)?'lights':'road');
const AHEAD='Follow the road ahead, please.',SPOKEN=new Set(AUTHORED_ROUTES.flatMap(r=>r.challenges.flatMap(c=>c.instruction.split(/(?<=[.?!]) +/))));
/** What is left of a direction once its first parts are done, in words there is a recording of where there are (one a sentence). */
const recorded=x=>x.split(/(?<=[.?!]) +/).every(s=>SPOKEN.has(s));
function still(words,done){
  let s=words;for(let i=0;i<done;i++)s=s.replace(/^.*?(?:,? then |[.?!] +(?=[A-Z]))/i,'');
  s=s.replace(/^at the (?:first|second),/i,'At the mini-roundabout,').replace(/^Then /i,'').replace(/[.]$/,'');
  const one=s[0].toUpperCase()+s.slice(1),polite=/please$/.test(one)?`${one}.`:`${one}, please.`;
  const plain=one.replace(/ again/,'').replace(/, that's to the (?:left|right)|, please/g,'');
  return [polite,`${one}.`,`${one.replace(/(?<!please)[.] /,', please. ')}.`,
    `${plain.replace(/^(Go straight ahead|Turn left|Turn right) at the (.+)$/,(_,what,where)=>`At the ${where}, ${what.toLowerCase()}`)}, please.`,
    `${plain.replace(/^Turn (left|right) at the (.+), and \1 at the next lights$/,(_,way,where)=>`At the ${where}, turn ${way}. Then at the next lights, turn ${way}`)}, please.`].find(recorded)??polite;
}
/** On a roundabout the app does not know for one: its ring is short one-way pieces (Dorchester 1, Bridport Road). */
const roundUnknown=(place,p)=>place.roads.filter(r=>r.oneway&&r.centreline.some(q=>dist(q,p)<14)).length>=4;
/** How many parts of a direction can be over by its question: the last is not, where the question is about what it is for. */
const toDo=c=>parts(c.instruction).length-(c.turn||/roundabout|lights|crossroads|emerg|pull/i.test(c.title)?1:0);
for(const r of AUTHORED_ROUTES){
  const ask=r.challenges.filter(c=>/roundabout|crossroads|road on the|end of the road|, then |[.] +[A-Z]/i.test(c.instruction)&&toDo(c)>0);
  if(!ask.length)continue;
  const place=E.loadRoads(r),path=E.decisionPath(place,r,[]);if(!path)continue;
  const cum=cumOf(path),where=inOrder(path,cum,r),F=sceneFeatures(E,place),mouths=await mouthsOf(E,place);
  const islands=[...F.minis.map(m=>({...m,mini:true})),...F.rings.filter(g=>!F.minis.some(m=>dist(m,g)<4))];
  const head=s=>{const a=at(path,cum,s-3),b=at(path,cum,s+3);return hdg(b.x-a.x,b.z-a.z)},turned=s=>wrap(head(s+9)-head(Math.max(0,s-9)));
  for(const c of ask){
    const w=where[r.challenges.indexOf(c)],from=w.said,to=w[c.stages[0].id];
    // What the car goes through on the way: every roundabout left behind it, and every turn at a junction.
    const went=[];
    for(const g of islands){const near=g.r+1.5;let i=null,o=null;for(let s=from+1;s<to+12;s+=1.5)if(dist(at(path,cum,s),g)<near){i??=s;o=s}if(i!==null&&o<to)went.push({kind:'ring',from:i,s:o})}
    for(let s=from+3;s<to-9;s+=2){const t=turned(s);if(Math.abs(t)>45&&!went.some(q=>q.kind==='ring'&&s>q.from-14&&s<q.s+18)&&!went.some(q=>q.kind==='turn'&&s-q.s<25)&&mouths.some(m=>dist(m.at,at(path,cum,s))<16))went.push({kind:roundUnknown(place,at(path,cum,s))?'ring':'turn',s})}
    went.sort((a,b)=>a.s-b.s);
    const said=parts(c.instruction),most=toDo(c);let done=0;
    for(const q of went)if(done<most&&q.kind===said[done])done++;
    if(!done){if(SHOW&&!c.turn)console.log(`(${r.id}/${c.id}: nothing done of "${c.instruction}", ${c.title}, ${Math.round(to-from)} m)`);continue}
    const left=done===said.length?AHEAD:still(c.instruction,done);
    if(SHOW)console.log(`${r.id}/${c.id}\t${done} of ${said.length}\t${c.turn??'ahead'}\t${Math.round(to-from)} m\t${went.map(q=>`${q.kind}@${Math.round(q.s-from)}`).join(' ')}\t${c.title}\t${c.instruction}\t=> ${left}${recorded(left)?'':' (NOT RECORDED)'}`);
    found.push({id:`${r.id}/${c.id}`,left,turn:c.turn});
  }
}
found.sort((a,b)=>a.id<b.id?-1:1);
const say=s=>`'${s.replace(/'/g,"\\'")}'`,file='src/decision/doneWords.ts',was=fs.existsSync(file)?fs.readFileSync(file,'utf8'):'';
const text=`/** What is left of the examiner's direction by the first question (route/challenge), where some of it is done by then: a crossing just
 * past the roundabout it named. Written by tools/centres/done_words.mjs. */
export const WORDS_LEFT:ReadonlyMap<string,string>=new Map([
${found.map(f=>`  [${say(f.id)},${say(f.left)}]`).join(',\n')}
]);
`;
console.log(`${found.length} scenarios with some of their direction done by the first question`);
if(CHECK){if(was!==text)console.log(`${file} is out of date: node tools/centres/done_words.mjs`)}else fs.writeFileSync(file,text);
await E.vite.close();process.exit(CHECK&&was!==text?1:0);
