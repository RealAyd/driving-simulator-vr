// Runs in the page after pageClock.js: a finger on the app's screens, seen as a soft dot where it taps. A clip's `steps` are
// done one after the other on the film's own clock (README.md): taps, typing, scrolling, waiting; what takes the app time to
// load is left out of the film.
(()=>{
  const DT=1/30,ease=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)};
  let dot=null,steps=null;
  const hand={marks:{},frames:0,missing:null};
  const ring=()=>{
    if(!dot){
      dot=document.createElement('div');dot.id='film-dot';
      dot.style.cssText='position:fixed;left:0;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;z-index:2147483647;pointer-events:none;opacity:0;'
        +'background:radial-gradient(circle,rgba(255,255,255,.62) 0,rgba(255,255,255,.4) 55%,rgba(255,255,255,.16) 100%);box-shadow:0 0 0 1.5px rgba(255,255,255,.55),0 2px 10px rgba(0,0,0,.45)';
    }
    // (A dialog is above everything else on the page: the dot goes in it.)
    const top=[...document.querySelectorAll('dialog[open]')].at(-1)??document.body;
    if(dot.parentNode!==top)top.append(dot);
    return dot;
  };
  const place=(x,y,opacity,scale)=>{const s=ring().style;s.transform=`translate(${x}px,${y}px) scale(${scale})`;s.opacity=opacity};
  const shown=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
  /** What a step is about: a CSS selector, or "=words" for the first button (or link, or row) shown that starts with them. */
  const find=what=>what.startsWith('=')
    ?[...document.querySelectorAll('button,a,summary,[role=button],label')].find(e=>shown(e)&&e.textContent.trim().replace(/\s+/g,' ').startsWith(what.slice(1)))
    :[...document.querySelectorAll(what)].find(shown);
  /** The box a thing scrolls in. */
  const scroller=e=>{for(let p=e?.parentElement;p;p=p.parentElement)if(p.scrollHeight>p.clientHeight+4&&/auto|scroll/.test(getComputedStyle(p).overflowY))return p;return document.scrollingElement};
  const wait=function*(seconds){for(let t=0;t<seconds-1e-6;t+=DT)yield};
  const slide=function*(box,by,over){const from=box.scrollTop;for(let t=DT;t<=over+1e-6;t+=DT){box.scrollTop=from+by*ease(t/over);yield}};
  /** The thing, once it is there (nothing of the wait is filmed, after a moment). */
  const get=function*(what){
    let e;
    for(let i=0;!(e=find(what));i++){hand.missing=what;yield i<6?undefined:'skip'}
    hand.missing=null;return e;
  };
  const point=(e,at)=>{const r=e.getBoundingClientRect();return {x:r.left+r.width*(at?.[0]??.5),y:r.top+r.height*(at?.[1]??.5)}};
  const fire=(e,{x,y})=>{
    const o={bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,pointerId:1,pointerType:'touch',isPrimary:true,button:0};
    return {down(){e.dispatchEvent(new PointerEvent('pointerdown',{...o,buttons:1}))},
      up(){e.dispatchEvent(new PointerEvent('pointerup',o));if(/^(INPUT|TEXTAREA)$/.test(e.tagName))e.focus();e.click()}};
  };
  const tap=function*(what,at){
    let e=yield* get(what);
    // Off the screen: scrolled to first, as a thumb would.
    const r=e.getBoundingClientRect(),low=innerHeight*.86;
    if(r.bottom>low||r.top<innerHeight*.06)yield* slide(scroller(e),r.top+r.height/2-innerHeight*.5,.7);
    e=find(what)??e;
    const p=point(e,at),touch=fire(e,p);
    for(let t=0;t<.2;t+=DT){const k=ease(t/.2);place(p.x,p.y,k,1.35-.35*k);yield}
    touch.down();
    for(let t=0;t<.12;t+=DT){place(p.x,p.y,1,1-.16*ease(t/.12));yield}
    touch.up();
    for(let t=0;t<.26;t+=DT){const k=ease(t/.26);place(p.x,p.y,1-k,.84+.5*k);yield}
    place(0,0,0,1);
  };
  const type=function*(text,into,each=.13){
    const e=yield* get(into),set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
    if(document.activeElement!==e)yield* tap(into);
    for(let n=1;n<=text.length;n++){
      set.call(e,text.slice(0,n));e.dispatchEvent(new InputEvent('input',{bubbles:true,data:text[n-1],inputType:'insertText'}));
      yield* wait(each*(text[n-1]===' '?1.4:.8+.4*((n*7)%5)/4));
    }
  };
  const drag=function*(on,from,to,over=.9){
    const e=yield* get(on),a=point(e,from),b=point(e,to),o={bubbles:true,cancelable:true,composed:true,pointerId:1,pointerType:'touch',isPrimary:true,button:0};
    const send=(type,p,buttons)=>e.dispatchEvent(new PointerEvent(type,{...o,clientX:p.x,clientY:p.y,buttons}));
    for(let t=0;t<.18;t+=DT){place(a.x,a.y,ease(t/.18),1.2-.2*ease(t/.18));yield}
    send('pointerdown',a,1);
    for(let t=DT;t<=over+1e-6;t+=DT){const k=ease(t/over),p={x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k};place(p.x,p.y,1,1);send('pointermove',p,1);yield}
    send('pointerup',b,0);
    for(let t=0;t<.22;t+=DT){place(b.x,b.y,1-ease(t/.22),1);yield}
    place(0,0,0,1);
  };
  const run=function*(list){
    for(const s of list){
      if(s.mark)hand.marks[s.mark]=hand.frames*DT;
      if(s.do)new Function(s.do)();
      // (Not filmed: the app's own time runs on until it is so.)
      if(s.until){const so=new Function(`return ${s.until}`);hand.missing=s.until;while(!so())yield s.fast?'fast':'skip';hand.missing=null}
      if(s.watch){const so=new Function(`return ${s.watch}`);for(let t=0;t<(s.most??20)&&!so();t+=DT)yield}
      if(s.tap)yield* tap(s.tap,s.at);
      if(s.type!==undefined)yield* type(s.type,s.into,s.each);
      if(s.scroll)yield* slide(scroller(yield* get(s.scroll)),s.by??300,s.over??1);
      if(s.drag)yield* drag(s.drag,s.from,s.to,s.over);
      if(s.wait)yield* wait(s.wait);
    }
  };
  Object.assign(hand,{
    begin(list){steps=run(list);hand.frames=0;hand.marks={}},
    /** One frame of the steps: "skip" (time to be moved on, but not filmed; "fast": by a tenth of a second), "on", or "over" once all are done. */
    frame(){
      if(!steps)return 'over';
      const {done,value}=steps.next();
      if(done){steps=null;return 'over'}
      if(!value)hand.frames++;
      return value??'on';
    }
  });
  Object.defineProperty(window,'__hand',{value:hand});
})();
