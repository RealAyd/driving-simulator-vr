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
  await expect(page.locator('#me-rows .learn-row')).toHaveCount(7);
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
  // Leave a review: the thumbs page first.
  const rate=page.waitForEvent('popup');
  await page.click('#me-review');
  expect((await rate).url()).toContain('rate.html?from=me');
  // Send feedback: the support page, already on "Suggestion or improvement".
  const popup=page.waitForEvent('popup');
  await page.click('#me-feedback');
  expect((await popup).url()).toContain('support.html?category=suggestion');
});

test('G49: Me without accounts (a preview copy): progress, share and feedback, no drives or invite',async({page})=>{
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-tab=me]');
  await expect(page.locator('#me-rows .learn-row')).toHaveCount(4);
  await expect(page.locator('#me-drives')).toHaveCount(0);
  await expect(page.locator('#me-invite')).toHaveCount(0);
  // Progress goes to Learn.
  await page.click('#me-progress');
  await expect(page.locator('[data-tab=learn]')).toHaveAttribute('aria-pressed','true');
});

test('G49: rate page: thumbs up shows the stores, thumbs down asks what is lacking and sends a suggestion',async({page})=>{
  let sent:any=null;
  await page.route('**/api/support/tickets',async r=>{sent=r.request().postDataJSON();await r.fulfill({json:{ref:'DP-1'}})});
  await page.goto('./rate.html?from=centre-released&centre=Stafford');
  await page.getByRole('button',{name:'Thumbs up'}).click();
  // This test browser is neither phone: both stores.
  await expect(page.locator('#store-ios')).toBeVisible();
  await expect(page.locator('#store-android')).toBeVisible();
  await expect(page.locator('#store-ios')).toHaveAttribute('href',/apps\.apple\.com\/gb\/app\/driving-practice\/id6785455287/);
  await page.goto('./rate.html?from=centre-released&centre=Stafford');
  await page.getByRole('button',{name:'Thumbs down'}).click();
  await expect(page.locator('#tell h1')).toHaveText("We'd fix it if you let us know what is lacking");
  await page.fill('#what','More routes near my centre please');
  await page.fill('#email','learner@example.com');
  await page.click('#send');
  await expect(page.locator('#thanks')).toBeVisible();
  expect(sent.category).toBe('suggestion');
  expect(sent.description).toContain('centre-released, Stafford');
});

test.describe('on an iPhone',()=>{
  test.use({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'});
  test('G49: rate page on an iPhone: thumbs up opens the App Store review',async({page})=>{
    await page.route('https://apps.apple.com/**',r=>r.fulfill({body:'store'}));
    await page.goto('./rate.html');
    await page.getByRole('button',{name:'Thumbs up'}).click();
    await page.waitForURL(/apps\.apple\.com.*write-review/);
  });
});
