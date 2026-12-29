import {expect,test} from '@playwright/test';
import {pick} from './home';
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
// Why a door mirror is late on screen: at .9 s after each view is asked for, the pictures really drawn (scene.render), where the glass is, the head
// against the drawn picture, the loading screen and the session; and until it is there, the programs made for the graphics chip and its waits.
for(const k of [1,2,3,4,5,6].slice(0,Number(process.env.TIMES??6)))test('why '+k,async({page},info)=>{
  test.setTimeout(400_000);
  await page.addInitScript(()=>{
    const w=window as any,P=WebGL2RenderingContext.prototype as any;w.gl={links:[],fences:0,asked:0,open:0,busy:[]};
    const link=P.linkProgram;P.linkProgram=function(p:any){w.gl.links.push(Math.round(performance.now()));return link.call(this,p)};
    const make=P.fenceSync;P.fenceSync=function(...a:any[]){const f=make.apply(this,a);w.gl.fences++;w.gl.since=performance.now();return f};
    const ask=P.getSyncParameter;P.getSyncParameter=function(s:any,n:number){const v=ask.call(this,s,n);w.gl.asked++;if(n===this.SYNC_STATUS&&v===this.SIGNALED)w.gl.busy.push([Math.round(performance.now()),Math.round(performance.now()-w.gl.since)]);return v};
  });
  await page.goto('./');await expect(page.locator('#screen-start')).toBeVisible({timeout:180_000});
  await pick(page,'moving-off');await page.click('#start-intro');await expect(page.locator('[data-view]')).toHaveCount(6,{timeout:120_000});await page.waitForTimeout(600);
  for(const [turn,id] of ['interior','left-door','right-door'].entries()){
    if(turn)await page.waitForTimeout(6000);
    const o=await page.evaluate(async id=>{
      const w=window as any,app=w.__drivingPractice,{scene}=app.stillScene(),cam=scene.activeCamera,on=(r:any)=>r.left>=0&&r.top>=0&&r.right<=932&&r.bottom<=430,m=()=>app.mirrors().find((x:any)=>x.id===id);
      let pictures=0;const seen=scene.onAfterRenderObservable.add(()=>pictures++);
      const t0=performance.now(),links=w.gl.links.length;app.selectView(id);let frames=0;w.run=true;const f=()=>{frames++;if(w.run)requestAnimationFrame(f)};requestAnimationFrame(f);
      await new Promise(r=>setTimeout(r,900));
      const r=m(),v=scene.getTransformMatrix().m,at={ms:Math.round(performance.now()-t0),frames,pictures,on:on(r),rect:[r.left,r.top,r.right,r.bottom].map(Math.round).join(' '),
        head:+(app.head().yaw*57.3).toFixed(1),drawn:+(Math.atan2(v[3],v[11])*57.3).toFixed(1),fov:+(cam.fov*57.3).toFixed(1),busy:!document.querySelector('#busy')!.hasAttribute('hidden'),session:app.session(),links:w.gl.links.length-links};
      w.why={t0,links,m,on,done:()=>{w.run=false;seen.remove?.();scene.onAfterRenderObservable.remove(seen)},pictures:()=>pictures};
      return at;
    },id);
    const pic=info.outputPath(`${id}.png`);await page.screenshot({path:pic});
    const end=await page.evaluate(async()=>{const w=window as any,y=w.why;while(!y.on(y.m())&&performance.now()-y.t0<15000)await new Promise(r=>requestAnimationFrame(r));const t=Math.round(performance.now()-y.t0);const busy=w.gl.busy.filter((b:any)=>b[0]>y.t0).map((b:any)=>`${Math.round(b[0]-y.t0)}:${b[1]}`).slice(0,8).join(' ');const o={on:t,pictures:y.pictures(),links:w.gl.links.slice(y.links).map((l:number)=>Math.round(l-y.t0)).join(' '),busy};y.done();return o});
    console.log(`WHY ${k} ${id} | at .9 s ${JSON.stringify(o)} | on screen by ${end.on} ms, ${end.pictures} pictures | programs made at ${end.links||'none'} | the chip done at:after ${end.busy}`);
  }
});
