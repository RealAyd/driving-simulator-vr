// A finished centre opened again: its sets go back to those built but not checked (content/sets/unchecked), but for the ones named, and the
// command (run.mjs) then checks them anew, makes others for those left out, and numbers them again.
//
//   node tools/centres/sets/reopen.mjs <centre> --out <the run's folder> [--without <set ids, with commas>]
//
// Only for a centre whose sets are in no version of the app yet: the numbers can change. Not while the run is at that centre. Commit after it.
import fs from 'node:fs';
import path from 'node:path';

const args=process.argv.slice(2),opt=k=>{const i=args.indexOf(`--${k}`);return i<0?null:args.splice(i,2)[1]},OUT=opt('out'),without=new Set((opt('without')??'').split(',').filter(Boolean)),[key]=args;
const made=`content/sets/made/${key}.json`,index=JSON.parse(fs.readFileSync('src/decision/sets/index.json','utf8'));
if(!key||!OUT||!fs.existsSync(made)){console.log('node tools/centres/sets/reopen.mjs <centre> --out <the run\'s folder> [--without ids]: a centre with content/sets/made/<centre>.json');process.exit(2)}
const inApp=new Set((index.centres.find(c=>c.key===key)?.sets??[]).map(([n])=>`${key}-${n}`)),ids=fs.readdirSync('content/sets').filter(f=>new RegExp(`^${key}-\\d+\\.json$`).test(f)).map(f=>f.slice(0,-5)).filter(id=>!inApp.has(id));
for(const id of without)if(!ids.includes(id)){console.log(`${id}: no such new set`);process.exit(2)}
fs.mkdirSync('content/sets/unchecked',{recursive:true});
for(const id of ids){
  if(without.has(id))fs.rmSync(`content/sets/${id}.json`);else fs.renameSync(`content/sets/${id}.json`,`content/sets/unchecked/${id}.json`);
  fs.rmSync(`content/sets/results/${id}.json`,{force:true});
}
fs.rmSync(made);
// (What the run knew of it is put aside, not lost: it begins the centre as a new machine would, from unchecked/.)
const dir=path.join(OUT,key);if(fs.existsSync(dir))fs.renameSync(dir,`${dir}.before-${new Date().toISOString().slice(0,16).replace(/\D/g,'')}`);
console.log(`${key}: ${ids.length-without.size} sets to be checked anew, ${without.size} left out${without.size?` (${[...without].join(' ')})`:''}`);
