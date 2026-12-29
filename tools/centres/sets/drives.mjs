// A set driven as the builder drives it (judge.mjs): without traffic (and whoever a question is about large enough in the picture), each
// scenario by itself, and the three drives with everyday traffic. It ends at the first drive that is wrong, and that drive where it goes wrong.
//
//   node tools/centres/sets/drives.mjs <set file> [--how plain,alone,skip,14,4]
//
// A line a drive, with its seconds, and LONG where the learner rides along too long between questions (waits.mjs: named, not refused); then what is wrong, a line each. Exit 1: something is.
import fs from 'node:fs';
import {setEngine} from './engine.mjs';
import {judgeKit,driven,TRAFFIC} from './judge.mjs';

const args=process.argv.slice(2),i=args.indexOf('--how'),HOW=i<0?['plain','alone',...TRAFFIC]:args.splice(i,2)[1].split(','),[file]=args;
if(!file){console.log('node tools/centres/sets/drives.mjs <set file> [--how plain,alone,skip,14,4]');process.exit(2)}
const E=await setEngine(),K=await judgeKit(E),route=K.route(JSON.parse(fs.readFileSync(file,'utf8')));let bad=[];
for(const how of HOW){
  const at=Date.now();bad=await driven(K,route,how);
  console.log(`${how}: ${bad.length?'wrong':'right'}, ${Math.round((Date.now()-at)/1000)} s`);
  if(how==='plain')for(const w of K.waits)console.log(`LONG ${w}`);
  if(bad.length)break;
}
for(const f of bad)console.log(`WRONG ${f.challenge??'-'} [${f.check}] ${f.text}`);
await E.vite.close();process.exit(bad.length?1:0);
