import {expect,test} from '@playwright/test';
import {pick} from './home';
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
// For g3-mirrors: pictures a second in a practice's first seconds, and for each view asked for how far the head had turned at .9 s and whether its
// mirror was whole on screen then, as that test has it.
for(const k of [1,2,3,4,5,6])test('turned '+k,async({page})=>{
  test.setTimeout(300_000);
  await page.goto('./');await expect(page.locator('#screen-start')).toBeVisible({timeout:120_000});
  await pick(page,'moving-off');await page.click('#start-intro');await expect(page.locator('[data-view]')).toHaveCount(6,{timeout:60_000});await page.waitForTimeout(600);
  const out:string[]=[];let pictures=0,ms=0;
  for(const id of ['interior','left-door','right-door']){
    const o=await page.evaluate(async id=>{
      const app=(window as any).__drivingPractice,on=(r:any)=>r.left>=0&&r.top>=0&&r.right<=932&&r.bottom<=430,yaw=()=>app.head().yaw as number,m=()=>app.mirrors().find((x:any)=>x.id===id);
      let n=0,run=true;const f=()=>{n++;if(run)requestAnimationFrame(f)};requestAnimationFrame(f);
      const from=yaw(),t0=performance.now();app.selectView(id);await new Promise(r=>setTimeout(r,900));
      const t=performance.now()-t0,at=yaw(),there=on(m()),seen=n;await new Promise(r=>setTimeout(r,6000));run=false;
      return {t,seen,there,share:(at-from)/((yaw()-from)||1),ends:on(m())};
    },id);
    pictures+=o.seen;ms+=o.t;out.push(`${id}: ${o.seen} pictures in ${Math.round(o.t)} ms, turned ${Math.round(o.share*100)} %, ${o.there?'on screen':'NOT ON SCREEN'}, in the end ${o.ends?'on screen':'NOT ON SCREEN'}`);
  }
  console.log(`TURNED ${k} | ${(pictures/ms*1000).toFixed(1)} a second | ${out.join(' | ')}`);
});
