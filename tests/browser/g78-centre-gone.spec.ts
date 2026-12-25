import {expect,test} from '@playwright/test';

test('G78: a learner whose test centre has left the list chooses again, with its town typed for them',async({page})=>{
  test.setTimeout(120_000);
  await page.addInitScript(()=>{
    for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive'])localStorage.setItem(k,'1');
    localStorage.setItem('dp-centre',JSON.stringify({label:'Enfield (Brancroft Way) test centre',lat:52.3063,lon:-1.9456,centre:'Enfield (Brancroft Way)',testCentre:true}));
  });
  await page.goto('./?tiles=0');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-tab=drive]');
  await expect(page.locator('#drive-centre')).toBeHidden();
  await page.click('#drive-choose');
  await expect(page.locator('#drive-query')).toHaveValue('Enfield');
  await page.locator('#drive-results button',{hasText:'Innova'}).click();
  await expect(page.locator('#drive-centre-name')).toHaveText('Enfield (Innova Business Park)');
});
