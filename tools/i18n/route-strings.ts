/**
 * The route files' text, counted: every distinct English string the Scenarios show from src/decision/routes
 * (titles, where, the examiner's instruction, what each picture says, fault headings, titles and messages, the right
 * decision), with how many times each is used. Run:
 *
 *   npx vite-node tools/i18n/route-strings.ts            # the counts
 *   npx vite-node tools/i18n/route-strings.ts --write    # and tools/i18n/english/route-strings.json (not committed)
 */
import {writeFileSync,mkdirSync} from 'node:fs';
import {collectRouteStrings,routeKey} from '../../src/i18n/routeStrings';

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
  // {key: {en, kind, uses}}: what a translator (or a translation run) fills in as src/i18n/<lang>/routes.generated.json,
  // {key: translation}, read by `tx` through the catalogue's `routes`. Not kept in the repository: it is this tool's output.
  mkdirSync('tools/i18n/english',{recursive:true});
  writeFileSync('tools/i18n/english/route-strings.json',JSON.stringify(Object.fromEntries(all.map(({en,kind,uses})=>[routeKey(en),{kind,uses,en}])),null,1)+'\n');
}
