/**
 * The English teaching text to translate, by part, as JSON (the lists the catalogues are written against):
 *
 *   npx vite-node tools/i18n/sources.ts <dir>     # writes <dir>/<part>.json, and prints the counts
 */
import {mkdirSync,writeFileSync} from 'node:fs';
import {SOURCES} from '../../src/i18n/sources';

const dir=process.argv[2];
let total=0,words=0;
for(const [part,source] of Object.entries(SOURCES)){
  const list=source.list();
  const w=list.join(' ').split(/\s+/).length;
  total+=list.length;words+=w;
  console.log(part.padEnd(10),String(list.length).padStart(5),'strings',String(w).padStart(6),'words');
  if(dir){mkdirSync(dir,{recursive:true});writeFileSync(`${dir}/${part}.json`,JSON.stringify(list,null,1)+'\n')}
}
console.log('total'.padEnd(10),String(total).padStart(5),'strings',String(words).padStart(6),'words');
