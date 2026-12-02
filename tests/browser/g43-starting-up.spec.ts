import type {ChildProcess} from 'node:child_process';
import {expect,test} from '@playwright/test';
import {startServer,stopServer} from './server';

// The accounts service's database not answering: the learner sees "starting up", never a crash, and the app carries
// on by itself once the service is back.
test.describe.configure({mode:'serial'});
let api:ChildProcess|undefined;
test.afterEach(async()=>{await stopServer(api);api=undefined});

test('G43: with the database unreachable the app shows the starting-up screen, not an error',async({page,request})=>{
  test.setTimeout(120_000);
  // (A database address nothing listens on: the server runs, and answers "starting".)
  api=await startServer({MONGODB_URI:'mongodb://127.0.0.1:9/dp_none?serverSelectionTimeoutMS=500'});
  const health=await request.get('/api/health');
  expect(health.status()).toBe(503);
  expect(await health.json()).toEqual({ok:false,db:false});
  expect((await request.get('/api/config')).status()).toBe(503);
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/access.json',r=>r.fulfill({json:{gate:true}}));
  await page.goto('./');
  await expect(page.locator('#starting-up')).toBeVisible({timeout:60_000});
  await expect(page.locator('#starting-up')).toContainText('The simulator is starting up');
  await expect(page.locator('#starting-retry')).toBeVisible();
  await expect(page.locator('#starting-up .brand')).toContainText('Driving Practice');
  await expect(page.locator('#starting-up a[href="support.html"]')).toHaveText('Contact support');
  await expect(page.locator('#starting-back')).toBeHidden();
  await page.waitForTimeout(6000);
  await expect(page.locator('#starting-up')).toBeVisible();
  await expect(page.locator('#screen-error')).toBeHidden();
  expect(errors).toEqual([]);
});

test('G43: it recovers by itself when the service is back, and Retry asks at once',async({page,request})=>{
  test.setTimeout(120_000);
  api=await startServer({});
  expect(await (await request.get('/api/health')).json()).toEqual({ok:true,db:true});
  let down=true,asked=0;
  const starting=(r:import('@playwright/test').Route)=>down?(asked++,r.fulfill({status:503,json:{error:'starting'}})):r.fallback();
  await page.route('**/api/config',starting);
  await page.route('**/api/me',starting);
  await page.route('**/access.json',r=>r.fulfill({json:{gate:true}}));
  await page.goto('./');
  await expect(page.locator('#starting-up')).toBeVisible({timeout:60_000});
  await expect(page.locator('#account-chip')).toBeHidden();
  // Retry asks again straight away (still down: the screen stays).
  const before=asked;
  await page.click('#starting-retry');
  await expect.poll(()=>asked).toBeGreaterThan(before);
  await expect(page.locator('#starting-up')).toBeVisible();
  // Back: nothing pressed, the screen goes and the account is read.
  down=false;
  await expect(page.locator('#starting-up')).toBeHidden({timeout:15_000});
  await expect(page.locator('#account-chip')).toBeVisible();
  await expect(page.locator('#screen-error')).toBeHidden();
});

test('G43: after a minute it says there is trouble and that the account is safe; from the Practical app there is a way back',async({page})=>{
  test.setTimeout(120_000);
  await page.clock.install();
  await page.route('**/api/**',r=>r.fulfill({status:503,json:{error:'starting'}}));
  await page.route('**/access.json',r=>r.fulfill({json:{gate:true}}));
  await page.goto('./?from=practical&back=https%3A%2F%2Fevil.example%2F');
  await expect(page.locator('#starting-up')).toBeVisible({timeout:60_000});
  await expect(page.locator('#starting-title')).toHaveText('The simulator is starting up');
  await expect(page.locator('#starting-back')).toHaveText('Back to Driving Practice');
  await page.clock.fastForward(70_000);
  await expect(page.locator('#starting-title')).toHaveText('We are having trouble right now');
  await expect(page.locator('#starting-text')).toHaveText('Your account and passes are safe. Please try again later.');
  await expect(page.locator('#starting-retry')).toBeVisible();
  // (An address that is not Driving Practice's is never followed: it goes back instead.)
  await page.click('#starting-back');
  await page.waitForTimeout(500);
  expect(new URL(page.url()).hostname).not.toBe('evil.example');
});
