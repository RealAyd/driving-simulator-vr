import type {ChildProcess} from 'node:child_process';
import {expect,test,type Page} from '@playwright/test';
import {startServer,stopServer} from './server';

// Inside the Practical app (its web view's user-agent tag, or ?app=practical): nothing is sold or priced, there is no
// link-to-Practical step, and VR is not offered. Outside it, nothing changes.
test.describe.configure({mode:'serial'});
let api:ChildProcess;
test.beforeAll(async()=>{api=await startServer({})});
test.afterAll(()=>stopServer(api));

async function open(page:Page,path:string){
  await page.route('**/access.json',r=>r.fulfill({json:{gate:true}}));
  await page.goto(path);
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await expect(page.locator('#account-chip')).toBeVisible({timeout:60_000});
}
const SHOP=['#view-passes','#offer-banner','#pack-list','#practical-box','.other-app','#xr-button','#viewer-details','#ways-home'];

test('G45: inside the app there is no shop, no price, no way to buy on the web and no VR offer',async({page})=>{
  // (The app is opened twice, each up to a minute without a graphics card.)
  test.setTimeout(240_000);
  await open(page,'./?app=practical');
  await expect(page.locator('html')).toHaveClass(/in-app/);
  for(const sel of SHOP)await expect(page.locator(sel),sel).toBeHidden();
  // The paywall, as a learner with nothing left would meet it: Premium, said without a price or a pass.
  await page.evaluate(()=>{const s=document.getElementById('screen-account')!;s.hidden=false;s.dataset['mode']='paywall';
    document.getElementById('account-signin')!.hidden=true;document.getElementById('account-main')!.hidden=false});
  await expect(page.locator('#inapp-premium')).toHaveText('Get Premium in the Driving Practice app.');
  await expect(page.locator('#pack-list')).toBeHidden();
  await expect(page.locator('#pack-list button')).toHaveCount(0);
  await expect(page.locator('#ways-paywall')).toBeHidden();
  const seen=await page.locator('#screen-account').innerText();
  expect(seen).not.toMatch(/£|\bpass(es)?\b|vr\.drivingpractice\.live|Stripe|Refunds/i);
  // (Kept for the visit: the next page without the flag is still inside the app.)
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await expect(page.locator('html')).toHaveClass(/in-app/);
});

test('G45: the app\'s own web view is recognised by its user-agent tag',async({browser})=>{
  const context=await browser.newContext({userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36 DrivingPracticeApp/1.0'});
  const page=await context.newPage();
  await open(page,'./');
  await expect(page.locator('html')).toHaveClass(/in-app/);
  await expect(page.locator('#view-passes')).toBeHidden();
  await context.close();
});

test('G45: in a browser nothing changes: the passes are there',async({page})=>{
  await open(page,'./');
  await expect(page.locator('html')).not.toHaveClass(/in-app/);
  await expect(page.locator('#view-passes')).toBeVisible();
  await expect(page.locator('#inapp-premium')).toBeHidden();
});
