import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// What does not arrive on a weak connection never ends a drive; the app's own code not arriving is said.
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const keys=()=>{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1')};
const drives=async(page:Page)=>{
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
  const t=await read(page,'simTime()');
  await expect.poll(()=>read(page,'simTime()'),{timeout:20_000}).toBeGreaterThan(t+2);
  expect(await read(page,'session()')).toBe('running');
};
test.beforeEach(async({page})=>{test.setTimeout(240_000);await page.addInitScript(keys)});

for(const [how,answer] of [['are refused',null],['are cut short','glTF half a file']] as const)test(`G73: every model, picture and sound ${how}: the drive goes on`,async({page})=>{
  await page.route(u=>/\.(glb|webp|mp3)$|\/voice\//.test(u.pathname),r=>answer?r.fulfill({status:200,body:answer}):r.abort());
  await page.goto('./?tiles=0');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  await pick(page,'goodmayes','free');
  await drives(page);
});

test('G73: something failing in the background, or on another site\'s part of the page, ends neither the visit nor the drive',async({page})=>{
  await page.goto('./?tiles=0');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  const fail=()=>page.evaluate(()=>{
    void Promise.reject(new TypeError('Failed to fetch dynamically imported module: x.js'));
    window.dispatchEvent(new ErrorEvent('error',{message:'Script error.'}));
  });
  await fail();
  await page.waitForTimeout(300);
  await expect(page.locator('#screen-error')).toBeHidden();
  await pick(page,'moving-off');
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:60_000}).toBe('running');
  await fail();
  await page.evaluate(()=>void Promise.reject(new TypeError('Cannot read properties of undefined')));
  await page.waitForTimeout(300);
  expect(await read(page,'session()')).toBe('running');
  // (An error of the app's own is still said.)
  await page.evaluate(()=>{setTimeout(()=>{throw new Error('ours')})});
  await expect(page.locator('#screen-error')).toBeVisible();
});

test('G73: the app\'s own code does not arrive: it says so and offers Reload',async({page})=>{
  await page.route(u=>/\/assets\/index-[^/]*\.js$/.test(u.pathname),r=>r.abort());
  await page.goto('./');
  await expect(page.locator('#screen-error')).toBeVisible({timeout:15_000});
  await expect(page.locator('#screen-loading')).toBeHidden();
  await page.unrouteAll();
  await page.click('#error-reload');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
});

test('G73: a scenario set is not offered in the phone\'s holder, where its questions cannot be seen',async({page})=>{
  await page.goto('./?tiles=0&quality=phone');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  await read(page,"openDecision('brentwood-2')");
  await expect(page.locator('#viewer-familiarise')).toBeDisabled();
  await expect(page.locator('#viewer-drive')).toBeDisabled();
  await expect(page.locator('#viewer-drive-status')).toHaveText(/on the screen/);
  await page.click('#exercise-back');
  if(await page.locator('#place-back').isVisible())await page.click('#place-back');
  await pick(page,'moving-off');
  await expect(page.locator('#viewer-familiarise')).toBeEnabled();
});
