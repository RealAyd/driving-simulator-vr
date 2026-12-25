import {expect,test,type Page} from '@playwright/test';

// What goes wrong on a learner's phone is said, with a way on: never a dark screen, a Loading that does not end, or a choice not kept.
const seen=()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive'])localStorage.setItem(k,'1')}catch{/* storage off */}};
const home=async(page:Page)=>{await page.goto('./?tiles=0');await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000})};
test.beforeEach(async({page})=>{test.setTimeout(180_000);await page.addInitScript(seen)});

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
