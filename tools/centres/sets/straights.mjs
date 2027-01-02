// Every scenario of the sets named that is not a turn (meetings, buses, crossings, people stepping out, pulling up and moving off), each practised by itself among everyday traffic, in
// several patterns: whether the learner sees what each question is about, and is asked on the move where it is meant so (inSight.mjs). The turns: turns.mjs.
//
//   node tools/centres/sets/straights.mjs <set ids, or files> --out <file> [--patterns app,2,5,7,3,1] [--part 1/3]
//
// `app`: the pattern the app begins with. It goes on from drive to drive, so a learner who practises meets any: a bus stood before the van of Cookstown 2 in the app and in eight
// patterns of fifteen here, and not in that one. All the scenarios in the first pattern, then all in the next. A line each in <file>, DONE and FOUND; stopped, the same command carries
// on. 5 to 20 seconds a scenario and pattern, on one processor. Exit 1: something found.
import fs from 'node:fs';
import {setEngine} from './engine.mjs';
import {judgeKit} from './judge.mjs';
import {practisedStraight} from './inSight.mjs';
import {TURN} from './turnTitle.mjs';

const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(`--${k}`);return i<0?d:args.splice(i,2)[1]},OUT=opt('out'),P=opt('patterns','app,2,5,7,3,1').split(','),[part,of]=opt('part','1/1').split('/').map(Number);
if(!args.length||!OUT){console.log('node tools/centres/sets/straights.mjs <set ids, or files> --out <file> [--patterns app,2,5] [--part 1/3]');process.exit(2)}
const E=await setEngine(),K=await judgeKit(E),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts');
const routes=args.map(a=>a.endsWith('.json')?K.route(JSON.parse(fs.readFileSync(a,'utf8'))):ALL_ROUTES.find(r=>r.id===a)??(()=>{throw new Error(`${a}: no such set`)})()).filter((_,i)=>i%of===part-1);
const before=fs.existsSync(OUT)?fs.readFileSync(OUT,'utf8').split('\n'):[],done=new Set(before.map(l=>/^DONE (\S+ \S+ \S+)/.exec(l)?.[1]).filter(Boolean));
let found=0,drives=0;
for(const p of P)for(const r of routes)for(const c of r.challenges){
  if(TURN.test(c.title)||done.has(`${r.id} ${c.id} ${p}`))continue;
  const l=await practisedStraight(K,r,c.id,p==='app'?undefined:+p);drives++;found+=!!l.length;
  fs.appendFileSync(OUT,`${[...l.map(f=>`FOUND ${r.id} ${c.id} ${p}: [${f.check}] ${f.text}`),`DONE ${r.id} ${c.id} ${p}`].join('\n')}\n`);
}
console.log(`${routes.length} sets, ${drives} drives, something wrong in ${found}`);
await E.vite.close();process.exit(found?1:0);
