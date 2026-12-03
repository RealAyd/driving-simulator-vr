import {expect,test} from '@playwright/test';

// The Drive tab: the learner's test centre, chosen once and kept; under it its mock test, free drive and its own
// Scenarios routes; Back from a route comes to Drive.
test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});

test('G48: Drive: choose a test centre once; its mock test, free drive and Scenarios routes',async({page},testInfo)=>{
  test.setTimeout(180_000);
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-tab=drive]');
  await expect(page.locator('#drive-choose')).toBeVisible();
  await page.screenshot({path:testInfo.outputPath('g48-empty.png')});
  await page.click('#drive-choose');
  await page.click('#drive-browser summary >> text=A–D');
  await page.click('#drive-browser button:has(b:text-is("Brentwood (London)"))');
  await expect(page.locator('#drive-centre-name')).toHaveText('Brentwood (London)');
  const rows=page.locator('#drive-actions .learn-row b');
  await expect(rows).toHaveText(['Mock test','Free drive','Brentwood route 1','Brentwood route 2']);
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
});
