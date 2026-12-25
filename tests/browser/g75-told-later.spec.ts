import type {ChildProcess} from 'node:child_process';
import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';
import {startServer,stopServer} from './server';

// With the accounts service (server/) running locally with fakes.
let api:ChildProcess;
test.beforeAll(async()=>{api=await startServer({})});
test.afterAll(()=>stopServer(api));
const open=async(page:Page)=>{
  await page.addInitScript(()=>{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive'])localStorage.setItem(k,'1')});
  await page.route('**/access.json',r=>r.fulfill({json:{gate:true}}));
  await page.goto('./?tiles=0');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await expect(page.locator('#account-chip')).toBeVisible({timeout:60_000});
};

test('G75: a drive that ends without a connection is told once it is back',async({page,context})=>{
  test.setTimeout(240_000);
  const told:number[]=[];
  await open(page);
  page.on('response',r=>{if(/\/api\/drives\/[\w-]+\/ended$/.test(r.url()))told.push(r.status())});
  await pick(page,'moving-off');
  await page.click('#start-practice');
  const session=()=>page.evaluate(()=>(window as any).__drivingPractice.session());
  await expect.poll(session,{timeout:120_000}).toBe('running');
  await context.setOffline(true);
  await page.evaluate(()=>{document.getElementById('hud-pause')!.click();document.getElementById('end-button')!.click()});
  await expect.poll(session).toBe('finished');
  await page.waitForTimeout(1000);
  expect(told).toEqual([]);
  await context.setOffline(false);
  await expect.poll(()=>told,{timeout:15_000}).toEqual([200]);
});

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
