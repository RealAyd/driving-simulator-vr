import {EN} from './en';
import type {Catalogue} from './index';
import {SOURCES,knownSources,type Part} from './sources';

/** What is wrong with a language's catalogue (empty: nothing). Used by the unit test and tools/i18n/check.ts. */
export interface Parts{ui:Readonly<Record<string,string>>;parts:Readonly<Record<Part,Readonly<Record<string,string>>>>}

const holes=(s:string)=>[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]!).sort().join();
/** Letters of another script than the language's own (Latin is always allowed: road terms stay English; the danda
 * "।" that ends a Punjabi sentence sits in the Devanagari block and is Punjabi's too). */
const SCRIPT:Record<string,RegExp>={hi:/[\u0900-\u097F]/,ur:/[\u0600-\u06FF]/,pa:/[\u0A00-\u0A7F]/,fr:/[a-z]/i};
const OTHER:Record<string,RegExp>={hi:/[\u0600-\u06FF\u0A00-\u0A7F]/,ur:/[\u0900-\u097F\u0A00-\u0A7F]/,pa:/[\u0900-\u0963\u0966-\u097F\u0600-\u06FF]/,fr:/[\u0900-\u097F\u0600-\u06FF\u0A00-\u0A7F]/};

export function checkCatalogue(lang:string,c:Parts):string[]{
  const out:string[]=[];
  const known=knownSources();
  const text=(where:string,english:string,value:string)=>{
    if(typeof value!=='string'||!value.trim()){out.push(`${where}: empty`);return}
    if(holes(english)!==holes(value))out.push(`${where}: placeholders differ (${holes(english)||'none'} / ${holes(value)||'none'})`);
    if(/[\u2014\u2013]/.test(value)&&!/[\u2013]/.test(english)||/\u2014/.test(value))out.push(`${where}: a dash (— or –); use a comma, a colon or a full stop`);
    if(OTHER[lang]?.test(value))out.push(`${where}: letters of another language's script`);
    // (A name kept as it is, "Highway Code", "Neutral", is the same as the English: allowed.)
    if(/[a-z]{4}/i.test(english)&&value!==english&&!SCRIPT[lang]?.test(value))out.push(`${where}: not in the language's script`);
    if(value!==value.trim())out.push(`${where}: space at the start or end`);
  };
  for(const key of Object.keys(EN))if(!(key in c.ui))out.push(`ui: missing ${key}`);
  for(const [key,value] of Object.entries(c.ui)){
    if(!(key in EN)){out.push(`ui: ${key} is not a key of en.ts`);continue}
    text(`ui ${key}`,EN[key as keyof typeof EN],value);
  }
  const seen=new Map<string,string>();
  for(const [part,source] of Object.entries(SOURCES) as [Part,typeof SOURCES[Part]][]){
    const have=c.parts[part]??{},list=new Set(source.list());
    if(source.all)for(const s of list)if(!(s in have))out.push(`${part}: missing ${JSON.stringify(s)}`);
    for(const [english,value] of Object.entries(have)){
      const where=`${part} ${JSON.stringify(english.slice(0,60))}`;
      if(source.all?!list.has(english):!known.has(english)){out.push(`${where}: not a sentence the app has (stale, or the English was changed)`);continue}
      text(where,english,value);
      const before=seen.get(english);
      if(before!==undefined&&before!==value)out.push(`${where}: translated differently in another part`);
      seen.set(english,value);
    }
  }
  return out;
}
