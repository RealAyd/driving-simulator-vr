// The seconds round a place where one of a question's own road users turns, as the learner sees them: a strip of pictures.
//   node tools/looks/turns.cjs <list.json> --out <folder> [--whole=1] [--near=14] [--side=3]   list: [{set, scenario, actor, at:[x,z]}]
// Each scenario practised by itself, or (--whole) as the whole drive comes to it. With `ask:true` in the list (--whole): one picture, of the
// scenario's first question. For each a <number>.json: where the road user was, which way it faced, and the camera, picture by picture.
const {chromium}=require('playwright');const {spawn}=require('child_process');
const {readFileSync,writeFileSync,mkdirSync,existsSync}=require('fs');const {join,resolve}=require('path');
const o={},rest=[];for(let i=2;i<process.argv.length;i++){const a=process.argv[i];if(a.startsWith('--')){const [k,v]=a.slice(2).split('=');o[k]=v??process.argv[++i]}else rest.push(a)}
const ROOT=resolve(__dirname,'../..'),VIDEO=join(ROOT,'tools/video'),out=resolve(o.out),W=844,H=390,NEAR=+(o.near??14),STEP=100,EVERY=2;mkdirSync(out,{recursive:true});
const list=JSON.parse(readFileSync(rest[0],'utf8')).map((t,i)=>({n:i+1,...t})),sleep=ms=>new Promise(r=>setTimeout(r,ms)),say=(...a)=>console.log(new Date().toISOString().slice(11,19),...a);
o.stuck=0;let base='http://localhost:4173';
const HIDE=`#hud,body>*:not(#sim-canvas):not(:has(#sim-canvas)){visibility:hidden!important}#hud *{visibility:hidden!important}`;
async function film(browser,set,jobs){
  const page=await (await browser.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,isMobile:true,hasTouch:true})).newPage();let busy=0,quiet=Date.now();
  page.on('request',()=>{busy++});for(const e of ['requestfinished','requestfailed'])page.on(e,()=>{busy--;quiet=Date.now()});
  const run=(f,a)=>page.evaluate(f,a),until=async(f,a,s=300)=>{const end=Date.now()+s*1000;while(!await run(f,a)){if(Date.now()>end)throw new Error('waited too long');await sleep(100)}};
  await page.addInitScript({content:`${['pageClock.js','autopilot.js'].map(f=>readFileSync(join(VIDEO,f),'utf8')).join('\n')}
    {let a=${(+o.seed||1)>>>0};Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
    {const ask=matchMedia.bind(window);window.matchMedia=q=>ask(/portrait.*coarse/.test(q)?'not all':q)}
    try{localStorage.setItem('dp-visits-off','1')}catch{}`});
  await page.goto(`${base}/?tiles=0&passed=0&quality=desktop&shadows=1`);await until(()=>!!window.__drivingPractice);
  await run(r=>window.__drivingPractice.openDecision(r),set);await until(()=>!!document.querySelector('#start-practice')?.offsetParent);
  await until(()=>window.__drivingPractice.people().animatedModelsLoaded,null,60).catch(()=>{});
  for(const end=Date.now()+30000;Date.now()<end&&(busy>0||Date.now()-quiet<700);)await sleep(100);
  await run(()=>{window.__clock.hold();window.__clock.drawing=false;window.__drivingPractice.mirrorsEnabled(false);document.querySelector('#start-practice').click()});
  for(let i=0;i<600&&await run(()=>window.__drivingPractice.session()!=='running');i++){await run(()=>window.__clock.step(33));await sleep(10)}
  for(let i=0;i<200&&!await run(()=>window.__drivingPractice.simTime()>.5);i++)await run(()=>window.__clock.step(100));
  await page.addStyleTag({content:HIDE});const cdp=await page.context().newCDPSession(page);
  if(o.whole){
    // (The whole drive, answered as asked.)
    const st=jobs.map(j=>({j,rows:[],k:0,min:1e9}));let t=0,asked=0;
    await run(()=>{window.__pilot.on=false});
    for(;t<1500e3;){
      const s=await run(([js,S])=>new Promise(async done=>{const d=window.__drivingPractice;for(let i=0;i<40;i++){const q=d.decision(),ds=js.map(([id,x,z])=>{const a=d.passersDetail().find(p=>p.id===id);return a?.started&&q.users.some(u=>u.id===id)?Math.hypot(a.pose.position.x-x,a.pose.position.z-z):1e9});if(q.state!=='drive'||ds.some(v=>v<S.near))return done({state:q.state,ds,i});await window.__clock.step(S.step)}done({state:'drive',ds:null,i:40})}),[jobs.map(j=>[j.actor,...j.at]),{near:NEAR,step:STEP}]);
      t+=s.i*STEP;if(!s.ds)continue;
      if(s.state==='finished'||s.state==='over')break;
      for(const [i,w] of st.entries())w.min=Math.min(w.min,s.ds[i]);
      const close=s.ds.map((v,i)=>v<NEAR?i:-1).filter(i=>i>=0);
      if(close.length){
        const at=await run(async S=>{const c=window.__clock,d=window.__drivingPractice;c.drawing=true;await c.step(S);c.drawing=false;const q=d.decision(),v=d.vehicle();return {time:d.simTime(),state:q.state,stage:q.at?.stage,scenario:q.at?.challenge,ps:d.passersDetail().map(a=>({id:a.id,x:a.pose.position.x,z:a.pose.position.z,heading:a.pose.heading,speed:a.speed,there:q.users.some(u=>u.id===a.id)})),car:{x:v.position.x,z:v.position.z,heading:v.heading},view:d.camera()}},STEP);t+=STEP;
        const shot=Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:88})).data,'base64');
        for(const i of close){const w=st[i];if(w.rows.length>=100)continue;const f=`${w.j.n}-${String(w.rows.length+1).padStart(2,'0')}.jpg`;writeFileSync(join(out,f),shot);const {ps,...r}=at;w.rows.push({...r,...ps.find(p=>p.id===w.j.actor),near:s.ds[i],file:f})}
      }
      if(s.state==='paused')for(const w of st.filter(w=>w.j.ask&&!w.rows.length)){
        // (`ask`: the first question of its scenario as the drive comes to it, the camera come to rest.)
        const at=await run(async([id,c])=>{const k=window.__clock,d=window.__drivingPractice;if(d.decision().at.challenge!==c)return null;for(let i=0;i<14;i++)await k.step(100);k.drawing=true;await k.step(110);k.drawing=false;const q=d.decision(),v=d.vehicle(),a=d.passersDetail().find(p=>p.id===id),r=document.querySelector('#decision-panel').getBoundingClientRect();return {time:d.simTime(),stage:q.at.stage,x:a.pose.position.x,z:a.pose.position.z,speed:a.speed,car:{x:v.position.x,z:v.position.z},view:d.camera(),half:q.shot?.halfAcross,panel:[r.left,r.right]}},[w.j.actor,w.j.scenario]);
        if(!at)continue;const f=`${w.j.n}-01.jpg`;writeFileSync(join(out,f),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:92})).data,'base64'));w.rows.push({...at,file:f});
      }
      if(s.state==='paused'){asked++;const q=await run(()=>{const p=window.__pilot;p.on=true;p.answer();p.on=false;return window.__drivingPractice.decision().state});if(q==='paused'){await run(S=>window.__clock.step(S),STEP);if(++o.stuck>50)break}}
      else if(!close.length){await run(S=>window.__clock.step(S),STEP);t+=STEP}
    }
    for(const w of st){writeFileSync(join(out,`${w.j.n}.json`),JSON.stringify({...w.j,asked,seen:w.rows.length>0,min:w.min,rows:w.rows}));say(w.j.n,set,w.j.actor,`whole drive ${Math.round(t/1000)} s, ${asked} asked, ${w.rows.length} pictures`)}
    await page.context().close();return;
  }
  for(const j of jobs){
    const rows=[];let k=0,seen=false,past=0,asked=0,over=0;
    await run(c=>{window.__pilot.on=false;window.__drivingPractice.decisionPractise(c)},j.scenario);
    for(let t=0;t<(+(o.longest??120))*1000&&past<12&&over<150&&rows.length<90;){
      const near=await run(([id,x,z])=>{const a=window.__drivingPractice.passersDetail().find(p=>p.id===id),q=window.__drivingPractice.decision();return {d:a?.started&&a.pose?Math.hypot(a.pose.position.x-x,a.pose.position.z-z):1e9,state:q.state}},[j.actor,...j.at]),close=near.d<NEAR;
      if(near.state==='paused'||close){
        // (Drawn, and photographed.)
        const at=await run(async([id,S,still])=>{const c=window.__clock,d=window.__drivingPractice;if(still)for(let i=0;i<14;i++)await c.step(100);c.drawing=true;await c.step(still?110:S);c.drawing=false;const a=d.passersDetail().find(p=>p.id===id),q=d.decision(),v=d.vehicle();return {time:d.simTime(),state:q.state,stage:q.at?.stage,x:a?.pose.position.x,z:a?.pose.position.z,heading:a?.pose.heading,speed:a?.speed,there:!!a&&q.users.some(u=>u.id===id),car:{x:v.position.x,z:v.position.z,heading:v.heading},view:d.camera()}},[j.actor,STEP,near.state==='paused']);
        t+=STEP;
        if(near.state==='paused'||k++%EVERY===0){const f=`${j.n}-${String(rows.length+1).padStart(2,'0')}.jpg`;writeFileSync(join(out,f),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:88})).data,'base64'));rows.push({...at,near:near.d,file:f})}
      }else{await run(S=>window.__clock.step(S),STEP);t+=STEP}
      if(close)seen=true;else if(seen)past++;
      if(near.state==='paused'){asked++;const s=await run(()=>{const p=window.__pilot;p.on=true;p.answer();p.on=false;return window.__drivingPractice.decision().state});if(s==='paused'){say(set,j.scenario,'not past the question');break}}
      if(near.state==='finished')over++;
    }
    writeFileSync(join(out,`${j.n}.json`),JSON.stringify({...j,asked,seen,rows}));say(j.n,set,j.scenario,j.actor,`${rows.length} pictures, ${asked} asked, ${seen?'came by the place':'never at the place'}`);
  }
  await page.context().close();
}
(async()=>{
  let server=null;if(!await fetch(base).then(r=>r.ok,()=>false)){server=spawn('npx',['vite','preview','--config','sim/vite.config.ts','--port','4173','--strictPort'],{cwd:ROOT,stdio:'ignore',detached:true});for(let i=0;i<60&&!await fetch(base).then(r=>r.ok,()=>false);i++)await sleep(500)}
  const by=new Map();for(const t of list)if(!existsSync(join(out,`${t.n}.json`)))by.set(t.set,[...(by.get(t.set)??[]),t]);const todo=[...by];
  await Promise.all(Array.from({length:+(o.side??3)},(_,i)=>i).map(async()=>{for(let w;w=todo.shift();){const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--hide-scrollbars','--mute-audio']});await film(b,...w).catch(e=>say(w[0],'FAILED',String(e.stack).slice(0,400)));await b.close()}}));
  if(server)process.kill(-server.pid);process.exit(0);
})();
