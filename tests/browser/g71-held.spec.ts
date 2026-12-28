import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// What holds a drive still (a question, a tour, the loading screen), one over another; and what a drive leaves behind it.
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const TOURS=['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'];
const open=async(page:Page,url='./?tiles=0',tours=[...TOURS,'dp-tour-drive'])=>{
  // (A set is driven as far as its question, or to its end, and another opened: six and a half minutes on a good GitHub
  // machine, eight and a half on one slow core.)
  test.setTimeout(900_000);
  await page.addInitScript(keys=>{for(const k of keys)localStorage.setItem(k,'1')},tours);
  await page.goto(url);
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
};
const start=async(page:Page)=>{
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:240_000});
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
};
/** Whether the drive's own time goes on, looked at for a moment: for a drive that is to stand still. (One that goes on can look so too, where a picture takes longer than this.) */
const moves=async(page:Page)=>{const t=await read(page,'simTime()');await page.waitForTimeout(1200);return await read(page,'simTime()')>t};
/** For one that is to go on: until it does. */
const goesOn=async(page:Page)=>{const t=await read(page,'simTime()');await expect.poll(()=>read(page,'simTime()'),{timeout:30_000}).toBeGreaterThan(t)};
/** Answers as the model does (in the page, as fast as the questions come) until `until` holds. */
const answer=(page:Page,until:string)=>page.waitForFunction(until=>{
  const D=(window as any).__drivingPractice,d=D.decision(),press=(q:string)=>(document.querySelector(q) as HTMLElement|null)?.click();
  if(new Function('D','d',`return ${until}`)(D,d))return true;
  if(D.session()!=='running'||!d)return false;
  if(d.commit){press(`#decision-commit [data-signal=${d.commit.right.signal}]`);if(d.commit.right.lane)press(`#decision-commit [data-lane=${d.commit.right.lane}]`);press('#decision-commit-go');(window as any).planned=d.at.challenge}
  else if(d.step)press(`#decision-buttons [data-action="${d.step.target}"]`);
  else press('#skip-ahead:not([hidden])');
  return false;
},until,{timeout:400_000,polling:100});

test.describe('on a phone',()=>{
  test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  test('G71: the first drive\'s tour waits for the loading screen, and the drive waits for the tour',async({page})=>{
    await page.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
    await open(page,'./?tiles=0',TOURS);
    await page.evaluate(()=>new MutationObserver(()=>{if(!document.getElementById('tour')!.hidden&&!document.getElementById('busy')!.hidden)(window as any).over=true}).observe(document.body,{subtree:true,attributes:true}));
    await pick(page,'moving-off');
    await start(page);
    await expect(page.locator('#tour')).toBeVisible({timeout:60_000});
    expect(await page.evaluate(()=>(window as any).over)).toBeUndefined();
    expect(await moves(page)).toBe(false);
    await page.click('.tour-skip');
    await goesOn(page);
  });
});

test('G71: a question stays still, and stays in the picture, through the tour, a pause and an Undo',async({page})=>{
  await open(page);
  // (Its first question is a turn, with the lane and signal asked.)
  await read(page,"openDecision('brentwood-2')");
  await start(page);
  await answer(page,'d?.step');
  // (Nothing to say: no status line behind the question's buttons.)
  await expect(page.locator('#hud-status')).toBeHidden();
  await page.click('#hud-tutorial');
  await page.click('.tour-skip');
  expect.soft(await moves(page)).toBe(false);
  expect.soft(await read(page,'decision().frozen')).toBe(true);
  // (Paused with the head still turned to a mirror.)
  await page.evaluate(()=>{(document.querySelector(`#decision-buttons [data-action="${(window as any).__drivingPractice.decision().step.target}"]`) as HTMLElement).click();document.getElementById('hud-pause')!.click()});
  await page.waitForTimeout(2000);
  await page.click('#resume-button');
  await expect.configure({soft:true}).poll(()=>read(page,'behind().on')).toBe(true);
  expect.soft(await moves(page)).toBe(false);
  // The signal given with the lane, taken back: asked again.
  await answer(page,"d?.step&&window.planned===d.at.challenge&&/^Signal (left|right)$/.test([...document.querySelectorAll('#decision-sequence li')].at(-1)?.textContent??'')");
  const said=await page.locator('#decision-sequence li').allTextContents();
  await page.click('#decision-undo');
  expect.soft(await read(page,'decision().step.target')).toBe(said.at(-1)!.toLowerCase().replace(' ','-'));
});

test('G71: the next route does not arrive: it says so, and the old one is not left to be driven without its questions',async({page})=>{
  const began=Date.now(),at=(what:string)=>console.log(`g71, ${what}: ${Math.round((Date.now()-began)/1000)} s`);
  // (Its last scenario only.)
  await open(page,'./?tiles=0&passed=1&go=scenario/salisbury-1/99');
  // (Two routes built and one driven to its end: 380 to 420 s on GitHub's machines, and over 600 s on a slow one.)
  test.setTimeout(900_000);
  at('home');
  await start(page);
  at('started');
  await answer(page,"D.session()==='finished'");
  at('driven');
  await page.route('**/scenes/**',r=>r.abort());
  await page.click('#next-button');
  await expect(page.locator('#open-status')).toHaveText(/Could not build this area/,{timeout:30_000});
  await expect(page.locator('#open-status')).toBeInViewport();
  await expect(page.locator('#start-practice')).toBeHidden();
  // (Gone once a place opens.)
  at('not arrived');
  await page.unroute('**/scenes/**');
  await read(page,"openDecision('salisbury-2')");
  await expect(page.locator('#start-practice')).toHaveText("I'm ready - Start",{timeout:240_000});
  await expect(page.locator('#open-status')).toBeEmpty();
  at('the next one open');
});

test('G71: a link to a later scenario is for its own route only',async({page})=>{
  await open(page,'./?tiles=0&go=scenario/salisbury-1/3');
  await expect(page.locator('#start-practice')).toHaveText("I'm ready - Start",{timeout:240_000});
  await read(page,"openDecision('salisbury-2')");
  await start(page);
  await answer(page,'d?.frozen');
  await expect(page.locator('#decision-step')).toHaveText(/^Scenario 1 of/);
});

test('G71: a page the browser kept for Back comes back as it was',async({page})=>{
  await open(page);
  await page.evaluate(()=>{for(const t of ['pagehide','pageshow'])window.dispatchEvent(new PageTransitionEvent(t,{persisted:true}))});
  await pick(page,'moving-off');
  await start(page);
  await goesOn(page);
  expect(await read(page,'sceneStats().meshes')).toBeGreaterThan(10);
});

test('G71: a kept test centre that cannot be read does not stop the app',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('dp-centre','{"lat":51.5,"lon":0.1}'));
  await open(page);
  await expect(page.locator('#home-centre')).toHaveText(/Choose your test centre/);
});
