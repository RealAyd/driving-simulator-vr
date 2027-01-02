// Six sets (MOST in number.mjs, those already in the app counted; or as many as its streets have room for) at each centre of a list, by one command: made, checked, driven, and only those
// that pass everything kept; three centres side by side. Stopped, the same command carries on where it was.
//
//   node tools/centres/sets/run.mjs --list 3/20 --out <folder> [--push] [--side 3] [--skip lanark,worksop] [--lights]
//   node tools/centres/sets/run.mjs --centres lanark,worksop --out <folder> [--push]
//   node tools/centres/sets/run.mjs --list 3/8 --one --add 2 --out <folder> [--push]      two more sets each, at the centres with one on offer
//   node tools/centres/sets/run.mjs --lists 20                                            what is in each list, and how long it takes
//
// Each centre done is one commit here (--push: pushed too; [skip ci]: what joins them all is tested whole): its sets (content/sets/<id>.json), their results (content/sets/results) and
// content/sets/made/<centre>.json: what was left out and why, the parked cars taken out of the way, and the time it took. The files every
// centre shares (public/routes, the index, the lists in src/decision) are not written: tools/centres/sets/gather.mjs makes those once,
// after all the lists are merged. It works in copies of the last commit (<folder>/w1 ...), made when it first runs: nothing merged here
// meanwhile changes them. <folder>/<centre>/log.txt says what is going on; <folder>/done.txt a line for each centre done.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync,spawn} from 'node:child_process';
import {MOST,finishedThere,num} from './number.mjs';

const args=process.argv.slice(2),has=k=>args.includes(`--${k}`),opt=(k,d)=>{const i=args.indexOf(`--${k}`);return i<0?d:args[i+1]};
const ROOT=execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim(),room=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/centres/sets/room.json'),'utf8'));
/** The lights of roads split in two are in this commit: the centres that waited for them need not. */
const LIT=has('lights')||fs.existsSync(path.join(ROOT,'content/lights.json'));
const INDEX=JSON.parse(fs.readFileSync(path.join(ROOT,'src/decision/sets/index.json'),'utf8')).centres;
/** How many sets a centre has: by the last number of those the app comes with. */
const has_=new Map(INDEX.map(c=>[c.key,Math.max(...c.sets.map(([n])=>n))]));
/** --one: only centres with one set on offer (a set's fourth field: held, unlisted or retired). --add 2: no more than so many new ones each, and no more than MOST in all. */
const ONE=has('one')?new Set(INDEX.filter(c=>c.sets.filter(([,,,state])=>!state||!/^(held|unlisted|retired)$/.test(state)).length===1).map(c=>c.key)):null,ADD=+opt('add',MOST);
if(!(ADD>=1))throw new Error('--add takes a number, 1 or more');
/** The sets a centre is to have when this run is done with it. */
const goal=k=>Math.max(has_.get(k),Math.min(MOST,has_.get(k)+ADD));
/** Minutes: to look at a centre's streets, and a set made, checked and driven (one of three side by side, on 4 processors). */
const LOOK=8,A_SET=33;
/** What one builder may take (MB): three fit in 15 GB, with the checks. */
const MEMORY=3300;
/** A set that fails its checks is made again, without the scenario that failed, this often. */
const AGAIN=2;
const work=k=>LOOK+Math.min(room[k].room,ADD<MOST?ADD:Infinity)*A_SET,
  /** How many sets are still to be made there: no more than it may have for now. */
  most=k=>Math.max(0,Math.min(room[k].room,MOST-room[k].have,ADD));
/** The centres in `n` lists (but those made apart, first, and one not on offer) of about equal work: in the order of content/centres/BUILD_ALL.md (`order`; 0: built
 * before that list), each to the list with least. In a list, those with a `turn` come first, in that order,
 * and last those whose map gets more traffic lights (`lights`): --list leaves these out where the lights are not in yet (content/lights.json), but for --lights. One not on offer (`off`: not in content/sets/list.json, the owner's decision) is in none, and moves no other. Who is in which list never changes: shared out by all the sets a centre has room for, whatever it may have for now. */
export function lists(n){
  const out=Array.from({length:n},()=>({centres:[],minutes:0}));
  for(const k of Object.keys(room).filter(k=>!room[k].apart&&!room[k].held&&room[k].have<10&&(!ONE||ONE.has(k))).sort((a,b)=>room[a].order-room[b].order||work(b)-work(a)||(a<b?-1:1))){const l=out.reduce((a,b)=>b.minutes<a.minutes?b:a);l.centres.push(k);l.minutes+=work(k)}
  const last=k=>room[k].lights?100:room[k].turn??99;for(const l of out)l.centres.sort((a,b)=>last(a)-last(b));
  for(const l of out){l.centres=l.centres.filter(k=>room[k].have<MOST&&!room[k].off);l.minutes=l.centres.reduce((n,k)=>n+LOOK+most(k)*A_SET,0)}
  return out;
}
if(has('lists')){
  for(const [i,l] of lists(+opt('lists',20)).entries())console.log(`${i+1}: ${l.centres.length} centres, up to ${l.centres.reduce((n,k)=>n+most(k),0)} sets, about ${(l.minutes/60/3).toFixed(1)} hours: ${l.centres.filter(k=>!room[k].lights).join(' ')} | ${LIT?'and last':'once the traffic lights are in'}: ${l.centres.filter(k=>room[k].lights).join(' ')||'none'}`);
  process.exit(0);
}
const [part,of]=(opt('list','')).split('/').map(Number),centres=opt('centres',null)?.split(',')??(part>=1&&part<=of?lists(of)[part-1].centres.filter(k=>LIT||!room[k].lights):null),SIDE=+opt('side',3);
if(!centres||!opt('out',null)){console.log('node tools/centres/sets/run.mjs --list 3/20 --out <folder> [--push] [--side 3]');process.exit(2)}
const OUT=path.resolve(opt('out')),git=(...a)=>execFileSync('git',['-C',ROOT,...a],{encoding:'utf8',maxBuffer:1<<28}).trim(),say=s=>console.log(`${new Date().toISOString().slice(5,16).replace('T',' ')} ${s}`);
const made=k=>path.join(ROOT,'content/sets/made',`${k}.json`),read=f=>JSON.parse(fs.readFileSync(f,'utf8')),write=(f,v)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f+'.new',`${JSON.stringify(v,null,1)}\n`);fs.renameSync(f+'.new',f)};
fs.mkdirSync(OUT,{recursive:true});

/** A copy of the last commit to work in, with caches of its own: one worker's sets are not another's. */
function copy(n){
  const w=path.join(OUT,`w${n}`);
  if(!fs.existsSync(path.join(w,'package.json'))){git('worktree','prune');git('worktree','add','-q','--detach',w,commit())}
  const from=path.join(ROOT,'node_modules'),to=path.join(w,'node_modules');
  if(!fs.existsSync(to)){fs.mkdirSync(to);for(const f of fs.readdirSync(from))if(f==='.bin'||f==='.package-lock.json'||!f.startsWith('.'))fs.symlinkSync(path.join(from,f),path.join(to,f))}
  return w;
}
/** The commit its centres are made on: the last one when the folder was new. Another written there is taken by each copy as it begins its next
 * centre: none loses the centre it is in. */
function commit(){const f=path.join(OUT,'commit');if(!fs.existsSync(f))fs.writeFileSync(f,git('rev-parse','HEAD'));return fs.readFileSync(f,'utf8').trim()}
function onto(w){
  const to=execFileSync('git',['-C',ROOT,'rev-parse',`${commit()}^{commit}`],{encoding:'utf8'}).trim(),at=()=>execFileSync('git',['-C',w,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
  if(at()!==to){for(const a of [['checkout','-q','--','.'],['clean','-fdq','content','src','public'],['checkout','-q','--detach',to]])execFileSync('git',['-C',w,...a]);say(`${path.basename(w)}: on ${to.slice(0,9)} from here`)}
  return at();
}

/** Sets beyond those a centre may have for now (MOST), kept for later; the app does not read them either. */
const PAUSED='content/sets/paused';
/** Sets built but not through their checks yet, kept in the repository (the app does not read them): a new machine goes on from them. */
const WAITS='content/sets/unchecked',busy=new Set(),waiting=(k,at=WAITS)=>{const d=path.join(ROOT,at);return fs.existsSync(d)?fs.readdirSync(d).filter(f=>new RegExp(`^${k}-\\d+\\.json$`).test(f)):[]};
function save(){
  if(!has('push')||stopping)return;
  try{
    for(const k of busy){
      const dir=path.join(OUT,k),built=fs.readdirSync(dir).filter(f=>/-\d+\.json$/.test(f)&&fs.existsSync(path.join(dir,`${f}.keys`)));
      for(const f of waiting(k))if(!fs.existsSync(path.join(dir,f)))fs.rmSync(path.join(ROOT,WAITS,f));
      if(built.length)fs.mkdirSync(path.join(ROOT,WAITS),{recursive:true});
      for(const f of built)fs.copyFileSync(path.join(dir,f),path.join(ROOT,WAITS,f));
      const later=path.join(dir,'paused');if(fs.existsSync(later))for(const f of fs.readdirSync(later).filter(f=>/-\d+\.json$/.test(f))){fs.mkdirSync(path.join(ROOT,PAUSED),{recursive:true});fs.copyFileSync(path.join(later,f),path.join(ROOT,PAUSED,f))}
      for(const f of waiting(k,PAUSED))if(!fs.existsSync(path.join(later,f)))fs.rmSync(path.join(ROOT,PAUSED,f));
    }
    const at=[WAITS,PAUSED].filter(d=>fs.existsSync(path.join(ROOT,d))&&fs.readdirSync(path.join(ROOT,d)).length||git('ls-files','--',d));if(!at.length||!git('status','--porcelain','--',...at))return;
    git('add','-A','--',...at);git('commit','-q','-m',`Sets built, not through their checks yet: ${[...busy].join(', ')}\n\n[skip ci]\n\n${process.env.SETS_TRAILER??''}`.trim(),'--',...at);git('push','-q','-u','origin','HEAD');
  }catch(e){say(`built sets not saved (${String(e.message).slice(0,160)}): tried again in a quarter of an hour`)}
}
setInterval(save,15*60000).unref();

const running=new Set();let stopping=false;
for(const s of ['SIGINT','SIGTERM'])process.on(s,()=>{stopping=true;for(const p of running)try{process.kill(-p.pid,'SIGKILL')}catch{}process.exit(130)});
const run=(w,log,...a)=>new Promise(r=>{
  const p=spawn('node',a,{cwd:w,detached:true,stdio:['ignore','pipe','pipe']});let text='';running.add(p);
  for(const q of [p.stdout,p.stderr])q.on('data',d=>{text+=d;fs.appendFileSync(log,d)});
  p.on('close',code=>{running.delete(p);r({ok:code===0,text})});
});

async function centre(k,w){
  const dir=path.join(OUT,k),log=path.join(dir,'log.txt'),state=path.join(dir,'state.json'),t0=Date.now();fs.mkdirSync(dir,{recursive:true});
  // `builds`: how often the builder has been at it. (A state of an earlier version of this command: from its rounds.)
  const old=fs.existsSync(state)?read(state):{},st={minutes:0,...old,builds:old.builds??Math.floor(old.round??0)+(old.built?1:0),none:old.none??false,left:(old.left??[]).filter(l=>old.builds!==undefined||!/^nothing the streets/.test(l.why))};delete st.round;delete st.built;
  const keep=()=>{st.minutes+=(Date.now()-keep.at)/60000;keep.at=Date.now();write(state,st)};keep.at=t0;
  const spare=path.join(dir,'paused'),files=d=>fs.existsSync(d)?fs.readdirSync(d).filter(f=>/-\d+\.json$/.test(f)).map(f=>f.slice(0,-5)).sort((a,b)=>num(a)-num(b)):[],move=(id,from,to)=>{fs.mkdirSync(to,{recursive:true});for(const f of [`${id}.json`,`${id}.json.keys`])if(fs.existsSync(path.join(from,f)))fs.renameSync(path.join(from,f),path.join(to,f))};
  const on=onto(w),code=execFileSync('git',['-C',w,'rev-parse','HEAD:src'],{encoding:'utf8'}).trim(),sets=()=>files(dir),result=id=>path.join(dir,'results',`${id}.json`),clean=()=>{for(const a of [['checkout','-q','--','.'],['clean','-fdq','content','src','public']])execFileSync('git',['-C',w,...a])};
  // (A result counts for the app it was made on: moved to a later commit, the centre's sets are checked again.)
  const ready=id=>fs.existsSync(result(id))&&read(result(id)).code===code,need=goal(k)-has_.get(k);
  // (Begun on another machine: on from the sets it had made. The builder works out again what each of them has.)
  if(!fs.existsSync(log))for(const f of waiting(k))fs.copyFileSync(path.join(ROOT,WAITS,f),path.join(dir,f));
  // (Paused ones in the repository that this folder does not know, put there by hand say: known from now on, so none is cleared away.)
  const failed=fs.existsSync(path.join(dir,'failed'))?fs.readdirSync(path.join(dir,'failed')):[];
  for(const f of waiting(k,PAUSED))if(!fs.existsSync(path.join(dir,f))&&!fs.existsSync(path.join(spare,f))&&!failed.some(q=>q.startsWith(`${f}.`))){fs.mkdirSync(spare,{recursive:true});fs.copyFileSync(path.join(ROOT,PAUSED,f),path.join(spare,f))}
  busy.add(k);
  const BAN=path.join(dir,'ban.list');if(!fs.existsSync(BAN))fs.writeFileSync(BAN,'[]');
  // No more than the centre may have (MOST): those that pass, in the order of their numbers. The rest wait in `paused`, and come back first where one fails.
  for(;;){
    clean();
    // (Opened again since the commit the run works on: list 02 had one set fewer, and the later ones numbered up.)
    const still=finishedThere(fs.readdirSync(path.join(w,'content/sets')),k,has_.get(k));if(still.length)return `${k}: the commit this run works on (${on.slice(0,9)}) still has ${still.join(', ')} as finished. Write one where the centre is open into ${path.join(OUT,'commit')}`;
    // (Notes are made for all of them at once: the builder takes minutes to look at the streets.)
    const bare=[...sets().map(id=>path.join(dir,id)),...files(spare).map(id=>path.join(spare,id))].some(f=>!fs.existsSync(`${f}.json.keys`));
    if(bare)for(const id of files(spare))if(!fs.existsSync(path.join(dir,`${id}.json`)))move(id,spare,dir);
    const ok=sets().filter(ready),open=sets().filter(id=>!ready(id)),room_=need-ok.length;
    if(!bare)for(const id of [...open.slice(Math.max(0,room_)),...ok.slice(need)])move(id,dir,spare);
    for(const id of files(spare).slice(0,Math.max(0,room_-open.length)))if(!fs.existsSync(path.join(dir,`${id}.json`)))move(id,spare,dir);
    const here=sets(),short=need-here.length;
    if(short>0&&!st.none&&st.builds<=AGAIN||bare){
      // (Numbers nobody has, a paused set neither. None wanted, only the notes of sets made elsewhere: up to the last it has.)
      const taken=new Set([...here,...files(spare)].map(num)),wanted=[];if(!st.none&&st.builds<=AGAIN)for(let n=has_.get(k)+1;wanted.length<short;n++)if(!taken.has(n))wanted.push(n);
      const b=await run(w,log,`--max-old-space-size=${MEMORY}`,'tools/centres/sets/build.mjs',k,'--traffic','--out',dir,'--ban',BAN,...(wanted.length?['--only',wanted.join(',')]:['--to',String(has_.get(k))]));
      // (Stopped part way, for want of memory say: on from the sets it had made.)
      if((!b.ok||!/\] done/.test(b.text))&&sets().length>here.length&&!stopping){keep();continue}
      if(!b.ok||!/\] done/.test(b.text))return `${k}: the builder stopped: ${b.text.trim().split('\n').slice(-3).join(' | ').slice(0,400)}`;
      const not=read(path.join(dir,`${k}.log.json`)).sets.filter(s=>!s.made);
      if(wanted.length){st.builds++;st.none=not.length>0;st.left=[...st.left.filter(l=>!l.room),...not.map(s=>({set:s.id,why:'nothing the streets have left makes another set',room:s.why,tries:s.tries.length}))]}
      keep();
      if(bare)continue;
    }
    const all=sets(),ask=all.filter(id=>!ready(id));
    if(!ask.length)break;
    const p=await run(w,log,'tools/centres/sets/put.mjs',dir);if(!p.ok)return `${k}: the sets could not be put in: ${p.text.slice(-400)}`;
    const kerb='src/decision/kerbClear.json',scene=read(path.join(dir,`${all[0]}.json`)).scene,was=JSON.parse(execFileSync('git',['-C',w,'show',`HEAD:${kerb}`],{encoding:'utf8',maxBuffer:1<<28}))[scene]??[];
    st.scene=scene;st.cars=(read(path.join(w,kerb))[scene]??[]).filter(p=>!was.some(q=>String(q)===String(p)));
    // (Each set that is ready is kept as it comes: a run stopped in the middle goes on with the others.)
    keep();
    const there=id=>path.join(w,'content/sets/results',`${id}.json`),keepReady=()=>{for(const id of ask)try{const r=read(there(id));if(r.ready&&!ready(id))write(result(id),{...r,code})}catch{/* not there yet */}},each=setInterval(keepReady,20000);
    const c=await run(w,log,'tools/centres/sets/check.mjs',...ask,'--drives',dir);clearInterval(each);
    if(ask.some(id=>!fs.existsSync(path.join(w,'content/sets/results',`${id}.json`))))return `${k}: the checks stopped: ${c.text.slice(-400)}`;
    const ban=new Set(read(BAN));
    for(const id of ask){
      const r=read(path.join(w,'content/sets/results',`${id}.json`));fs.mkdirSync(path.join(dir,'results'),{recursive:true});
      if(r.ready){write(result(id),{...r,code});continue}
      // Taken out, and the scenarios its faults name with it. (Not one of an older builder's sets too small in the picture: this one asks nearer by.)
      const faults=Object.entries(r).filter(([,v])=>v?.fail).map(([check,v])=>({check,what:v.fail.slice(0,3)})),keys=read(path.join(dir,`${id}.json.keys`)),said=JSON.stringify(faults.map(f=>({...f,what:keys.drives?f.what:f.what.filter(x=>!/\[picture\]/.test(x))})));
      for(const [c,key] of Object.entries(keys.of))if(new RegExp(`(?<![\\w-])${c}(?![\\w-])`).test(said))ban.add(key);
      fs.mkdirSync(path.join(dir,'failed'),{recursive:true});for(const f of [`${id}.json`,`${id}.json.keys`])fs.renameSync(path.join(dir,f),path.join(dir,'failed',`${f}.${st.builds}`));
      // (What it had is free again, so the streets may have room for another.)
      st.left.push({set:id,why:'failed its checks',faults});st.none=false;
    }
    fs.writeFileSync(BAN,JSON.stringify([...ban]));keep();
  }
  // Numbered on from the last the centre has, without a gap.
  const good=sets().filter(ready),paused=files(spare),first=has_.get(k)+1,done=[];
  good.forEach((id,i)=>{
    const to=`${k}-${first+i}`,f=`content/sets/${to}.json`,g=`content/sets/results/${to}.json`,text=fs.readFileSync(path.join(dir,`${id}.json`),'utf8');
    if(fs.existsSync(path.join(ROOT,f))&&!git('status','--porcelain','--',f).startsWith('??'))throw new Error(`${f} is there already`);
    fs.writeFileSync(path.join(ROOT,f),text.replace(`"id": "${id}"`,`"id": "${to}"`));fs.mkdirSync(path.join(ROOT,'content/sets/results'),{recursive:true});fs.writeFileSync(path.join(ROOT,g),`${JSON.stringify({...read(result(id)),id:to},null,1)}\n`);done.push(f,g);
  });
  keep();busy.delete(k);
  if(paused.length)fs.mkdirSync(path.join(ROOT,PAUSED),{recursive:true});
  // (Numbered after those that are in, so no number means two sets.)
  const later=paused.map((id,i)=>{const to=`${k}-${first+good.length+i}`,f=`${PAUSED}/${to}.json`;fs.writeFileSync(path.join(ROOT,f),fs.readFileSync(path.join(spare,`${id}.json`),'utf8').replace(`"id": "${id}"`,`"id": "${to}"`));done.push(f);return to});
  const left=[...waiting(k).map(f=>`${WAITS}/${f}`),...waiting(k,PAUSED).filter(f=>!later.includes(f.slice(0,-5))).map(f=>`${PAUSED}/${f}`)];if(left.length)git('rm','-q','-f','--ignore-unmatch','--',...left);
  write(made(k),{centre:k,scene:st.scene??null,had:has_.get(k),made:good.length,sevens:good.filter(id=>read(path.join(dir,`${id}.json`)).seven).length,cars:st.cars??[],left:st.left,...(paused.length?{paused:later.map(set=>({set,why:'paused: six sets for now'}))}:{}),minutes:Math.round(st.minutes),on:on.slice(0,9)});
  git('add','--',...done,`content/sets/made/${k}.json`);git('commit','-q','-m',`${k}: ${good.length} more scenario sets, ${has_.get(k)+good.length} in all\n\n[skip ci]\n\n${process.env.SETS_TRAILER??''}`.trim(),'--',...done,...left,`content/sets/made/${k}.json`);
  if(has('push'))try{git('push','-q','-u','origin','HEAD')}catch(e){say(`${k}: not pushed (${String(e.message).slice(0,160)}): the next one tries again`)}
  const line=`${k}: ${good.length} made, ${has_.get(k)+good.length} in all; ${st.left.filter(l=>!l.room).length} failed${paused.length?`, ${paused.length} paused`:''}; ${Math.round(st.minutes)} minutes`;
  // (Short of what it may have: what would make more, by the ways round looked at for the first set that was not made. For the owner to decide; no rule is loosened.)
  const short=has_.get(k)+good.length<goal(k)&&st.left.find(l=>l.room?.ways!==undefined)?.room,more=short?`${k}: ${good.length} fit; of ${short.ways+short.out} ways round, another set fits on ${short.as_is} as the rules are, on ${short.none_known} with none at a known junction, on ${short.two_shared??'?'} if two sets might share two turns, on ${short.repeats} if a scenario might come twice`:null;
  for(const l of [line,...(more?[more]:[])]){fs.appendFileSync(path.join(OUT,'done.txt'),`${l}\n`);say(l)}
  return null;
}

if(git('diff','--cached','--name-only'))throw new Error('there are staged changes here: commit them first');
const SKIP=(opt('skip','')).split(','),queue=centres.filter(k=>!SKIP.includes(k)).filter(k=>{if(!room[k])throw new Error(`no centre ${k}`);return !fs.existsSync(made(k))}),stuck=[],tried=new Set();
say(`${centres.length} centres, ${centres.length-queue.length} done already; on ${commit().slice(0,9)}`);
await Promise.all(Array.from({length:Math.min(SIDE,queue.length)},async(_,i)=>{
  const w=copy(i+1);
  while(queue.length&&!stopping){const k=queue.shift(),again=tried.has(k);tried.add(k);let bad;try{bad=await centre(k,w)}catch(e){bad=`${k}: ${String(e.stack).slice(0,500)}`}if(bad&&!stopping){say(bad);(again?stuck:queue).push(k)}}
}));
say(stuck.length?`NOT done: ${stuck.join(' ')}. The same command tries them again.`:'All done.');
process.exit(stuck.length?1:0);
