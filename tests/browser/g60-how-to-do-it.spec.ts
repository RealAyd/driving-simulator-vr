import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// "How to do it": the guides open from each practice mode's start screen and from the pause menu, a guide steps
// through with Next, Back and Replay beside its demonstration, and the camera is behind the car unless switched.
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const guide=(page:Page)=>read(page,'guide()');
const quiet=(page:Page)=>page.addInitScript(()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-start','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1')}catch{}});

/** The camera is the outside view behind the car: at the drive's behind-view spot (7.5 m back, 3.2 m up), a little late on a turn. */
async function expectBehind(page:Page){
  const g=await guide(page);
  expect(g.view).toBe('behind');
  expect(g.behindBy).toBeGreaterThan(4);
  expect(g.behindBy).toBeLessThanOrEqual(7.6);
  expect(g.camera.y).toBeCloseTo(3.2,1);
  await expect(page.locator('#guide')).toHaveAttribute('data-view','behind');
  await expect(page.locator('#guide-camera')).toHaveAttribute('aria-pressed','true');
}
async function openFromStart(page:Page,mode:string,title:string){
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:300_000});
  await expect(page.locator('#guide-open')).toHaveText('How to do it');
  await page.click('#guide-open');
  await expect(page.locator('#guide')).toBeVisible();
  await expect(page.locator('#guide-title')).toHaveText(title);
  expect((await guide(page)).mode).toBe(mode);
  // (The start screen is out of the way while the guide is open, and back as it was after.)
  await expect(page.locator('#screen-start')).toBeHidden();
  await expectBehind(page);
}
async function closeGuide(page:Page){
  await page.click('#guide-close');
  await expect(page.locator('#guide')).toBeHidden();
  expect((await guide(page)).active).toBe(false);
}

test('G60: How to do it opens from each practice mode, steps through a guide, and looks from behind the car',async({page},testInfo)=>{
  test.setTimeout(900_000);
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await quiet(page);
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});

  // Free Drive: the controls.
  await pick(page,'goodmayes','free');
  await openFromStart(page,'free','Free Drive');
  await expect(page.locator('#guide-list button')).toHaveText(['The controls','Gears','Mirrors and looks','Signals','Speed limits']);
  await closeGuide(page);
  await expect(page.locator('#exercise-detail')).toBeVisible();

  // Mock test (the same place, driven as a test).
  await page.click('[data-run=test]');
  await openFromStart(page,'mock','Mock test');
  await expect(page.locator('#guide-list button')).toContainText(['What the examiner asks','The pass rule','Show me, tell me','Emergency stop','Pull up on the right and reverse','Parallel park']);
  await closeGuide(page);

  // Guided Practice: the list of every lesson's guide; a lesson chosen opens on its own guide.
  await page.click('[data-run=lesson]');
  await openFromStart(page,'guided','Guided Practice');
  expect(await page.locator('#guide-list button').count()).toBeGreaterThanOrEqual(16);
  await closeGuide(page);
  await page.click('[data-lesson=right-turns]');
  await page.click('#guide-open');
  await expect(page.locator('#guide-title')).toHaveText('Turning right into side roads');
  let g=await guide(page);
  expect(g.guide).toBe('lesson-right-turns');
  expect(g.steps).toBe(8);

  // One guide, step by step: the current step is marked, Next plays the next one, the car does what it says.
  const steps=page.locator('#guide-steps li');
  await expect(steps).toHaveCount(8);
  await expect(steps.nth(0)).toHaveClass(/current/);
  await expect(steps.nth(0)).toHaveAttribute('aria-current','step');
  await expect(page.locator('#guide-count')).toHaveText('Step 1 of 8');
  await expect(page.locator('#guide-back')).toBeDisabled();
  await expect(page.locator('#guide-rules li')).toHaveCount(2);
  const start=g.car;
  for(let i=1;i<8;i++){
    await page.click('#guide-next');
    await expect(steps.nth(i)).toHaveClass(/current/);
    await expect(steps.nth(i-1)).toHaveClass(/done/);
    await expect(page.locator('#guide-steps li.current')).toHaveCount(1);
    await expect(page.locator('#guide-count')).toHaveText(`Step ${i+1} of 8`);
    if(i===2){await expect.poll(async()=>(await guide(page)).signal).toBe('right')}
    // (Behind the car all the way, the turn included.)
    await expectBehind(page);
    await expect.poll(async()=>(await guide(page)).playing,{timeout:20_000}).toBe(false);
    await expectBehind(page);
    if(i===5)await page.screenshot({path:testInfo.outputPath('g60-guide-step.png')});
  }
  await expect(page.locator('#guide-next')).toBeDisabled();
  g=await guide(page);
  // (It drove up the road and turned right into the side road.)
  expect(g.car.z).toBeLessThan(start.z-30);
  expect(g.car.x).toBeGreaterThan(start.x+10);
  expect(Math.round(g.car.h)).toBe(90);
  // Back shows the step before; a tap on a step goes to it.
  await page.click('#guide-back');
  await expect(steps.nth(6)).toHaveClass(/current/);
  await steps.nth(2).locator('button').click();
  await expect(steps.nth(2)).toHaveClass(/current/);
  // Replay: from the first step, each after the one before, to the last.
  await page.click('#guide-replay');
  await expect(steps.nth(0)).toHaveClass(/current/);
  expect((await guide(page)).replaying).toBe(true);
  await expect(steps.nth(7)).toHaveClass(/current/,{timeout:90_000});
  await expect.poll(async()=>(await guide(page)).replaying,{timeout:20_000}).toBe(false);
  await expectBehind(page);

  // The view switch: from above, the driver's seat, and behind again.
  await page.click('#guide-camera');
  expect((await guide(page)).view).toBe('above');
  expect((await guide(page)).camera.y).toBeGreaterThan(15);
  await page.click('#guide-camera');
  expect((await guide(page)).view).toBe('seat');
  await page.click('#guide-camera');
  await expectBehind(page);
  // All guides: back to the mode's list. Escape closes.
  await page.click('#guide-all');
  await expect(page.locator('#guide-title')).toHaveText('Guided Practice');
  await page.keyboard.press('Escape');
  await expect(page.locator('#guide')).toBeHidden();
  await expect(page.locator('#exercise-detail')).toBeVisible();

  // The pause menu: the guides for the drive that is paused; closing comes back to it, still paused.
  await page.click('[data-run=free]');
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
  await page.click('#hud-pause');
  await expect(page.locator('#screen-paused')).toBeVisible();
  await expect(page.locator('#guide-open-paused')).toHaveText('How to do it');
  const before=await read(page,'vehicle()');
  await page.click('#guide-open-paused');
  await expect(page.locator('#guide-title')).toHaveText('Free Drive');
  await expect(page.locator('#screen-paused')).toBeHidden();
  await page.locator('#guide-list button').nth(3).click();
  await expect(page.locator('#guide-title')).toHaveText('Signals');
  await expectBehind(page);
  await closeGuide(page);
  await expect(page.locator('#screen-paused')).toBeVisible();
  expect(await read(page,'session()')).toBe('paused');
  // (The learner's own car is where it was: the guide has its own.)
  const after=await read(page,'vehicle()');
  expect(after.position).toEqual(before.position);
  await page.click('#resume-button');
  await expect.poll(()=>read(page,'session()')).toBe('running');
  await page.click('#hud-pause');
  await page.click('#end-button');
  await expect(page.locator('#screen-results')).toBeVisible({timeout:60_000});
  await page.click('#menu-button');

  // Test Route Scenarios: the decision sequence.
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await read(page,"openDecision('brentwood-1')");
  await openFromStart(page,'scenarios','Test Route Scenarios');
  await expect(page.locator('#guide-list button')).toContainText(['How a scenario works','The order at every turn','Moving off','Pulling up on the left','Emerging left','Emerging right',
    'Roundabouts','Mini-roundabouts','Pedestrian crossings','Traffic lights','Meeting traffic','When to wait and when to go','How faults are marked']);
  await page.locator('#guide-list button',{hasText:'Moving off'}).first().click();
  await expect(page.locator('#guide-steps li')).toHaveCount(9);
  await expectBehind(page);
  await closeGuide(page);
  expect(errors).toEqual([]);
});

test.describe('phone width',()=>{
  test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  test('G60: the guide fits a phone: the place above, the steps below, nothing off the side',async({page},testInfo)=>{
    test.setTimeout(300_000);
    await quiet(page);
    await page.goto('./');
    await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
    await page.click('[data-tab=learn]');
    await page.locator('#chapter-list .learn-row').nth(4).click();
    await page.locator('#chapter-items .learn-row',{hasText:'Parallel parking'}).first().click();
    await expect(page.locator('#exercise-detail')).toBeVisible({timeout:120_000});
    await page.click('#guide-open');
    await expect(page.locator('#guide-title')).toHaveText('Parallel park');
    expect((await guide(page)).guide).toBe('mock-parallel-park');
    await expectBehind(page);
    const sheet=(await page.locator('#guide-sheet').boundingBox())!;
    expect(sheet.x).toBeGreaterThanOrEqual(0);
    expect(sheet.x+sheet.width).toBeLessThanOrEqual(390);
    expect(sheet.y).toBeGreaterThan(844*.4);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    for(const id of ['guide-back','guide-replay','guide-next','guide-close','guide-camera']){
      const b=(await page.locator(`#${id}`).boundingBox())!;
      expect(b.x,id).toBeGreaterThanOrEqual(0);
      expect(b.x+b.width,id).toBeLessThanOrEqual(390);
      expect(b.height,id).toBeGreaterThanOrEqual(40);
    }
    for(let i=1;i<7;i++){
      await page.click('#guide-next');
      await expect.poll(async()=>(await guide(page)).playing,{timeout:20_000}).toBe(false);
      // (The step being shown is in view in the list.)
      await expect(page.locator('#guide-steps li.current')).toBeInViewport();
    }
    await page.screenshot({path:testInfo.outputPath('g60-phone.png')});
    // Parked close to the kerb and straight, behind the car at the kerb.
    const g=await guide(page);
    expect(Math.abs(g.car.h)).toBeLessThan(1);
    expect(g.car.x).toBeLessThan(-2.3);
  });
});
