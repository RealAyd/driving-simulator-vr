import {expect,test,type Page} from '@playwright/test';

// The Me tab: drives, progress, history, invite, share and feedback on the tab itself, then the settings.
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

test('G49: Me, signed in: the account, drives left, progress, history, invite, share and feedback (no leaderboard while it is off)',async({page})=>{
  await signedIn(page);
  await page.goto('./');
  await page.evaluate(()=>localStorage.setItem('dp-lessons-done',JSON.stringify(['moving-off-stopping','left-turns'])));
  await page.reload();
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await expect(page.locator('#account-chip')).toBeVisible({timeout:30_000});
  await page.click('[data-tab=me]');
  await expect(page.locator('#me-account-sub')).toHaveText('learner@example.com');
  await expect(page.locator('#me-rows .learn-row')).toHaveCount(8);
  await expect(page.locator('#me-board')).toHaveCount(0);
  await expect(page.locator('#board-home')).toBeHidden();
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
  // Leave a review (a phone shows its own store; this test browser is neither, so both).
  await expect(page.locator('#me-review-ios')).toContainText('Review on the App Store');
  await expect(page.locator('#me-review-android')).toContainText('Review on Google Play');
  const store=page.waitForEvent('popup');
  await page.click('#me-review-ios');
  expect((await store).url()).toContain('apps.apple.com/gb/app/driving-practice/id6785455287');
  // Send feedback: the support page, already on "Suggestion or improvement".
  const popup=page.waitForEvent('popup');
  await page.click('#me-feedback');
  expect((await popup).url()).toContain('support.html?category=suggestion');
});

test('G49: Me without accounts (a preview copy): progress, share and feedback, no drives or invite',async({page})=>{
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-tab=me]');
  await expect(page.locator('#me-rows .learn-row')).toHaveCount(5);
  await expect(page.locator('#me-drives')).toHaveCount(0);
  await expect(page.locator('#me-invite')).toHaveCount(0);
  // Progress goes to Learn.
  await page.click('#me-progress');
  await expect(page.locator('[data-tab=learn]')).toHaveAttribute('aria-pressed','true');
});

test.describe('on an iPhone',()=>{
  test.use({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'});
  test('G49: Me on an iPhone: one Leave a review, to the App Store',async({page})=>{
    await page.goto('./');
    await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
    await page.click('[data-tab=me]');
    await expect(page.locator('#me-review-ios')).toContainText('Leave a review');
    await expect(page.locator('#me-review-android')).toHaveCount(0);
  });
});
