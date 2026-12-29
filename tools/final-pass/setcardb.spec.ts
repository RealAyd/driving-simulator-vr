import {expect,test} from '@playwright/test';
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
// A set opened and started, as a learner does: how long the loading screen is up each time, the steps it says as it goes, and the longest waits after it.
const SETS=(process.env.SETS??'brentwood-1').split(',');
for(const k of [1,2,3,4,5].slice(0,Number(process.env.TIMES??6)))for(const id of SETS)test(`set ${id} ${k}`,async({page})=>{
  test.setTimeout(600_000);
  await page.goto('./');await expect(page.locator('#screen-start')).toBeVisible({timeout:180_000});
  await page.evaluate(()=>{const w=window as any,b=document.querySelector('#busy') as HTMLElement,s=document.querySelector('#busy-step')!,p=document.querySelector('#busy-pct')!;
    w.c={log:[],gaps:[],steps:[]};let up=!b.hidden,last=performance.now(),step='';w.zero=()=>{w.t0=performance.now();w.c={log:[],gaps:[],steps:[]};last=w.t0;step=''};w.zero();
    const f=()=>{const t=performance.now(),at=Math.round(t-w.t0);if(!b.hidden!==up){up=!b.hidden;w.c.log.push([up?'up':'gone',at])}const now=`${s.textContent}`;if(up&&w.c.draw===undefined&&parseInt(p.textContent||'0')>=92)w.c.draw=at;if(up&&now!==step){step=now;w.c.steps.push(`${now||'-'} ${p.textContent} ${at}`)}w.c.gaps.push([up?1:0,at,Math.round(t-last)]);last=t;requestAnimationFrame(f)};requestAnimationFrame(f)});
  const read=async()=>page.evaluate(()=>(window as any).c) as any,most=(c:any,up:number)=>c.gaps.filter((g:any)=>g[0]===up).sort((a:any,b:any)=>b[2]-a[2]).slice(0,2).map((g:any)=>`${g[2]} at ${g[1]}`).join(', ');
  await page.evaluate(id=>{(window as any).zero();void (window as any).__drivingPractice.openDecision(id)},id);
  await page.waitForFunction(()=>(window as any).c.log.some((l:any)=>l[0]==='gone'),null,{timeout:400_000});await expect(page.locator('#start-practice')).toBeEnabled({timeout:60_000});const open=await read();
  await page.evaluate(()=>(window as any).zero());await page.click('#start-practice');
  await page.waitForFunction(()=>(window as any).__drivingPractice.session()==='running'&&(document.querySelector('#busy') as HTMLElement).hidden,null,{timeout:300_000});
  const ready=await page.evaluate(()=>Math.round(performance.now()-(window as any).t0));await page.waitForTimeout(12000);const start=await read();
  console.log(`SET ${k} ${id} | opened: loading gone ${open.log.filter((l:any)=>l[0]==='gone').at(-1)[1]} ms, page held longest ${most(open,1)} | Start to running ${ready} ms; after it longest ${most(start,0)} | to 92 % at ${open.draw} and ${start.draw} | steps ${open.steps.join('; ')} // ${start.steps.join('; ')}`);
});
