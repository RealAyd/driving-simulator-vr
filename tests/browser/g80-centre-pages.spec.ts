import {expect,test} from '@playwright/test';

// A test centre's own page (tools/site/pages.ts), as a learner finds it in a search on a phone.
test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});

test('from the list to a centre, and from its page into the simulator there',async({page})=>{
  test.setTimeout(240_000);
  // (The host sends a link into training on to /?go=…: withStatic, where the site is deployed from.)
  await page.route(/\/(?:scenario|test|drive)\/[a-z0-9-]+$/,r=>r.fulfill({status:302,headers:{location:`/?go=${new URL(r.request().url()).pathname.slice(1)}`}}));
  const across=()=>page.evaluate(()=>document.documentElement.scrollWidth);
  await page.goto('/test-centres.html');
  expect(await across()).toBe(390);
  await page.getByRole('link',{name:'Goodmayes (London)',exact:true}).click();
  await expect(page.getByRole('heading',{level:1})).toContainText('Goodmayes (London)');
  expect(await across()).toBe(390);
  await page.getByRole('link',{name:'Practise at Goodmayes (London)'}).click();
  await expect(page.locator('#start-practice')).toHaveText("I'm ready - Start",{timeout:200_000});
  await expect(page.locator('#exercise-title')).toContainText('Goodmayes');
});
