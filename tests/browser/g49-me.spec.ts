import {expect,test,type Page} from '@playwright/test';

// The Me tab: drives, progress, history, leaderboard, invite, share and feedback on the tab itself, then the settings.
test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
const me={signedIn:true,id:'a',email:'learner@example.com',balance:4,allowances:{lesson:0,test:0,free:0},starterBought:false,referralCode:'ABCD2345',
  invited:0,rewarded:0,history:[],trial:{lesson:0,test:0,free:0},unlimitedUntil:null};
async function signedIn(page:Page){
  await page.route('**/access.json',r=>r.fulfill({json:{gate:true}}));
  await page.route('**/api/config',r=>r.fulfill({json:{gate:true,googleClientId:null,appleServicesId:null,appleRedirect:'',packs:[],devCheckout:false}}));
  await page.route('**/api/me',r=>r.fulfill({json:me}));
  await page.route('**/api/recent',r=>r.fulfill({json:{recent:[]}}));
  await page.route('**/api/board**',r=>r.fulfill({json:{centre:null,week:'',leaders:[],me:null}}));
}

test('G49: Me, signed in: the account, drives left, progress, history, leaderboard, invite, share and feedback',async({page})=>{
  await signedIn(page);
  await page.goto('./');
  await page.evaluate(()=>localStorage.setItem('dp-lessons-done',JSON.stringify(['moving-off-stopping','left-turns'])));
  await page.reload();
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await expect(page.locator('#account-chip')).toBeVisible({timeout:30_000});
  await page.click('[data-tab=me]');
  await expect(page.locator('#me-account-sub')).toHaveText('learner@example.com');
  await expect(page.locator('#me-rows .learn-row')).toHaveCount(7);
  await expect(page.locator('#me-drives')).toContainText('4 drives left');
  await expect(page.locator('#me-progress')).toContainText('2 of 11 lessons');
  await expect(page.locator('#home-menu')).toBeVisible();
  // Your drives and History open the account screen; History opened at the list.
  await page.click('#me-drives');
  await expect(page.locator('#screen-account')).toBeVisible();
  await page.click('#account-close');
  await page.click('#me-history');
  await expect(page.locator('details:has(#account-history)')).toHaveAttribute('open','');
  await page.click('#account-close');
  // Send feedback: the support page, already on "Suggestion or improvement".
  const popup=page.waitForEvent('popup');
  await page.click('#me-feedback');
  expect((await popup).url()).toContain('support.html?category=suggestion');
});

test('G49: Me without accounts (a preview copy): progress, share and feedback, no drives or invite',async({page})=>{
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-tab=me]');
  await expect(page.locator('#me-rows .learn-row')).toHaveCount(3);
  await expect(page.locator('#me-drives')).toHaveCount(0);
  await expect(page.locator('#me-invite')).toHaveCount(0);
  // Progress goes to Learn.
  await page.click('#me-progress');
  await expect(page.locator('[data-tab=learn]')).toHaveAttribute('aria-pressed','true');
});
