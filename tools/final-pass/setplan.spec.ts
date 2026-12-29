import {expect,test} from '@playwright/test';
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
// A set opened and started, with the working out of the learner's way timed by itself: patches/plannew.patch and planlive.patch note it in
// `window.plans`. Of the label "Your route": what is before the planning, the planning, and what is after it until the loading screen goes.
const SETS=(process.env.SETS??'brentwood-1,sevenoaks-4').split(',');
for(let k=1;k<=Number(process.env.TIMES??4);k++)for(const id of SETS)test(`set ${id} ${k}`,async({page})=>{
  test.setTimeout(600_000);
  // (How many shader programs are made, and when.)
  await page.addInitScript(()=>{const w=window as any,P=WebGL2RenderingContext.prototype as any,link=P.linkProgram;w.links=[];P.linkProgram=function(p:any){w.links.push(performance.now());return link.call(this,p)}});
  await page.goto('./');await expect(page.locator('#screen-start')).toBeVisible({timeout:180_000});
  await page.evaluate(id=>{const w=window as any,b=document.querySelector('#busy') as HTMLElement,s=document.querySelector('#busy-step')!;w.plans=[];w.t0=performance.now();w.c={};
    const f=()=>{const t=performance.now();if(!b.hidden){w.c.up=true;if(w.c.label===undefined&&s.textContent==='Your route')w.c.label=t}else if(w.c.up&&w.c.gone===undefined)w.c.gone=t;if(w.c.gone===undefined)requestAnimationFrame(f)};requestAnimationFrame(f);
    void w.__drivingPractice.openDecision(id)},id);
  await page.waitForFunction(()=>(window as any).c.gone!==undefined,null,{timeout:400_000});await expect(page.locator('#start-practice')).toBeEnabled({timeout:60_000});
  const o=await page.evaluate(()=>{const w=window as any;return {t0:w.t0,...w.c,plans:w.plans,links:w.links.filter((t:number)=>t>=w.t0&&t<=w.c.gone)}});
  const s=await page.evaluate(()=>{const w=window as any;w.t1=performance.now();(document.querySelector('#start-practice') as HTMLElement).click();return w.t1});
  await page.waitForFunction(()=>(window as any).__drivingPractice.session()==='running'&&(document.querySelector('#busy') as HTMLElement).hidden,null,{timeout:300_000});
  const ready=await page.evaluate(s=>performance.now()-s,s),all=await page.evaluate(()=>(window as any).plans.length),p=o.plans[0];
  expect(p).toBeTruthy();const ms=(v:number|undefined)=>v===undefined||Number.isNaN(v)?'-':Math.round(v);
  console.log(`PLAN ${k} ${id} | open ${ms(o.gone-o.t0)} | label ${ms(o.gone-o.label)} | before ${ms(p.from-o.label)} | plan ${ms(p.to-p.from)} | work ${ms(p.work)} | after ${ms(o.gone-p.to)} | start ${ms(ready)} | programs ${o.links.length} | late ${o.links.filter((t:number)=>t>=p.to).length} | ${p.how}, planned ${all} times`);
});
