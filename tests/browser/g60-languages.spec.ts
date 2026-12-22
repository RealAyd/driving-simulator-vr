import {expect,test,type Page} from '@playwright/test';
import {EN} from '../../src/i18n/en';
import hi from '../../src/i18n/hi';
import ur from '../../src/i18n/ur';
import pa from '../../src/i18n/pa';
import fr from '../../src/i18n/fr';
import {openMenu} from './home';

// Languages: English, Hindi, Urdu (right to left), Punjabi and French. In each one: the language is chosen in the
// settings, the home tour is walked to its end, and one Scenarios challenge is answered and ended to its results.
// The examiner's instruction and the decision buttons stay in English, with the learner's language under them.
// Nothing runs off a phone-width screen (360 px), right to left included.
// LANG_SHOTS=1 writes the screenshots under docs/screens/languages/.
const CATALOGUES={en:null,hi,ur,pa,fr} as const;
type Lang=keyof typeof CATALOGUES;
const shots=!!process.env.LANG_SHOTS;
const PORTRAIT={width:360,height:740},LANDSCAPE={width:740,height:360};
test.use({viewport:PORTRAIT,deviceScaleFactor:2});

const ui=(lang:Lang,key:keyof typeof EN)=>CATALOGUES[lang]?.ui[key]??EN[key];
const phrase=(lang:Lang,english:string)=>CATALOGUES[lang]?.phrases[english]??english;

/** What runs off the screen or is cut off inside `scope` (empty: nothing). Lists meant to scroll sideways are left out. */
const overflow=(page:Page,scope:string)=>page.evaluate(sel=>{
  const out:string[]=[];
  const root=document.querySelector(sel);
  if(!root)return [`${sel}: not on the page`];
  const scrolls=(el:Element|null):boolean=>{for(let e=el;e&&e!==document.body;e=e.parentElement){const o=getComputedStyle(e).overflowX;if(o==='auto'||o==='scroll')return true}return false};
  if(document.documentElement.scrollWidth>innerWidth+1)out.push(`the page is ${document.documentElement.scrollWidth} px wide`);
  for(const el of [root,...root.querySelectorAll('*')] as HTMLElement[]){
    const r=el.getBoundingClientRect();
    if(r.width===0||r.height===0||getComputedStyle(el).visibility==='hidden'||!el.textContent?.trim())continue;
    const name=`${el.tagName.toLowerCase()}${el.id?`#${el.id}`:''}${el.className&&typeof el.className==='string'?`.${el.className.split(' ')[0]}`:''} "${el.textContent.trim().slice(0,30)}"`;
    if(!scrolls(el.parentElement)&&(r.right>innerWidth+1||r.left<-1))out.push(`${name}: ${Math.round(r.left)}..${Math.round(r.right)} of ${innerWidth}`);
    if(/^(BUTTON|A|LABEL|SUMMARY|B|H1|H2|H3)$/.test(el.tagName)&&el.scrollWidth>el.clientWidth+2&&getComputedStyle(el).overflowX!=='visible')out.push(`${name}: cut off (${el.scrollWidth} in ${el.clientWidth})`);
  }
  return out;
},scope);

for(const lang of Object.keys(CATALOGUES) as Lang[]){
  test(`G60 ${lang}: the language is chosen, the tour walked, a scenario answered to its results; nothing overflows at 360 px`,async({page})=>{
    test.setTimeout(900_000);
    const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
    const shot=async(name:string)=>{if(shots)await page.screenshot({path:`docs/screens/languages/${lang}-${name}.png`})};
    await page.addInitScript(()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1')}catch{}});
    await page.goto('./');
    await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});

    // ---- The picker, with the settings: each language in its own script; one tap changes the page. ----
    await openMenu(page);
    await expect(page.locator('#lang-picker button')).toHaveText(['English','हिन्दी','اردو','ਪੰਜਾਬੀ','Français']);
    await expect(page.locator('html')).toHaveAttribute('lang','en-GB');
    await expect(page.locator('#tutorial-home')).toHaveText('Tutorial');
    await page.click(`#lang-picker [data-lang=${lang}]`);
    await expect(page.locator('html')).toHaveAttribute('lang',lang==='en'?'en-GB':lang);
    await expect(page.locator('html')).toHaveAttribute('dir',lang==='ur'?'rtl':'ltr');
    await expect(page.locator(`#lang-picker [data-lang=${lang}]`)).toHaveAttribute('aria-checked','true');
    await expect(page.locator('#tutorial-home')).toHaveText(ui(lang,'ui.tutorial'));
    await expect(page.locator('#words-home')).toHaveText(ui(lang,'glossary.title'));
    expect(await page.evaluate(()=>localStorage.getItem('dp-lang'))).toBe(lang);
    expect(await overflow(page,'#me-pane')).toEqual([]);
    await shot('settings');

    // ---- Words explained: the English word, the learner's own under it, and what it means in their language. ----
    await page.click('#words-home');
    await expect(page.locator('#glossary-title')).toHaveText(ui(lang,'glossary.title'));
    await expect(page.locator('#glossary dt').nth(1)).toContainText('Blind spot');
    if(lang!=='en')await expect(page.locator('#glossary dt').nth(1).locator('.i18n-also')).toHaveText(phrase(lang,'Blind spot'));
    await expect(page.locator('#glossary dd').nth(1)).toHaveText(phrase(lang,'The area beside and just behind the car that your mirrors cannot show. You see it by looking over your shoulder.'));
    expect(await overflow(page,'#glossary')).toEqual([]);
    await shot('words');
    await page.click('#glossary button.primary');

    // ---- The tour: every step, in the language, on the screen. ----
    await page.click('#tutorial-home');
    await expect(page.locator('#tour')).toBeVisible();
    await expect(page.locator('.tour-tip b')).toHaveText(phrase(lang,'Free Drive'));
    await expect(page.locator('.tour-next')).toHaveText(ui(lang,'tour.next'));
    await shot('tour');
    let steps=0;
    while(await page.locator('#tour').isVisible()){
      const tip=await page.locator('.tour-tip').boundingBox();
      expect(tip&&tip.x>=0&&tip.y>=0&&tip.x+tip.width<=PORTRAIT.width&&tip.y+tip.height<=PORTRAIT.height,`tour step ${steps+1} on screen`).toBe(true);
      expect(await overflow(page,'.tour-tip')).toEqual([]);
      if(lang!=='en'&&lang!=='fr')expect(await page.locator('.tour-tip p').textContent()).toMatch(/[^\x00-\x7F’“”°×]/);
      await page.click('.tour-next');
      expect(++steps).toBeLessThan(20);
    }
    expect(steps).toBeGreaterThanOrEqual(5);

    // ---- Learn: chapters and lessons in the language. ----
    await page.click('[data-tab=learn]');
    await expect(page.locator('#chapter-list .learn-row b').first()).toHaveText(phrase(lang,'Moving off'));
    expect(await overflow(page,'#learn-pane')).toEqual([]);
    await shot('learn');

    // ---- A Scenarios route: the briefing, then the first challenge. ----
    await page.click('[data-tab=home]');
    await page.evaluate(`window.__drivingPractice.openDecision('brentwood-1')`);
    await expect(page.locator('#exercise-detail')).toBeVisible({timeout:300_000});
    expect(await overflow(page,'#exercise-detail')).toEqual([]);
    await page.setViewportSize(LANDSCAPE);
    await page.click('#start-practice');
    await page.waitForFunction(()=>(window as any).__drivingPractice.decision()?.state==='paused',undefined,{timeout:300_000,polling:250});
    await expect(page.locator('#decision-panel')).toBeVisible();
    // The examiner speaks English, as on the test: the instruction in English, the learner's language under it.
    const instruction=page.locator('#decision-instruction');
    await expect(instruction).toContainText(/^“[A-Z][^”]+”/);
    const second=instruction.locator('.i18n-also');
    if(lang==='en')await expect(second).toHaveCount(0);
    else{
      await expect(second).toHaveCount(1);
      await expect(second).toHaveAttribute('dir',lang==='ur'?'rtl':'ltr');
      expect((await second.textContent())!.trim().length).toBeGreaterThan(5);
    }
    await expect(page.locator('#decision-ask')).toHaveText(phrase(lang,'What first?'));
    // The buttons: the English words (the ones heard on test day), the learner's language under each.
    const buttons=page.locator('#decision-buttons button');
    await expect(buttons.first()).toBeVisible();
    for(const b of await buttons.all()){
      const english=lang==='en'?(await b.textContent())!:(await b.locator('.i18n-en').textContent())!;
      expect(english).toMatch(/^[A-Za-z ]+$/);
      if(lang!=='en')await expect(b.locator('.i18n-also')).toHaveText(phrase(lang,english));
    }
    expect(await overflow(page,'#decision-panel')).toEqual([]);
    await shot('decision');
    // That challenge practised on its own: answered as the model answer has it (a lane and a signal where they are
    // asked), marked on the spot in the learner's language, and driven to its results.
    await page.evaluate(`window.__drivingPractice.decisionPractise(0)`);
    let marked=0;
    for(let stage=0;stage<6;stage++){
      const at=await page.waitForFunction(()=>{const d=(window as any).__drivingPractice.decision(),s=(window as any).__drivingPractice.session();
        return s==='finished'?'finished':d?.state==='paused'&&!document.getElementById('decision-panel')!.hidden?'paused':null},undefined,{timeout:300_000,polling:250}).then(h=>h.jsonValue());
      if(at==='finished')break;
      for(let k=0;k<24&&!(await page.locator('#decision-after').isVisible());k++){
        if(await page.locator('#decision-commit').isVisible()){
          if(await page.locator('#decision-lanes').isVisible())await page.click('#decision-lanes button[data-lane=left]');
          await page.click('#decision-commit button[data-signal=left]');
          expect(await overflow(page,'#decision-panel')).toEqual([]);
          await page.click('#decision-commit-go');
        }else{
          const target=await page.evaluate(()=>(window as any).__drivingPractice.decision()?.step?.target as string|undefined);
          const wanted=page.locator(`#decision-buttons [data-action="${target}"]`);
          await ((await wanted.count())?wanted:buttons.first()).click({timeout:5000}).catch(()=>{});
        }
        await page.waitForTimeout(650);
      }
      // What was marked and the right decision there.
      await expect(page.locator('#decision-after')).toBeVisible();
      await expect(page.locator('#decision-feedback li.right')).toBeVisible();
      // (The count in the learner's language; a route's own sentence not yet translated reads in English.)
      const note=(await page.locator('#decision-note').textContent())!;
      const counted=(key:'decision.faults.one'|'decision.faults.many')=>new RegExp(`^${ui(lang,key).replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace('\\{n\\}','\\d+').replace('{n}','\\d+')}$`);
      expect(note===ui(lang,'decision.wellJudged')||counted('decision.faults.one').test(note)||counted('decision.faults.many').test(note),`"${note}"`).toBe(true);
      expect(await overflow(page,'#decision-panel')).toEqual([]);
      if(!marked++)await shot('marked');
      await page.click('#decision-continue');
      await expect(page.locator('#decision-panel')).toBeHidden();
    }
    expect(marked).toBeGreaterThanOrEqual(1);
    await expect(page.locator('#screen-results')).toBeVisible({timeout:60_000});
    await expect(page.locator('#retry-button')).toHaveText(ui(lang,'ui.tryAgain'));
    await page.setViewportSize(PORTRAIT);
    const card=page.locator('.decision-result').first();
    await expect(card).toBeVisible();
    await expect(page.locator('.decision-disclaimer')).toHaveText(ui(lang,'results.disclaimer'));
    await expect(card.locator('.decision-where')).toContainText('“');
    await expect(card.locator('.decision-chosen li').first()).toContainText(/^1\. [A-Z]/);
    if(lang!=='en'){
      await expect(card.locator('.decision-where .i18n-also')).toHaveCount(1);
      await expect(card.locator('.decision-chosen li .i18n-also').first()).toBeVisible();
    }
    await expect(card.locator('.decision-practise')).toHaveText(ui(lang,'results.practiseAgain'));
    expect(await overflow(page,'#screen-results')).toEqual([]);
    await card.scrollIntoViewIfNeeded();
    await shot('results');
    expect(errors).toEqual([]);
  });
}
