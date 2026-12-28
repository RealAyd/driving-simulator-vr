// The last round of a version: every set named, driven once in pattern 4, once in 14 and once with Skip ahead, in the order of the list.
// final-pass.txt: `others round`, `routes <every set on offer, those to be known first in front>`, `checks <how many of them go first>[,<how many last>]`.
// The parts of those in front come first, and each part is about as long as the next (by the length of the sets' ways).
import {readFileSync,readdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {vitest} from './parts.mjs';

/** What is driven: the test's name, and how long it takes for a way of m metres, in seconds with three side by side (measured on GitHub, 28 December). */
export const WAYS={
  p4:{test:'pattern 4\\)',takes:m=>.324*(101+.143*m)},p14:{test:'pattern 14\\)',takes:m=>.298*(110+.141*m)},skip:{test:'with Skip ahead',takes:m=>.304*(301+.019*m)}
};
const LONG=700;
/** Each set's way as written, in metres, from the files the app fetches. */
export function lengths(dir='public/routes'){
  const out=new Map(),apart=([a,b],[c,d])=>Math.hypot(a-c,b-d);
  for(const f of readdirSync(dir).filter(f=>f.endsWith('.json.gz')))for(const s of JSON.parse(gunzipSync(readFileSync(`${dir}/${f}`))).sets??[]){
    const way=[s.start,...s.through];
    out.set(s.id,way.slice(1).reduce((n,p,i)=>n+apart(way[i],p),0));
  }
  return out;
}
/** The parts, each drive in one of them, as `way set` for run.mjs to make a command of. */
export function round(ids,first,last,long){
  const twice=ids.filter((id,i)=>ids.indexOf(id)!==i),none=ids.filter(id=>!long.has(id));
  if(twice.length||none.length)throw new Error(`named twice: ${twice.join()}; no such set: ${none.join()}`);
  const wave=(some,name)=>{
    const drives=some.flatMap(id=>Object.entries(WAYS).map(([way,w])=>({id,way,s:w.takes(long.get(id))}))).sort((a,b)=>b.s-a.s);
    const parts=Array.from({length:Math.ceil(drives.reduce((n,d)=>n+d.s,0)/3/LONG)},(_,k)=>({name:`round-${name}-${k+1}`,s:0,drives:[]}));
    for(const d of drives){const p=parts.reduce((a,b)=>b.s<a.s?b:a);p.drives.push(d);p.s+=d.s}
    return parts;
  };
  // (A command for each drive, the longest first: three at once end nearly together.)
  const end=ids.length-last;
  return [...wave(ids.slice(0,first),'first'),...wave(ids.slice(first,end),'rest'),...wave(ids.slice(end),'last')].map(p=>({name:p.name,browser:false,run:p.drives.map(d=>`${d.way} ${d.id}`),minutes:Math.round(p.s/180)}));
}
/** `coming` for the others: at every question whose answer is to go, who of its own road users is near (coming.test.ts); without traffic first,
 * then with Skip ahead, then in the app's own traffic. */
export function coming(ids,long){
  const none=ids.filter(id=>!long.has(id));if(none.length)throw new Error(`no such set: ${none.join()}`);
  const takes={none:()=>25,skip:WAYS.skip.takes,own:WAYS.p4.takes};
  return Object.keys(takes).flatMap(way=>{
    const drives=ids.map(id=>({id,s:takes[way](long.get(id))})).sort((a,b)=>b.s-a.s),parts=Array.from({length:Math.ceil(drives.reduce((n,d)=>n+d.s,0)/3/600)},(_,k)=>({name:`coming-${way}-${k+1}`,browser:false,s:0,run:[]}));
    for(const d of drives){const p=parts.reduce((a,b)=>b.s<a.s?b:a);p.s+=d.s;p.run.push(d.id)}
    const many=way==='none'?12:1;
    return parts.map(p=>({name:p.name,browser:false,run:Array.from({length:Math.ceil(p.run.length/many)},(_,k)=>`coming-${way} ${p.run.slice(many*k,many*k+many).join(',')}`),minutes:Math.round(p.s/180)}));
  });
}
const near=(way,ids)=>({tool:'coming',cmd:`cp "$RUNNER_TEMP/final-pass/coming.test.ts" tests/unit/zz-coming.test.ts && COMING='${way} ${ids}' npx vitest run --reporter=default --config "$RUNNER_TEMP/final-pass/coming.config.mjs" tests/unit/zz-coming.test.ts 2>&1 | sed 's/\\x1b\\[[0-9;]*m//g' | grep -E '^(COMING|DROVE)|FAIL|Error'`});
/** The command of one line of a part. */
export const commandOf=line=>{const [way,ids]=line.split(' ');if(way.startsWith('coming-'))return near(way.slice(7),ids);return {tool:'drives',cmd:`ROUTES=${ids} ${vitest('unit/decisionDrive.centre')} -t '${WAYS[way].test}'`}};
/** Every drive wanted against those written down: for each way how many, and which did not come. */
export function counted(parts,drives){
  const lines=parts.filter(p=>p.name.startsWith('round-')).flatMap(p=>p.run),wayOf=d=>d.skip?'skip':`p${d.seed}`,did=new Set(drives.filter(d=>d.traffic).map(d=>`${wayOf(d)} ${d.id}`));
  return Object.keys(WAYS).map(way=>{
    const wanted=lines.filter(l=>l.startsWith(`${way} `)).flatMap(l=>l.split(' ')[1].split(',')),not=wanted.filter(id=>!did.has(`${way} ${id}`));
    return {way,wanted:wanted.length,driven:wanted.length-not.length,not};
  });
}
