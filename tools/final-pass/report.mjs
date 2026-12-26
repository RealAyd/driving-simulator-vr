// What a final pass found, in lists: new, there before, on the live version too.
//   node tools/final-pass/report.mjs <results> <the parts, as JSON> [<results of the version before> [<results of the live one>]]
// Results: a folder of <part>.txt, as run.mjs writes them; those of the older versions are of what doubt.mjs asked again.
// Exit 1 if there is anything new or not compared, or a part is missing or broke off.
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {drivesIn,wrong} from './lines.mjs';

const read=d=>d&&existsSync(d)?readdirSync(d).filter(f=>f.endsWith('.txt')).flatMap(f=>readFileSync(`${d}/${f}`,'utf8').split('\n').filter(Boolean)):[];
const BROKEN=/ \| (NOTHING RAN|BROKE OFF)/,isFind=l=>!l.startsWith('# ')&&!/ \| # /.test(l);
export const finds=d=>[...new Set(read(d).filter(isFind))];
/** The same find again: a test by its name (what it measured is never quite the same), the rest word for word. */
export const keyOf=l=>l.replace(/ => .*/,'');

export function sorted(now,before,live){
  const was=(lines,l)=>{const t=l.split(' | ')[0];return lines.some(x=>x.startsWith(`# ${t}:`))?lines.some(x=>keyOf(x)===keyOf(l)):null};
  const lists={broken:[],slow:[],unasked:[],fresh:[],before:[],live:[]};
  for(const l of now){
    if(BROKEN.test(l)){lists.broken.push(l);continue}
    if(/ \| SLOW, /.test(l)){lists.slow.push(l);continue}
    const b=was(before,l);
    lists[b===null?'unasked':!b?'fresh':was(live,l)?'live':'before'].push(l);
  }
  return lists;
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
  const [,,dir,list,before,live]=process.argv,missing=JSON.parse(list).map(p=>p.name).filter(n=>!existsSync(`${dir}/${n}.txt`));
  const now=finds(dir),old=read(before),lists=sorted(now,old,read(live)),again=[...old,...read(live)].filter(l=>BROKEN.test(l)),block=(title,ls)=>ls.length?[`## ${title}: ${ls.length}`,'','```',...ls.sort(),'```',''].join('\n'):'';
  const tools=[...new Set(now.map(l=>l.split(' | ')[0]))].sort(),n=(k,t)=>lists[k].filter(l=>l.startsWith(`${t} | `)).length;
  console.log([missing.length?`MISSING, ${missing.length} parts: ${missing.join(', ')}\n`:'Every part ran.\n',
    tools.length?['| Check | New | Before, not live | Live too | Not compared | Broke off |','|---|---|---|---|---|---|',...tools.map(t=>`| ${t} | ${['fresh','before','live','unasked','broken'].map(k=>n(k,t)).join(' | ')} |`),''].join('\n'):'Nothing found.',
    block('Broke off, or nothing ran',lists.broken),block('New',lists.fresh),block('Everything wrong in the drives: set | pattern | second | who | where | check',drivesIn(dir).flatMap(wrong)),block('Not compared with an older version',lists.unasked),
    block('There before, and not on the live version, or it has no such check',lists.before),block('On the live version too',lists.live),block('Failed on a busy machine and right by themselves',lists.slow),block('Older versions that could not be asked',again)].filter(Boolean).join('\n'));
  process.exit(missing.length||lists.broken.length||lists.fresh.length||lists.unasked.length?1:0);
}
