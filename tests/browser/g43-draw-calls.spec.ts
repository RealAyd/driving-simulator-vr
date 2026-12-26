import {expect,test} from '@playwright/test';

// What the graphics card is asked at a question among many traffic lights and terraces: Salisbury 1, moving off on Denison
// Rise, took 990 draw calls when every lamp, hood and house model was drawn by itself. A busy street stays busy: it is not to
// cost that again.
// (Every road user is worked out before the question comes: with every lamp of the street in the picture, over a minute on GitHub's machines.)
test.setTimeout(400_000);
const AT={x:-36.8,z:-529.6,heading:62.5};
for(const {quality,size,most} of [{quality:'desktop',size:{width:960,height:540},most:520},{quality:'phone',size:{width:390,height:844},most:360}])test(`draw calls at a question, ${quality}`,async({page})=>{
  await page.setViewportSize(size);
  await page.addInitScript(()=>{
    const w=window as unknown as {__draws:number};w.__draws=0;
    for(const f of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'] as const){
      const was=WebGL2RenderingContext.prototype[f] as (...a:number[])=>void;
      (WebGL2RenderingContext.prototype as unknown as Record<string,unknown>)[f]=function(this:WebGL2RenderingContext,...a:number[]){w.__draws++;return was.apply(this,a)};
    }
  });
  await page.goto(`/?quality=${quality}`);
  await page.waitForFunction(()=>!!(window as any).__drivingPractice);
  await page.evaluate(()=>(window as any).__drivingPractice.openDecision('salisbury-1'));
  await page.locator('#start-practice').click({timeout:120_000});
  await page.waitForFunction(()=>(window as any).__drivingPractice.session()==='running',null,{timeout:60_000});
  await page.evaluate(({x,z,heading})=>{const d=(window as any).__drivingPractice;d.decisionPractise(4);d.placeCar(x,z,heading)},AT);
  await page.waitForFunction(()=>(window as any).__drivingPractice.decision()?.frozen,null,{timeout:180_000});
  await page.waitForTimeout(3000);
  const draws=await page.evaluate(async()=>{
    const w=window as any,scene=w.__drivingPractice.stillScene().scene,frame=()=>new Promise<void>(r=>scene.onAfterRenderObservable.addOnce(()=>r()));
    await frame();const from=w.__draws;for(let i=0;i<6;i++)await frame();
    return (w.__draws-from)/6;
  });
  expect(draws).toBeGreaterThan(60);
  expect(draws).toBeLessThan(most);
});
