import {afterEach,describe,expect,it} from 'vitest';
import html from '../../sim/index.html?raw';
import {EN,type Key} from '../../src/i18n/en';
import {LANGS,also,fill,setLang,t,tm,tx,useCatalogue,type Catalogue,type Lang} from '../../src/i18n';
import {checkCatalogue} from '../../src/i18n/check';
import {SOURCES,knownSources} from '../../src/i18n/sources';
import {alsoText,numbered,txs} from '../../src/i18n/text';
import {routeKey} from '../../src/i18n/routeStrings';
import hi,{parts as hiParts} from '../../src/i18n/hi';
import ur,{parts as urParts} from '../../src/i18n/ur';
import pa,{parts as paParts} from '../../src/i18n/pa';
import fr,{parts as frParts} from '../../src/i18n/fr';

const CATALOGUES={hi:[hi,hiParts],ur:[ur,urParts],pa:[pa,paParts],fr:[fr,frParts]} as const;
// (Read as text: the page, the code that uses the keys, and the catalogues' own files.)
const raw=(files:Record<string,unknown>)=>files as Record<string,string>;
const code=[...Object.values(raw(import.meta.glob(['../../src/**/*.ts','!../../src/decision/routes/**','!../../src/i18n/**'],{query:'?raw',import:'default',eager:true}))),
  ...Object.values(raw(import.meta.glob('../../src/i18n/{index,text}.ts',{query:'?raw',import:'default',eager:true})))].join('\n');
const files=raw(import.meta.glob('../../src/i18n/*/*.ts',{query:'?raw',import:'default',eager:true}));

afterEach(()=>useCatalogue('en',null));

describe('the English catalogue',()=>{
  it('has no em dashes and no empty strings',()=>{
    for(const [key,value] of Object.entries(EN)){expect(value.trim(),key).not.toBe('');expect(value,key).not.toMatch(/\u2014/)}
  });

  it('reads exactly as the page does wherever the page is marked',()=>{
    const decode=(s:string)=>s.replace(/&amp;/g,'&');
    for(const m of html.matchAll(/<([a-z0-9]+)[^<>]*\sdata-i18n="([^"]+)"[^<>]*>([^<]*)</g)){
      expect(EN[m[2] as Key],`data-i18n="${m[2]}"`).toBe(decode(m[3]!));
    }
    for(const [mark,attr] of [['data-i18n-aria','aria-label'],['data-i18n-ph','placeholder'],['data-i18n-title','title']] as const){
      for(const m of html.matchAll(new RegExp(`<[a-z0-9]+[^<>]*\\s${mark}="([^"]+)"[^<>]*>`,'g'))){
        const value=new RegExp(`\\s${attr}="([^"]*)"`).exec(m[0])?.[1];
        expect(EN[m[1] as Key],`${mark}="${m[1]}"`).toBe(value);
      }
    }
  });

  it('marks words that stay English only where there is a translation to put under them',()=>{
    const decision=new Set(SOURCES.decision.list());
    for(const m of html.matchAll(/data-tx="([^"]+)"[^<>]*>([^<]*)</g)){expect(m[2]).toBe(m[1]);expect(decision.has(m[1]!),m[1]).toBe(true)}
  });

  it('has no key that nothing uses',()=>{
    // (Keys built in code: level.minor, status.serious.)
    const built=(key:string)=>/^(level|status)\./.test(key)&&code.includes(`\`${key.split('.')[0]}.\${`);
    const unused=Object.keys(EN).filter(key=>!code.includes(`'${key}'`)&&!html.includes(`="${key}"`)&&!built(key));
    expect(unused).toEqual([]);
  });
});

describe.each(Object.keys(CATALOGUES) as (keyof typeof CATALOGUES)[])('the %s catalogue',lang=>{
  const [catalogue,parts]=CATALOGUES[lang];
  it('has every key and sentence, nothing stale, the same placeholders, no dashes, its own script',()=>{
    expect(checkCatalogue(lang,{ui:catalogue.ui as Record<string,string>,parts})).toEqual([]);
  });
  it('is marked for review',()=>{
    for(const part of ['index','ui',...Object.keys(parts)])
      expect(files[`../../src/i18n/${lang}/${part}.ts`]!.slice(0,200),part).toMatch(/Machine-written, needs a native speaker's review/);
  });
});

describe('the seam',()=>{
  const cat:Catalogue={ui:{'tour.next':'आगे','decision.scenarioOf':'सिनेरियो {n} / {of}'},
    phrases:{'Check your mirrors.':'मिरर देखें।','Stopped {0} m from the kerb.':'kerb से {0} m दूर रुके।','blue car':'नीली कार',
      'The {who} was {seconds} s away.':'{who}: {seconds} s दूर।','Take the next road on the left.':'अगली सड़क पर बाएं मुड़ें।','Then: {rest}':'फिर: {rest}',
      'Next time: {rest}':'अगली बार: {rest}','Signal left: you are turning left.':'बायां सिग्नल: आप बाएं मुड़ रहे हैं।'},
    modules:{guides:{'moving-off.title':'गाड़ी आगे बढ़ाना'}}};

  it('reads in English with no language chosen, and falls back to English key by key',()=>{
    expect(t('tour.next')).toBe('Next');expect(tx('Check your mirrors.')).toBe('Check your mirrors.');expect(also('Check your mirrors.')).toBeNull();
    useCatalogue('hi',cat);
    expect(t('tour.next')).toBe('आगे');
    expect(t('tour.back')).toBe('Back');
    expect(tx('Not translated.')).toBe('Not translated.');
    expect(t('decision.scenarioOf',{n:2,of:8})).toBe('सिनेरियो 2 / 8');
    expect(fill('{a} and {b}',{a:1})).toBe('1 and {b}');
  });

  it('translates a data module keyed by its own ids, English where an id is missing',()=>{
    expect(tm('guides','moving-off.title','Moving off')).toBe('Moving off');
    useCatalogue('hi',cat);
    expect(tm('guides','moving-off.title','Moving off')).toBe('गाड़ी आगे बढ़ाना');
    expect(tm('guides','moving-off.step1','Select Drive.')).toBe('Select Drive.');
  });

  it('translates text put together as it is shown, piece by piece',()=>{
    useCatalogue('hi',cat);
    expect(numbered('Stopped 1.4 m from the kerb.')).toEqual({key:'Stopped {0} m from the kerb.',vars:{'0':'1.4'}});
    expect(txs('Stopped 1.4 m from the kerb. Check your mirrors.')).toBe('kerb से 1.4 m दूर रुके। मिरर देखें।');
    expect(txs('The blue car was 3.1 s away. Not translated.')).toBe('नीली कार: 3.1 s दूर। Not translated.');
    expect(txs('Then take the next road on the left.')).toBe('फिर: अगली सड़क पर बाएं मुड़ें।');
    expect(txs('Next time, check your mirrors.')).toBe('अगली बार: मिरर देखें।');
    expect(txs('signal left: you are turning left. Not translated.')).toBe('बायां सिग्नल: आप बाएं मुड़ रहे हैं। Not translated.');
    expect(alsoText('Nothing here is translated.')).toBeNull();
  });

  it('marks <html> with the language and its direction: right to left for Urdu',async()=>{
    const root={lang:'en-GB',dir:''};
    const store=new Map<string,string>();
    Object.assign(globalThis,{document:{documentElement:root,querySelectorAll:()=>[]},localStorage:{getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>{store.set(k,v)}}});
    try{
      for(const l of LANGS){
        await setLang(l.code as Lang);
        expect(root.lang).toBe(l.tag);expect(root.dir).toBe(l.code==='ur'?'rtl':'ltr');expect(store.get('dp-lang')).toBe(l.code);
      }
      expect(LANGS.map(l=>l.name)).toEqual(['English','हिन्दी','اردو','ਪੰਜਾਬੀ','Français']);
    }finally{Reflect.deleteProperty(globalThis,'document');Reflect.deleteProperty(globalThis,'localStorage')}
  });
});

describe('the routes',()=>{
  it('have a stable key for every sentence, for the generated catalogue',()=>{
    expect(routeKey('Still at the give way line.')).toBe(routeKey('still at the  give way line.'));
    expect(routeKey('Still at the give way line.')).toMatch(/^[0-9a-z]+$/);
    const known=knownSources();
    for(const s of SOURCES.routes.list())expect(known.has(s)).toBe(true);
  });
});
