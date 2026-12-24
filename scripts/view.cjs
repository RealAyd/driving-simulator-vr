// A browser kept open (a copy of S/view.srv.cjs, for the look at every new centre): many places in one page.
// GET /open?base=&route=&q=&w=&h=&shadows=1 (a fresh page), /go?route= (another place in the same page), /shot?c=&v=&yaw=&x=&z=&h=&wait=&out=
// /over?x=&z=&y=&tx=&ty=&tz=&out= (diagnostic camera), /log, POST js to /eval
const {chromium}=require('playwright');const http=require('http');
const PORT=+(process.argv[2]||7002),W=+(process.argv[3]||640),H=+(process.argv[4]||360);
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  let p=null,log=[],opened=0;
  const start=async(route)=>{
    await p.evaluate(()=>{const d=window.__drivingPractice;d.overhead(null);if(d.session()==='running')d.act('pause');if(d.session()!=='ready')document.getElementById('menu-button').click()});
    const was=await p.evaluate(()=>window.__drivingPractice.session());if(was!=='ready')throw new Error('not back at the menu: '+was);
    // (A small picture while the place is built: software drawing at full size takes most of the time.)
    const size=p.viewportSize();await p.setViewportSize({width:320,height:180});
    await p.evaluate(r=>window.__drivingPractice.openDecision(r),route);
    // (openDecision comes back once the place is built: its start button is up, or it is already going.)
    await p.waitForFunction(()=>document.getElementById('start-practice')?.offsetParent,null,{timeout:200000});
    await p.evaluate(()=>document.getElementById('start-practice').click());
    await p.waitForFunction(()=>window.__drivingPractice.session()==='running',null,{timeout:200000});
    await p.evaluate(()=>window.__drivingPractice.mirrorsEnabled(false));
    await p.setViewportSize(size);
  };
  const open=async(a)=>{
    if(p)await p.close().catch(()=>{});log=[];opened=0;
    const w=+(a.get('w')||W),h=+(a.get('h')||H);
    p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+(a.get('dsf')||1)});
    p.on('crash',()=>log.push('PAGE CRASHED'));p.on('pageerror',e=>log.push('page error '+String(e).slice(0,300)));p.on('console',m=>{if(/error|unable/i.test(m.text())&&!/Failed to load resource/.test(m.text()))log.push('console '+m.text().slice(0,900))});
    await p.addInitScript(()=>{const real=performance.now.bind(performance);let at=0;window.__still=false;performance.now=()=>window.__still?(at||(at=real())):(at=0,real());
      window.__frames=n=>new Promise(r=>{const f=()=>n--<=0?r():requestAnimationFrame(f);requestAnimationFrame(f)})});
    // fix=1: my browser's copy only: the road users' cars and buses are taken away without their shared materials (fault K).
    if(a.get('fix'))await p.route('**/assets/index-*.js',async route=>{
      const r=await route.fetch();let t=await r.text(),n=0;
      t=t.replace(/(\.roll\((?:(?!dispose).){0,60}\},dispose:\(\)=>\w+\.dispose\(!1,)!0\)/g,(m,k)=>{n++;return k+'!1)'});
      t=t.replace(/meshMaterials:(\w+)=>(\w+)\.meshes/,(m,e,sc)=>{n+=10;return `__scene:()=>${sc},`+m});
      log.push('fix: '+n);await route.fulfill({response:r,body:t});
    });
    await p.goto(`${a.get('base')||'http://localhost:4176'}/?quality=${a.get('q')||'desktop'}${a.get('shadows')?'&shadows=1':''}`);
    await p.waitForFunction(()=>!!window.__drivingPractice,null,{timeout:200000});
    await p.addStyleTag({content:'body>*:not(canvas):not(:has(canvas)){opacity:0!important}'}).catch(()=>{});
    if(a.get('route'))await start(a.get('route'));
  };
  // Waits until nothing more is being built round the car (the same count of meshes for a second), at most `max` ms.
  const settled=max=>p.evaluate(async max=>{
    const d=window.__drivingPractice,t0=performance.now();let last=-1,since=performance.now();
    while(performance.now()-t0<max){
      const m=d.meshStats(),n=m.builds.reduce((s,b)=>s+b.cells,0);
      if(n!==last){last=n;since=performance.now()}else if(performance.now()-since>900)break;
      await new Promise(r=>setTimeout(r,150));
    }
    return Math.round(performance.now()-t0);
  },max);
  let queue=Promise.resolve();
  http.createServer((q,r)=>{
    const u=new URL(q.url,'http://x'),a=u.searchParams;let body='';q.on('data',d=>body+=d);q.on('end',()=>{
      queue=queue.then(async()=>{
        const t=Date.now();let out='ok';
        try{
          if(u.pathname==='/open')await open(a);
          else if(u.pathname==='/go'){
            let c=null;if(a.get('profile')){c=await p.context().newCDPSession(p);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:2000});await c.send('Profiler.start')}
            await start(a.get('route'));opened++;
            if(c){const {profile}=await c.send('Profiler.stop');require('fs').writeFileSync(a.get('profile'),JSON.stringify(profile));await c.detach()}
          }
          else if(u.pathname==='/eval')out=JSON.stringify(await p.evaluate(body));
          else if(u.pathname==='/shot'){
            await p.evaluate(()=>window.__drivingPractice.overhead(null));
            if(a.get('x'))await p.evaluate(([x,z,h])=>window.__drivingPractice.placeCar(x,z,h),[+a.get('x'),+a.get('z'),+a.get('h')]);
            if(a.get('c'))await p.evaluate(n=>{if(window.__drivingPractice.conditions()!==n)window.__drivingPractice.setConditions(n)},a.get('c'));
            if(a.get('v'))await p.evaluate(([o,y])=>window.__drivingPractice.behindView(o,y),[a.get('v')==='behind',+(a.get('yaw')||0)]);
            if(a.get('settle')){const s=await settled(+a.get('settle'));out+=` settled ${s}ms`}
            await p.waitForTimeout(+(a.get('wait')||900));
            await p.screenshot({path:a.get('out'),type:'jpeg',quality:90,scale:'css'});
          }else if(u.pathname==='/street'){
            // The app's own picture from behind the car (7.5 m back, 3.2 m up, looking 7 m past it), held by the diagnostic
            // camera so that a question asked at that moment does not turn it. back=, up=, far=, side= change it.
            const n=(k,d)=>a.get(k)===null?d:+a.get(k),x=n('x'),z=n('z'),h=n('h')*Math.PI/180,yaw=n('yaw',0)*Math.PI/180,g=h+yaw;
            const back=n('back',7.5),up=n('up',3.2),far=n('far',7),ty=n('ty',0),f={x:Math.sin(g),z:-Math.cos(g)};
            const cam={x:x-f.x*back,z:z-f.z*back,height:up,target:{x:x+f.x*far,y:ty,z:z+f.z*far}};
            const st=await p.evaluate(async([x,z,deg,c,cam,frames])=>{
              const d=window.__drivingPractice;if(d.session()!=='running'){d.act('reset');await window.__frames(1)}
              if(d.conditions()!==c)d.setConditions(c);
              d.placeCar(x,z,deg);d.behindView(true,0);d.overhead(cam);
              window.__still=true;await window.__frames(2);window.__still=false;
              await window.__frames(frames);
              return d.session();
            },[x,z,n('h'),a.get('c')||'day',cam,n('frames',3)]);
            out+=' '+st;
            await p.screenshot({path:a.get('out'),type:'jpeg',quality:90,scale:'css'});
          }else if(u.pathname==='/tall'){
            const n=k=>+a.get(k),[ex,ey,ez]=a.get('cam').split(',').map(Number),[tx,ty,tz]=a.get('look').split(',').map(Number);
            const st=await p.evaluate(async([x,z,deg,c,cam])=>{
              const d=window.__drivingPractice;if(d.session()!=='running'){d.act('reset');await window.__frames(1)}
              if(d.conditions()!==c)d.setConditions(c);
              d.placeCar(x,z,deg);d.behindView(true,0);d.overhead(cam);
              window.__still=true;await window.__frames(2);window.__still=false;
              await window.__frames(3);return d.session();
            },[n('x'),n('z'),n('h'),a.get('c')||'day',{x:ex,z:ez,height:ey,target:{x:tx,y:ty,z:tz}}]);
            out+=' '+st;
            await p.screenshot({path:a.get('out'),type:'jpeg',quality:90,scale:'css'});
          }else if(u.pathname==='/over'){
            const n=k=>+a.get(k);
            if(a.get('cx'))await p.evaluate(([x,z,h])=>window.__drivingPractice.placeCar(x,z,h),[n('cx'),n('cz'),+(a.get('ch')||0)]);
            if(a.get('c'))await p.evaluate(n=>{if(window.__drivingPractice.conditions()!==n)window.__drivingPractice.setConditions(n)},a.get('c'));
            await p.evaluate(v=>window.__drivingPractice.overhead(v),{x:n('x'),z:n('z'),height:n('y'),...(a.get('tx')?{target:{x:n('tx'),y:n('ty'),z:n('tz')}}:{})});
            if(a.get('settle')){const s=await settled(+a.get('settle'));out+=` settled ${s}ms`}
            await p.waitForTimeout(+(a.get('wait')||900));
            await p.screenshot({path:a.get('out'),type:'jpeg',quality:90,scale:'css'});
          }else if(u.pathname==='/log')out=log.join('\n');
          else if(u.pathname==='/quit'){r.end('bye\n');await b.close();process.exit(0)}
        }catch(e){out='failed '+String(e).slice(0,500)+' '+log.join('|').slice(0,1500)}
        r.end(out+` (${((Date.now()-t)/1000).toFixed(1)}s)\n`);
      });
    });
  }).listen(PORT);
  console.log('listening',PORT);
})();
