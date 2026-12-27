// What a learner's page goes through at the start of a drive and on a first visit, second by second (the control tip, the home tour, the
// loading card), with the requests that take long: `others watch`, `only tips` or `tips@<commit>`.
import {test} from '@playwright/test';
import {pick} from './home';
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
const slow=(page:any)=>{const t0=Date.now(),at=new Map();page.on('request',(r:any)=>at.set(r,Date.now()));const end=(r:any,how:string)=>{const d=Date.now()-at.get(r);if(d>2500)console.log('SLOW',how,d,'ms, asked at',at.get(r)-t0,new URL(r.url()).host+new URL(r.url()).pathname.slice(0,70))};page.on('requestfinished',(r:any)=>end(r,'came'));page.on('requestfailed',(r:any)=>end(r,'failed'))};
test('tip',async({page,context})=>{
  test.setTimeout(400_000);
  await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate',{rate:1});
  slow(page);
  await page.addInitScript(()=>{const log:any[]=[];(window as any).__l=log;let last='',t0=performance.now();
    setInterval(()=>{const now=performance.now(),d=(window as any).__drivingPractice,g=(i:string)=>{const e=document.getElementById(i);return e?!e.hidden:null};
      let s:any=null;try{s=d?.session?.()}catch{}
      const k=JSON.stringify({s,tip:g('hud-tip'),q:g('hud-question'),tour:g('tour'),busy:g('busy')});
      if(k!==last||now-t0>1000){log.push([Math.round(now),Math.round(now-t0),k]);last=k}t0=now},50)});
  await page.goto('./');await page.locator('#screen-start').waitFor({timeout:120_000});
  await pick(page,'goodmayes','free');await page.click('#start-practice');
  const at=Date.now();
  await page.waitForFunction(()=>(window as any).__drivingPractice.session()==='running',null,{timeout:120_000});
  console.log('seen running after',Date.now()-at);
  await page.waitForTimeout(40_000);
  for(const l of await page.evaluate(()=>(window as any).__l))console.log(...l);
});

test('tour',async({page,context})=>{
  test.setTimeout(400_000);
  await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate',{rate:1});
  slow(page);
  await page.addInitScript(()=>{Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});const log:any[]=[];(window as any).__l=log;let last='';
    setInterval(()=>{const d=(window as any).__drivingPractice,g=(i:string)=>{const e=document.getElementById(i);return e?!e.hidden:null};let s:any=null;try{s=d?.session?.()}catch{}
      const k=JSON.stringify({s,tour:g('tour'),busy:g('busy'),home:!!document.getElementById('home-main')?.offsetParent,screen:g('screen-start'),b:document.querySelector('.tour-tip b')?.textContent});if(k!==last){log.push([Math.round(performance.now()),k]);last=k}},50)});
  for(const at of ['/','/?go=practice/speed']){const t=Date.now();await page.goto(at);
    const ok=await page.locator('.tour-tip b').waitFor({timeout:100_000}).then(()=>true,()=>false);
    console.log('TOUR',at,ok,Date.now()-t);for(const l of await page.evaluate(()=>(window as any).__l))console.log(...l);
    await page.evaluate(()=>localStorage.clear())}
});