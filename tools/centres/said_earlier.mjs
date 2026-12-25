// How much sooner a direction is said, where it would end under ENOUGH seconds before the scenario's first question: from the drives
// said_late.mjs keeps, writes src/decision/sayEarlier.ts, which src/decision/ownerRules.ts gives the runner. Never sooner than the
// scenario before is over, nor from before a place its words could be taken for: a roundabout or a turn on the way there, other
// lights, a side road on the side named. Run both again after moving a direction, a question or a road.
//
//   node tools/centres/said_late.mjs all --out <folder>, then
//   node tools/centres/said_earlier.mjs <folder> [--show]
import fs from 'node:fs';
import path from 'node:path';
import {engine,cumOf,at,dist,hdg,sceneFeatures} from './draft/lib.mjs';
import {inOrder,mouthsOf} from './word_checks.mjs';
import {long} from './said_long.mjs';

const folder=process.argv[2],SHOW=process.argv.includes('--show');
if(!folder){console.error('said_earlier.mjs <folder of said_late.mjs> [--show]');process.exit(2)}
/** Seconds between the end of the words and the question; the furthest a direction is moved (metres), its road users and the
 * junction kept clear from QUIET_BEFORE (runner.ts) on; and the least worth moving. */
const ENOUGH=5,MOST=120,LEAST=5;
const E=await engine(),{AUTHORED_ROUTES}=await E.L('/src/decision/routes/index.ts'),{phraseFile,sentences}=await E.L('/src/audio/clips.ts');
const words=t=>long(t,phraseFile,sentences),wrap=d=>((d+540)%360)-180,found=[],short=[];let missing=0;
for(const r of AUTHORED_ROUTES){
  const file=path.join(folder,`${r.id}.json`);
  if(!fs.existsSync(file)){missing++;continue}
  const {said,asked,earlier={}}=JSON.parse(fs.readFileSync(file,'utf8')),late=[];let from=0;
  r.challenges.forEach((c,n)=>{
    const q=asked.find(a=>a.scenario===c.id),i=said.findIndex((s,i)=>i>=from&&s.text===c.instruction&&(!q||s.t<=q.t));
    if(!q||i<0)return;
    // (As it would be said at its point: driven with the last list in use, it came sooner.)
    from=i+1;const v=Math.max(8,said[i].speed),left=q.t-said[i].t-words(c.instruction)-(earlier[c.id]??0)/v;
    // (Moving off and following the road there is nothing to get ready for; the first is said at a stand, before the car sets off.)
    if(n&&left<ENOUGH&&!/^(?:move off|follow the road|drive on)/i.test(c.instruction))late.push({c,n,left,v});
  });
  if(!late.length)continue;
  const place=E.loadRoads(r),way=E.decisionPath(place,r,[]);if(!way)continue;
  const cum=cumOf(way),where=inOrder(way,cum,r),F=sceneFeatures(E,place),mouths=await mouthsOf(E,place),spot=s=>at(way,cum,s);
  const head=s=>{const a=spot(s-3),b=spot(s+3);return hdg(b.x-a.x,b.z-a.z)},turned=s=>wrap(head(s+9)-head(Math.max(0,s-9)));
  const rounds=[...F.minis.map(m=>({...m,r:m.r+6})),...F.rings.map(g=>({...g,r:g.r+3}))];
  for(const {c,n,left,v} of late){
    const w=where[n],want=Math.min(MOST,Math.ceil((ENOUGH-left)*v)),floor=(where[n-1].end??0)+2,side=/road on the (left|right)/i.exec(c.instruction)?.[1].toLowerCase(),lights=/lights/i.test(c.instruction);
    let back=0,why='';
    for(let d=2;d<=want;d+=2){
      const s=w.said-d,p=spot(s),h=head(s)*Math.PI/180;
      if(s<floor){why='the scenario before';break}
      if(rounds.some(g=>dist(g,p)<g.r)){why='a roundabout';break}
      if(Math.abs(turned(s))>40){why='a turn';break}
      if(lights&&F.stops.some(q=>dist(q,p)<7&&Math.abs(wrap(q.heading-head(s)))<50)){why='other lights';break}
      if(side&&mouths.some(m=>{const x=m.at.x-p.x,z=m.at.z-p.z,right=x*Math.cos(h)+z*Math.sin(h);return Math.hypot(x,z)<14&&right*(side==='right'?1:-1)>1})){why=`a road on the ${side}`;break}
      back=d;
    }
    const gained=left+back/v;
    if(back>=LEAST)found.push([`${r.id}/${c.id}`,back]);
    if(back<want-2)short.push(`${r.id}/${c.id}\t${(back>=LEAST?gained:left).toFixed(1)} s left\t${why}\t"${c.instruction}"`);
    if(SHOW)console.log(`${r.id}/${c.id}\t${left.toFixed(1)} s, said ${back} m sooner: ${gained.toFixed(1)} s${why?`\t(${why})`:''}`);
  }
}
if(missing)console.log(`${missing} routes not driven yet`);
for(const s of short)console.log(s);
console.log(`${found.length} directions said sooner; ${short.length} of those late still under ${ENOUGH} s`);
if(!missing)fs.writeFileSync('src/decision/sayEarlier.ts',`/** How much sooner than its point a direction is said (route/challenge, metres), to be heard out ${ENOUGH} s before the question. Written by
 * tools/centres/said_earlier.mjs. */
export const SAY_EARLIER:ReadonlyMap<string,number>=new Map([
${found.sort((a,b)=>a[0]<b[0]?-1:1).map(([id,m])=>`  ['${id}',${m}]`).join(',\n')}
]);
`);
await E.vite.close();process.exit(0);
