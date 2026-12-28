import {expect,test} from '@playwright/test';

// The loading bar said "100%, Ready" for a quarter of a minute on a slow phone, with the first picture still to be drawn: it looked stuck.
test('G90: the loading bar goes up, and is at 100% only once the start button is there',async({page})=>{
  test.setTimeout(400_000);
  await page.addInitScript(()=>{
    const seen:number[]=[];Object.assign(window,{__bar:seen});
    // (Every picture the page shows: what a learner could have read on the card.)
    const look=()=>{const card=document.getElementById('busy'),bar=document.getElementById('busy-pct');if(card&&!card.hidden&&bar?.textContent)seen.push(parseInt(bar.textContent));requestAnimationFrame(look)};
    requestAnimationFrame(look);
  });
  await page.goto('/?tiles=0&go=/scenario/paisley-1');
  await expect(page.locator('#start-practice')).toHaveText("I'm ready - Start",{timeout:300_000});
  await expect(page.locator('#busy')).toBeHidden({timeout:60_000});
  const seen=await page.evaluate(()=>(window as unknown as {__bar:number[]}).__bar);
  expect(Math.max(...seen)).toBeGreaterThan(85);expect(Math.max(...seen)).toBeLessThan(100);
  expect(seen).toEqual([...seen].sort((a,b)=>a-b));
});
