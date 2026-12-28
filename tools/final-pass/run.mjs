// One part of the final pass, on the version in this folder (run from its root):
//   node <where this is>/run.mjs <part, or a file with one as JSON> <result file>
// The file has a line for each command run (`# tool: how it ended`) and, after it, `tool | what it found`. Beside it, with .drives for
// .txt, every drive written down (lines.mjs); and with .failures, all that a failed browser test said.
import {spawn} from 'node:child_process';
import {appendFileSync,existsSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {drivesIn,testOf,wrong} from './lines.mjs';
import {KINDS,PARTS} from './parts.mjs';
import {commandOf} from './round.mjs';

const [,,name,to]=process.argv,part=PARTS.find(p=>p.name===name)??(existsSync(name??'')?JSON.parse(readFileSync(name,'utf8')):null);
if(part)part.run=part.run.map(c=>typeof c==='string'?commandOf(c):c);
if(!part||!to){console.error('run.mjs <part> <result file>');process.exit(2)}
// QUICKER=1, as the workflow has it: an older version's search for a point on the way, by halving as the later ones do. The very same
// points, and drives that take a fraction of the time. It changes the file, so not for a folder somebody works in.
if(process.env.QUICKER){
  const file='src/vehicle/steeringAssist.ts',was=readFileSync(file,'utf8'),slow='    let i=0;\n    while(i<this.path.length-2&&this.lengths[i+1]!<Math.min(target,total))i++;\n';
  if(was.includes(slow))writeFileSync(file,was.replace(slow,'    const to=Math.min(target,total);let i=0,hi=this.path.length-2;\n    while(i<hi){const mid=(i+hi)>>1;if(this.lengths[mid+1]!<to)i=mid+1;else hi=mid}\n'));
}
// (The workflow's own names, PART above all: several checks read that as the share of the routes they are to look at.)
for(const k of ['PART','NAME','AT','SOME','WHOLE'])delete process.env[k];
const TMP=mkdtempSync(join(tmpdir(),'final-')),plain=s=>s.replace(/\u001b\[[0-9;]*m/g,''),lines=[];

let ids=null,rest=null;
if([...part.run,...part.then??[]].some(c=>/\{(ids|others) /.test(c.cmd))){
  const {engine}=await import(pathToFileURL(join(process.cwd(),'tools/centres/draft/lib.mjs')).href),E=await engine();
  {const M=await E.L('/src/decision/routes/index.ts');ids=M.ALL_ROUTES.map(r=>r.id);rest=M.DECISION_ROUTES.map(r=>r.id).filter(id=>!part.not?.includes(id))}await E.vite.close();
}
const share=s=>s.replace(/\{(ids|others) (\d+)\/(\d+)\}/g,(_,of,k,n)=>(of==='ids'?ids:rest).filter((_,i)=>i%n===k-1).join(','));

/** What a failed test said, in one line: its message, and what it found where the message leaves that out. */
const said=m=>plain(m).split('\n').map(l=>l.trim()).filter(l=>l&&!/^(❯|at |- Expected|\+ Received|[-+]? ?[[\]{}],?$|- (Array )?\[\])/.test(l)).slice(0,6).join(' ').slice(0,600);

/** The browser tests that failed, by the list at the end ("  1) tests/browser/x.spec.ts:10:3 › title"), and what each said: its first
 * error, with what it wanted and got. */
function failedIn(text){
  const ls=plain(text).split('\n'),heads=ls.flatMap((l,i)=>/^\s+\d+\) /.test(l)?[i]:[]);
  return [...new Map(heads.map((at,i)=>{
    const name=ls[at].replace(/^\s+\d+\) (\[[^\]]*\] › )?/,'').replace(/:\d+:\d+ ›/,' ›').replace(/ ─+$/,'').trim();
    const block=ls.slice(at+1,heads[i+1]).map(l=>l.trim()).filter(l=>/^(Error:|Test timeout|Locator|Expected|Received|Timeout|> \d+ \|)/.test(l));
    return [name,[...new Set(block)].slice(0,7).join(' ').slice(0,600)];
  }))];
}
/** All that each failed browser test said (40 lines at the most), beside the result file, with .failures for .txt. */
function keep(text,when=''){
  const ls=plain(text).split('\n'),heads=ls.flatMap((l,i)=>/^\s+\d+\) /.test(l)?[i]:[]);
  if(heads.length)appendFileSync(to.replace(/\.txt$/,'')+'.failures',heads.map((at,i)=>[...when?[`(${when})`]:[],...ls.slice(at,heads[i+1]).filter(l=>l.trim()).slice(0,40),''].join('\n')).join('\n'));
}
/** Those that failed, once more by themselves: twice wrong counts; right this time is a slow machine's, listed as such. */
const alone=()=>new Promise(done=>{
  let text='';
  const p=spawn('bash',['-c','npx playwright test --last-failed'],{env:{...process.env,TMP}}),add=d=>{text+=d};
  p.stdout.on('data',add);p.stderr.on('data',add);p.on('close',()=>{keep(text,'again, alone');done({again:new Map(failedIn(text)),ran:/^\s+\d+ (passed|failed)/m.test(plain(text))})});
});

let n=0;
function run({tool,cmd:written}){
  const c={tool,cmd:written,...KINDS[tool]};
  const k=++n,out=join(TMP,`out${k}`),report=join(TMP,`report${k}.json`),began=Date.now();
  // (The JSON report beside the usual words.)
  const drives=c.tool==='drives'?join(TMP,`drives${k}`):null;
  const cmd=share(c.cmd)+(c.vitest?` --reporter=json --outputFile=${report}`:'')+(c.vitest&&!c.cmd.includes('--config')?` --config ${fileURLToPath(new URL('./vitest.config.mjs',import.meta.url))}`:'');
  return new Promise(done=>{
    let text='';
    const p=spawn('bash',['-c',cmd],{env:{...process.env,TMP,...(c.out?{OUT:out}:{}),...(c.free?{FREE_REPORT:out}:{}),...(drives?{DRIVES:drives}:{})}}),add=d=>{text+=d};
    p.stdout.on('data',add);if(!c.vitest)p.stderr.on('data',add);
    p.on('close',async code=>{
      let found=[],ran='';
      if(c.vitest){
        const suites=existsSync(report)?JSON.parse(readFileSync(report,'utf8')).testResults:[],tests=suites.flatMap(s=>s.assertionResults);
        ran=`${tests.filter(t=>t.status==='passed').length} passed, ${tests.filter(t=>t.status==='failed').length} failed`;
        // (A drive that fails: all that is wrong in it, not only what the test stopped at.)
        const driven=drivesIn(drives),all=t=>driven.filter(d=>t.title.startsWith(testOf(d))).flatMap(wrong).map(l=>l.split(' | ').slice(2).join(', ')).join(' ;; ');
        found=tests.filter(t=>t.status==='failed').map(t=>`${t.title} => ${[said(t.failureMessages?.[0]??''),all(t)].filter(Boolean).join(' ;; ')}`);
        if(driven.length)appendFileSync(to.replace(/\.txt$/,'')+'.drives',driven.map(d=>JSON.stringify(d)+'\n').join(''));
        // (Ended well with no test: an older version, and none of these routes in it yet.)
        if(!tests.length)found.push(code?`NOTHING RAN: ${said(suites[0]?.message??'no report')}`:'NOTHING RAN: none of these is there');
      }else if(c.browser){
        keep(text);
        found=failedIn(text).map(([name,said])=>`${name} => ${said}`);
        ran=(plain(text).match(/^\s+\d+ (passed|failed|flaky|skipped|did not run).*$/gm)??[]).map(l=>l.trim()).join(', ');
        if(found.length&&!process.env.ONCE){
          const {again,ran:did}=await alone();
          if(did)found=found.map(f=>{const name=f.split(' => ')[0];return again.has(name)?`${f} ;; again, alone: ${again.get(name)}`:`SLOW, right when alone: ${f}`});
        }
        if(!ran)found.push(`NOTHING RAN: ${plain(text).trim().split('\n').at(-1)}`);
      }else{
        // (Without what it counts up at the end; one that says nothing else but ends with a 1 has found something.)
        const all=plain(text).split('\n').map(l=>l.trimEnd()).filter(Boolean);
        found=all.filter(l=>!/^(\d+ |\{"|# |[{}]$|\s+'[^']+': \d+,?$)/.test(l));
        if(code===1&&!found.length)found.push(`ended with 1: ${all.at(-1)??''}`);
      }
      if((c.out||c.free)&&existsSync(out)){
        let more=readFileSync(out,'utf8').split('\n').filter(Boolean);
        if(c.free)more=more.map(l=>JSON.parse(l)).flatMap(d=>d.error?[`${d.centre}: ERROR ${d.error.split('\n')[0]}`]:d.faults.map(f=>`${d.centre}: ${JSON.stringify(f)}`));
        found.push(...more.filter(l=>!c.keep||c.keep.test(l)));
      }
      // (A tool that broke off, rather than one that found something: it says so in a stack.)
      if(!c.vitest&&!c.browser&&code>1||/^\s+at .*\(?(file|node):/m.test(text)&&code&&!c.vitest&&!c.browser)found.push(`BROKE OFF (exit ${code}): ${plain(text).split('\n').find(l=>/Error/.test(l))??''}`);
      lines.push(`# ${c.tool}: exit ${code}, ${Math.round((Date.now()-began)/1000)} s${ran?`, ${ran}`:''}`,...found.map(f=>`${c.tool} | ${f}`));
      writeFileSync(to,lines.join('\n')+'\n');
      console.log(lines.findLast(l=>l.startsWith('# ')),`${found.length} lines`);
      done();
    });
  });
}
const queue=async(all,at)=>{const left=[...all];await Promise.all(Array.from({length:at},async()=>{while(left.length)await run(left.shift())}))};
await queue(part.run,part.browser?1:3);
await queue(part.then??[],1);
