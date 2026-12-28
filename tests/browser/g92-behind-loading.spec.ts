import {expect,test} from '@playwright/test';

// A drive begun behind the loading screen stands still until that has gone: on a slow phone the first question of a mock test, and the
// tour of a first Scenarios drive, were up behind it.
test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
for(const [what,link,first] of [['a mock test','test/goodmayes',null],['a Scenarios drive','scenario/paisley-1','Your view']] as const)
test(`G92: nothing of ${what} goes on behind the loading screen`,async({page})=>{
  test.setTimeout(400_000);
  await page.addInitScript(()=>{
    // (The tours never run by themselves where a browser says it is a test.)
    Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});
    const seen={behind:[] as string[],drove:0,tours:[] as string[]};Object.assign(window,{__seen:seen});
    const look=()=>{
      const up=(id:string)=>document.getElementById(id)?.hidden===false,tour=document.querySelector('#tour b')?.textContent;
      if(up('tour')&&tour&&seen.tours.at(-1)!==tour)seen.tours.push(tour);
      if(!up('busy'))return;
      for(const id of ['tour','hud-tip','hud-question','decision-panel'])if(up(id)&&!seen.behind.includes(id))seen.behind.push(id);
      const drive=(window as unknown as {__drivingPractice?:{session():string;simTime():number}}).__drivingPractice;
      if(drive?.session()==='starting')seen.drove=Math.max(seen.drove,drive.simTime());
    };
    const frame=()=>{look();requestAnimationFrame(frame)};requestAnimationFrame(frame);setInterval(look,20);
  });
  await page.goto(`/?tiles=0&go=${link}`);
  await expect(page.locator('#start-practice')).toBeEnabled({timeout:300_000});
  await expect(page.locator('#busy')).toBeHidden({timeout:60_000});
  await page.click('#start-practice');
  // (The drive's own tour comes once the loading screen has gone.)
  await expect(page.locator('.tour-tip b')).toBeVisible({timeout:120_000});
  await expect(page.locator('#busy')).toBeHidden();
  const seen=await page.evaluate(()=>(window as unknown as {__seen:{behind:string[];drove:number;tours:string[]}}).__seen);
  expect(seen.behind).toEqual([]);
  expect(seen.drove).toBe(0);
  if(first)expect(seen.tours[0]).toContain(first);
});
