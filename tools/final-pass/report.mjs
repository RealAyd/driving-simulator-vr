// What a final pass found, in lists: new, there before, on the live version too.
//   node tools/final-pass/report.mjs <results> <the parts, as JSON> [<results of the version before> [<results of the live one>]]
// Results: a folder of <part>.txt, as run.mjs writes them; those of the older versions are of what doubt.mjs asked again.
// Exit 1 if there is anything new or not compared, or a part is missing or broke off.
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {drivesIn,wrong} from './lines.mjs';
import {counted} from './round.mjs';

const read=d=>d&&existsSync(d)?readdirSync(d).filter(f=>f.endsWith('.txt')).flatMap(f=>readFileSync(`${d}/${f}`,'utf8').split('\n').filter(Boolean)):[];
const BROKEN=/ \| (NOTHING RAN|BROKE OFF)/,isFind=l=>!l.startsWith('# ')&&!/ \| # /.test(l);
export const finds=d=>[...new Set(read(d).filter(isFind))];
/** The same find again: a test by its name (what it measured is never quite the same), the rest word for word. */
export const keyOf=l=>l.replace(/ => .*/,'');

/** What is wrong in a line, without the figures, the places and whichever everyday car it is. */
const kinds=l=>{
  if(!/^(drives|freeDriveAll) \|/.test(l))return [l.replace(/-?\d+(\.\d+)?/g,'#')];
  if(l.startsWith('freeD'))return [/"what":"([^"]*)"/.exec(l)?.[1]??l];
  const parts=l.split(' ;; ').slice(1);
  return parts.length?parts.map(p=>p.replace(/(everyday traffic touches|stands).*/,'$1').replace(/\(-?[\d.]+, -?[\d.]+\)/g,'').replace(/(car|bus|cycle|motorbike|van)? ?traffic-\d+/g,'someone').replace(/-?\d+(\.\d+)?/g,'#')):[l.replace(/.* => /,'').replace(/-?\d+(\.\d+)?/g,'#')];
};
const whose=l=>l.startsWith('freeD')?l.split(': ')[0]:/^drives|^browser/.test(l)?keyOf(l):'';
let before_=null;
/** Found in the same way on the version last checked: its finds are in known.txt.gz beside this. */
export function known(l){
  if(process.env.ROUND)return false;
  if(!before_){
    const f=fileURLToPath(new URL('./known.txt.gz',import.meta.url));before_=new Set();
    if(existsSync(f))for(const k of gunzipSync(readFileSync(f)).toString().split('\n').filter(Boolean))for(const x of kinds(k))before_.add(`${whose(k)}|${x}`);
  }
  return kinds(l).every(x=>before_.has(`${whose(l)}|${x}`));
}

export function sorted(now,before,live){
  const was=(lines,l)=>{const t=l.split(' | ')[0];return lines.some(x=>x.startsWith(`# ${t}:`))?lines.some(x=>keyOf(x)===keyOf(l)):null};
  const lists={broken:[],slow:[],known:[],unasked:[],fresh:[],before:[],live:[]};
  for(const l of now){
    if(BROKEN.test(l)){lists.broken.push(l);continue}
    if(/ \| SLOW, /.test(l)){lists.slow.push(l);continue}
    if(known(l)){lists.known.push(l);continue}
    const b=was(before,l);
    lists[b===null?'unasked':!b?'fresh':was(live,l)?'live':'before'].push(l);
  }
  return lists;
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
  const [,,dir,list,before,live]=process.argv,parts=JSON.parse(list);
  // (A last round: what was wrong before is listed too, and every drive is counted.)
  if(parts.some(p=>p.name.startsWith('round-')))process.env.ROUND='1';
  const count=process.env.ROUND?counted(parts,drivesIn(dir)):[],short=count.filter(c=>c.not.length),missing=parts.map(p=>p.name).filter(n=>!existsSync(`${dir}/${n}.txt`));
  const now=finds(dir),old=read(before),lists=sorted(now,old,read(live)),again=[...old,...read(live)].filter(l=>BROKEN.test(l)),block=(title,ls)=>ls.length?[`## ${title}: ${ls.length}`,'','```',...ls.sort(),'```',''].join('\n'):'';
  const tools=[...new Set(now.map(l=>l.split(' | ')[0]))].sort(),n=(k,t)=>lists[k].filter(l=>l.startsWith(`${t} | `)).length;
  console.log([...count.map(c=>`${c.way}: ${c.driven} of ${c.wanted} driven, not driven ${c.not.length}${c.not.length?`: ${c.not.join(', ')}`:''}\n`),missing.length?`MISSING, ${missing.length} parts: ${missing.join(', ')}\n`:'Every part ran.\n',
    tools.length?['| Check | New | Before, not live | Live too | Not compared | Broke off |','|---|---|---|---|---|---|',...tools.map(t=>`| ${t} | ${['fresh','before','live','unasked','broken'].map(k=>n(k,t)).join(' | ')} |`),''].join('\n'):'Nothing found.',
    block('Broke off, or nothing ran',lists.broken),block('New',lists.fresh),block('Everything wrong in the drives: set | pattern | second | who | where | check',drivesIn(dir).flatMap(wrong)),block('Not compared with an older version',lists.unasked),
    block('There before, and not on the live version, or it has no such check',lists.before),block('On the live version too',lists.live),block('Found in the same way on the version last checked',lists.known),block('Failed on a busy machine and right by themselves',lists.slow),block('Older versions that could not be asked',again)].filter(Boolean).join('\n'));
  process.exit(short.length||missing.length||lists.broken.length||lists.fresh.length||lists.unasked.length?1:0);
}
