import {expect,test,type Page} from '@playwright/test';

// Several drives in one visit: none is changed by the one before it.
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const open=async(page:Page,centre?:{label:string;lat:number;lon:number})=>{
  test.setTimeout(500_000);
  await page.addInitScript(c=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1');
    if(c)localStorage.setItem('dp-centre',JSON.stringify({...c,label:`${c.label} test centre`,centre:c.label,testCentre:true}))}catch{}},centre);
  await page.goto('./?tiles=0');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
};
const drive=async(page:Page)=>{
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:120_000});
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
  return page.evaluate(()=>{const d=(window as any).__drivingPractice;return {scenario:d.scenario(),decision:!!d.decision()}});
};
const leave=async(page:Page)=>{
  await page.click('#hud-pause');
  await page.evaluate(()=>document.getElementById('end-button')!.click());
  await expect.poll(()=>read(page,'session()')).toBe('finished');
  await page.click('#menu-button');
  await expect.poll(()=>read(page,'session()')).toBe('ready');
};

test('G62: a drive in a town, and its test centre\'s mock test, are themselves after a set of that centre',async({page})=>{
  await open(page,{label:'Lanark',lat:55.66301,lon:-3.74686});
  await read(page,"openDecision('lanark-1')");
  expect(await drive(page)).toMatchObject({decision:true});
  await leave(page);
  // (The town searched for by its name: a place with the same id as the set's.)
  await read(page,"openScene('lanark-route-1','Lanark')");
  expect(await drive(page)).toEqual({scenario:'area-lanark-free-drive',decision:false});
  await leave(page);
  if(await page.locator('#exercise-back').isVisible())await page.click('#exercise-back');
  await page.click('[data-tab=drive]');
  await page.locator('#drive-actions button',{hasText:'Mock test'}).first().click();
  expect(await drive(page)).toEqual({scenario:'area-lanark-test-centre-mock-test',decision:false});
  await leave(page);
  // (And the set again after them.)
  await read(page,"openDecision('lanark-1')");
  expect(await drive(page)).toMatchObject({decision:true});
});

test('G62: a look round under way at a restart is over',async({page})=>{
  await open(page);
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
