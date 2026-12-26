import {expect,test} from '@playwright/test';

// The name of a set is the heading of its briefing, however long it is (79 of them were set as an ordinary line).
test('G83: a set with a long name has it as its heading',async({page})=>{
  // (A big set is built in 70 to 90 s on one slow core, as GitHub's machines have when they are full.)
  test.setTimeout(300_000);
  await page.goto('/');
  await page.waitForFunction(()=>!!(window as any).__drivingPractice,null,{timeout:60_000});
  await page.evaluate(()=>{void (window as any).__drivingPractice.openDecision('peterborough-1')});
  await expect(page.locator('#exercise-briefing')).toContainText('Boongate',{timeout:240_000});
  await expect(page.locator('#exercise-briefing h2')).toHaveText("Peterborough: Fengate, Bishop's Road and Boongate: scenarios");
});
