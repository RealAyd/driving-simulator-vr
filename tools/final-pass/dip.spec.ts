import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// g51's braking with the speed and the pitch in every frame of it. No part of the suite.
// The car's body on its springs: braking tips the driver's view down (the cabin with it), and Body movement off keeps
// it level. Waits use simulation state (software rendering is slow).
test.setTimeout(300_000);
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
/** The view's angle below level and its roll (degrees), from the camera's forward and up. */
const view=async(page:Page)=>angles(await read(page,'camera()'));
const angles=({forward:f,up:u}:{forward:number[];up:number[]})=>{
  return {down:-Math.asin(f[1]!)*180/Math.PI,roll:Math.asin((f[2]!*u[0]!-f[0]!*u[2]!)/Math.hypot(f[0]!,f[2]!))*180/Math.PI};
};

async function brakeFrom30(page:Page){
  await page.keyboard.down('KeyW');
  await page.waitForFunction(()=>(window as any).__drivingPractice.vehicle().speed>=11,null,{timeout:120_000});
  await page.keyboard.up('KeyW');
  // (Coasting a moment: the lift from pulling away settles.)
  await page.waitForTimeout(1500);
  const steady=await view(page);
  await page.evaluate(()=>{const D=(window as any).__drivingPractice,all:number[][]=(window as any).dip=[],one=()=>{all.push([D.simTime(),D.vehicle().speed,D.body().pitch*180/Math.PI]);if(D.vehicle().speed>1&&all.length<4000)requestAnimationFrame(one)};one()});
  await page.keyboard.down('KeyS');
  // (Taken in the page in the one frame: asked for afterwards, the car may have stopped.)
  const seen=await (await page.waitForFunction(()=>{const D=(window as any).__drivingPractice;return D.vehicle().speed<7&&{camera:D.camera(),body:D.body(),at:{time:D.simTime(),speed:D.vehicle().speed}}},null,{timeout:60_000})).jsonValue() as {camera:{forward:number[];up:number[]};body:{pitch:number;roll:number}};
  const braking=angles(seen.camera),body=seen.body;
  await page.keyboard.up('KeyS');
  const all=await page.evaluate(()=>(window as any).dip) as number[][],took=(seen as any).at as {time:number;speed:number},upTo=all.filter(a=>a[0]!<=took.time+1e-6),top=upTo.reduce((a,b)=>b[2]!>a[2]!?b:a);
  const t0=(upTo.findLast((a,i)=>i&&a[2]!<.02)??all[0]!)[0]!;
  console.log(`at the frame it took: ${(took.time-t0).toFixed(2)} s, ${took.speed.toFixed(2)} m/s, pitch ${(body.pitch*180/Math.PI).toFixed(3)}; highest up to it ${top[2]!.toFixed(3)} at ${(top[0]!-t0).toFixed(2)} s, ${top[1]!.toFixed(2)} m/s; before the pedal ${all[0]![1]!.toFixed(2)} m/s, pitch ${all[0]![2]!.toFixed(3)}`);
  console.log(`at frames: ${all.filter(a=>a[0]!>=t0-.1&&a[0]!<=took.time+.5).map(a=>`${(a[0]!-t0).toFixed(2)}/${a[1]!.toFixed(1)}/${a[2]!.toFixed(2)}`).join(' ')}`);
  return {steady,braking,body};
}

for(const n of [1,2])test(n+' G51: braking tips the view down with the cabin; Body movement off keeps it level',async({page})=>{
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
});
