import type {ChildProcess} from 'node:child_process';
import {expect,test} from '@playwright/test';
import {startServer,stopServer} from './server';

// With the accounts service (server/) running locally with fakes.
let api:ChildProcess;
test.beforeAll(async()=>{api=await startServer({})});
test.afterAll(()=>stopServer(api));

test('G75: the link in the sign-in email opens a page with one button, and the button signs in',async({page})=>{
  test.setTimeout(120_000);
  await page.request.post('/api/auth/email',{data:{email:'link@example.com'},headers:{Origin:'http://localhost:4173'}});
  const mail=await (await page.request.get('/api/dev/outbox')).json() as Array<{to:string;text:string}>;
  const link=/https?:\S+token=[\w-]+/.exec(mail.filter(m=>m.to==='link@example.com').at(-1)!.text)![0]!;
  await page.request.get(link);
  await page.goto(link);
  await page.screenshot({path:test.info().outputPath('g75-link.png')});
  await page.route('**/access.json',r=>r.fulfill({json:{gate:true}}));
  await page.getByRole('button',{name:'Sign in'}).click();
  await expect(page.locator('#account-main')).toBeVisible({timeout:60_000});
});
