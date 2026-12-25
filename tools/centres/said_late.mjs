// Directions said too late: how long is left between the end of the examiner's words and the scenario's first question, at the
// speed the car drives (Sale 1, the Wardle Road lights: still being said as the question came). Every route is driven headless;
// the words are as long as their recording.
//
//   node tools/centres/said_late.mjs <route ids or all> --out <folder> [--part 1/3] [--under 5]      (about 20 seconds a route)
//
// A route driven once is kept in the folder, with where the car is at each direction and question; --again drives it anew.
import fs from 'node:fs';
import path from 'node:path';
import {engine} from './draft/lib.mjs';
import {long as length} from './said_long.mjs';

const args=process.argv.slice(2),opt=k=>{const i=args.indexOf(k);return i<0?undefined:args[i+1]},out=opt('--out');
if(!out){console.error('--out <folder>');process.exit(2)}
const [part,parts]=(opt('--part')??'1/1').split('/').map(Number),under=+(opt('--under')??5),ids=args.filter((a,i)=>!a.startsWith('--')&&!['--out','--part','--under'].includes(args[i-1])).flatMap(a=>a.split(','));
fs.mkdirSync(out,{recursive:true});
const E=await engine(),{drive}=await E.L('/tests/unit/decisionDrive.ts'),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{phraseFile,sentences}=await E.L('/src/audio/clips.ts');
const long=text=>length(text,phraseFile,sentences);
const r1=v=>Math.round(v*10)/10;let late=0,all=0;
for(const r of ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%parts===part-1)){
  const file=path.join(out,`${r.id}.json`);
  if(!fs.existsSync(file)||args.includes('--again')){
    const run=await drive({},null,0,undefined,r);
    fs.writeFileSync(file,JSON.stringify({route:r.id,done:!!run.result,earlier:Object.fromEntries(r.challenges.flatMap(c=>c.sayEarlier?[[c.id,c.sayEarlier]]:[])),said:run.saidAt,asked:run.pauses.map(p=>({scenario:p.at.challenge.id,stage:p.at.stage.id,t:p.t,x:p.car.position.x,z:p.car.position.z,heading:p.car.heading,speed:p.car.speed}))}));
  }
  const {said,asked,done}=JSON.parse(fs.readFileSync(file,'utf8'));let from=0;
  if(!done)console.log(`${r.id} did not finish`);
  for(const c of r.challenges){
    const q=asked.find(a=>a.scenario===c.id),i=said.findIndex((s,i)=>i>=from&&s.text===c.instruction&&(!q||s.t<=q.t));
    if(!q||i<0){console.log(`${r.id}/${c.id}: ${q?'never said':'never asked'}`);continue}
    from=i+1;all++;
    const left=q.t-said[i].t-long(c.instruction);
    if(left<under){late++;const before=asked.filter(a=>a.t<said[i].t).at(-1);
      console.log(`${r.id}/${c.id}\t${r1(left)} s left\tsaid ${r1(q.t-said[i].t)} s before, at p(${r1(said[i].x)},${r1(said[i].z)}) ${r1(said[i].speed)} m/s; words ${r1(long(c.instruction))} s\t${before?`${r1(said[i].t-before.t)} s after the last question`:'the first'}\t"${c.instruction}"`)}
  }
}
console.log(`${late} of ${all} directions end under ${under} s before their question`);
await E.vite.close();process.exit(0);
