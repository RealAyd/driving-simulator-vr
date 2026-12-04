import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// The car's body on its springs: braking tips the driver's view down (the cabin with it), and Body movement off keeps
// it level. Waits use simulation state (software rendering is slow).
test.setTimeout(300_000);
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
/** The view's angle below level (degrees) and its roll: from the camera's forward and up. */
const view=async(page:Page)=>{const c=await read(page,'camera()');return {down:-Math.asin(c.forward[1])*180/Math.PI,up:c.up as number[]}};

async function brakeFrom30(page:Page){
  await page.keyboard.down('KeyW');
  await page.waitForFunction(()=>(window as any).__drivingPractice.vehicle().speed>=11,null,{timeout:120_000});
  await page.keyboard.up('KeyW');
  // (Coasting a moment: the lift from pulling away settles.)
  await page.waitForTimeout(1500);
  const steady=await view(page);
  await page.keyboard.down('KeyS');
  await page.waitForFunction(()=>(window as any).__drivingPractice.vehicle().speed<7,null,{timeout:60_000});
  const braking=await view(page),body=await read(page,'body()');
  await page.keyboard.up('KeyS');
  return {steady,braking,body};
}

test('G51: braking tips the view down with the cabin; Body movement off keeps it level',async({page})=>{
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:30_000});
  await pick(page,'zebra');
  await expect(page.locator('#body-toggle')).toBeChecked();
  await page.click('#start-practice');
  const on=await brakeFrom30(page);
  expect(on.body.pitch*180/Math.PI).toBeGreaterThan(.6);
  expect(on.braking.down-on.steady.down).toBeGreaterThan(.5);
  expect(on.braking.down-on.steady.down).toBeLessThan(2.5);
  // Straight road: no roll to speak of.
  expect(Math.abs(on.braking.up[0])+Math.abs(on.braking.up[2])).toBeLessThan(.02);

  // Off: kept for next time, and the view stays level under braking.
  await page.reload();
  await expect(page.locator('#screen-start')).toBeVisible({timeout:30_000});
  await pick(page,'zebra');
  await page.locator('#drive-settings>summary').click();
  await page.locator('#body-toggle').uncheck();
  await page.reload();
  await expect(page.locator('#screen-start')).toBeVisible({timeout:30_000});
  await pick(page,'zebra');
  await expect(page.locator('#body-toggle')).not.toBeChecked();
  await page.click('#start-practice');
  const off=await brakeFrom30(page);
  expect(Math.abs(off.braking.down-off.steady.down)).toBeLessThan(.05);
});
