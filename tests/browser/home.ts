import {expect,type Page} from '@playwright/test';

// The home screen has three cards (Free Drive, Guided Practice, Mock Tests); each opens the places to drive it.
// The drills are under Guided Practice.
type Mode='free'|'lesson'|'test';
const TITLE:Record<Mode,string>={free:'Free Drive',lesson:'Guided Practice',test:'Mock Tests'};
const DRILLS=new Set(['brentwood','kings-road','zebra','moving-off']);

/** Opens an exercise from wherever the home screen is: its card first (if another card's places are showing, back). */
export async function pick(page:Page,exercise:string,mode:Mode=DRILLS.has(exercise)?'lesson':'free'):Promise<void>{
  const places=page.locator('#place-list');
  if(!(await places.isVisible())||(await page.locator('#place-title').textContent())!==TITLE[mode]){
    if(await places.isVisible())await page.click('#place-back');
    else if(!(await page.locator(`[data-drive-mode=${mode}]`).isVisible()))await page.click('[data-tab=home]');
    await page.click(`[data-drive-mode=${mode}]`);
    // (Guided Practice opens the chapters; the places and drills are a row there.)
    if(mode==='lesson')await page.click('#learn-places');
    await expect(page.locator('#place-title')).toHaveText(TITLE[mode]);
  }
  await page.click(`[data-exercise=${exercise}]`);
}

/** Opens the Me tab (account, passes, tutorial, words, help, theme, text size, full screen, about). */
export async function openMenu(page:Page):Promise<void>{
  if(!(await page.locator('#home-menu').isVisible()))await page.click('[data-tab=me]');
  await expect(page.locator('#home-menu')).toBeVisible();
}

/** Opens Settings on the sheet before a drive (steering, conditions, the phone headset), if it is folded. */
export async function openSettings(page:Page):Promise<void>{
  if(!(await page.locator('#drive-settings').evaluate(d=>(d as HTMLDetailsElement).open)))await page.click('#drive-settings > summary');
}

/** Waits until the drive just started can be driven: under way, and the loading card (over every button) gone. */
export async function driving(page:Page):Promise<void>{
  await expect.poll(()=>page.evaluate(()=>(window as any).__drivingPractice.session()),{timeout:120_000}).toBe('running');
  await expect(page.locator('#busy')).toBeHidden({timeout:120_000});
}
