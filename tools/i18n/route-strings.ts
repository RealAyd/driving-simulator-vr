/**
 * The route files' text, counted: every distinct English string the Scenarios show from src/decision/routes
 * (titles, where, the examiner's instruction, what each picture says, fault headings, titles and messages, the right
 * decision), with how many times each is used. Run:
 *
 *   npx vite-node tools/i18n/route-strings.ts            # the counts
 *   npx vite-node tools/i18n/route-strings.ts --write    # and src/i18n/routes/strings.json
 */
import {writeFileSync,mkdirSync} from 'node:fs';
import {collectRouteStrings} from '../../src/i18n/routeStrings';

const all=collectRouteStrings();
const kinds=new Map<string,{distinct:number;uses:number;repeated:number;chars:number}>();
for(const s of all){
  const k=kinds.get(s.kind)??{distinct:0,uses:0,repeated:0,chars:0};
  k.distinct++;k.uses+=s.uses;if(s.uses>1)k.repeated++;k.chars+=s.en.length;
  kinds.set(s.kind,k);
}
console.table(Object.fromEntries(kinds));
console.log('distinct',all.length,'used more than once',all.filter(s=>s.uses>1).length);
if(process.argv.includes('--top'))for(const s of all.slice(0,150))console.log(s.uses,s.kind,JSON.stringify(s.en));
if(process.argv.includes('--write')){
  mkdirSync('src/i18n/routes',{recursive:true});
  writeFileSync('src/i18n/routes/strings.json',JSON.stringify(all.map(({en,kind,uses})=>({kind,uses,en})),null,1)+'\n');
}
