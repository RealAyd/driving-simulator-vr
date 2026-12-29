import {expect,test} from '@playwright/test';
import {titlesOf} from './sets';

// The Drive tab: every way to drive, before a test centre is chosen too (a mock test asks for one first, then opens
// there); the test centre is kept; its own Scenarios routes; Manoeuvres, each one started on its own; Back comes to Drive.
test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});

test('G48: Drive: choose a test centre once; its mock test, free drive and Scenarios routes',async({page},testInfo)=>{
  test.setTimeout(180_000);
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-tab=drive]');
  await expect(page.locator('#drive-choose')).toBeVisible();
  const rows=page.locator('#drive-actions .learn-row b');
  await expect(rows).toHaveText(['Mock test','Free drive','Manoeuvres','Test Route Scenarios']);
  await page.screenshot({path:testInfo.outputPath('g48-empty.png')});
  // Manoeuvres: each one on its own, opened ready to start; Back comes to Drive.
  await page.locator('#drive-actions .learn-row',{hasText:'Manoeuvres'}).click();
  await expect(page.locator('#chapter-items .learn-row b')).toHaveText(['Emergency stop','Pulling up on the right','Parallel parking','Forward bay park','Reverse bay park','Manoeuvres and the emergency stop']);
  await expect(page.locator('#chapter-back')).toHaveText('← Drive');
  await page.click('#chapter-back');
  await expect(page.locator('#drive-choose')).toBeVisible();
  // A mock test before a test centre is chosen: the picker, and the chosen centre opens for it.
  await page.locator('#drive-actions .learn-row',{hasText:'Mock test'}).click();
  await expect(page.locator('#drive-query')).toBeVisible();
  await page.click('#drive-browser summary >> text=A–D');
  await page.click('#drive-browser button:has(b:text-is("Brentwood (London)"))');
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:120_000});
  // (Its sheet is there behind the loading screen already, and the button has its words as that goes.)
  await expect(page.locator('#busy')).toBeHidden({timeout:120_000});
  await expect(page.locator('#exercise-back')).toHaveText('← Drive');
  await page.click('#exercise-back');
  await expect(page.locator('#drive-centre-name')).toHaveText('Brentwood (London)');
  await expect(rows).toHaveText(['Mock test','Free drive','Manoeuvres',...titlesOf('brentwood'),'Test Route Scenarios']);
  await page.screenshot({path:testInfo.outputPath('g48-centre.png')});
  // Kept: still there after a reload.
  await page.reload();
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-tab=drive]');
  await expect(page.locator('#drive-centre-name')).toHaveText('Brentwood (London)');
  // A route opens ready to start; Back comes to Drive.
  await page.locator('#drive-actions .learn-row',{hasText:'Brentwood route 1'}).click();
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:90_000});
  await expect(page.locator('#exercise-back')).toHaveText('← Drive');
  await page.click('#exercise-back');
  await expect(page.locator('#drive-centre-name')).toBeVisible();
  // Change: the picker again.
  await page.click('#drive-change');
  await expect(page.locator('#drive-query')).toBeVisible();
  await page.click('#drive-picker-back');
  await expect(page.locator('#drive-centre')).toBeVisible();
  // With a test centre kept, Home's Mock tests card opens its mock test, ready to start; Back comes to Drive, where Somewhere
  // else opens the mock test places.
  await page.click('[data-tab=home]');
  await page.click('[data-drive-mode=test]');
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:90_000});
  await expect(page.locator('#exercise-detail h1')).toHaveText('Brentwood (London) test centre (mock test)');
  await expect(page.locator('#exercise-back')).toHaveText('← Drive');
  await page.click('#exercise-back');
  await expect(page.locator('[data-tab=drive]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#drive-centre-name')).toHaveText('Brentwood (London)');
  await page.locator('#drive-more .learn-row',{hasText:'Somewhere else'}).click();
  await expect(page.locator('#place-title')).toHaveText('Mock Tests');
});

test('G48: a test centre chosen in the places the first time is kept, and the cards then open Drive',async({page})=>{
  test.setTimeout(180_000);
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-drive-mode=free]');
  await expect(page.locator('#place-title')).toHaveText('Free Drive');
  await page.click('#centre-browser summary >> text=A–D');
  await page.click('#centre-browser button:has(b:text-is("Brentwood (London)"))');
  // (Kept as it is chosen, before the area is built.)
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dp-centre')??'null')?.centre)).toBe('Brentwood (London)');
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-drive-mode=free]');
  await expect(page.locator('#drive-centre-name')).toHaveText('Brentwood (London)');
});
