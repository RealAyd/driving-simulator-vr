// What opened too late in the suite (g53's link, g77's Reload, g82's mock test): when each part of the loading screen came, on GitHub's
// machine, with how fast that machine is. No part of the suite.
import {expect,test,type Page} from '@playwright/test';
test.use({trace:'off'});
const now=()=>performance.now();
/** The same small sum every time, in the machine itself (s). */
const sum=()=>{const t=now();let x=0;for(let i=1;i<3e8;i++)x+=Math.sqrt(i%1000);return [(now()-t)/1000,x] as const};
const seen=()=>{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1')};
const chester=()=>localStorage.setItem('dp-centre',JSON.stringify({label:'Chester test centre',lat:53.24675,lon:-2.93282,testCentre:true,centre:'Chester'}));
/** Says what the page shows whenever that changes, until `done` holds; and how long 100% stayed. */
async function watch(page:Page,name:string,t0:number,done:string){
  let was='',full=0;
  for(;;){
    const [say,ok,percent]=await page.evaluate(done=>{
      const b=document.getElementById('busy'),on=!!b&&!b.hidden,percent=on?/(\d+)%/.exec(b!.innerText)?.[1]??'':'';
      return [on?`loading ${percent}%`:'no loading screen',!!new Function('return '+done)(),percent] as const;
    },done).catch(()=>['page away',false,''] as const);
    const at=(now()-t0)/1000;
    if(percent==='100'&&!full)full=at;
    if(say!==was)console.log(`at ${name} ${at.toFixed(1)} s ${say}`);
    was=say;
    if(ok){console.log(`at ${name} ${at.toFixed(1)} s DONE${full?`, ${(at-full).toFixed(1)} s after 100%`:''}`);return}
    await page.waitForTimeout(250);
  }
}
const frames=(page:Page)=>page.evaluate(()=>new Promise<number>(done=>{const t=performance.now();let n=0;const f=()=>{if(++n===8)done((performance.now()-t)/8);else requestAnimationFrame(f)};requestAnimationFrame(f)}));
const OPEN="document.getElementById('busy').hidden&&!document.getElementById('exercise-detail').hidden";
for(const n of [1,2,3]){
  test(`${n} g53`,async({page})=>{
    test.setTimeout(900_000);console.log(`at sum ${sum()[0].toFixed(2)} s`);
    const t0=now();await page.goto('/?go=scenario/brentwood-1');
    await watch(page,'g53',t0,`document.getElementById('start-practice').textContent==="I'm ready - Start"&&${OPEN}`);
    console.log(`at g53 ${(await frames(page)).toFixed(0)} ms a frame`);
  });
  test(`${n} g82`,async({page})=>{
    test.setTimeout(900_000);console.log(`at sum ${sum()[0].toFixed(2)} s`);await page.addInitScript(seen);await page.addInitScript(chester);
    const t0=now();await page.goto('./?go=test/chester&tiles=0&routeSeed=1');
    await watch(page,'g82 title',t0,"document.getElementById('exercise-title').textContent==='Chester test centre (mock test)'");
    await watch(page,'g82 open',t0,OPEN);
  });
  test(`${n} g77`,async({page})=>{
    test.setTimeout(900_000);console.log(`at sum ${sum()[0].toFixed(2)} s`);await page.addInitScript(seen);
    const t0=now(),session='window.__drivingPractice?.session()',lose=(back:boolean)=>page.evaluate(async back=>{
      const x=(window as any).__drivingPractice.stillScene().scene.getEngine()._gl.getExtension('WEBGL_lose_context');
      x.loseContext();if(back){await new Promise(r=>setTimeout(r,500));x.restoreContext()}
    },back);
    await page.goto('./?tiles=0');await watch(page,'g77 home',t0,"!document.getElementById('screen-start').hidden");
    await page.click('[data-tab=drive]');await page.locator('#drive-more button',{hasText:'Goodmayes'}).click();
    await watch(page,'g77 open',t0,OPEN);
    await page.click('#start-practice');await watch(page,'g77 running',t0,`${session}==='running'&&document.getElementById('busy').hidden`);
    await lose(true);await page.waitForTimeout(6500);expect(await page.evaluate(session)).toBe('running');
    await lose(false);await watch(page,'g77 reload offered',t0,"document.getElementById('error-reload').checkVisibility()");
    await page.click('#error-reload');await page.waitForTimeout(500);
    await watch(page,'g77 home again',t0,`${session}==='ready'&&!document.getElementById('screen-start').hidden`);
  });
}
