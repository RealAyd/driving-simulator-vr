// A quick check of one part of one language against its English list (no build needed):
//   node tools/i18n/keys.mjs hi tour
// Missing and extra sentences, placeholders, dashes. The full check is tools/i18n/check.ts.
import {readFileSync} from 'node:fs';
const [lang,part]=process.argv.slice(2);
const english=JSON.parse(readFileSync(new URL(`./english/${part}.json`,import.meta.url),'utf8'));
const src=readFileSync(new URL(`../../src/i18n/${lang}/${part}.ts`,import.meta.url),'utf8');
const body=src.slice(src.indexOf('={')+1,src.lastIndexOf('}')+1);
const have=(0,eval)(`(${body})`);
const holes=s=>[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort().join();
let bad=0;const say=m=>{bad++;console.log(m)};
for(const e of english)if(!(e in have))say(`missing: ${JSON.stringify(e)}`);
for(const [e,v] of Object.entries(have)){
  if(!english.includes(e)){say(`not in the English list (retype the key exactly): ${JSON.stringify(e)}`);continue}
  if(typeof v!=='string'||!v.trim())say(`empty: ${JSON.stringify(e)}`);
  else{
    if(holes(e)!==holes(v))say(`placeholders differ: ${JSON.stringify(e)}`);
    if(/\u2014/.test(v)||(/\u2013/.test(v)&&!/\u2013/.test(e)))say(`dash: ${JSON.stringify(e)}`);
    if(v!==v.trim())say(`space at the start or end: ${JSON.stringify(e)}`);
  }
}
console.log(`${lang}/${part}: ${Object.keys(have).length} of ${english.length}, ${bad} problem${bad===1?'':'s'}`);
process.exit(bad?1:0);
