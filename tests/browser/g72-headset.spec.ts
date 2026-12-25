import fs from 'node:fs';
import {expect,test,type Page} from '@playwright/test';

// A drive in a WebXR headset (emulated: iwer), first visit and all.
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const IWER=fs.readFileSync(new URL('../../node_modules/iwer/build/iwer.min.js',import.meta.url),'utf8');
const enter=async(page:Page,url:string)=>{
  await page.addInitScript(`${IWER};(()=>{const x=new IWER.XRDevice(IWER.metaQuest3);x.installRuntime({forceInstall:true});window.headset=x})();
    Object.defineProperty(navigator,'webdriver',{get:()=>false});for(const k of ['dp-tour-home','dp-tour-place'])localStorage.setItem(k,'1')`);
  await page.goto(url);
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  await page.click('[data-tab=me]');
  await page.click('#xr-button');
  await expect.poll(()=>page.evaluate(()=>!!(window as any).headset.activeSession),{timeout:30_000}).toBe(true);
};

test('G72: the drive goes on in a headset, and asks for nothing from another site',async({page})=>{
  const errors:string[]=[],away:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/babylonjs\.com/,r=>{away.push(r.request().url());return r.abort()});
  await enter(page,'./?tiles=0');
  await page.waitForTimeout(6000);
  expect(errors).toEqual([]);
  expect(away.filter(u=>/hand/i.test(u))).toEqual([]);
  expect(await read(page,'session()')).toBe('running');
});
