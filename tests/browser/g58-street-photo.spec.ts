import {expect,test} from '@playwright/test';

// Street photo: during a Scenarios drive at a real place, the camera button shows a real photo of the spot, facing
// the car's way, with Mapillary's credit; tapping the photo closes it. Without photos on, there is no button.
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=','base64');
const shots=process.env.STREET_PHOTO_SHOT;
test.use({deviceScaleFactor:2});
for(const on of [true,false])test(`G58: street photo ${on?'during a drive':'off without a token'}`,async({page})=>{
  test.setTimeout(400_000);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const asked:URL[]=[];
  // (Signed in as an admin on the gated site, as production always is.)
  await page.route('**/api/**',r=>r.fulfill({status:404,json:{}}));
  await page.route('**/api/drives',r=>r.fulfill({json:{driveId:'d1',balance:0}}));
  await page.route('**/access.json',r=>r.fulfill({json:{gate:true}}));
  await page.route('**/api/me',r=>r.fulfill({json:{signedIn:true,admin:true,id:'a',email:'learner@example.com',balance:0,allowances:{lesson:0,test:0,free:0},
    starterBought:false,referralCode:'ABCD2345',invited:0,rewarded:0,history:[],trial:{lesson:0,test:0,free:0},unlimitedUntil:null}}));
  await page.route('**/api/config',r=>r.fulfill({json:{gate:true,googleClientId:null,appleServicesId:null,appleRedirect:'',packs:[],devCheckout:false,streetPhotos:on}}));
  await page.route('**/api/street-photo?*',r=>{asked.push(new URL(r.request().url()));return r.fulfill({json:{id:'123',url:'https://img.test/street.png',capturedAt:'2025-06-01',creator:'someone',link:'https://www.mapillary.com/app/?pKey=123'}})});
  await page.route('https://img.test/**',r=>r.fulfill({body:PNG,contentType:'image/png'}));
  await page.setViewportSize({width:844,height:390});
  await page.addInitScript(()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1')}catch{}});
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  await page.evaluate(`window.__drivingPractice.openDecision('stafford-1')`);
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:300_000});
  await page.click('#start-practice');
  await expect(page.locator('#hud')).toBeVisible({timeout:120_000});
  if(!on){await page.waitForTimeout(2000);await expect(page.locator('#hud-photo')).toBeHidden();expect(errors).toEqual([]);return}
  const button=page.locator('#hud-photo');
  await expect(button).toBeVisible();
  await button.click();
  await expect(page.locator('#street-photo img')).toBeVisible();
  await expect(page.locator('#street-photo-credit')).toHaveText('Mapillary · someone · 2025-06 · CC BY-SA');
  await expect(button).toHaveAttribute('aria-pressed','true');
  // (At Stafford, facing a compass bearing.)
  const q=asked[0]!.searchParams;
  expect(Math.abs(Number(q.get('lat'))-52.8)).toBeLessThan(.1);
  expect(Math.abs(Number(q.get('lon'))+2.1)).toBeLessThan(.2);
  expect(Number(q.get('heading'))).toBeGreaterThanOrEqual(0);
  expect(Number(q.get('heading'))).toBeLessThan(360);
  if(shots)await page.screenshot({path:shots});
  await page.click('#street-photo img');
  await expect(page.locator('#street-photo')).toBeHidden();
  await expect(button).toHaveAttribute('aria-pressed','false');
  expect(errors).toEqual([]);
});
