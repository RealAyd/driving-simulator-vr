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

test('G72: in a headset the first drive is not held by a tour on the page, every frame is drawn, and the view does not tip with the car',async({page})=>{
  await page.route(/babylonjs\.com/,r=>r.abort());
  // (A phone's picture, as a headset that is a computer of its own has: a phone's screen is held to 30 frames a second.)
  await enter(page,'./?tiles=0&quality=phone');
  await page.waitForTimeout(1500);
  await expect.soft(page.locator('#tour')).toBeHidden();
  // (Nothing to draw, so frames come as fast as they are asked for.)
  const seen=await page.evaluate(async()=>{
    const D=(window as any).__drivingPractice,{scene}=D.stillScene(),car=scene.getTransformNodeByName('learner-car'),out={drawn:0,asked:0,tip:0,speed:0};
    for(const m of scene.meshes)m.setEnabled(false);
    scene.onAfterRenderObservable.add(()=>{out.drawn++;out.tip=Math.max(out.tip,Math.abs(car.rotation.x),Math.abs(car.rotation.z));out.speed=Math.max(out.speed,D.vehicle().speed)});
    const session=(window as any).headset.activeSession,next=()=>{out.asked++;session.requestAnimationFrame(next)};session.requestAnimationFrame(next);
    const key=(type:string,code:string)=>window.dispatchEvent(new KeyboardEvent(type,{code,key:code==='KeyW'?'w':'s',bubbles:true}));
    key('keydown','KeyW');await new Promise(r=>setTimeout(r,3000));key('keyup','KeyW');key('keydown','KeyS');await new Promise(r=>setTimeout(r,1000));
    return out;
  });
  expect.soft(seen.speed).toBeGreaterThan(2);
  expect.soft(seen.tip).toBe(0);
  expect.soft(seen.asked).toBeGreaterThan(120);
  expect.soft(seen.drawn).toBeGreaterThan(seen.asked*.9);
});
