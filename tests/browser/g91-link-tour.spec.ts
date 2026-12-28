import {expect,test} from '@playwright/test';

// Someone's first visit, by a link: the home screen's tour opened over the start card of what the link names, pointing at nothing, and
// counted as seen.
const LINKS:ReadonlyArray<[string,string]>=[['a route','scenario/paisley-1'],['a drill','practice/moving-off'],['a lesson','practice/left-turns'],['a mock test','test/goodmayes'],['a free drive','drive/goodmayes']];
test.beforeEach(async({page})=>{
  await page.addInitScript(()=>{
    // (The tours never run by themselves where a browser says it is a test.)
    Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});
    const seen:string[]=[];Object.assign(window,{__tours:seen});
    setInterval(()=>{const t=document.getElementById('tour'),b=t?.querySelector('b')?.textContent;if(t&&!t.hidden&&b&&seen.at(-1)!==b)seen.push(b)},50);
  });
});
const tours=(page:import('@playwright/test').Page)=>page.evaluate(()=>(window as unknown as {__tours:string[]}).__tours);

for(const [what,link] of LINKS)test(`G91: ${what} opened by a link has no home tour over it; the home screen has it after`,async({page})=>{
  test.setTimeout(400_000);
  await page.goto(`/?tiles=0&go=${link}`);
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:300_000});
  // (A lesson's card opens before its place is loaded: the whole load is waited for here.)
  await expect(page.locator('#busy')).toBeHidden({timeout:300_000});
  // (Longer than a tour waits before it shows.)
  await page.waitForTimeout(1500);
  expect(await tours(page)).toEqual([]);
  expect(await page.evaluate(()=>localStorage.getItem('dp-tour-home'))).toBeNull();
  await page.click('#exercise-back');
  await page.click('[data-tab=home]');
  await expect(page.locator('.tour-tip b')).toHaveText('Free Drive');
});

test('G91: a first visit to the home screen has its tour, by a link to nothing known too',async({page})=>{
  // (The page is opened twice: half a minute each on a slow machine.)
  test.setTimeout(400_000);
  for(const at of ['/','/?go=practice/speed']){
    await page.goto(at);
    await expect(page.locator('.tour-tip b')).toHaveText('Free Drive',{timeout:150_000});
    await page.click('.tour-skip');
    await page.evaluate(()=>localStorage.clear());
  }
});
