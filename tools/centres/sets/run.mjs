// Ten sets (or as many as its streets have room for) at each centre of a list, by one command: made, checked, driven, and only those
// that pass everything kept; three centres side by side. Stopped, the same command carries on where it was.
//
//   node tools/centres/sets/run.mjs --list 3/20 --out <folder> [--push] [--side 3] [--skip lanark,worksop] [--lights]
//   node tools/centres/sets/run.mjs --centres lanark,worksop --out <folder> [--push]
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
import {num} from './number.mjs';

const args=process.argv.slice(2),has=k=>args.includes(`--${k}`),opt=(k,d)=>{const i=args.indexOf(`--${k}`);return i<0?d:args[i+1]};
const ROOT=execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim(),room=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/centres/sets/room.json'),'utf8'));
/** The lights of roads split in two are in this commit: the centres that waited for them need not. */
const LIT=has('lights')||fs.existsSync(path.join(ROOT,'content/lights.json'));
/** How many sets a centre has: by the last number of those the app comes with. */
const has_=new Map(JSON.parse(fs.readFileSync(path.join(ROOT,'src/decision/sets/index.json'),'utf8')).centres.map(c=>[c.key,Math.max(...c.sets.map(([n])=>n))]));
/** Minutes: to look at a centre's streets, and a set made, checked and driven (one of three side by side, on 4 processors). */
const LOOK=8,A_SET=33;
/** What one builder may take (MB): three fit in 15 GB, with the checks. */
const MEMORY=3300;
/** A set that fails its checks is made again, without the scenario that failed, this often. */
const AGAIN=2;
const work=k=>LOOK+room[k].room*A_SET;
/** The centres in `n` lists (but those made apart, first, and one not on offer) of about equal work: in the order of content/centres/BUILD_ALL.md (`order`; 0: built
 * before that list), each to the list with least. In a list, those with a `turn` come first, in that order,
 * and last those whose map gets more traffic lights (`lights`): --list leaves these out where the lights are not in yet (content/lights.json), but for --lights. Who is in which list never changes. */
export function lists(n){
  const out=Array.from({length:n},()=>({centres:[],minutes:0}));
  for(const k of Object.keys(room).filter(k=>!room[k].apart&&!room[k].held&&room[k].have<10).sort((a,b)=>room[a].order-room[b].order||work(b)-work(a)||(a<b?-1:1))){const l=out.reduce((a,b)=>b.minutes<a.minutes?b:a);l.centres.push(k);l.minutes+=work(k)}
  const last=k=>room[k].lights?100:room[k].turn??99;for(const l of out)l.centres.sort((a,b)=>last(a)-last(b));
  return out;
}
if(has('lists')){
  for(const [i,l] of lists(+opt('lists',20)).entries())console.log(`${i+1}: ${l.centres.length} centres, up to ${l.centres.reduce((n,k)=>n+room[k].room,0)} sets, about ${(l.minutes/60/3).toFixed(1)} hours: ${l.centres.filter(k=>!room[k].lights).join(' ')} | ${LIT?'and last':'once the traffic lights are in'}: ${l.centres.filter(k=>room[k].lights).join(' ')||'none'}`);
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

/** Sets built but not through their checks yet, kept in the repository (the app does not read them): a new machine goes on from them. */
const WAITS='content/sets/unchecked',busy=new Set(),waiting=k=>{const d=path.join(ROOT,WAITS);return fs.existsSync(d)?fs.readdirSync(d).filter(f=>new RegExp(`^${k}-\\d+\\.json$`).test(f)):[]};
function save(){
  if(!has('push')||stopping)return;
  try{
    for(const k of busy){
      const dir=path.join(OUT,k),built=fs.readdirSync(dir).filter(f=>/-\d+\.json$/.test(f)&&fs.existsSync(path.join(dir,`${f}.keys`)));
      for(const f of waiting(k))if(!fs.existsSync(path.join(dir,f)))fs.rmSync(path.join(ROOT,WAITS,f));
      if(built.length)fs.mkdirSync(path.join(ROOT,WAITS),{recursive:true});
      for(const f of built)fs.copyFileSync(path.join(dir,f),path.join(ROOT,WAITS,f));
    }
    if(!git('status','--porcelain','--',WAITS))return;
    git('add','-A','--',WAITS);git('commit','-q','-m',`Sets built, not through their checks yet: ${[...busy].join(', ')}\n\n[skip ci]\n\n${process.env.SETS_TRAILER??''}`.trim(),'--',WAITS);git('push','-q','-u','origin','HEAD');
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
  const st=fs.existsSync(state)?read(state):{round:0,built:false,left:[],minutes:0},keep=()=>{st.minutes+=(Date.now()-keep.at)/60000;keep.at=Date.now();write(state,st)};keep.at=t0;
  const on=onto(w),sets=()=>fs.readdirSync(dir).filter(f=>/-\d+\.json$/.test(f)&&fs.existsSync(path.join(dir,`${f}.keys`))).map(f=>f.slice(0,-5)).sort((a,b)=>num(a)-num(b)),result=id=>path.join(dir,'results',`${id}.json`),clean=()=>{for(const a of [['checkout','-q','--','.'],['clean','-fdq','content','src','public']])execFileSync('git',['-C',w,...a])};
  // (Begun on another machine: on from the sets it had made. The builder works out again what each of them has.)
  if(!fs.existsSync(log))for(const f of waiting(k))fs.copyFileSync(path.join(ROOT,WAITS,f),path.join(dir,f));
  busy.add(k);
  const BAN=path.join(dir,'ban.list');if(!fs.existsSync(BAN))fs.writeFileSync(BAN,'[]');
  for(;;){
    clean();
    if(!st.built){
      const before=sets().length;
      const b=await run(w,log,`--max-old-space-size=${MEMORY}`,'tools/centres/sets/build.mjs',k,'--traffic','--out',dir,'--ban',BAN,...(st.round?['--only',st.again.join(',')]:['--to','10']));
      // (Stopped part way, for want of memory say: on from the sets it had made.)
      if((!b.ok||!/\] done/.test(b.text))&&sets().length>before&&!stopping){keep();continue}
      if(!b.ok||!/\] done/.test(b.text))return `${k}: the builder stopped: ${b.text.trim().split('\n').slice(-3).join(' | ').slice(0,400)}`;
      for(const s of read(path.join(dir,`${k}.log.json`)).sets)if(!s.made)st.left.push({set:s.id,why:'nothing the streets have left makes another set',room:s.why,tries:s.tries.length});
      st.built=true;keep();
    }
    // (A result counts for the app it was made on: moved to a later commit, the centre's sets are checked again.)
    const all=sets(),code=execFileSync('git',['-C',w,'rev-parse','HEAD:src'],{encoding:'utf8'}).trim(),ask=all.filter(id=>!fs.existsSync(result(id))||read(result(id)).code!==code);
    if(ask.length){
      const p=await run(w,log,'tools/centres/sets/put.mjs',dir);if(!p.ok)return `${k}: the sets could not be put in: ${p.text.slice(-400)}`;
      const c=await run(w,log,'tools/centres/sets/check.mjs',...ask,'--drives',dir);
      if(ask.some(id=>!fs.existsSync(path.join(w,'content/sets/results',`${id}.json`))))return `${k}: the checks stopped: ${c.text.slice(-400)}`;
      const kerb='src/decision/kerbClear.json',scene=read(path.join(dir,`${all[0]}.json`)).scene,was=JSON.parse(execFileSync('git',['-C',w,'show',`HEAD:${kerb}`],{encoding:'utf8',maxBuffer:1<<28}))[scene]??[];
      st.scene=scene;st.cars=(read(path.join(w,kerb))[scene]??[]).filter(p=>!was.some(q=>String(q)===String(p)));
      const again=[],ban=new Set(read(BAN));
      for(const id of ask){
        const r=read(path.join(w,'content/sets/results',`${id}.json`));fs.mkdirSync(path.join(dir,'results'),{recursive:true});
        if(r.ready){write(result(id),{...r,code});continue}
        // Taken out, and the scenarios its faults name with it.
        const faults=Object.entries(r).filter(([,v])=>v?.fail).map(([check,v])=>({check,what:v.fail.slice(0,3)})),keys=read(path.join(dir,`${id}.json.keys`)),said=JSON.stringify(faults);
        for(const [c,key] of Object.entries(keys.of))if(new RegExp(`(?<![\\w-])${c}(?![\\w-])`).test(said))ban.add(key);
        fs.mkdirSync(path.join(dir,'failed'),{recursive:true});for(const f of [`${id}.json`,`${id}.json.keys`])fs.renameSync(path.join(dir,f),path.join(dir,'failed',`${f}.${st.round}`));
        again.push(num(id));st.left.push({set:id,why:'failed its checks',faults,again:st.round<AGAIN});
      }
      fs.writeFileSync(BAN,JSON.stringify([...ban]));
      if(again.length&&st.round<AGAIN){st.round++;st.again=again;st.built=false;keep();continue}
      keep();
    }
    break;
  }
  // Numbered on from the last the centre has, without a gap.
  const good=sets().filter(id=>fs.existsSync(result(id))),first=has_.get(k)+1,files=[];
  good.forEach((id,i)=>{
    const to=`${k}-${first+i}`,f=`content/sets/${to}.json`,g=`content/sets/results/${to}.json`,text=fs.readFileSync(path.join(dir,`${id}.json`),'utf8');
    if(fs.existsSync(path.join(ROOT,f))&&!git('status','--porcelain','--',f).startsWith('??'))throw new Error(`${f} is there already`);
    fs.writeFileSync(path.join(ROOT,f),text.replace(`"id": "${id}"`,`"id": "${to}"`));fs.mkdirSync(path.join(ROOT,'content/sets/results'),{recursive:true});fs.writeFileSync(path.join(ROOT,g),`${JSON.stringify({...read(result(id)),id:to},null,1)}\n`);files.push(f,g);
  });
  keep();busy.delete(k);
  const left=waiting(k).map(f=>`${WAITS}/${f}`);if(left.length)git('rm','-q','-f','--ignore-unmatch','--',...left);
  write(made(k),{centre:k,scene:st.scene??null,had:has_.get(k),made:good.length,sevens:good.filter(id=>read(path.join(dir,`${id}.json`)).seven).length,cars:st.cars??[],left:st.left.filter(l=>!l.again),again:st.left.filter(l=>l.again),minutes:Math.round(st.minutes),on:on.slice(0,9)});
  git('add','--',...files,`content/sets/made/${k}.json`);git('commit','-q','-m',`${k}: ${good.length} more scenario sets, ${has_.get(k)+good.length} in all\n\n[skip ci]\n\n${process.env.SETS_TRAILER??''}`.trim(),'--',...files,...left,`content/sets/made/${k}.json`);
  if(has('push'))try{git('push','-q','-u','origin','HEAD')}catch(e){say(`${k}: not pushed (${String(e.message).slice(0,160)}): the next one tries again`)}
  const line=`${k}: ${good.length} made, ${has_.get(k)+good.length} in all; ${st.left.filter(l=>!l.again).length} left out; ${Math.round(st.minutes)} minutes`;
  // (Short of ten: what would make more, by the ways round looked at for the first set that was not made. For the owner to decide; no rule is loosened.)
  const short=has_.get(k)+good.length<10&&st.left.find(l=>l.room?.ways!==undefined)?.room,more=short?`${k}: ${good.length} fit; of ${short.ways+short.out} ways round, another set fits on ${short.as_is} as the rules are, on ${short.one_known} with one scenario at a known junction, on ${short.two_shared??'?'} if two sets might share two turns, on ${short.repeats} if a scenario might come twice`:null;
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
