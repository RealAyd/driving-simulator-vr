import {expect,test} from '@playwright/test';

// Links straight into training (src/app/deepLink.ts) arrive as ?go=<path> from the host.
const visible=async(page:import('@playwright/test').Page,id:string)=>page.locator(`#${id}`).isVisible();

test('a practice link opens the drill ready to start and leaves the address clean',async({page})=>{
  await page.goto('/?go=practice/moving-off&from=app');
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:60_000});
  await expect(page.locator('#exercise-title')).toContainText(/moving off/i);
  expect(new URL(page.url()).search).toBe('?from=app');
});

test('the manoeuvres link opens the manoeuvres list',async({page})=>{
  await page.goto('/?go=practice/manoeuvres');
  await expect(page.locator('#chapter-pane')).toBeVisible({timeout:60_000});
  await expect(page.locator('#chapter-title')).toHaveText('Manoeuvres');
});

test('a scenario link opens that route ready to start',async({page})=>{
  // (110 to 196 s on GitHub's machines, 238 to 241 on a slow one.)
  test.setTimeout(460_000);
  await page.goto('/?go=scenario/brentwood-1');
  await expect(page.locator('#start-practice')).toHaveText("I'm ready - Start",{timeout:400_000});
  await expect(page.locator('#exercise-detail')).toBeVisible();
});

test('an unknown link stays on the home screen',async({page})=>{
  await page.goto('/?go=practice/speed');
  await expect(page.locator('#home-main')).toBeVisible({timeout:60_000});
  expect(await visible(page,'exercise-detail')).toBe(false);
});
