// Every check a set must pass before it is ready, run by themselves on sets already in content/sets, and the result kept
// with each (content/sets/results/<id>.json).
//
//   node tools/centres/sets/check.mjs <set ids> [--part 1/3] [--dir <scratch>] [--no-traffic | --drives <build dir>]
//
// --no-traffic: all but the three drives with everyday traffic (most of the time a set takes). Nothing is ready by it, and no
// result is kept: it says what else is wrong first. The checks are the ones every route has (tools/centres/README.md): nothing here is looser. A line the review sheet
// marks "??" fails the set unless REASONS explains it.
import {wrong} from './wrong.mjs';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {mark} from './judge.mjs';

const QUIET=process.argv.includes('--no-traffic'),args=process.argv.slice(2).filter(a=>a!=='--no-traffic'),opt=(k,d)=>{const i=args.indexOf(`--${k}`);return i<0?d:args.splice(i,2)[1]},[part,of]=opt('part','1/1').split('/').map(Number),dir=opt('dir','node_modules/.sets'),DRIVES=opt('drives',null);
/** Whether the builder has driven this very set with everyday traffic, by the same rules (build.mjs --traffic). */
const notes=id=>JSON.parse(fs.readFileSync(`${DRIVES}/${id}.json.keys`,'utf8')),drove=id=>{try{return notes(id).drives===mark(JSON.parse(fs.readFileSync(`content/sets/${id}.json`,'utf8')))}catch{return false}};
/** Made with one scenario at a known junction, no way round having room for two (build.mjs). */
const one=id=>{try{return notes(id).known===1}catch{return false}};
const ids=args.filter((_,i)=>i%of===part-1);fs.mkdirSync(dir,{recursive:true});fs.mkdirSync('content/sets/results',{recursive:true});
const run=(cmd,a,env={})=>{const r=spawnSync(cmd,a,{encoding:'utf8',env:{...process.env,...env},maxBuffer:1<<28});return {ok:r.status===0,text:`${r.stdout}\n${r.stderr}`}};
const test=(file,env)=>run('npx',['vitest','run',`tests/unit/${file}.test.ts`,'--reporter=default'],env),node=(...a)=>run('node',a);

/** A direction is over this long before its question (seconds). */
const HEARD=2;
/** A tool's lines about a set. */
const lines=(text,id)=>text.split('\n').filter(x=>x.startsWith(`${id}/`)||x.startsWith(`${id} `));

/** The tools that take many sets at once, run once for all of them (each start is half a minute, most of what a set used to
 * take), and what each said. A set they say nothing of is well only if the tool got to its end. */
const said=new Map(),all=(tool,...a)=>{const k=[tool,...a].join(' ');if(!said.has(k))said.set(k,node(tool,...a));return said.get(k)},shared=f=>path.join(dir,`${f}-${ids[0]}-${ids.length}`);

/** What the sheet may say of a good set, and why it is right all the same (and of which set, where it is true of that one only). */
const REASONS=[
[/^names "Select Drive": not a road in this scene$/,'the gear, not a road'],
[/^says right, the car goes ahead \(-15°\)$/,'right out of the test centre on to Orion Way, which bends back to the left at once','kettering-2'],
[/^names "Lord's Hill": not a road in this scene$/,"the place: Lord's Hill Centre, and its roundabout",'southampton-maybush-1'],
];

for(const id of ids){
  const at=Date.now(),out={},note=(k,ok,what=[])=>{out[k]=ok?'pass':{fail:what}};
  const tmp=f=>path.join(dir,`${id}-${f}`);for(const f of ['arrivals'])fs.rmSync(tmp(f),{force:true});
  // Against the map.
  {const r=node('tools/centres/check_route.mjs',id,...(one(id)?['--one']:[]));note('check_route',r.ok,wrong(r.text));const s=/likely roads: (\d+)%/.exec(r.text),k=/known junctions: (\d+) of (\d+)/.exec(r.text),l=/: ([\d.]+) km/.exec(r.text);out.km=l?+l[1]:null;out.known_roads=s?+s[1]:null;out.known_junctions=k?+k[1]:null;if(out.known_junctions===1)out.one_known_junction=true;out.scenarios=k?+k[2]:null}
  {const r=all('tools/centres/word_checks.mjs',...ids,'--full'),l=lines(r.text,id);note('word_checks',r.ok&&!l.length&&!r.text.includes(`${id}: no way`)&&/^\d+ routes, /m.test(r.text),l)}
  {const r=all('tools/centres/draft/exits.mjs',...ids),l=lines(r.text,id).filter(x=>/CHECK/.test(x));note('exits',r.ok&&!l.length&&/named exits to look at/.test(r.text),l)}
  {const r=all('tools/centres/first_exits.mjs','--only',ids.join(',')),l=r.text.split('\n').filter(x=>x.startsWith(`${id}/`)).map(x=>x.split('\t')),bad=l.filter(x=>(x[1]==='FIRST')!==(x[2]==='marked first')).map(x=>x.join(' ')),odd=r.text.split('\n').filter(x=>x.startsWith('?')&&(x.includes(`${id}/`)||!ids.some(k=>x.includes(`${k}/`))));note('first_exits',r.ok&&!bad.length&&!odd.length,[...bad,...odd])}
  {const r=all('tools/centres/pull_up_junctions.mjs','--only',ids.join(',')),l=r.text.split('\n').filter(x=>x.startsWith(`${id}/`)).map(x=>x.split('\t')),bad=l.filter(x=>(x[1]==='passes a junction')!==(x[2]==='choice asked')).map(x=>x.join(' ')),n=JSON.parse(fs.readFileSync(`content/sets/${id}.json`,'utf8')).challenges.filter(c=>/^pull(ing)? up/i.test(c.title)).length;
    // (A set may be without one: choose.mjs.)
    note('pull_up_junctions',r.ok&&n<2&&l.length===n&&!bad.length,l.length===n&&n<2?bad:[`${n} pull-ups, ${l.length} looked at`])}
  {const r=all('tools/centres/review_sheet.mjs',...ids,'--out',shared('sheet')),l=fs.existsSync(`${shared('sheet')}/${id}.md`)?fs.readFileSync(`${shared('sheet')}/${id}.md`,'utf8').split('\n').filter(x=>x.startsWith('?? ')).map(x=>x.slice(3)):['no sheet'];
    const left=l.filter(x=>!REASONS.some(([re,,only])=>re.test(x)&&(!only||only===id)));note('review_sheet',r.ok&&!left.length,left);if(l.length>left.length)out.explained=l.filter(x=>!left.includes(x)).map(x=>`${x} (${REASONS.find(([re,,only])=>re.test(x)&&(!only||only===id))[1]})`)}
  {const r=all('tools/centres/sets/kerb.mjs',...ids),l=r.text.split('\n').filter(x=>x.startsWith(`${id}:`));note('kerbClear',l.length===1&&l[0]===`${id}: 0 parked cars in the way`,l.length?l:['not looked at'])}
  for(const [k,f,e] of [['vehicleWays','vehicleWays','WAYS'],['solidWays','solidWays','SOLID']]){const r=test(f,{[e]:id});note(k,r.ok,wrong(r.text))}
  {const r=test('arrivals',{ARRIVALS:id,OUT:tmp('arrivals')}),p=run('python3',['-I','tools/centres/arrivals.py',tmp('arrivals'),'--all']),l=p.text.split('\n').filter(x=>/^ {2,}[\d.-]+ /.test(x)).map(x=>x.trim());note('arrivals',r.ok&&p.ok&&!l.length,l);
    // (Who each question is about is in the picture the app shows of it, clear of the panel, on a phone and a computer.)
    const seen=fs.existsSync(tmp('arrivals'))?fs.readFileSync(tmp('arrivals'),'utf8').trim().split('\n').map(x=>JSON.parse(x)):[],out_=f=>seen.filter(f).flatMap(q=>Object.entries(q.picture??{}).filter(([,v])=>!v.now).map(([screen])=>`${q.challenge}/${q.stage}: not in the picture on a ${screen}`)),lost=out_(q=>q.safe!=='go'),gone=out_(q=>q.safe==='go');
    // (Asked to go, whoever it was about has gone by, and on the published routes too is sometimes out of it: kept to look at.)
    note('in_picture',seen.length>0&&!lost.length,lost);if(gone.length)out.gone_from_picture=gone}
  {const r=all('tools/centres/car_line.mjs',...ids),l=r.text.split('\n').filter(x=>x.startsWith(`${id} `)).map(x=>x.slice(id.length+1));note('car_line',r.ok&&!l.length&&/^\d+ routes, /m.test(r.text),l)}
  // Where the car stands: its front behind the line it is at, or, turning right off a road, level with the side road; never on a crossing.
  {const r=all('tools/centres/stops.mjs',...ids,'--list'),l=r.text.split('\n').filter(x=>[' ',':','/'].some(c=>x.startsWith(id+c)));note('stops',r.ok&&!l.length,l)}
  // What only a reader used to find: words that do not fit who and what is there as the question comes, or name what is behind
  // the car; a wait over the middle of the road; people crossing aslant; no give way line where the car gives way; and a
  // direction still being said, or only just said, as its question comes (following the road or moving off is nothing to get ready for).
  {const r=all('tools/centres/word_facts.mjs',...ids,'--out',shared('facts'),'--again'),q=all('tools/centres/word_reads.mjs',shared('facts'),...ids),l=lines(q.text,id);note('word_reads',r.ok&&q.ok&&!l.length&&fs.existsSync(`${shared('facts')}/${id}.json`)&&/^\d+ routes, /m.test(q.text),l)}
  // Nobody on foot steps out where nobody would, or walks to a crossing that is not there.
  {const r=all('tools/centres/foot_spots.mjs',...ids,'--odd'),l=lines(r.text.replaceAll('\t',' '),id);note('foot_spots',r.ok&&!l.length&&/^\d+ on foot: /m.test(r.text),l)}
  for(const k of ['passed_names','over_at_line','crossing_way','stand_clear']){const r=all(`tools/centres/${k}.mjs`,...ids),l=lines(r.text,id);note(k,r.ok&&!l.length,l)}
  // No turn the map bans for cars.
  {const r=all('tools/centres/banned_turns.mjs',...ids),l=r.text.split('\n').filter(x=>x.startsWith(`${id}: `)).map(x=>x.slice(id.length+2));
    // (Not by how it ended: that is for all the sets together, and a good one was refused for the other's.)
    note('banned_turns',!l.length&&/^\d+ sets, /m.test(r.text),l)}
  {const r=all('tools/centres/sets/fair.mjs',...ids),l=lines(r.text,id);note('fair',!l.length&&/^\d+ sets, /m.test(r.text),l)}
  {const r=all('tools/centres/give_way.mjs',...ids),l=r.text.split('\n').filter(x=>x.startsWith(`app ${id}/`));note('give_way',!l.length&&/ in the app$/m.test(r.text),l)}
  {const r=all('tools/centres/said_late.mjs',...ids,'--out',shared('late'),'--again','--under',String(HEARD)),l=lines(r.text,id).filter(x=>!/"(?:Follow the road|Move off|Drive on)/.test(x));note('said_late',r.ok&&!l.length&&fs.existsSync(`${shared('late')}/${id}.json`),l)}
  // Driven.
  {const r=test('decisionDrive.alone',{ALONE:id});note('alone',r.ok,wrong(r.text))}
  // (Not driven by the builder on this code: driven here as it does, which ends at the first thing wrong; and not at all where a check that takes seconds has failed.)
  // (Where the learner only rides along for minutes: a warning, waits.mjs.)
  const longIn=t=>{const l=t.split('\n').filter(x=>x.startsWith('LONG ')).map(x=>x.slice(5));if(l.length)out.long_waits=l};
  if(!QUIET&&Object.values(out).some(v=>v?.fail))out.not_driven=true;
  else if(QUIET||DRIVES&&drove(id)){if(!QUIET){note('drives',true);longIn(node('--max-old-space-size=2500','tools/centres/sets/drives.mjs',`content/sets/${id}.json`,'--how','plain').text)}}
  else{const r=node('--max-old-space-size=2500','tools/centres/sets/drives.mjs',`content/sets/${id}.json`),l=r.text.split('\n').filter(x=>x.startsWith('WRONG ')).map(x=>x.slice(6));note('drives',r.ok&&!l.length,l.length?l:wrong(r.text));longIn(r.text);fs.writeFileSync(tmp('drives.txt'),r.text)}
  {const r=run('npx',['vitest','run','tests/unit/decisionDrive.centre.test.ts','--reporter=default','-t','as authored|drives the right answers'],{ROUTES:id});note('drive without traffic',r.ok&&/3 passed/.test(r.text),wrong(r.text))}
  const checks=Object.entries(out).filter(([,v])=>v==='pass'||v?.fail),ready=checks.every(([,v])=>v==='pass');
  if(!QUIET)fs.writeFileSync(`content/sets/results/${id}.json`,JSON.stringify({id,ready,...out,minutes:+((Date.now()-at)/60000).toFixed(1)},null,1)+'\n');
  console.log(`${id}: ${ready?QUIET?'nothing wrong without traffic':'READY':`not ready: ${checks.filter(([,v])=>v!=='pass').map(([k,v])=>`${k}: ${v.fail.slice(0,2).join(' | ').slice(0,300)}`).join('; ')}`} (${((Date.now()-at)/60000).toFixed(1)} min)${out.long_waits?`; warning, long waits: ${out.long_waits.join('; ')}`:''}`);
}
