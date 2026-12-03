import {expect,test} from '@playwright/test';

// The tab bar and Learn: chapters with where the learner stands, a chapter's lessons with the next one to do, and
// Back to where a lesson was opened from. Next up on Home starts the same next lesson.
test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});

test('G47: Learn: chapters with progress, a chapter page with Next, back to where it was opened',async({page},testInfo)=>{
  test.setTimeout(180_000);
  await page.goto('./');
  await page.evaluate(()=>localStorage.setItem('dp-lessons-done',JSON.stringify(['moving-off-stopping','left-turns'])));
  await page.reload();
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await expect(page.locator('#next-up-title')).toHaveText('Moving off safely');
  await page.click('[data-tab=learn]');
  await expect(page.locator('[data-tab=learn]')).toHaveAttribute('aria-pressed','true');
  const chapters=page.locator('#chapter-list .learn-row');
  await expect(chapters).toHaveCount(6);
  await expect(chapters.nth(0)).toContainText('1 of 2 done');
  await expect(chapters.nth(1)).toContainText('Junctions');
  await expect(chapters.nth(1)).toContainText('1 of 5 done');
  await expect(chapters.nth(2)).toContainText('Not started');
  await page.screenshot({path:testInfo.outputPath('g47-learn.png')});
  await chapters.nth(1).click();
  await expect(page.locator('#chapter-title')).toHaveText('Junctions');
  await expect(page.locator('#chapter-items .learn-row')).toHaveCount(5);
  await expect(page.locator('#chapter-items .learn-row.done')).toHaveCount(1);
  await expect(page.locator('#chapter-next-title')).toHaveText('Turning right into side roads');
  await page.screenshot({path:testInfo.outputPath('g47-chapter.png')});
  await page.click('#chapter-next');
  await expect(page.locator('#exercise-detail')).toBeVisible();
  await expect(page.locator('#exercise-briefing')).toContainText('Turning right into side roads');
  await expect(page.locator('#exercise-back')).toHaveText('← Junctions');
  await page.click('#exercise-back');
  await expect(page.locator('#chapter-title')).toBeVisible();
  await page.click('#chapter-back');
  await expect(chapters).toHaveCount(6);
  // Home: Next up opens the next one; Back comes home.
  await page.click('[data-tab=home]');
  await page.click('#next-up');
  await expect(page.locator('#exercise-detail')).toBeVisible();
  await expect(page.locator('#exercise-back')).toHaveText('← Home');
  await page.click('#exercise-back');
  await expect(page.locator('#home-main')).toBeVisible();
  await expect(page.locator('[data-tab=home]')).toHaveAttribute('aria-pressed','true');
});

test('G47: Next up offers the weakest spot (the drill where the most kept fault happened) until it is driven clean 3 times in a row',async({page})=>{
  await page.goto('./');
  await page.evaluate(()=>{
    localStorage.setItem('dp-faults',JSON.stringify([
      {exercise:'zebra',ruleId:'approach.speed',explanation:'Too fast',x:1,z:2,at:2},
      {exercise:'zebra',ruleId:'approach.speed',explanation:'Too fast',x:1,z:2,at:1},
      {exercise:'brentwood',ruleId:'signal',explanation:'No signal',x:3,z:4,at:3}]));
    localStorage.setItem('dp-clean-runs',JSON.stringify({zebra:1}));
  });
  await page.reload();
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await expect(page.locator('#next-up-label')).toHaveText('Work on · 1 of 3 clean in a row');
  await expect(page.locator('#next-up-title')).toHaveText('Zebra crossing');
  await page.click('#next-up');
  await expect(page.locator('#exercise-title')).toHaveText('Zebra crossing');
  // Mastered (3 clean in a row): back to the next thing to learn.
  await page.evaluate(()=>{localStorage.setItem('dp-clean-runs',JSON.stringify({zebra:3,brentwood:3}))});
  await page.reload();
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await expect(page.locator('#next-up-label')).toHaveText('Next up');
});
