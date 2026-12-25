import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// What does not arrive on a weak connection never ends a drive; the app's own code not arriving is said.
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const keys=()=>{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1')};
const drives=async(page:Page)=>{
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
  const t=await read(page,'simTime()');
  await expect.poll(()=>read(page,'simTime()'),{timeout:20_000}).toBeGreaterThan(t+2);
  expect(await read(page,'session()')).toBe('running');
};
test.beforeEach(async({page})=>{test.setTimeout(240_000);await page.addInitScript(keys)});

for(const [how,answer] of [['are refused',null],['are cut short','glTF half a file']] as const)test(`G73: every model, picture and sound ${how}: the drive goes on`,async({page})=>{
  await page.route(u=>/\.(glb|webp|mp3)$|\/voice\//.test(u.pathname),r=>answer?r.fulfill({status:200,body:answer}):r.abort());
  await page.goto('./?tiles=0');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  await pick(page,'goodmayes','free');
  await drives(page);
});

test('G73: something failing in the background, or on another site\'s part of the page, ends neither the visit nor the drive',async({page})=>{
  await page.goto('./?tiles=0');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  const fail=()=>page.evaluate(()=>{
    void Promise.reject(new TypeError('Failed to fetch dynamically imported module: x.js'));
    window.dispatchEvent(new ErrorEvent('error',{message:'Script error.'}));
  });
  await fail();
  await page.waitForTimeout(300);
  await expect(page.locator('#screen-error')).toBeHidden();
  await pick(page,'moving-off');
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:60_000}).toBe('running');
  await fail();
  await page.evaluate(()=>void Promise.reject(new TypeError('Cannot read properties of undefined')));
  await page.waitForTimeout(300);
  expect(await read(page,'session()')).toBe('running');
  // (An error of the app's own is still said.)
  await page.evaluate(()=>{setTimeout(()=>{throw new Error('ours')})});
  await expect(page.locator('#screen-error')).toBeVisible();
});

test('G73: the app\'s own code does not arrive: it says so and offers Reload',async({page})=>{
  await page.route(u=>/\/assets\/index-[^/]*\.js$/.test(u.pathname),r=>r.abort());
  await page.goto('./');
  await expect(page.locator('#screen-error')).toBeVisible({timeout:15_000});
  await expect(page.locator('#screen-loading')).toBeHidden();
  await page.unrouteAll();
  await page.click('#error-reload');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
});

test('G73: a scenario set is not offered in the phone\'s holder, where its questions cannot be seen',async({page})=>{
  await page.goto('./?tiles=0&quality=phone');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  await read(page,"openDecision('brentwood-2')");
  await expect(page.locator('#viewer-familiarise')).toBeDisabled();
  await expect(page.locator('#viewer-drive')).toBeDisabled();
  await expect(page.locator('#viewer-drive-status')).toHaveText(/on the screen/);
  await page.click('#exercise-back');
  if(await page.locator('#place-back').isVisible())await page.click('#place-back');
  await pick(page,'moving-off');
  await expect(page.locator('#viewer-familiarise')).toBeEnabled();
});

test('G73: a download that stalls counts as failed: the app opens without the model, and a set says it did not open',async({page})=>{
  // (Answered never: 20 seconds each, on top of the app's own opening, which without a graphics card can take most of a minute.)
  test.setTimeout(240_000);
  await page.route(u=>/traffic-car-01-parked/.test(u.pathname),()=>{});
  await page.goto('./?tiles=0');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:120_000});
  await page.route('**/scenes/**',()=>{});
  await page.click('[data-tab=drive]');
  await page.evaluate(()=>void (window as any).__drivingPractice.openDecision('lanark-1'));
  await expect(page.locator('#open-status')).toHaveText(/Could not build this area/,{timeout:40_000});
  await expect(page.locator('#busy')).toBeHidden();
});

test('G73: the lists of recorded sentences are asked for by what is in them, so a new release never meets an old list',async({page})=>{
  const asked:string[]=[];
  page.on('request',r=>{if(/voice\/.*index\.json/.test(r.url()))asked.push(new URL(r.url()).search)});
  await page.goto('./?tiles=0');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  expect(asked).toHaveLength(2);
  for(const q of asked)expect(q).toMatch(/^\?v=[0-9a-f]{8}$/);
  expect(asked[0]).not.toBe(asked[1]);
});

test('G73: a browser that will not let the invite link be copied does not end the visit',async({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(navigator,'share',{value:undefined});Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new DOMException('Write permission denied.','NotAllowedError'))}})});
  await page.route('**/access.json',r=>r.fulfill({json:{gate:true}}));
  await page.route('**/api/config',r=>r.fulfill({json:{gate:true,googleClientId:null,appleServicesId:null,appleRedirect:'',packs:[],devCheckout:false}}));
  await page.route('**/api/me',r=>r.fulfill({json:{signedIn:true,id:'a',email:'a@example.com',balance:1,allowances:{lesson:0,test:0,free:0},starterBought:false,referralCode:'ABCDEF',invited:0,rewarded:0,history:[],trial:{lesson:1,test:1,free:1}}}));
  await page.goto('./?tiles=0');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  await page.click('#invite-home');
  await expect(page.locator('#screen-account')).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator('#screen-error')).toBeHidden();
});
