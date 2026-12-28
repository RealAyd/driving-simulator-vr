import {expect,test} from '@playwright/test';
import {setsOf} from './sets';

// The scenario sets are fetched with their centre (public/routes, src/decision/sets), not with the app.
test('Scenarios lists every centre A to Z with its routes drawn, a set\'s file comes when it is opened, and one that fails says so and opens next time',async({page})=>{
  test.setTimeout(300_000);
  await page.addInitScript(()=>{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-scenarios','dp-tour-drive'])localStorage.setItem(k,'1')});
  const asked:string[]=[];let down=true;
  await page.route('**/routes/*.json.gz*',r=>{
    const name=/routes\/([^/]+)\.json\.gz/.exec(r.request().url())![1]!;
    if(name==='shapes')return r.continue();
    asked.push(name);
    return down?r.abort():r.continue();
  });
  await page.goto('./');
  await page.click('[data-scenarios]');
  const buttons=page.locator('[data-decision-route]');
  await expect(buttons.first()).toHaveAccessibleName('Aberdeen North route 1');
  const centres=await page.locator('#decision-list h2').allTextContents();
  expect(centres).toEqual([...new Set(centres)].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})));
  // The way of each route in sight, in place of its icon.
  await expect(buttons.first().locator('canvas')).toBeVisible();
  await expect(buttons.first().locator('svg')).toBeHidden();
  expect(await buttons.count()).toBeGreaterThanOrEqual(383);
  await page.fill('#decision-query','lanark');
  await expect(page.locator('[data-decision-route]:visible')).toHaveText(setsOf('lanark').map((_,i)=>`Route ${i+1}`));
  await expect(page.locator('#decision-list h2:visible')).toHaveText(['Lanark']);
  await page.fill('#decision-query','nowhere at all');
  await expect(page.locator('#decision-none')).toBeVisible();
  await expect(page.locator('#decision-list h2:visible')).toHaveCount(0);
  await page.fill('#decision-query','');
  expect(asked).toEqual([]);
  await page.click('[data-decision-route="lanark-1"]');
  await expect(page.locator('#area-status')).toHaveText(/Could not build this area/,{timeout:60_000});
  expect([...asked].sort()).toEqual(['lanark','lanark','markings','markings']);
  down=false;
  await page.click('[data-decision-route="lanark-1"]');
  await expect(page.locator('#start-practice')).toHaveText("I'm ready - Start",{timeout:200_000});
  await expect(page.locator('#exercise-title')).toHaveText('Lanark: Hyndford Road and St Leonard Street');
  await expect(page.getByRole('img',{name:'Lanark: Hyndford Road and St Leonard Street'})).toBeVisible();
});
