import {expect,test} from '@playwright/test';
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
// Where the time of Start goes, pressed as soon as the loading screen has gone or 10 s after it. Nothing in the app is changed: the page is only watched.
// `queue`: how long the drawing already asked for goes on after the screen has gone (0.1 s: none to speak of). `wait`: ms the page stood still in each kind of
// call to the graphics side between Start and running. `bar`: when the bar said what (ms after Start). `frames`: the pictures drawn behind it, and their length.
const SAME='passed=0&routeSeed=1&people=person-woman-jacket,rb-man-1,rb-man-3,rb-man-work,rb-woman-1,rb-woman-3,rb-man-5,rb-rider-1,rb-rider-3,rb-woman-5,rb-woman-7,rb-girl-1,rb-girl-2';
const TRIES:Array<[string,number]>=[['brentwood-1',0],['brentwood-1',10],['brentwood-1',0],['brentwood-1',10],['brentwood-1',10],['brentwood-1',0]];
TRIES.slice(0,Number(process.env.TRIES??6)).forEach(([id,late],k)=>test(`where ${k+1} ${id} ${late}`,async({page})=>{
  test.setTimeout(600_000);
  await page.addInitScript(()=>{
    const w=window as any,P=WebGL2RenderingContext.prototype as any;w.calls=[];w.long=[];w.raf=[];let gl:any=null;
    for(const k of ['linkProgram','compileShader','getProgramParameter','getShaderParameter','getProgramInfoLog','getUniformLocation','getAttribLocation','getActiveUniform','getUniformBlockIndex','readPixels','finish','flush','clientWaitSync','getError','getParameter','getBufferSubData','checkFramebufferStatus','getExtension',
      'texImage2D','texSubImage2D','texStorage2D','compressedTexImage2D','compressedTexSubImage2D','texImage3D','generateMipmap','bufferData','bufferSubData','drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']){
      const o=P[k];if(!o)continue;P[k]=function(...a:any[]){gl=this;const t=performance.now(),r=o.apply(this,a),d=performance.now()-t;if(d>=1)w.calls.push([t,k,d]);return r}}
    w.queue=()=>new Promise<number>(r=>{if(!gl)return r(-1);const t=performance.now(),f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();const look=()=>gl.getSyncParameter(f,gl.SYNC_STATUS)===gl.SIGNALED?r(performance.now()-t):setTimeout(look,10);setTimeout(look,0)});
    new PerformanceObserver(l=>{for(const e of l.getEntries())w.long.push([e.startTime,e.duration])}).observe({type:'longtask',buffered:true});
    const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>raf(t=>{const a=performance.now();f(t);const d=performance.now()-a;if(d>5)w.raf.push([a,d])});
  });
  await page.goto('./?'+SAME);await expect(page.locator('#screen-start')).toBeVisible({timeout:180_000});
  await page.evaluate(id=>{const w=window as any,b=document.querySelector('#busy') as HTMLElement;w.t0=performance.now();w.c={};
    const f=()=>{const t=performance.now();if(!b.hidden)w.c.up=true;else if(w.c.up&&w.c.gone===undefined){w.c.gone=t;void w.queue().then((q:number)=>{w.c.queue=q})}if(w.c.gone===undefined)requestAnimationFrame(f)};requestAnimationFrame(f);
    void w.__drivingPractice.openDecision(id)},id);
  await page.waitForFunction(()=>(window as any).c.gone!==undefined,null,{timeout:400_000});await expect(page.locator('#start-practice')).toBeEnabled({timeout:60_000});
  if(late)await page.waitForTimeout(late*1000);
  await page.evaluate(()=>{const w=window as any,b=document.querySelector('#busy') as HTMLElement;w.t1=performance.now();w.bar=[];
    const said=()=>{const s=`${document.querySelector('#busy-pct')?.textContent} ${document.querySelector('#busy-step')?.textContent}`.slice(0,24);if(!b.hidden&&w.bar.at(-1)?.[1]!==s)w.bar.push([Math.round(performance.now()-w.t1),s])};
    new MutationObserver(said).observe(b,{subtree:true,childList:true,characterData:true,attributes:true});
    const f=()=>{if(w.__drivingPractice.session()==='running'&&b.hidden)w.t2=performance.now();else requestAnimationFrame(f)};(document.querySelector('#start-practice') as HTMLElement).click();requestAnimationFrame(f)});
  await page.waitForFunction(()=>(window as any).t2!==undefined,null,{timeout:300_000});
  const r=await page.evaluate(()=>{const w=window as any,R=Math.round,sum=(from:number,to:number)=>{const s:Record<string,number>={};for(const [t,k,d] of w.calls)if(t>=from&&t<to)s[k]=(s[k]??0)+d;return Object.entries(s).filter(e=>e[1]>=20).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k} ${R(v)}`).join(', ')};
    const rel=(l:number[][])=>l.filter(x=>x[0]!>=w.t1&&x[0]!<w.t2).map(x=>`${R(x[0]!-w.t1)}:${R(x[1]!)}`).join(' ');
    return {open:R(w.c.gone-w.t0),pressed:R(w.t1-w.c.gone),queue:R(w.c.queue??-1),start:R(w.t2-w.t1),wait:sum(w.t1,w.t2),opening:sum(w.t0,w.c.gone),bar:w.bar.map((x:any[])=>x.join(' ')).join(' / '),frames:rel(w.raf),long:rel(w.long.filter((x:number[])=>x[1]!>=100))}});
  console.log(`WHERE ${k+1} ${id} late=${late} | ${Object.entries(r).map(([k,v])=>`${k} ${v}`).join(' | ')}`);
}));
