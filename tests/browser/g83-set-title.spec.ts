import {expect,test} from '@playwright/test';

const NOTICE="Practice route built from OpenStreetMap data; not a confirmed test route. The app's assessment, not a DVSA result.";

// A set's start card: its name once, however long, Start, the notice whole, Settings. How a drive goes is in the Tutorial.
test('G83: the start card of a set says its name once and the whole notice, and starts',async({page})=>{
  // (A big set is built in 70 to 90 s on one slow core, as GitHub's machines have when they are full.)
  test.setTimeout(300_000);
  await page.goto('/');
  await page.waitForFunction(()=>!!(window as any).__drivingPractice,null,{timeout:60_000});
  await page.evaluate(()=>{void (window as any).__drivingPractice.openDecision('peterborough-1')});
  const card=page.locator('#exercise-detail'),start=page.locator('#start-practice'),notice=page.locator('#set-notice');
  await expect(start).toHaveText("I'm ready - Start",{timeout:240_000});
  await expect(page.locator('#busy')).toBeHidden();
  await expect(page.getByRole('heading',{name:"Peterborough: Fengate, Bishop's Road and Boongate"})).toBeVisible();
  expect((await card.innerText()).split('Boongate').length-1).toBe(1);
  await expect(notice).toHaveText(NOTICE);
  // (All of it to be seen, not three lines and a "More"; and read out with the start button.)
  expect(await notice.evaluate(e=>e.scrollHeight<=e.clientHeight+1)).toBe(true);
  await expect(start).toHaveAccessibleDescription(NOTICE);
  for(const id of ['#exercise-briefing','#briefing-more','#words-briefing'])await expect(page.locator(id)).toBeHidden();
  await expect(page.locator('#drive-settings')).toBeVisible();
  // Nothing of it is left on the card of another drive.
  await page.click('#exercise-back');
  await page.evaluate(()=>{(document.querySelector('[data-exercise="moving-off"]') as HTMLElement).click()});
  await expect(page.locator('#exercise-briefing h2')).toHaveText('Move off when safe',{timeout:120_000});
  await expect(page.locator('#words-briefing')).toBeVisible();
  await expect(notice).toBeHidden();
  await expect(start).toHaveAccessibleDescription('');
});
