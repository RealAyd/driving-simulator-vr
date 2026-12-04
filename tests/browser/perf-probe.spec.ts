import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';
import {installBayDriver} from './bayDriver';
// Diagnostic only (not in CI): steady-state frame cost per exercise (PERF_EXERCISES, default all), on a phone-sized
// touch screen. Counted in the page itself, the same way for any build (the counters wrap WebGL and
// requestAnimationFrame before the app loads): per frame, the JavaScript time of the frame callback (the
// simulation and Babylon's draw submission), draw calls, render-target passes (framebuffer binds other than the
// screen), texture uploads, and the JavaScript heap allocated (Chromium with --enable-precise-memory-info only).
// Frame rates under software rendering say little about a phone: read the counts and the JS milliseconds.
// PERF_QUERY (default "?shadows=1&time=day&weather=dry") is added to the address: shadows on, as on a phone's GPU.
test.use({viewport:{width:Number(process.env.PERF_W??932),height:Number(process.env.PERF_H??430)},hasTouch:true,isMobile:true});
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;

/** Installed before the page's own scripts: per-frame counters. */
function installCounters():void{
  type Frame={interval:number;js:number;draws:number;targets:number;uploads:number;heap:number};
  const frames:Frame[]=[];
  let draws=0,targets=0,uploads=0,last=0,lastHeap=0;
  const memory=()=>(performance as unknown as {memory?:{usedJSHeapSize:number}}).memory?.usedJSHeapSize??0;
  const wrap=(proto:any,name:string,count:(...a:any[])=>void)=>{const f=proto[name];if(f)proto[name]=function(this:unknown,...a:any[]){count(...a);return f.apply(this,a)}};
  for(const proto of [WebGL2RenderingContext.prototype,WebGLRenderingContext.prototype]){
    for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])wrap(proto,n,()=>{draws++});
    wrap(proto,'bindFramebuffer',(_t:number,fb:unknown)=>{if(fb)targets++});
    for(const n of ['texImage2D','texSubImage2D'])wrap(proto,n,()=>{uploads++});
  }
  const raf=window.requestAnimationFrame.bind(window);
  // (Only the app's render loop is timed: Babylon queues one callback a frame; a test's own frame callbacks are
  // timed too but are tiny.)
  window.requestAnimationFrame=(cb:FrameRequestCallback)=>raf((t:number)=>{
    const begin=performance.now();
    draws=0;targets=0;uploads=0;
    cb(t);
    const h=memory();
    if(draws>0){
      frames.push({interval:last?begin-last:0,js:performance.now()-begin,draws,targets,uploads,heap:Math.max(0,h-lastHeap)});
      if(frames.length>2000)frames.shift();
      last=begin;
    }
    lastHeap=h;
  });
  (window as any).__perfCounters={
    reset:()=>{frames.length=0},
    stats:()=>{
      const f=frames.filter(x=>x.interval>0);
      const q=(xs:number[],p:number)=>{const s=[...xs].sort((a,b)=>a-b);return s.length?s[Math.min(s.length-1,Math.floor(p*(s.length-1)))]!:0};
      const mean=(xs:number[])=>xs.reduce((a,b)=>a+b,0)/Math.max(1,xs.length);
      const seconds=f.reduce((a,x)=>a+x.interval,0)/1000;
      return {frames:f.length,fps:f.length/Math.max(.001,seconds),jsP50:q(f.map(x=>x.js),.5),jsP95:q(f.map(x=>x.js),.95),jsMean:mean(f.map(x=>x.js)),
        draws:mean(f.map(x=>x.draws)),drawsMax:Math.max(0,...f.map(x=>x.draws)),targets:mean(f.map(x=>x.targets)),targetsMax:Math.max(0,...f.map(x=>x.targets)),
        uploads:mean(f.map(x=>x.uploads)),allocMBps:f.reduce((a,x)=>a+x.heap,0)/1e6/Math.max(.001,seconds)};
    }
  };
}

test('perf probe',async({page})=>{
  test.skip(!process.env.PERF_PROBE,'diagnostic');
  test.setTimeout(1_200_000);
  await page.addInitScript(installCounters);
  const query=process.env.PERF_QUERY??'?shadows=1&time=day&weather=dry';
  const out:any={};
  const counters=()=>page.evaluate(()=>(window as any).__perfCounters.stats());
  const measure=async(row:any,label:string,seconds=5)=>{
    await page.waitForTimeout(1000);
    await page.evaluate(()=>(window as any).__perfCounters.reset());
    await page.waitForTimeout(seconds*1000);
    const c=await counters();
    const f=(n:number,d=1)=>n.toFixed(d);
    row[label]=`${f(c.fps)} fps; JS/frame p50 ${f(c.jsP50)} ms p95 ${f(c.jsP95)} ms; draws ${f(c.draws,0)} (max ${c.drawsMax}); render targets ${f(c.targets,2)} (max ${c.targetsMax}); uploads ${f(c.uploads,2)}; alloc ${f(c.allocMBps)} MB/s`;
  };
  const scene=async(row:any)=>{
    await read(page,'countDrawCalls()');
    await page.waitForTimeout(2000);
    const st=await read(page,'sceneStats()');
    Object.assign(row,{triangles:Math.round(st.triangles),meshes:st.meshes,activeMeshes:st.activeMeshes,drawCallsBabylon:st.drawCalls,materials:st.materials,textures:st.textures,shadows:await read(page,'shadows()')});
  };
  for(const exercise of (process.env.PERF_EXERCISES??'moving-off,brentwood,goodmayes,bay-park').split(',')){
    await page.goto(`./${query}`);
    await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
    if(exercise==='bay-park'){
      await page.click('[data-tab=learn]');
      await page.locator('#chapter-list .learn-row',{hasText:'Manoeuvres'}).click();
      await page.click('#chapter-items .learn-row:has(b:text-is("Reverse bay park"))');
    }else await pick(page,exercise);
    await page.click('#start-practice');
    await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
    const row:any={};
    await read(page,'freezeTime(true)');
    await scene(row);
    if(exercise==='bay-park'){
      await measure(row,'behind');
      await read(page,'behindView(false)');await measure(row,'seat');
      await read(page,'freezeTime(false)');await page.evaluate(installBayDriver);await measure(row,'driving',8);
    }else{
      await measure(row,'forward');
      await read(page,"selectView('interior')");await measure(row,'interiorMirror');await read(page,"selectView('forward')");
      // Time running: traffic, people and (in a free drive) the car moving.
      await read(page,'freezeTime(false)');
      if(exercise==='goodmayes')await page.locator('[data-hold=throttle]').dispatchEvent('pointerdown');
      await measure(row,'live');
      if(exercise==='goodmayes')await page.locator('[data-hold=throttle]').dispatchEvent('pointerup');
    }
    if(process.env.PERF_PROBE==='detail'){
      await read(page,'mirrorsEnabled(false)');await measure(row,'mirrorsOff');await read(page,'mirrorsEnabled(true)');
    }
    out[exercise]=row;
    console.log('PERF',exercise,JSON.stringify(row,null,1));
  }
  console.log('PERF',JSON.stringify(out));
});
