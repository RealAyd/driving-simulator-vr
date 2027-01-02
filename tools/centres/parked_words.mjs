// Words that say a car at the kerb is parked ("..., and the car along the kerb on the left is parked") where none stands there: it was taken out after the words
// were written (src/decision/kerbClear.json; far_kerb.mjs). Every car taken out of a map is out of all its sets.
//
//   node tools/centres/parked_words.mjs <route ids|all, or files of sets> [--part 1/3] [--list]      (--list: every such sentence, and the cars it may mean)
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';

const SAYS=/\b(?:is|are) parked\b/i;
/** A car the words may mean: this far off at most to a side, this far along the learner's own road, and this far behind the learner (metres). */
const NEAR=45,ALONG=62,BEHIND=6;
/** The cars of `kerb` such words may mean, the nearest first. `at`: where the learner waits; `f`: the way they face. */
export function meant(words,kerb,at,f){
  const part=words.split(/[.:;,](?:\s|$)/).filter(x=>SAYS.test(x)).join(' '),left=/\bon the left\b/i.test(part),right=/\bon the right\b/i.test(part),behind=/\bbehind you\b/i.test(part);
  return kerb.map(k=>{const dx=k.x-at.x,dz=k.z-at.z;return {k,ahead:dx*f.x+dz*f.z,right:-dx*f.z+dz*f.x,far:Math.hypot(dx,dz)}})
    .filter(c=>c.far<=(Math.abs(c.right)<8?ALONG:NEAR)&&(behind?c.ahead<0:c.ahead>-BEHIND)&&(!left||c.right<0)&&(!right||c.right>0)).sort((a,b)=>a.far-b.far);
}
/** Everything a stage says, in one list. */
const said=x=>typeof x==='string'?[x]:x&&typeof x==='object'?Object.values(x).flatMap(said):[];

async function main(){
  const args=process.argv.slice(2),list=args.includes('--list'),i=args.indexOf('--part'),[part,of]=(i<0?'1/1':args[i+1]).split('/').map(Number),asked=args.filter((a,n)=>!a.startsWith('--')&&(i<0||n!==i+1));
  if(!asked.length){console.log('node tools/centres/parked_words.mjs <route ids|all|set files> [--part 1/3] [--list]');process.exit(1)}
  const {setEngine}=await import('./sets/engine.mjs'),{judgeKit}=await import('./sets/judge.mjs'),{cumOf,at,project}=await import('./draft/lib.mjs');
  const E=await setEngine(),J=await judgeKit(E),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{routeParking}=await E.L('/src/decision/plan.ts');
  const routes=(asked.includes('all')?ALL_ROUTES:asked.map(a=>a.endsWith('.json')?J.route(JSON.parse(fs.readFileSync(a,'utf8'))):ALL_ROUTES.find(r=>r.id===a))).filter((_,n)=>n%of===part-1);
  let sentences=0,wrong=0;
  for(const r of routes){
    if(!r){console.log('no such route');process.exitCode=1;continue}
    const told=r.challenges.flatMap(c=>c.stages.flatMap(st=>[...new Set(said(st))].filter(w=>SAYS.test(w)).map(words=>({c,st,words}))));if(!told.length)continue;
    const {place,kerb,keepClear}=await E.loadScene(r),path=E.decisionPath(place,r,keepClear);if(!path)continue;const cum=cumOf(path),cars=[...kerb,...routeParking(r)];
    for(const {c,st,words} of told){
      const q=c.place[st.id]?.pause.at;if(!q)continue;sentences++;
      const d=at(path,cum,Math.max(.5,project(path,cum,q).s-1)),l=meant(words,cars,q,{x:d.dx,z:d.dz});
      if(!l.length)wrong++;
      if(!l.length||list)console.log(`${r.id}/${c.id}/${st.id}: ${l.length?`${l.length} parked (${l.slice(0,4).map(o=>`${o.far.toFixed(0)} m`).join(', ')})`:'none parked there'}: "${words}"`);
    }
  }
  console.log(`${routes.length} sets, ${sentences} sentences that say one is parked, ${wrong} with none there`);
  await E.vite.close();process.exit(process.exitCode??0);
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href)await main();
