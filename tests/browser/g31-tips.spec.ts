import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// One control tip at the start of every drive: on screen for a few seconds (or until closed), not again on resuming
// from pause, and the next one on the next drive.
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;

test('G31: a control tip at the start of each drive',async({page},testInfo)=>{
  test.setTimeout(240_000);
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  // (Never behind the loading screen, where its seconds run out unread.)
  await page.addInitScript(()=>{
    const seen={behind:0};Object.assign(window,{__tip:seen});
    setInterval(()=>{const up=(id:string)=>document.getElementById(id)?.hidden===false;if(up('hud-tip')&&up('busy'))seen.behind++},50);
  });
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await pick(page,'goodmayes','free');
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
  // (Closed at once: it goes by itself after 12 s, and on a slow machine the checks below take longer.)
  await expect(page.locator('#hud-tip')).toBeVisible({timeout:10_000});
  expect(await page.evaluate(()=>(window as unknown as {__tip:{behind:number}}).__tip.behind)).toBe(0);
  await page.click('#hud-tip-close');
  await expect(page.locator('#hud-tip')).toBeHidden();
  const first=(await read(page,'tip()')).text as string;
  // Touch screen, assisted steering: the first tip is about the mirror and shoulder buttons.
  expect(first).toContain('mirror or shoulder button');
  await expect(page.locator('#hud-tip-text')).toHaveText(first);
  // Pause and resume: no tip again.
  await page.click('#hud-pause');
  // Help from the pause menu opens beside the drive (the drive is kept).
  await expect(page.locator('#help-paused')).toHaveAttribute('target','_blank');
  await page.click('#resume-button');
  await page.waitForTimeout(2500);
  await expect(page.locator('#hud-tip')).toBeHidden();
  // Start over: a new drive, the next tip.
  await page.click('#hud-pause');
  await page.click('#restart-button');
  await expect(page.locator('#hud-tip')).toBeVisible({timeout:10_000});
  await page.screenshot({path:testInfo.outputPath('g31-tip.png')});
  const second=(await read(page,'tip()')).text as string;
  expect(second).not.toBe(first);
  expect(second).toContain('Signal left or Signal right');
  // It goes by itself after a few seconds.
  await expect(page.locator('#hud-tip')).toBeHidden({timeout:15_000});
  expect(errors).toEqual([]);
});

test.describe('at a keyboard',()=>{
  test.use({viewport:{width:1280,height:720},hasTouch:false,isMobile:false});
  test('G31: a key pressed before the drive does not make the keyboard a controller with no buttons set',async({page})=>{
    test.setTimeout(240_000);
    await page.goto('./');
    await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
    await page.keyboard.press('KeyW');
    await pick(page,'goodmayes','free');
    await page.click('#start-practice');
    await expect(page.locator('#hud-tip')).toBeVisible({timeout:120_000});
    expect((await read(page,'tip()')).text).toContain('Hold Q or E');
  });
});
