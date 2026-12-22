/**
 * Checks a language's catalogue against the English: npx vite-node tools/i18n/check.ts hi
 * (missing and stale sentences, placeholders, dashes, the wrong script). Prints what is wrong; exits 1 if anything is.
 */
import {checkCatalogue} from '../../src/i18n/check';
import {SOURCES} from '../../src/i18n/sources';

const lang=process.argv[2]??'';
const load=async(name:string)=>(await import(`../../src/i18n/${lang}/${name}.ts`)).default as Record<string,string>;
const parts=Object.fromEntries(await Promise.all(Object.keys(SOURCES).map(async p=>[p,await load(p)])));
const problems=checkCatalogue(lang,{ui:await load('ui'),parts});
const only=process.argv[3];
const shown=only?problems.filter(p=>p.startsWith(only)):problems;
for(const p of shown.slice(0,400))console.log(p);
console.log(`${shown.length} problem${shown.length===1?'':'s'}${only?` in ${only}`:''} (${problems.length} in all)`);
process.exit(shown.length?1:0);
