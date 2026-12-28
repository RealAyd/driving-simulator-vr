import {expect,test} from '@playwright/test';
import {pick} from './home';
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
// The first 15 s of the moving-off practice as g3-mirrors has it: how long between pictures, and the wait from each view asked for to its mirror on screen.
for(const k of [1,2,3,4])test('gaps '+k,async({page})=>{
  test.setTimeout(300_000);
  await page.goto('./');await expect(page.locator('#screen-start')).toBeVisible({timeout:120_000});
  await pick(page,'moving-off');
  await page.evaluate(()=>{const w=window as any;w.g=[];w.t0=performance.now();let last=w.t0;const f=()=>{const t=performance.now();w.g.push([Math.round(t-w.t0),Math.round(t-last)]);last=t;requestAnimationFrame(f)};requestAnimationFrame(f)});
  const t=Date.now();await page.click('#start-intro');await expect(page.locator('[data-view]')).toHaveCount(6,{timeout:60_000});await page.waitForTimeout(600);
  const out:any[]=[];
  for(const id of ['interior','left-door','right-door'])out.push(await page.evaluate(async id=>{
    const app=(window as any).__drivingPractice,t0=performance.now(),on=(r:any)=>r.left>=0&&r.top>=0&&r.right<=932&&r.bottom<=430;app.selectView(id);let n=0;
    // (On screen and standing still: three pictures the same.)
    let same=0,last='';for(;performance.now()-t0<20000;){await new Promise(r=>requestAnimationFrame(r));n++;const m=app.mirrors().find((x:any)=>x.id===id),k=[m.left,m.top].map(Math.round).join();same=k===last?same+1:0;last=k;if(on(m)&&same>=2)break}
    const ms=Math.round(performance.now()-t0);await new Promise(r=>setTimeout(r,Math.max(0,900-ms)));return `${id} ${ms} ms, ${n} pictures`},id));
  await page.waitForTimeout(8000);
  const g=await page.evaluate(()=>(window as any).g) as number[][],after=g.filter(x=>x[0]!<15000);
  console.log('GAPS '+k,JSON.stringify({views:out,pictures:after.length,longest:[...after].sort((a,b)=>b[1]!-a[1]!).slice(0,6),fps:Math.round(10*after.length/15)/10}));
});
