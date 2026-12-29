import {expect,test} from '@playwright/test';
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
// Opening a set and Start, the same in every try: the same people, the traffic waited for still to come, the same seed. Start is pressed as soon as
// the loading screen has gone, and in every second try 10 s after it: what a quick opening leaves to be done is then done. With patches/plannew.patch.
const SAME='passed=0&routeSeed=1&people=person-woman-jacket,rb-man-1,rb-man-3,rb-man-work,rb-woman-1,rb-woman-3,rb-man-5,rb-rider-1,rb-rider-3,rb-woman-5,rb-woman-7,rb-girl-1,rb-girl-2';
const TRIES:Array<[string,number]>=[['brentwood-1',0],['sevenoaks-4',0],['brentwood-1',10],['sevenoaks-4',0],['brentwood-1',0],['brentwood-1',10]];
TRIES.slice(0,Number(process.env.TRIES??6)).forEach(([id,late],k)=>test(`start ${k+1} ${id} ${late}`,async({page})=>{
  test.setTimeout(600_000);
  await page.addInitScript(()=>{const w=window as any,P=WebGL2RenderingContext.prototype as any,link=P.linkProgram;w.links=[];P.linkProgram=function(p:any){w.links.push(performance.now());return link.call(this,p)}});
  await page.goto('./?'+SAME);await expect(page.locator('#screen-start')).toBeVisible({timeout:180_000});
  await page.evaluate(id=>{const w=window as any,b=document.querySelector('#busy') as HTMLElement;w.plans=[];w.t0=performance.now();w.c={};
    const f=()=>{const t=performance.now();if(!b.hidden)w.c.up=true;else if(w.c.up&&w.c.gone===undefined)w.c.gone=t;if(w.c.gone===undefined)requestAnimationFrame(f)};requestAnimationFrame(f);
    void w.__drivingPractice.openDecision(id)},id);
  await page.waitForFunction(()=>(window as any).c.gone!==undefined,null,{timeout:400_000});await expect(page.locator('#start-practice')).toBeEnabled({timeout:60_000});
  if(late)await page.waitForTimeout(late*1000);
  await page.evaluate(()=>{const w=window as any,b=document.querySelector('#busy') as HTMLElement;w.t1=performance.now();
    const f=()=>{if(w.__drivingPractice.session()==='running'&&b.hidden)w.t2=performance.now();else requestAnimationFrame(f)};(document.querySelector('#start-practice') as HTMLElement).click();requestAnimationFrame(f)});
  await page.waitForFunction(()=>(window as any).t2!==undefined,null,{timeout:300_000});
  const r=await page.evaluate(()=>{const w=window as any,p=w.plans[0],n=(a:number,b:number)=>w.links.filter((t:number)=>t>=a&&t<b).length;
    return {open:w.c.gone-w.t0,after:p?w.c.gone-p.to:-1,start:w.t2-w.t1,pressed:w.t1-w.c.gone,made:n(w.t0,w.c.gone),between:n(w.c.gone,w.t1),starting:n(w.t1,w.t2)}});
  console.log(`START ${k+1} ${id} late=${late} | ${Object.entries(r).map(([k,v])=>`${k} ${Math.round(v)}`).join(' | ')}`);
}));
