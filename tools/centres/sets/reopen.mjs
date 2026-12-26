// A finished centre opened again: its sets go back to those built but not checked (content/sets/unchecked), but for the ones named, and the
// command (run.mjs) then checks them anew, makes others for those left out, and numbers them again.
//
//   node tools/centres/sets/reopen.mjs <centre> --out <the run's folder> [--without <set ids, with commas>] [--why "what is wrong"]
//
// Only for a centre whose sets are in no version of the app yet: the numbers can change. Not while the run is at that centre. Commit after it.
import fs from 'node:fs';
import path from 'node:path';

const args=process.argv.slice(2),opt=k=>{const i=args.indexOf(`--${k}`);return i<0?null:args.splice(i,2)[1]},OUT=opt('out'),WHY=opt('why'),without=new Set((opt('without')??'').split(',').filter(Boolean)),[key]=args;
const made=`content/sets/made/${key}.json`,index=JSON.parse(fs.readFileSync('src/decision/sets/index.json','utf8'));
if(!key||!OUT||!fs.existsSync(made)){console.log('node tools/centres/sets/reopen.mjs <centre> --out <the run\'s folder> [--without ids]: a centre with content/sets/made/<centre>.json');process.exit(2)}
const inApp=new Set((index.centres.find(c=>c.key===key)?.sets??[]).map(([n])=>`${key}-${n}`)),ids=fs.readdirSync('content/sets').filter(f=>new RegExp(`^${key}-\\d+\\.json$`).test(f)).map(f=>f.slice(0,-5)).filter(id=>!inApp.has(id));
for(const id of without)if(!ids.includes(id)){console.log(`${id}: no such new set`);process.exit(2)}
fs.mkdirSync('content/sets/unchecked',{recursive:true});const bodies=new Map(ids.map(id=>[id,JSON.stringify({...JSON.parse(fs.readFileSync(`content/sets/${id}.json`,'utf8')),id:''})]));
for(const id of ids){
  if(without.has(id))fs.rmSync(`content/sets/${id}.json`);else fs.renameSync(`content/sets/${id}.json`,`content/sets/unchecked/${id}.json`);
  fs.rmSync(`content/sets/results/${id}.json`,{force:true});
}
fs.rmSync(made);
// What the run has of it stays, results too: the sets that stay are not driven again on the same app, only another made for each left out. (Its
// numbers there are those from before they were numbered on: a set is known by all else that is in it.)
const dir=path.join(OUT,key),body=t=>JSON.stringify({...JSON.parse(t),id:''});let kept=0;
if(fs.existsSync(path.join(dir,'state.json'))){
  const mine=fs.readdirSync(dir).filter(f=>/-\d+\.json$/.test(f)).map(f=>({f,body:body(fs.readFileSync(path.join(dir,f),'utf8'))}));
  // (In the repository by the run's own numbers from here on: that is what it saves by, and clears away.)
  for(const id of ids){
    const m=mine.find(q=>q.body===bodies.get(id));if(!m)continue;
    if(without.has(id)){fs.mkdirSync(path.join(dir,'out'),{recursive:true});for(const f of [m.f,`${m.f}.keys`])if(fs.existsSync(path.join(dir,f)))fs.renameSync(path.join(dir,f),path.join(dir,'out',f));fs.rmSync(path.join(dir,'results',m.f),{force:true})}
    else kept++;
  }
  if(kept===ids.length-without.size){
    for(const id of ids)fs.rmSync(`content/sets/unchecked/${id}.json`,{force:true});
    for(const f of fs.readdirSync(dir).filter(f=>/-\d+\.json$/.test(f)))fs.copyFileSync(path.join(dir,f),`content/sets/unchecked/${f}`);
    // (The paused ones too: numbered on in the repository, they would be known twice.)
    const later='content/sets/paused',of=d=>fs.existsSync(d)?fs.readdirSync(d).filter(f=>new RegExp(`^${key}-\\d+\\.json$`).test(f)):[],spare=path.join(dir,'paused');
    if(of(spare).length){for(const f of of(later))fs.rmSync(path.join(later,f));fs.mkdirSync(later,{recursive:true});for(const f of of(spare))fs.copyFileSync(path.join(spare,f),path.join(later,f))}
    const file=path.join(dir,'state.json'),st=JSON.parse(fs.readFileSync(file,'utf8'));
    fs.writeFileSync(file,`${JSON.stringify({...st,builds:0,none:false,left:[...st.left??[],...[...without].map(set=>({set,why:`taken out after it was made${WHY?`: ${WHY}`:''}`}))]},null,1)}\n`);
  }else{kept=0;fs.renameSync(dir,`${dir}.before-${new Date().toISOString().slice(0,16).replace(/\D/g,'')}`)}
}else if(fs.existsSync(dir))fs.renameSync(dir,`${dir}.before-${new Date().toISOString().slice(0,16).replace(/\D/g,'')}`);
console.log(`${key}: ${ids.length-without.size} sets ${kept?'stay with what they have passed':'to be checked anew'}, ${without.size} left out${without.size?` (${[...without].join(' ')})`:''}`);
