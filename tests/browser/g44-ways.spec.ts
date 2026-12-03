import {expect,test} from '@playwright/test';

// What each device gives you: said in the menu and on the paywall (and in the home tour), so nobody buys expecting a
// headset's experience on a phone.
test('G44: the menu and the paywall say what a phone, a computer and a VR headset each give',async({page})=>{
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-tab=me]');
  await page.click('#ways-home');
  const rows=page.locator('#ways-dialog .ways li b');
  await expect(rows).toHaveText(['Phone','Computer','VR headset']);
  await expect(page.locator('#ways-dialog')).toContainText('Turn your head to check mirrors');
  // The headset guide: the steps for a phone headset, from there.
  await page.click('#ways-guide');
  await expect(page.locator('#ways-dialog')).toBeHidden();
  await expect(page.locator('#headset-dialog .guide-steps li')).toHaveCount(4);
  await expect(page.locator('#headset-dialog')).toContainText('Sit in the car');
  await page.click('#headset-dialog button');
  await expect(page.locator('#headset-dialog')).toBeHidden();
  // On the account screen it is there for the paywall only.
  await page.evaluate(()=>{const s=document.getElementById('screen-account')!;s.hidden=false;s.dataset['mode']='paywall';document.getElementById('account-main')!.hidden=false});
  await expect(page.locator('#ways-paywall .ways li b')).toHaveText(['Phone','Computer','VR headset']);
  await page.evaluate(()=>{document.getElementById('screen-account')!.dataset['mode']='account'});
  await expect(page.locator('#ways-paywall')).toBeHidden();
  // Nowhere is the phone called immersive.
  expect((await page.locator('body').innerText()).toLowerCase()).not.toContain('immersive');
});
