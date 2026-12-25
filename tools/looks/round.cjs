// One helper's share of looking at every question again: `--part 3/8` of all the routes (the held ones too), each question on the phone on
// its side and upright, on sheets of six, and the doubtful ones first. What to do with them: README.md, "A Round".
//   node tools/looks/round.cjs --part 3/8 --out <folder> [--routes id,id] [--side=3] [--conditions=night] [--seed=1]
// Run again with the same folder it carries on where it stopped. It takes the app as committed when it first ran (a copy of the tree in
// <folder>/app, built there once): merging or building here meanwhile changes nothing.
const {spawnSync,execFileSync,spawn}=require('child_process'),{existsSync,mkdirSync,readFileSync,writeFileSync,symlinkSync,rmSync,readdirSync}=require('fs'),{join,resolve}=require('path');
const o={};for(let i=2;i<process.argv.length;i++){const [k,...v]=process.argv[i].slice(2).split('=');o[k]=v.length?v.join('='):process.argv[i+1]&&!process.argv[i+1].startsWith('--')?process.argv[++i]:true}
const [part,of]=String(o.part??'').split('/').map(Number);
if(!o.out||!o.routes&&!(part>=1&&part<=of)){console.log('node tools/looks/round.cjs --part 3/8 --out <folder> [--routes id,id] [--side=3] [--conditions=night] [--seed=1]');process.exit(2)}
const ROOT=resolve(__dirname,'../..'),out=resolve(o.out),app=join(out,'app'),git=(...a)=>execFileSync('git',['-C',ROOT,...a],{encoding:'utf8'}).trim(),say=s=>console.log(new Date().toISOString().slice(11,19),s);
mkdirSync(out,{recursive:true});
const run=(cmd,args,more={})=>spawnSync(cmd,args,{cwd:app,stdio:'inherit',...more}).status;

// ---- The app, once ----
if(!existsSync(join(app,'package.json'))){
  if(git('status','--porcelain','--untracked-files=no'))say('changes not committed are left out: the round takes the last commit');
  git('worktree','prune');git('worktree','add','--detach',app,'HEAD');
}
if(!existsSync(join(app,'node_modules')))symlinkSync(join(ROOT,'node_modules'),join(app,'node_modules'));
const commit=execFileSync('git',['-C',app,'log','-1','--format=%h %s'],{encoding:'utf8'}).trim();
if(!existsSync(join(app,'dist-sim/index.html'))){
  say(`building ${commit}`);
  // (Sets a helper of tools/centres/sets/run.mjs has just made are not in the app's files yet.)
  if(existsSync(join(app,'content/sets/made'))&&run('node',['tools/centres/sets/gather.mjs','--quick'])){console.error('the new sets could not be put in');process.exit(1)}
  if(run('npx',['vite','build','--config','sim/vite.config.ts','--logLevel','error'],{env:{...process.env,VITE_HELD_SETS:'1'}})){rmSync(join(app,'dist-sim'),{recursive:true,force:true});console.error('the build failed');process.exit(1)}
}

// ---- The share ----
const index=JSON.parse(readFileSync(join(app,'src/decision/sets/index.json'),'utf8')),all=index.centres.flatMap(c=>c.sets.map(([n])=>`${c.key}-${n}`));
const share=o.routes?String(o.routes).split(','):all.filter((_,i)=>i%of===part-1),left=()=>share.filter(id=>!existsSync(join(out,`${id}.jsonl`)));
say(`${commit}: ${share.length} routes, ${share.length-left().length} already taken`);

(async()=>{
  const net=require('net'),port=await new Promise(r=>{const s=net.createServer().listen(0,()=>{const p=s.address().port;s.close(()=>r(p))})});
  const server=spawn('npx',['vite','preview','--config','sim/vite.config.ts','--port',String(port),'--strictPort'],{cwd:app,stdio:'ignore',detached:true}),stop=()=>{try{process.kill(-server.pid)}catch{}};
  process.on('exit',stop);for(const s of ['SIGTERM','SIGINT'])process.on(s,()=>process.exit(1));
  const base=`http://localhost:${port}`;for(let i=0;i<60&&!await fetch(base).then(r=>r.ok,()=>false);i++)await new Promise(r=>setTimeout(r,500));
  const env={...process.env,NODE_PATH:process.env.NODE_PATH||execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim(),...(process.env.PW_CHROMIUM||!existsSync('/opt/pw-browsers/chromium')?{}:{PW_CHROMIUM:'/opt/pw-browsers/chromium'})};
  let taking=null;process.on('exit',()=>taking?.kill('SIGTERM'));
  const take=(ids,side)=>new Promise(r=>{taking=spawn('node',['tools/looks/questions.cjs',ids.join(','),'--out',out,'--phone=both','--keep',`--side=${side}`,`--base=${base}`,...['conditions','seed','quality','plain'].filter(k=>o[k]).map(k=>`--${k}=${o[k]}`)],{cwd:app,stdio:'inherit',env});taking.on('exit',c=>{taking=null;r(c)})});
  const t0=Date.now(),before=left().length;
  await take(share,+o.side||3);
  // (A page that ran out of memory, say: by itself.)
  if(left().length){say(`again, one at a time: ${left().join(' ')}`);await take(left(),1)}
  const did=before-left().length,min=Math.round((Date.now()-t0)/6000)/10;
  say(`${share.length-left().length} of ${share.length} routes taken${did?`, ${did} of them now in ${min} minutes (${Math.round(min*60/did)} s a route)`:''}${left().length?`; NOT taken: ${left().join(' ')}`:''}`);
  say(`look at ${join(out,'doubtful.md')} and doubtful-sheet-*.jpg first, then every <route>-sheet-*.jpg (${readdirSync(out).filter(f=>/-sheet-\d+\.jpg$/.test(f)).length} sheets)`);
  process.exit(left().length?1:0);
})();
