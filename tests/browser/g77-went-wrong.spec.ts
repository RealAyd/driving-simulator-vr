import {expect,test,type Page} from '@playwright/test';

// What goes wrong on a learner's phone is said, with a way on: never a dark screen, a Loading that does not end, or a choice not kept.
const seen=()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive'])localStorage.setItem(k,'1')}catch{/* storage off */}};
const session=(page:Page)=>page.evaluate(()=>(window as any).__drivingPractice?.session());
const home=async(page:Page)=>{await page.goto('./?tiles=0');await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000})};
const lose=(page:Page,back:boolean)=>page.evaluate(async back=>{
  const x=(window as any).__drivingPractice.stillScene().scene.getEngine()._gl.getExtension('WEBGL_lose_context');
  x.loseContext();
  if(back){await new Promise(r=>setTimeout(r,500));x.restoreContext()}
},back);
// (The longest takes 112 to 179 s on GitHub's machines, 189 to 193 on a slow one, 80 to 93 of them for Goodmayes to open.)
test.beforeEach(async({page})=>{test.setTimeout(420_000);await page.addInitScript(seen)});

test('G77: with the browser\'s storage off, a test centre chosen is the learner\'s for the visit',async({page})=>{
  await page.addInitScript(()=>{for(const k of ['localStorage','sessionStorage'])Object.defineProperty(window,k,{get(){throw new DOMException('denied','SecurityError')}})});
  await home(page);
  await page.click('[data-tab=drive]');
  await page.click('#drive-choose');
  await page.fill('#drive-query','Salisbury');
  await page.locator('#drive-results button').first().click();
  await expect(page.locator('#drive-centre-name')).toHaveText('Salisbury');
  await expect(page.locator('#drive-choose')).toBeHidden();
});

test('G77: a browser too old to read the app is told so, not left at Loading',async({page})=>{
  await page.route(/\/assets\/index-[^/]*\.js$/,r=>r.fulfill({contentType:'text/javascript',body:'const a=@@;'}));
  await page.goto('./?tiles=0');
  await expect(page.locator('#error-message')).toContainText('up-to-date');
  await expect(page.locator('#screen-loading')).toBeHidden();
});

test('G77: a browser without WebGL 2 is told so, not shown black houses',async({page})=>{
  await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,t:string,...a:unknown[]){return t==='webgl2'?null:(get as any).call(this,t,...a)} as any});
  await page.goto('./?tiles=0');
  await expect(page.locator('#error-message')).toContainText('up-to-date',{timeout:30_000});
});

test('G77: the picture lost in a drive: given back, the drive goes on; not given back, Reload is offered and gets home',async({page})=>{
  await home(page);
  await page.click('[data-tab=drive]');
  await page.locator('#drive-more button',{hasText:'Goodmayes'}).click();
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:150_000});
  await expect(page.locator('#busy')).toBeHidden({timeout:150_000});
  await page.click('#start-practice');
  await expect.poll(()=>session(page),{timeout:90_000}).toBe('running');
  await expect(page.locator('#busy')).toBeHidden({timeout:60_000});
  await lose(page,true);
  await page.waitForTimeout(6500);
  expect(await session(page)).toBe('running');
  await lose(page,false);
  await expect(page.locator('#error-reload')).toBeVisible({timeout:15_000});
  await page.click('#error-reload');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  expect(await session(page)).toBe('ready');
});

test('G77: the picture lost while the cars are still loading: the app opens again, and nothing comes back wrong',async({page})=>{
  await page.route(/\/models\/.*\.glb$/,async r=>{await new Promise(d=>setTimeout(d,4000));await r.continue().catch(()=>{})});
  await home(page);
  await page.evaluate(()=>{(window as any).before=true});
  await lose(page,true).catch(()=>{/* the page went */});
  await expect.poll(()=>page.evaluate(()=>(window as any).before??false).catch(()=>true),{timeout:30_000}).toBe(false);
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
});

test('G77: motion refused for the phone\'s holder: said where it can be seen',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{value:true});(DeviceOrientationEvent as any).requestPermission=async()=>'denied'});
  await page.goto('./?tiles=0&quality=phone');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-tab=drive]');
  await page.locator('#drive-more button',{hasText:'Goodmayes'}).click();
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:150_000});
  await expect(page.locator('#busy')).toBeHidden({timeout:150_000});
  await page.evaluate(()=>{for(let e=document.getElementById('viewer-familiarise');e;e=e.parentElement)if(e.tagName==='DETAILS')(e as HTMLDetailsElement).open=true});
  await page.click('#viewer-familiarise');
  await expect(page.locator('#viewer-status')).toContainText('refused');
  await expect(page.locator('#viewer-status')).toBeInViewport({ratio:1});
});
