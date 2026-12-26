// What a final pass found that an earlier one had not: node tools/final-pass/report.mjs <results> <the parts, as JSON> [<earlier results>]
// Results: a folder of <part>.txt, as run.mjs writes them. Exit 1 if there is anything new, or a part is missing or broke off.
import {existsSync,readFileSync,readdirSync} from 'node:fs';

const [,,dir,list,before]=process.argv,wanted=JSON.parse(list).map(p=>p.name);
const read=d=>readdirSync(d).filter(f=>f.endsWith('.txt')).flatMap(f=>readFileSync(`${d}/${f}`,'utf8').split('\n').filter(Boolean));
/** The same find again: a test by its name (what it measured is never quite the same), the rest word for word. */
const key=l=>l.replace(/ => .*/,'');
const missing=wanted.filter(n=>!existsSync(`${dir}/${n}.txt`)),now=read(dir),was=new Set(before?read(before).map(key):[]);
const found=now.filter(l=>!l.startsWith('# ')),fresh=[...new Set(found.filter(l=>!was.has(key(l))||/\| (NOTHING RAN|BROKE OFF)/.test(l)))];
const tools=new Map();
for(const l of found){const t=l.split(' | ')[0],c=tools.get(t)??{all:0,fresh:0};c.all++;tools.set(t,c)}
for(const l of fresh)tools.get(l.split(' | ')[0]).fresh++;
const gone=new Set([...was].filter(k=>!k.startsWith('# ')&&!now.some(l=>key(l)===k))).size;

console.log(missing.length||fresh.length?`${fresh.length} new, ${missing.length} parts missing${before?`; ${gone} of the earlier ones gone`:''}\n`:`Nothing new, and every part ran${before?`; ${gone} of the earlier ones gone`:''}.\n`);
if(missing.length)console.log(`Missing: ${missing.join(', ')}\n`);
if(tools.size)console.log(['| Check | New | In all |','|---|---|---|',...[...tools].sort().map(([t,c])=>`| ${t} | ${c.fresh} | ${c.all} |`),''].join('\n'));
if(fresh.length)console.log(['```',...fresh.sort(),'```'].join('\n'));
process.exit(missing.length||fresh.length?1:0);
