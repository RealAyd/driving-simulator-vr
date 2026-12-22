/**
 * The string seam. English is the source of truth; hi, ur, pa and fr are loaded only when chosen.
 *
 * - `t(key,vars)`: a screen string by its key in `en.ts` (typed). A key missing from a language reads in English.
 * - `tx(english,vars)`: teaching text that lives in a data module (the tour, the glossary, lessons, the rule tables,
 *   the routes), looked up by its English sentence. Not translated yet: it reads in English. `also(english)` is the
 *   translation alone (null in English or when there is none), for a second line under words that stay English
 *   (the examiner's instruction, a decision button).
 * - `tm(module,id,english)`: text of a data module keyed by its own stable ids (the guides), from the language's
 *   `modules[module][id]`.
 * - `data-tx="English"` on an element in sim/index.html: words that stay English with the translation under them.
 * - `data-i18n="key"` on an element in sim/index.html (and `data-i18n-aria`, `data-i18n-ph` for aria-label and
 *   placeholder): `applyDom` writes them. The English in the page and in `en.ts` are kept the same by a unit test.
 *
 * The language is kept on this device (`dp-lang`); <html> carries `lang` and `dir` (rtl for Urdu).
 */
import {EN,type Key} from './en';
import {routeKey} from './key';

export type {Key};
export const LANGS=[
  {code:'en',name:'English',dir:'ltr',tag:'en-GB'},
  {code:'hi',name:'हिन्दी',dir:'ltr',tag:'hi'},
  {code:'ur',name:'اردو',dir:'rtl',tag:'ur'},
  {code:'pa',name:'ਪੰਜਾਬੀ',dir:'ltr',tag:'pa'},
  {code:'fr',name:'Français',dir:'ltr',tag:'fr'}
] as const;
export type Lang=typeof LANGS[number]['code'];
export type Vars=Readonly<Record<string,string|number>>;

/** One language: screen strings by key, teaching text by its English, and data modules by their own ids. */
export interface Catalogue{
  ui:Readonly<Partial<Record<Key,string>>>;
  phrases:Readonly<Record<string,string>>;
  modules?:Readonly<Record<string,Readonly<Record<string,string>>>>;
  /** The routes' own text, from the generated catalogue: by `routeKey(english)` (tools/i18n/route-strings.ts). */
  routes?:Readonly<Record<string,string>>;
}

const LOADERS:Record<Exclude<Lang,'en'>,()=>Promise<{default:Catalogue}>>={
  hi:()=>import('./hi'),ur:()=>import('./ur'),pa:()=>import('./pa'),fr:()=>import('./fr')
};
const STORE='dp-lang';
const isLang=(v:unknown):v is Lang=>LANGS.some(l=>l.code===v);

let current:Lang='en';
let catalogue:Catalogue|null=null;
const listeners=new Set<(lang:Lang)=>void>();

export const fill=(text:string,vars?:Vars):string=>vars?text.replace(/\{(\w+)\}/g,(m,k:string)=>k in vars?String(vars[k]):m):text;

export const getLang=():Lang=>current;
export const langDir=(lang:Lang=current):'ltr'|'rtl'=>LANGS.find(l=>l.code===lang)!.dir;

export function t(key:Key,vars?:Vars):string{return fill(catalogue?.ui[key]??EN[key],vars)}
const phrase=(english:string):string|undefined=>catalogue?.phrases[english]??(catalogue?.routes?catalogue.routes[routeKey(english)]:undefined);
export function tx(english:string,vars?:Vars):string{return fill(phrase(english)??english,vars)}
export function also(english:string,vars?:Vars):string|null{
  const found=phrase(english);
  return found===undefined||found===english?null:fill(found,vars);
}
export function tm(module:string,id:string,english:string,vars?:Vars):string{return fill(catalogue?.modules?.[module]?.[id]??english,vars)}

/** The language kept on this device (English when none, or when it cannot be read). */
export function storedLang():Lang{
  try{const v=localStorage.getItem(STORE);return isLang(v)?v:'en'}catch{return 'en'}
}
/** Whether a language has ever been chosen on this device (the first run asks once). */
export function langChosen():boolean{
  try{return localStorage.getItem(STORE)!==null}catch{return true}
}

/** Called after every change of language (and once the kept one has loaded at the start). */
export function onLang(listener:(lang:Lang)=>void):()=>void{listeners.add(listener);return ()=>listeners.delete(listener)}

/** A catalogue put in place directly (tests, and `setLang` once it has loaded one). */
export function useCatalogue(lang:Lang,cat:Catalogue|null):void{current=lang;catalogue=lang==='en'?null:cat}

/** Changes the language: loads it, keeps it, marks <html>, rewrites the page's marked text and tells the listeners. */
export async function setLang(lang:Lang,keep=true):Promise<void>{
  const cat=lang==='en'?null:(await LOADERS[lang]()).default;
  useCatalogue(lang,cat);
  if(keep)try{localStorage.setItem(STORE,lang)}catch{/* not kept */}
  if(typeof document!=='undefined'){
    const info=LANGS.find(l=>l.code===lang)!;
    document.documentElement.lang=info.tag;
    document.documentElement.dir=info.dir;
    applyDom(document);
  }
  for(const l of listeners)l(lang);
}

/** The kept language put in place at the start (English needs nothing: the page is written in it). */
export function initLang():Promise<void>{
  const lang=storedLang();
  return lang==='en'?Promise.resolve():setLang(lang,false).catch(()=>{/* the catalogue did not load: English */});
}

const ATTRS=[['data-i18n-aria','aria-label'],['data-i18n-ph','placeholder'],['data-i18n-title','title']] as const;

/** Writes every marked element under `root` in the current language. */
export function applyDom(root:ParentNode):void{
  for(const el of root.querySelectorAll<HTMLElement>('[data-i18n]'))el.textContent=t(el.dataset['i18n'] as Key);
  for(const el of root.querySelectorAll<HTMLElement>('[data-tx]'))setBoth(el,el.dataset['tx']!);
  for(const [mark,attr] of ATTRS)for(const el of root.querySelectorAll<HTMLElement>(`[${mark}]`))el.setAttribute(attr,t(el.getAttribute(mark) as Key));
}

/**
 * Words that stay English with the learner's language under them (a decision button, the examiner's instruction):
 * the English as the element's text, then a second line marked `lang`. In English, or with no translation, the
 * English alone, exactly as before.
 */
export function setBoth(el:HTMLElement,english:string,shown=english):void{
  const second=also(english);
  if(second===null){el.textContent=shown;return}
  const line=document.createElement('span');
  line.className='i18n-also';line.lang=LANGS.find(l=>l.code===current)!.tag;line.dir=langDir();line.textContent=second;
  const first=document.createElement('span');first.className='i18n-en';first.lang='en-GB';first.dir='ltr';first.textContent=shown;
  el.replaceChildren(first,line);
}
