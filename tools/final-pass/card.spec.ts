import {expect,test} from '@playwright/test';
import {pick} from './home';
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
// From Start to a drive a learner can use: how long the loading screen is up, and what comes after it: pictures and the longest wait between two.
for(const k of [1,2,3,4,5,6].slice(0,Number(process.env.TIMES??6)))test('card '+k,async({page})=>{
  test.setTimeout(400_000);
  await page.goto('./');await expect(page.locator('#screen-start')).toBeVisible({timeout:180_000});
  await pick(page,'moving-off');await expect(page.locator('#start-intro')).toBeVisible();
  await page.evaluate(()=>{const w=window as any,b=document.querySelector('#busy') as HTMLElement;w.c={ups:[],gaps:[],pics:0};let up=!b.hidden,last=performance.now(),t0=0;
    document.querySelector('#start-intro')!.addEventListener('click',()=>{t0=performance.now();last=t0;w.c.t0=t0},{capture:true});
    const f=()=>{const t=performance.now();if(t0){if(!b.hidden!==up){up=!b.hidden;w.c.ups.push(`${up?'up':'gone'} ${Math.round(t-t0)}`)}if(!up&&w.c.ups.length)w.c.gaps.push([Math.round(t-t0),Math.round(t-last)])}else up=!b.hidden;last=t;requestAnimationFrame(f)};requestAnimationFrame(f)});
  await page.click('#start-intro');await page.waitForTimeout(3000);await expect(page.locator('#busy')).toBeHidden({timeout:120_000});
  await page.evaluate(()=>{const w=window as any,{scene}=w.__drivingPractice.stillScene();scene.onAfterRenderObservable.add(()=>w.c.pics++)});await page.waitForTimeout(12000);
  const c=await page.evaluate(()=>(window as any).c) as any;
  console.log(`CARD ${k} | ${c.ups.join(', ')} ms | after it, in 12 s: ${c.pics} pictures, longest waits ${[...c.gaps].sort((a:any,b:any)=>b[1]-a[1]).slice(0,3).map((g:any)=>`${g[1]} at ${g[0]}`).join(', ')}`);
});
