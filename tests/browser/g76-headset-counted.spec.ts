import type {ChildProcess} from 'node:child_process';
import fs from 'node:fs';
import {expect,test,type Page} from '@playwright/test';
import {startServer,stopServer} from './server';

// The headset button (an emulated headset: iwer) with the accounts service (server/) running locally with fakes.
let api:ChildProcess;
test.beforeAll(async()=>{api=await startServer({})});
test.afterAll(()=>stopServer(api));
const IWER=fs.readFileSync(new URL('../../node_modules/iwer/build/iwer.min.js',import.meta.url),'utf8');
const inHeadset=(page:Page)=>page.evaluate(()=>!!(window as any).headset.activeSession);
const session=(page:Page)=>page.evaluate(()=>(window as any).__drivingPractice.session());

test('G76: a drive started with the headset button is checked and counted as one from Start; with none left it does not start',async({page})=>{
  test.setTimeout(240_000);
  const drives:Array<{status:number;id?:string}>=[],ended:string[]=[];
  await page.addInitScript(`${IWER};(()=>{const x=new IWER.XRDevice(IWER.metaQuest3);x.installRuntime({forceInstall:true});window.headset=x})();
    for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive'])localStorage.setItem(k,'1')`);
  await page.route(/babylonjs\.com/,r=>r.abort());
  await page.route('**/access.json',r=>r.fulfill({json:{gate:true}}));
  page.on('response',async r=>{
    if(/\/api\/drives$/.test(r.url()))drives.push({status:r.status(),id:(await r.json().catch(()=>({}))).driveId});
    const e=/\/api\/drives\/([\w-]+)\/ended$/.exec(r.url());if(e&&r.status()===200)ended.push(e[1]!);
  });
  await page.goto('./?tiles=0');
  await expect(page.locator('#account-chip')).toBeVisible({timeout:90_000});
  await page.click('[data-tab=me]');
  await page.click('#xr-button');
  await expect.poll(()=>inHeadset(page),{timeout:60_000}).toBe(true);
  expect(await session(page)).toBe('running');
  expect(drives).toEqual([{status:200,id:expect.any(String)}]);
  // Left part-way: told of the same drive, and the free drive is still there.
  await page.evaluate(()=>{document.getElementById('hud-pause')!.click()});
  await expect.poll(()=>inHeadset(page)).toBe(false);
  await page.click('#end-button');
  await expect.poll(()=>ended).toEqual([drives[0]!.id]);
  // Completed (as the app reports it), the free drive is used: the button then asks to sign up, and stays out of the headset.
  const {driveId}=await (await page.request.post('/api/drives',{data:{kind:'free',scenario:'goodmayes-free-drive'},headers:{Origin:'http://localhost:4173'}})).json();
  await page.request.post(`/api/drives/${driveId}/completed`,{data:{},headers:{Origin:'http://localhost:4173'}});
  await page.reload();
  await expect(page.locator('#account-chip')).toBeVisible({timeout:90_000});
  await page.click('[data-tab=me]');
  await page.click('#xr-button');
  await expect(page.locator('#screen-account')).toBeVisible();
  expect(await inHeadset(page)).toBe(false);
  expect(await session(page)).toBe('ready');
});
