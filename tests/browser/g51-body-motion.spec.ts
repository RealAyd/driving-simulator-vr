import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// The car's body on its springs: braking tips the driver's view down (the cabin with it), and Body movement off keeps
// it level. Waits use simulation state (software rendering is slow).
test.setTimeout(300_000);
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
/** The view's angle below level and its roll (degrees), from the camera's forward and up. */
const view=async(page:Page)=>{
  const {forward:f,up:u}=await read(page,'camera()') as {forward:number[];up:number[]};
  return {down:-Math.asin(f[1]!)*180/Math.PI,roll:Math.asin((f[2]!*u[0]!-f[0]!*u[2]!)/Math.hypot(f[0]!,f[2]!))*180/Math.PI};
};

async function brakeFrom30(page:Page){
  await page.keyboard.down('KeyW');
  await page.waitForFunction(()=>(window as any).__drivingPractice.vehicle().speed>=11,null,{timeout:120_000});
  await page.keyboard.up('KeyW');
  // (Coasting a moment: the lift from pulling away settles.)
  await page.waitForTimeout(1500);
  const steady=await view(page);
  await page.keyboard.down('KeyS');
  // The furthest the view and the body tip while the brake is held, picture by picture: a slow machine draws few of them.
  const {braking,body}=await page.evaluate(level=>new Promise<{braking:{down:number;roll:number};body:{pitch:number}}>(done=>{
    const app=(window as any).__drivingPractice;
    let braking={down:level,roll:0},body={pitch:0};
    const look=()=>{
      const {forward:f,up:u}=app.camera() as {forward:number[];up:number[]},down=-Math.asin(f[1]!)*180/Math.PI,b=app.body();
      if(Math.abs(down-level)>=Math.abs(braking.down-level))braking={down,roll:Math.asin((f[2]!*u[0]!-f[0]!*u[2]!)/Math.hypot(f[0]!,f[2]!))*180/Math.PI};
      if(b.pitch>body.pitch)body={pitch:b.pitch};
      if(app.vehicle().speed>1)requestAnimationFrame(look);else done({braking,body});
    };
    look();
  }),steady.down);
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
  // Straight road: no roll to speak of. Nor from behind the car, whichever way it turns after the driver's view leaned.
  expect(Math.abs(on.braking.roll)).toBeLessThan(1);
  const spot=(await read(page,'vehicle()')).position;
  await page.evaluate(()=>(window as any).__drivingPractice.behindView(true));
  await page.waitForTimeout(500);
  for(const heading of [0,90,180,270]){
    await page.evaluate(([x,z,h])=>(window as any).__drivingPractice.placeCar(x,z,h),[spot.x,spot.z,heading]);
    await page.waitForTimeout(500);
    expect(Math.abs((await view(page)).roll),`from behind, heading ${heading}`).toBeLessThan(.5);
  }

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
