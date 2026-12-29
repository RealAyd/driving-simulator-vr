import {expect,test} from '@playwright/test';
import {pick} from './home';
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
// For each view asked for: when its mirror is whole on screen (ms), how many page frames by then, the longest between two; 6 s are left between two views.
for(const k of [1,2,3,4,5,6].slice(0,Number(process.env.TIMES??6)))test('late '+k,async({page})=>{
  test.setTimeout(400_000);
  await page.goto('./');await expect(page.locator('#screen-start')).toBeVisible({timeout:180_000});
  await pick(page,'moving-off');await page.click('#start-intro');await expect(page.locator('[data-view]')).toHaveCount(6,{timeout:120_000});await page.waitForTimeout(600);
  const out:string[]=[];
  for(const id of ['interior','left-door','right-door','left-door','right-door']){
    const o=await page.evaluate(async id=>{
      const app=(window as any).__drivingPractice,on=(r:any)=>r.left>=0&&r.top>=0&&r.right<=932&&r.bottom<=430,m=()=>app.mirrors().find((x:any)=>x.id===id);
      const t0=performance.now();app.selectView(id);let n=0,last=t0,most=0,when:number|null=null,by=0;
      while(performance.now()-t0<7000){await new Promise(r=>requestAnimationFrame(r));const t=performance.now();n++;most=Math.max(most,t-last);last=t;if(when===null&&t-t0>40&&on(m())){when=Math.round(t-t0);by=n}}
      return {when,by,most:Math.round(most),fps:(n/7).toFixed(1)};
    },id);
    out.push(`${id} ${o.when} ms (${o.by} frames; longest ${o.most} ms; ${o.fps}/s)`);
  }
  console.log(`LATE ${k} | ${out.join(' | ')}`);
});
