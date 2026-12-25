// Runs in the page before the app's own scripts (Playwright's addInitScript). Everything the app tells the time by
// (performance.now, Date.now, animation frames, timers, CSS animations) goes through here: real time while the place
// loads, then a clock moved on by hand, one film frame at a time. However long a frame takes to draw, the film is smooth.
(()=>{
  const real={now:performance.now.bind(performance),date:Date.now.bind(Date),raf:requestAnimationFrame.bind(window),
    set:setTimeout.bind(window),clear:clearTimeout.bind(window)};
  const zero=real.date()-real.now();
  let held=false,t=0,ids=1e6;
  const now=()=>held?t:real.now();
  performance.now=now;
  Date.now=()=>Math.round(zero+now());

  // Animation frames and timers: kept in our own lists, run by the browser's while time is real, by step() once held.
  const frames=new Map(),timers=new Map();
  window.requestAnimationFrame=fn=>{const id=++ids;frames.set(id,fn);if(!held)real.raf(at=>{if(!held&&frames.delete(id))fn(at)});return id};
  window.cancelAnimationFrame=id=>{frames.delete(id)};
  const arm=(id,e)=>{e.real=real.set(()=>{
    if(held||timers.get(id)!==e)return;
    if(e.every===null)timers.delete(id);else{e.due=real.now()+e.every;arm(id,e)}
    e.fn(...e.args);
  },Math.max(0,e.due-real.now()))};
  const add=(fn,ms,args,every)=>{
    const id=++ids,wait=Math.max(0,Number(ms)||0),e={fn:typeof fn==='function'?fn:()=>{},args,wait,every:every?Math.max(1,wait):null,due:now()+wait};
    timers.set(id,e);if(!held)arm(id,e);else clock.onTimer?.(wait);
    return id;
  };
  const drop=id=>{const e=timers.get(id);if(e){real.clear(e.real);timers.delete(id)}else if(id!==undefined&&id<1e6)real.clear(id)};
  window.setTimeout=(fn,ms,...args)=>add(fn,ms,args,false);
  window.setInterval=(fn,ms,...args)=>add(fn,ms,args,true);
  window.clearTimeout=drop;window.clearInterval=drop;

  // CSS animations and transitions: each stopped where it is and moved on with the clock.
  const seen=new WeakMap();
  const moveAnimations=()=>{
    for(const a of document.getAnimations()){
      let s=seen.get(a);
      if(!s){s={at:t,from:Number(a.currentTime)||0};seen.set(a,s);a.pause()}
      const c=s.from+(t-s.at)*(a.playbackRate||1),end=a.effect?.getComputedTiming().endTime??Infinity;
      if(c>=end)a.finish();else a.currentTime=c;
    }
  };

  // Drawing can be left out (a run-up nobody sees): the app does everything else as it always does, several times faster.
  for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear']){
    const P=WebGL2RenderingContext.prototype,draw=P[k];
    P[k]=function(...a){if(clock.drawing)draw.apply(this,a)};
  }

  const clock={
    drawing:true,
    get held(){return held},
    get now(){return now()},
    /** Called as a timer is set while time is held (autopilot.js: the app stopping for a question). */
    onTimer:null,
    hold(){if(!held){t=real.now();held=true}},
    /** Moves time on `ms`: the timers due, in order, then one animation frame. */
    async step(ms){
      const to=t+ms;
      for(let n=0;n<10000;n++){
        let id,next=null;
        for(const [k,e] of timers)if(e.due<=to&&(!next||e.due<next.due)){next=e;id=k}
        if(!next)break;
        t=Math.max(t,next.due);
        if(next.every===null)timers.delete(id);else next.due=t+next.every;
        next.fn(...next.args);
        await null;
      }
      t=to;
      moveAnimations();
      const now=[...frames.values()];frames.clear();
      for(const fn of now)fn(t);
    },
    /** Runs the one-off timers set for exactly `ms` now, early. */
    early(ms){for(const [id,e] of [...timers])if(e.every===null&&e.wait===ms&&timers.delete(id))e.fn(...e.args)},
    /** Resolves once the browser has shown what was last drawn. */
    shown:()=>new Promise(r=>real.raf(()=>real.raf(()=>r())))
  };
  Object.defineProperty(window,'__clock',{value:clock});
})();
