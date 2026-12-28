// Every turn of the sets named, each practised by itself among everyday traffic, in several patterns: who is in the way as the answer is "go" (atGo.mjs). A whole drive seldom
// shows it: one turn was wrong in nine patterns of nine by itself, and in none of five whole drives.
//
//   node tools/centres/sets/turns.mjs <set ids, or files> --out <file> [--patterns app,1,2,4,7,14,3,5,21] [--part 1/3]
//
// All the turns in the first pattern (`app`: the app's own), then all in the next. A line each in <file>, DONE (with the nearest vehicle on the move at "go") and FOUND; stopped, the same command carries on.
// 20 to 60 seconds a turn, on one processor.
import fs from 'node:fs';
import {setEngine} from './engine.mjs';
import {judgeKit,practised} from './judge.mjs';

const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(`--${k}`);return i<0?d:args.splice(i,2)[1]},OUT=opt('out'),P=opt('patterns','app,1,2,4,7,14,3,5,21').split(','),[part,of]=opt('part','1/1').split('/').map(Number);
if(!args.length||!OUT){console.log('node tools/centres/sets/turns.mjs <set ids, or files> --out <file> [--patterns app,1,2] [--part 1/3]');process.exit(2)}
const E=await setEngine(),K=await judgeKit(E),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts');
const routes=args.map(a=>a.endsWith('.json')?K.route(JSON.parse(fs.readFileSync(a,'utf8'))):ALL_ROUTES.find(r=>r.id===a)??(()=>{throw new Error(`${a}: no such set`)})()).filter((_,i)=>i%of===part-1);
const TURN=/emerging|leaving|right turn|left turn|roundabout|turn (?:left|right)/i,done=new Set(fs.existsSync(OUT)?fs.readFileSync(OUT,'utf8').split('\n').map(l=>/^DONE (\S+ \S+ \S+)/.exec(l)?.[1]).filter(Boolean):[]);
let found=0;
for(const p of P)for(const r of routes)for(const c of r.challenges){
  if(!TURN.test(c.title)||!c.stages.some(s=>s.safe==='go'&&c.place[s.id].pause.kind==='stop')||done.has(`${r.id} ${c.id} ${p}`))continue;
  let near=Infinity;const l=await practised(K,r,c.id,p==='app'?undefined:+p,m=>near=m);found+=l.length;
  fs.appendFileSync(OUT,`${[...l.map(f=>`FOUND ${r.id} ${c.id} ${p}: ${f.text}`),`DONE ${r.id} ${c.id} ${p} ${Number.isFinite(near)?`${near.toFixed(0)} m`:'-'}`].join('\n')}\n`);
}
console.log(`${routes.length} sets, ${found} times somebody in the way`);
await E.vite.close();process.exit(found?1:0);
