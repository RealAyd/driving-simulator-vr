import {expect,test} from '@playwright/test';

// App drives on a Scenarios route: chosen on the start sheet (I decide is the default), the car drives and takes each
// decision, the learner presses Signal left, Mirrors and Signal right, and each junction is judged in a short toast.
// The scenarios' decisions are still recorded, from those presses, and no decision panel is shown.
const shot=process.env.APP_DRIVES_SHOT;
test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const read=(page:import('@playwright/test').Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;

test('G57: App drives: signals and mirrors pressed, each judged in a toast',async({page})=>{
  test.setTimeout(600_000);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view','dp-tour-app-drives'])localStorage.setItem(k,'1')}catch{}});
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  await read(page,"openDecision('brentwood-1')");
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:300_000});
  // (I decide unless chosen.)
  await expect(page.locator('#decide-modes')).toBeVisible();
  await expect(page.locator('[data-decide="me"]')).toHaveAttribute('aria-pressed','true');
  await page.click('[data-decide="app"]');
  await expect(page.locator('[data-decide="app"]')).toHaveAttribute('aria-pressed','true');
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
  await expect(page.locator('#live-controls [data-live="mirrors"]')).toBeVisible({timeout:30_000});
  // Leaving the test centre: the mirrors, then signal left (the scene waits a moment for them).
  await page.click('#live-controls [data-live="mirrors"]');
  await page.click('#live-controls [data-live="left"]');
  await expect(page.locator('#live-controls [data-live="left"]')).toHaveAttribute('aria-pressed','true');
  expect((await read(page,'vehicle()')).indicator).toBe('left');
  const toast=page.locator('#live-toast');
  await expect(toast).toBeVisible({timeout:60_000});
  await expect(toast).toHaveText(/signal|mirror/i);
  if(shot)await page.screenshot({path:shot});
  // The decision was answered for the learner and recorded; the drive goes on, with no panel shown.
  await expect.poll(async()=>(await read(page,'decision()'))?.records?.length??0,{timeout:30_000}).toBeGreaterThan(0);
  await expect.poll(async()=>(await read(page,'decision()'))?.state,{timeout:30_000}).toBe('drive');
  await expect(page.locator('#decision-panel')).toBeHidden();
  // Toasts go by themselves.
  await expect(toast).toBeHidden({timeout:10_000});
  expect(errors).toEqual([]);
});
