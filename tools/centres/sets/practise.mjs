// A scenario of a set practised by itself among everyday traffic, as the builder judges it: who is in the way as the answer is "go" (atGo.mjs), a line a pattern.
//
//   node tools/centres/sets/practise.mjs <set file> <scenario> [--patterns app,1,2] [--clear]      about 20 seconds a pattern; `app`: the app's own
//
// --clear: with the lane the car joins kept clear ("laneClear"). Exit 1: somebody is in the way in one of them.
import fs from 'node:fs';
import {setEngine} from './engine.mjs';
import {judgeKit,practised} from './judge.mjs';

const args=process.argv.slice(2),CLEAR=args.includes('--clear')&&!!args.splice(args.indexOf('--clear'),1),i=args.indexOf('--patterns'),P=i<0?['app','1','2']:args.splice(i,2)[1].split(','),[file,id]=args;
if(!id){console.log('node tools/centres/sets/practise.mjs <set file> <scenario> [--patterns app,1,2] [--clear]');process.exit(2)}
const E=await setEngine(),K=await judgeKit(E),set=JSON.parse(fs.readFileSync(file,'utf8'));let bad=0;
if(CLEAR)for(const c of set.challenges)if(c.id===id)c.laneClear=true;
for(const p of P){const l=await practised(K,K.route(set),id,p==='app'?undefined:+p);if(l.length)bad++;console.log(`${p}: ${l.map(f=>f.text).join(' | ')||'nobody'}`)}
await E.vite.close();process.exit(bad?1:0);
