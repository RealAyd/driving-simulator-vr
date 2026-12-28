// The sets of run.mjs driven once more, on the code as it is here now: for when the runner or the traffic has changed since they were
// made. First where the car stands and is driven (stand_clear.mjs) and where Skip ahead puts it (skipAhead.mjs: seconds; what fails there is not driven), then two drives a set with everyday traffic, by the same rules as every drive (judge.mjs); nothing about a set is changed.
//
//   node tools/centres/sets/again.mjs [centres] [--part 1/3] [--how 14,4]
//   node tools/centres/sets/again.mjs [centres] --list 20      drives nothing: the sets in that many parts of about equal length, a line each, as
//                                                              ROUTES=<ids>: what tests/unit/decisionDrive.centre.test.ts is given, on other machines
//
// What each drive found goes into the set's result (content/sets/results/<id>.json, `again`: the commit, and `ready` false where one
// fails). Stopped, it carries on: a set driven on this commit already is left. The last lines name those that no longer pass.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {setEngine} from './engine.mjs';
import {judgeKit,driven} from './judge.mjs';
import {standClear} from '../stand_clear.mjs';
import {skipOn,sayDriven} from './skipAhead.mjs';

const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(`--${k}`);return i<0?d:args.splice(i,2)[1]},[part,of]=opt('part','1/1').split('/').map(Number),HOW=opt('how','14,4').split(',');
const LIST=+opt('list',0),DIR='content/sets/results',commit=execFileSync('git',['log','-1','--format=%h','--','src'],{encoding:'utf8'}).trim(),made=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const ids=fs.readdirSync(DIR).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)).filter(id=>fs.existsSync(`content/sets/${id}.json`)&&(!args.length||args.includes(id.replace(/-\d+$/,'')))).filter((_,i)=>i%of===part-1);
if(LIST){
  const parts=Array.from({length:LIST},()=>({ids:[],km:0}));
  for(const {id,km} of ids.map(id=>({id,km:made(`${DIR}/${id}.json`).km??6})).sort((a,b)=>b.km-a.km||(a.id<b.id?-1:1))){const p=parts.reduce((a,b)=>b.km<a.km?b:a);p.ids.push(id);p.km+=km}
  for(const p of parts)if(p.ids.length)console.log(`ROUTES=${p.ids.join(',')}`);
  process.exit(0);
}
const E=await setEngine(),K=await judgeKit(E),bad=[];
for(const id of ids){
  const file=`${DIR}/${id}.json`,r=made(file);
  if(r.again?.on!==commit){
    const found=[],route=K.route(made(`content/sets/${id}.json`)),scene=await E.loadScene(route),path=E.decisionPath(scene.place,route,scene.keepClear);
    for(const f of path?standClear(K.clearKit,route,scene,path):[{challenge:null,check:'plan',text:'no way'}])found.push(`${f.challenge??'-'} [${f.check}] ${f.text}`);
    for(const f of path?skipOn(K,route,scene.place,path):[])if(f.driven)console.log(`${id}: ${sayDriven(f)}`);else found.push(`${f.challenge} [skip ahead] ${f.text}`);
    if(!found.length)for(const how of HOW)for(const f of await driven(K,route,how))found.push(`pattern ${how}: ${f.challenge??'-'} [${f.check}] ${f.text}`);
    r.again={on:commit,drives:HOW,...(found.length?{fail:found.slice(0,4)}:{})};r.ready=!found.length;fs.writeFileSync(file,`${JSON.stringify(r,null,1)}\n`);
    console.log(`${id}: ${found.length?found.slice(0,2).join(' | ').slice(0,300):'passes'}`);
  }
  if(r.again.fail)bad.push(id);
}
console.log(`${ids.length} sets on ${commit}: ${ids.length-bad.length} pass${bad.length?`; NOT: ${bad.join(' ')}`:''}`);
await E.vite.close();process.exit(bad.length?1:0);
