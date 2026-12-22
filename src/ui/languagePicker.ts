import {LANGS,getLang,langChosen,onLang,setLang,t,type Lang} from '../i18n';

/**
 * The language picker: one control, each language named in its own script. It sits with the settings (Me) and is
 * shown once, by itself, the first time the home screen is seen.
 */
export function languagePicker():HTMLElement{
  const group=document.createElement('div');
  group.className='lang-picker';group.setAttribute('role','radiogroup');
  const label=()=>group.setAttribute('aria-label',t('lang.title'));
  const buttons=LANGS.map(l=>{
    const b=document.createElement('button');
    b.type='button';b.dataset['lang']=l.code;b.lang=l.tag;b.dir=l.dir;b.textContent=l.name;
    b.setAttribute('role','radio');
    b.addEventListener('click',()=>{void setLang(l.code as Lang)});
    return b;
  });
  const mark=()=>{label();for(const b of buttons)b.setAttribute('aria-checked',String(b.dataset['lang']===getLang()))};
  group.append(...buttons);
  mark();onLang(mark);
  return group;
}

/**
 * The first run: the picker by itself, once (a language chosen anywhere, here or in the settings, is the answer).
 * Resolves when it is closed. Never in automated browsers (tests), unless the address asks for it (?langpick=1).
 */
export function askLanguageOnce():Promise<void>{
  const forced=new URLSearchParams(location.search).get('langpick')==='1';
  if(langChosen()||(navigator.webdriver&&!forced))return Promise.resolve();
  return new Promise(resolve=>{
    const dialog=document.createElement('dialog');
    dialog.id='lang-first';dialog.className='glossary lang-first';
    const picker=languagePicker();
    dialog.setAttribute('aria-label',t('lang.title'));
    dialog.append(picker);
    const done=()=>{off();dialog.remove();resolve()};
    // (Chosen: kept, and the dialog goes. Closed without choosing: English is kept, so it is not asked again.)
    const off=onLang(()=>dialog.close());
    dialog.addEventListener('close',()=>{if(!langChosen())void setLang(getLang()).then(done,done);else done()});
    document.body.append(dialog);
    if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
  });
}
