// Every check a set must pass before it is ready, run by themselves on sets already in content/sets, and the result kept
// with each (content/sets/results/<id>.json).
//
//   node tools/centres/sets/check.mjs <set ids> [--part 1/3] [--dir <scratch>] [--no-traffic]
//
// --no-traffic: all but the three drives with everyday traffic (most of the time a set takes). Nothing is ready by it, and no
// result is kept: it says what else is wrong first. The checks are the ones every route has (tools/centres/README.md): nothing here is looser. A line the review sheet
// marks "??" fails the set unless REASONS explains it.
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import path from 'node:path';

const QUIET=process.argv.includes('--no-traffic'),args=process.argv.slice(2).filter(a=>a!=='--no-traffic'),opt=(k,d)=>{const i=args.indexOf(`--${k}`);return i<0?d:args.splice(i,2)[1]},[part,of]=opt('part','1/1').split('/').map(Number),dir=opt('dir','node_modules/.sets');
const ids=args.filter((_,i)=>i%of===part-1);fs.mkdirSync(dir,{recursive:true});fs.mkdirSync('content/sets/results',{recursive:true});
const run=(cmd,a,env={})=>{const r=spawnSync(cmd,a,{encoding:'utf8',env:{...process.env,...env},maxBuffer:1<<28});return {ok:r.status===0,text:`${r.stdout}\n${r.stderr}`}};
const test=(file,env)=>run('npx',['vitest','run',`tests/unit/${file}.test.ts`,'--reporter=default'],env),node=(...a)=>run('node',a);
const wrong=t=>[...new Set(t.split('\n').filter(l=>/AssertionError|^\s+[-+]\s|×|NOT MET|Error:/.test(l)).map(l=>l.trim()))].slice(0,14);

/** What the sheet may say of a good set, and why it is right all the same. */
const REASONS=[
[/^names "Select Drive": not a road in this scene$/,'the gear, not a road'],
];

for(const id of ids){
  const at=Date.now(),out={},note=(k,ok,what=[])=>{out[k]=ok?'pass':{fail:what}};
  const tmp=f=>path.join(dir,`${id}-${f}`);for(const f of ['arrivals'])fs.rmSync(tmp(f),{force:true});
  // Against the map.
  {const r=node('tools/centres/check_route.mjs',id);note('check_route',r.ok,wrong(r.text));const s=/likely roads: (\d+)%/.exec(r.text),k=/known junctions: (\d+) of (\d+)/.exec(r.text),l=/: ([\d.]+) km/.exec(r.text);out.km=l?+l[1]:null;out.known_roads=s?+s[1]:null;out.known_junctions=k?+k[1]:null;out.scenarios=k?+k[2]:null}
  {const r=node('tools/centres/word_checks.mjs',id,'--full'),l=r.text.split('\n').filter(x=>x.startsWith(`${id} `));note('word_checks',r.ok&&!l.length&&/1 routes, 0 to look at/.test(r.text),l)}
  {const r=node('tools/centres/draft/exits.mjs',id),l=r.text.split('\n').filter(x=>/CHECK/.test(x));note('exits',r.ok&&!l.length,l)}
  {const r=node('tools/centres/first_exits.mjs','--only',id),l=r.text.split('\n').filter(x=>x.startsWith(`${id}/`)).map(x=>x.split('\t')),bad=l.filter(x=>(x[1]==='FIRST')!==(x[2]==='marked first')).map(x=>x.join(' '));note('first_exits',r.ok&&!bad.length&&!/^\?/m.test(r.text),[...bad,...r.text.split('\n').filter(x=>x.startsWith('?'))])}
  {const r=node('tools/centres/pull_up_junctions.mjs','--only',id),l=r.text.split('\n').filter(x=>x.startsWith(`${id}/`)).map(x=>x.split('\t')),bad=l.filter(x=>(x[1]==='passes a junction')!==(x[2]==='choice asked')).map(x=>x.join(' '));note('pull_up_junctions',r.ok&&l.length===1&&!bad.length,l.length===1?bad:[`${l.length} pull-ups`])}
  {const r=node('tools/centres/review_sheet.mjs',id,'--out',tmp('sheet')),l=fs.existsSync(`${tmp('sheet')}/${id}.md`)?fs.readFileSync(`${tmp('sheet')}/${id}.md`,'utf8').split('\n').filter(x=>x.startsWith('?? ')).map(x=>x.slice(3)):['no sheet'];
    const left=l.filter(x=>!REASONS.some(([re])=>re.test(x)));note('review_sheet',r.ok&&!left.length,left);if(l.length>left.length)out.explained=l.filter(x=>!left.includes(x)).map(x=>`${x} (${REASONS.find(([re])=>re.test(x))[1]})`)}
  {const r=node('tools/centres/sets/kerb.mjs',id);note('kerbClear',r.ok,r.text.split('\n').filter(x=>x.startsWith(`${id}:`)))}
  for(const [k,f,e] of [['vehicleWays','vehicleWays','WAYS'],['solidWays','solidWays','SOLID']]){const r=test(f,{[e]:id});note(k,r.ok,wrong(r.text))}
  {const r=test('arrivals',{ARRIVALS:id,OUT:tmp('arrivals')}),p=run('python3',['-I','tools/centres/arrivals.py',tmp('arrivals'),'--all']),l=p.text.split('\n').filter(x=>/^ {2,}[\d.-]+ /.test(x)).map(x=>x.trim());note('arrivals',r.ok&&p.ok&&!l.length,l);
    // (Who each question is about is in the picture the app shows of it, clear of the panel, on a phone and a computer.)
    const seen=fs.existsSync(tmp('arrivals'))?fs.readFileSync(tmp('arrivals'),'utf8').trim().split('\n').map(x=>JSON.parse(x)):[],out_=f=>seen.filter(f).flatMap(q=>Object.entries(q.picture??{}).filter(([,v])=>!v.now).map(([screen])=>`${q.challenge}/${q.stage}: not in the picture on a ${screen}`)),lost=out_(q=>q.safe!=='go'),gone=out_(q=>q.safe==='go');
    // (Asked to go, whoever it was about has gone by, and on the published routes too is sometimes out of it: kept to look at.)
    note('in_picture',seen.length>0&&!lost.length,lost);if(gone.length)out.gone_from_picture=gone}
  {const r=node('tools/centres/car_line.mjs',id),l=r.text.split('\n').filter(x=>x.startsWith(`${id} `)).map(x=>x.slice(id.length+1));note('car_line',r.ok&&!l.length&&/1 routes, 0 with something/.test(r.text),l)}
  // Where the car stands: its front behind the line it is at, or, turning right off a road, level with the side road; never on a crossing.
  {const r=node('tools/centres/stops.mjs',id,'--list'),l=r.text.split('\n').filter(x=>x.startsWith(id));note('stops',r.ok&&!l.length,l)}
  // Driven.
  {const r=test('decisionDrive.alone',{ALONE:id});note('alone',r.ok,wrong(r.text))}
  if(QUIET){const r=run('npx',['vitest','run','tests/unit/decisionDrive.centre.test.ts','--reporter=default','-t','as authored|drives the right answers'],{ROUTES:id});note('drive without traffic',r.ok&&/3 passed/.test(r.text),wrong(r.text))}
  else{const r=test('decisionDrive.centre',{ROUTES:id});note('drives',r.ok&&/6 passed/.test(r.text),wrong(r.text));fs.writeFileSync(tmp('drives.txt'),r.text)}
  const checks=Object.entries(out).filter(([,v])=>v==='pass'||v?.fail),ready=checks.every(([,v])=>v==='pass');
  if(!QUIET)fs.writeFileSync(`content/sets/results/${id}.json`,JSON.stringify({id,ready,...out,minutes:+((Date.now()-at)/60000).toFixed(1)},null,1)+'\n');
  console.log(`${id}: ${ready?QUIET?'nothing wrong without traffic':'READY':`not ready: ${checks.filter(([,v])=>v!=='pass').map(([k,v])=>`${k}: ${v.fail.slice(0,2).join(' | ').slice(0,300)}`).join('; ')}`} (${((Date.now()-at)/60000).toFixed(1)} min)`);
}
