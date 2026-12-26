import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// Several drives in one visit: none is changed by the one before it, and none leaves its pictures behind.
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
test.beforeEach(async({page})=>{
  test.setTimeout(500_000);
  await page.addInitScript(()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1')}catch{}});
  await page.goto('./?tiles=0');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
});
const drive=async(page:Page)=>{
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:120_000});
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
  return page.evaluate(()=>{const d=(window as any).__drivingPractice;return {scenario:d.scenario(),decision:!!d.decision(),signs:d.signs().panels.length,parked:d.parkedAt().length,textures:d.meshStats().textures}});
};
const leave=async(page:Page)=>{
  await page.click('#hud-pause');
  await page.evaluate(()=>document.getElementById('end-button')!.click());
  await expect.poll(()=>read(page,'session()')).toBe('finished');
  await page.click('#menu-button');
  await expect.poll(()=>read(page,'session()')).toBe('ready');
};

test('G62: a lesson on the streets of a test centre is that lesson, whichever set was driven there before',async({page})=>{
  const lesson=async()=>{
    for(const id of ['#exercise-back','#chapter-back'])if(await page.locator(id).isVisible())await page.click(id);
    await page.click('[data-tab=learn]');
    await page.locator('#learn-pane .learn-row',{hasText:'Roundabouts'}).first().click();
    await page.locator('#chapter-pane .learn-row',{hasText:'Mini-roundabouts'}).first().click();
    const d=await drive(page);await leave(page);return d;
  };
  await read(page,"openDecision('pembroke-dock-2')");
  // (Opened after a set of the same centre; then again, after its streets were changed for another's.)
  const first=await lesson();
  expect(first).toMatchObject({scenario:'area-pembroke-dock-lesson',decision:false});
  await read(page,"openDecision('pembroke-dock-2')");
  const set=await drive(page);await leave(page);
  expect(set).toMatchObject({decision:true});expect(set.signs).not.toBe(first.signs);
  const again=await lesson();
  expect({...again,textures:0}).toEqual({...first,textures:0});
});

test('G62: the weather is that of the place being driven, not of the one before it',async({page})=>{
  // (Raining in Salisbury only.)
  await page.route('**/api/weather?*',r=>r.fulfill({json:{rain:Math.abs(Number(new URL(r.request().url()).searchParams.get('lat'))-51.07)<.2}}));
  await page.goto('./?tiles=0&weather=live');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  await read(page,"openDecision('salisbury-2')");
  await drive(page);
  expect(await read(page,'conditions()')).toBe('rain');
  await leave(page);
  await pick(page,'goodmayes','free');
  await drive(page);
  await expect.poll(()=>read(page,'conditions()')).toBe('day');
});

test('G62: a set driven again and again leaves no pictures behind',async({page})=>{
  const seen:number[]=[];
  for(let i=0;i<4;i++){
    await read(page,"openDecision('lanark-1')");
    seen.push((await drive(page)).textures);
    await leave(page);
  }
  // (What is loaded once, houses say, may come at any of them; what is left behind comes at every one.)
  expect(Math.min(...seen.slice(1).map((n,i)=>n-seen[i]!)),seen.join()).toBeLessThanOrEqual(0);
});

test('G62: a drive in a town, and its test centre\'s mock test, are themselves after a set of that centre',async({page})=>{
  await page.evaluate(()=>localStorage.setItem('dp-centre',JSON.stringify({label:'Lanark test centre',lat:55.66301,lon:-3.74686,centre:'Lanark',testCentre:true})));
  await page.reload();
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  await read(page,"openDecision('lanark-1')");
  expect(await drive(page)).toMatchObject({decision:true});
  await leave(page);
  // (The town searched for by its name: a place with the same id as the set's.)
  await read(page,"openScene('lanark-route-1','Lanark')");
  expect(await drive(page)).toMatchObject({scenario:'area-lanark-free-drive',decision:false});
  await leave(page);
  if(await page.locator('#exercise-back').isVisible())await page.click('#exercise-back');
  await page.click('[data-tab=drive]');
  await page.locator('#drive-actions button',{hasText:'Mock test'}).first().click();
  expect(await drive(page)).toMatchObject({scenario:'area-lanark-test-centre-mock-test',decision:false});
  await leave(page);
  // (And the set again after them.)
  await read(page,"openDecision('lanark-1')");
  expect(await drive(page)).toMatchObject({decision:true});
});

test('G62: a look round under way at a restart is over',async({page})=>{
  await page.locator('[data-drive-mode=free]').click();
  await page.locator('[data-exercise=goodmayes]').click();
  await drive(page);
  const look=page.locator('#look-around');
  await expect.poll(()=>read(page,'simTime()'),{timeout:60_000}).toBeGreaterThan(3);
  await look.dispatchEvent('pointerdown');
  await expect(look).toHaveAttribute('aria-pressed','true');
  await page.evaluate(()=>document.getElementById('restart-button')!.click());
  await expect.poll(()=>read(page,'simTime()'),{timeout:60_000}).toBeLessThan(3);
  await expect(look).toHaveAttribute('aria-pressed','false');
  await expect(page.locator('#hud-view-label')).toHaveText('View: Forward');
});
