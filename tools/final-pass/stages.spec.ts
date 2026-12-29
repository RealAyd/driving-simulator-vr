import {expect,test} from '@playwright/test';
import {pick} from './home';
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
// The introduction's loading screen by its stages: the work (to 92 %), what is drawn first (to 98 %), the whole pictures (to 100 %), gone; the longest
// the page is held in each; and how often the chip was waited for.
for(const k of [1,2,3,4].slice(0,Number(process.env.TIMES??4)))test('stages '+k,async({page})=>{
  test.setTimeout(400_000);
  await page.addInitScript(()=>{const w=window as any,P=WebGL2RenderingContext.prototype as any;w.f=0;w.l=0;const a=P.fenceSync,b=P.linkProgram;P.fenceSync=function(...x:any[]){w.f++;return a.apply(this,x)};P.linkProgram=function(p:any){w.l++;return b.call(this,p)}});
  await page.goto('./');await expect(page.locator('#screen-start')).toBeVisible({timeout:180_000});await pick(page,'moving-off');await expect(page.locator('#start-intro')).toBeVisible();
  await page.evaluate(()=>{const w=window as any,b=document.querySelector('#busy') as HTMLElement,p=document.querySelector('#busy-pct')!;w.s={at:{},held:{},f:{},done:null};let t0=0,last=0;const {scene}=w.__drivingPractice.stillScene();w.s.pics=0;scene.onAfterRenderObservable.add(()=>{w.s.pics++;if(t0&&w.s.first===undefined&&parseInt(p.textContent!)>=92)w.s.first=Math.round(performance.now()-t0)});
    document.querySelector('#start-intro')!.addEventListener('click',()=>{t0=last=performance.now();w.f0=w.f;w.l0=w.l},{capture:true});
    const f=()=>{const t=performance.now();if(t0&&!w.s.done){const n=parseInt(p.textContent||'0'),g=n<92?'work':n<98?'first':'whole';w.s.at[g]??=Math.round(t-t0);w.s.held[g]=Math.max(w.s.held[g]??0,Math.round(t-last));w.s.f[g]=w.f-w.f0;if(b.hidden&&t-t0>200)w.s.done=Math.round(t-t0)}last=t;requestAnimationFrame(f)};requestAnimationFrame(f)});
  await page.click('#start-intro');await page.waitForFunction(()=>(window as any).s.done,null,{timeout:300_000});const s=await page.evaluate(()=>({...(window as any).s,links:(window as any).l-(window as any).l0}));await page.waitForTimeout(1500);
  console.log(`STAGES ${k} | from ms ${JSON.stringify(s.at)} | gone ${s.done} | first whole picture done ${s.first} | page held longest ${JSON.stringify(s.held)} | chip asked by then ${JSON.stringify(s.f)} | programs made ${s.links}`);
});
