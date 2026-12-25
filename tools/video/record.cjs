// Films the Simulator, smooth however slowly this machine draws it. How it works, and the clips' settings: README.md.
//   NODE_PATH=$(npm root -g) node tools/video/record.cjs <out folder> [--only=name,name] [--base=http://localhost:4173]
//     [--clips=clips.json] [--size=1280x720] [--scan=6] [--look] [--keep] [--cut]
const {chromium}=require('playwright');const {spawnSync}=require('child_process');
const {readFileSync,writeFileSync,mkdirSync,rmSync,existsSync}=require('fs');const {join}=require('path');
const [,,out,...rest]=process.argv,o=Object.fromEntries(rest.map(a=>{const [k,...v]=a.replace(/^--/,'').split('=');return [k,v.join('=')||true]}));
if(!out){console.log('record.cjs <out folder> [--only=name] [--base=url] [--size=1920x1080] [--scan=6] [--look] [--keep] [--cut]');process.exit(2)}
const all=JSON.parse(readFileSync(o.clips??join(__dirname,'clips.json'),'utf8'));
const clips=all.clips.filter(c=>!o.only||String(o.only).split(',').includes(c.name)).map(c=>({...all.every,...c}));
// (A frame is a hair over 1/30 s, so the app's 1/60 s steps always come out as two of them, never one or three.)
const FPS=30,FRAME=1000/FPS+.0005,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const say=(c,...a)=>console.log(new Date().toISOString().slice(11,19),c.name,...a);

/** What stays on the screen: the picture, the map's credit (small, in the corner) and what the clip asks for. */
const tidy=show=>`#hud>*${show.map(s=>`:not(${s})`).join('')},body>*:not(#sim-canvas):not(#hud):not(:has(#sim-canvas)):not(:has(#hud)){visibility:hidden!important}
body::after{content:"© OpenStreetMap contributors";position:fixed;right:1.1vw;bottom:1.3vh;z-index:99;font:500 max(10px,1.6vh)/1 system-ui,sans-serif;color:#f1f5f9;opacity:.9;text-shadow:0 0 3px #000,0 0 3px #000}`;

/** Where the car is and what is round it (the take's log). */
const where=()=>{
  const d=window.__drivingPractice,v=d.vehicle(),p=v.position,q=d.decision(),near=(l,r)=>l.filter(a=>Math.hypot(a.x-p.x,a.z-p.z)<r).length;
  return {t:+d.simTime().toFixed(2),x:+p.x.toFixed(1),z:+p.z.toFixed(1),h:Math.round(v.heading*180/Math.PI),mph:+(v.speed*2.237).toFixed(1),lamp:v.indicator,
    at:q?.at?`${q.at.challenge}/${q.at.stage}`:null,held:q?.heldBy??'',cars:near(d.traffic().filter(c=>c.visible).map(c=>c.pose.position),70),people:near(d.people().crowd,50)};
};

/** The vehicles near the car, and why each is doing what it does (a scan's log). */
const about=()=>{
  const d=window.__drivingPractice,p=d.vehicle().position,q=v=>+v.toFixed(1);
  return d.traffic().filter(c=>c.visible&&Math.hypot(c.pose.position.x-p.x,c.pose.position.z-p.z)<60).map(c=>[c.id,q(c.pose.position.x),q(c.pose.position.z),Math.round(c.pose.heading*180/Math.PI),q(c.speed*2.237),c.why]);
};

/** The film's camera at a moment of the drive: from one of the clip's placings to the next, easing. */
const cameraAt=(shots,at)=>{
  const next=shots.findIndex(s=>s.at>at),a=next<0?shots.at(-1):shots[Math.max(0,next-1)],b=next<0?a:shots[next];
  const u=a===b?0:(at-a.at)/(b.at-a.at),k=u*u*(3-2*u),mix=key=>a[key]+(b[key]-a[key])*k;
  return {yaw:mix('yaw'),pitch:mix('pitch'),back:mix('back'),ahead:mix('ahead'),across:mix('across')};
};

async function film(browser,c){
  const [W,H]=String(o.look?'640x360':o.size??c.size).split('x').map(Number),scale=o.look?.5:c.scale,view={width:Math.round(W/scale),height:Math.round(H/scale)};
  const page=await (await browser.newContext({viewport:o.look?view:{width:320,height:180},deviceScaleFactor:scale,...(c.touch?{isMobile:true,hasTouch:true}:{})})).newPage();
  const cdp=await page.context().newCDPSession(page);
  let crashed=null,busy=0,quiet=Date.now();
  page.on('crash',()=>{crashed=new Error('the page crashed (out of memory?)')});
  page.on('pageerror',e=>say(c,'page error',String(e).slice(0,200)));
  page.on('request',()=>{busy++});for(const e of ['requestfinished','requestfailed'])page.on(e,()=>{busy--;quiet=Date.now()});
  const run=(f,a)=>{if(crashed)throw crashed;return page.evaluate(f,a)};
  // (Asked from here, not by the page's own timers: those stand still once time is held.)
  const until=async(what,f,a,seconds=400)=>{const end=Date.now()+seconds*1000;while(!await run(f,a)){if(Date.now()>end)throw new Error(`waited ${seconds} s for ${what}`);await sleep(200)}};
  const TAKE=c.takeSeconds??60,takes=o.scan?Number(o.scan===true?6:o.scan):(c.take??1)-1;
  const soundFor=takes*TAKE+(o.scan?15:(o.look?(c.lookFrom??0)+(c.look??c.seconds):(c.from??0)+c.seconds)+15);
  // (One script: the order of several is not promised. Chance is the same each time, so a clip taken again is the same drive.)
  await page.addInitScript({content:`${['pageClock.js','autopilot.js','filmSound.js'].map(f=>readFileSync(join(__dirname,f),'utf8')).join('\n')}
    window.__filmSound.seconds=${soundFor};
    {let a=${(c.seed??1)>>>0};Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
    try{for(const [k,v] of Object.entries(${JSON.stringify({'dp-visits-off':'1',...c.stored})}))localStorage.setItem(k,v)}catch{}`});
  await page.goto(`${o.base??'http://localhost:4173'}/?${new URLSearchParams({tiles:'0',passed:'0',quality:'desktop',...c.query})}`);
  await until('the app',()=>!!window.__drivingPractice);
  await run(r=>window.__drivingPractice.openDecision(r),c.route);
  await until('the place',()=>!!document.querySelector('#start-practice')?.offsetParent);
  await until('the people',()=>window.__drivingPractice.people().animatedModelsLoaded,null,60).catch(e=>{if(crashed)throw e;say(c,e.message)});
  for(const end=Date.now()+60000;Date.now()<end&&(busy>0||Date.now()-quiet<2000);)await sleep(200);
  say(c,'loaded',c.route);

  // From here time is held, and moved on a frame at a time: the picture, then the sound for as long.
  const step=()=>run(async ms=>{await window.__clock.step(ms);await window.__filmSound.step(ms)},FRAME);
  await run(()=>{window.__clock.hold();document.querySelector('#start-practice').click()});
  for(let i=0;i<600&&await run(()=>window.__drivingPractice.session()!=='running');i++){await step();await sleep(20)}
  await page.addStyleTag({content:tidy(c.show??[])});
  const begin=()=>run(([challenge,conditions,warm])=>{
    const d=window.__drivingPractice;window.__pilot.on=true;
    if(challenge!==undefined)d.decisionPractise(challenge);
    if(conditions&&d.conditions()!==conditions)d.setConditions(conditions);
    d.behindView(true);
    if(warm)d.filmWarm(warm);
  },[c.challenge,c.conditions,c.warm]);
  const drawing=on=>run(on=>{window.__clock.drawing=on},on);
  // The same place driven again and again, undrawn (`take`: which of them is filmed): the traffic is brought in afresh each
  // time, and is the same each time a clip is made. A scan says what each is like.
  const scans=[];
  await drawing(false);
  for(let k=0;k<takes;k++){
    await begin();
    const rows=[];
    for(let i=0;i<TAKE*10;i++){
      await run(async()=>{await window.__clock.step(100);await window.__filmSound.step(100)});
      if(o.scan&&i%3===0)rows.push({...await run(where),near:await run(about)});
    }
    if(o.scan){scans.push(rows);say(c,`take ${k+1}: ${rows.length} rows`)}
  }
  if(o.scan){
    mkdirSync(join(out,'scans'),{recursive:true});writeFileSync(join(out,'scans',`${c.name}.json`),JSON.stringify(scans));
    await page.context().close();return {folder:null,frames:0,each:0};
  }
  await begin();
  // The clip's own actions, each at its time (seconds on the app's own clock, as `--look` prints them): signalling on the
  // approach, say.
  const acts=[...(c.acts??[])].sort((a,b)=>a.at-b.at);let now=0;
  // (Each placing has what the one before it had, where it does not say.)
  const shots=[];if(c.camera)for(const s of [c.camera].flat())shots.push({at:0,yaw:0,pitch:27,back:11.5,ahead:13,across:62,...shots.at(-1),...s});
  const move=async(ms=FRAME)=>{
    if(shots.length)await run(f=>window.__drivingPractice.filmCamera(f),cameraAt(shots,now+ms/1000));
    while(acts.length&&acts[0].at<=now+.02)await run(a=>{const d=window.__drivingPractice;if(a.act)d.act(a.act);if(a.yaw!==undefined)d.behindView(true,a.yaw)},acts.shift());
    now=await run(async ms=>{await window.__clock.step(ms);await window.__filmSound.step(ms);return window.__drivingPractice.simTime()},ms);
  };
  const N=Math.round((o.look?c.look??c.seconds:c.seconds)*FPS),from=o.look?c.lookFrom??0:c.from??0;
  const folder=join(out,o.look?'looks':'takes',c.name);rmSync(folder,{recursive:true,force:true});mkdirSync(folder,{recursive:true});
  let t=Date.now();
  // Up to where the film starts: not drawn, a tenth of a second at a time but for the last second.
  for(let i=0;now<from-.02;i++){
    if(i>from*40+300)throw new Error(`the drive stood still at ${now} s, before ${from} s`);
    if(now>=from-1.1)await drawing(true);
    await move(now<from-1.1?100:FRAME);
  }
  await drawing(true);
  if(from)say(c,`run-up of ${from} s took ${((Date.now()-t)/1000).toFixed(0)} s`);
  if(!o.look){
    await page.setViewportSize(view);
    await run(()=>window.__clock.shown());await run(()=>window.__clock.shown());
  }
  const soundFrom=await run(()=>window.__filmSound.at),log=[],began=Date.now();
  let stepping=0;
  // (A look: a tenth of a second at a time, and a picture a second.)
  for(let i=0;i<N;i+=o.look?3:1){
    t=Date.now();await move(o.look?100:FRAME);stepping+=Date.now()-t;
    if(o.look&&i%FPS)continue;
    const s=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:95,optimizeForSpeed:true,clip:{x:0,y:0,...view,scale}});
    writeFileSync(join(folder,`${String(i).padStart(5,'0')}.jpg`),Buffer.from(s.data,'base64'));
    const at=await run(where);log.push(at);
    if(o.look)say(c,JSON.stringify(at));
    else if(i%60===59)say(c,`frame ${i+1} of ${N}: ${((Date.now()-began)/1000/(i+1)).toFixed(2)} s each (${(stepping/(i+1)/1000).toFixed(2)} of it the step)`);
  }
  const each=(Date.now()-began)/1000/N;
  const wav=o.look?null:await run(([a,b])=>window.__filmSound.wav(a,b),[soundFrom,soundFrom+N/FPS]);
  if(wav)writeFileSync(join(folder,'sound.wav'),Buffer.from(wav,'base64'));
  const said=await run(()=>window.__drivingPractice.voiceLog()),answered=await run(()=>window.__pilot.log);
  writeFileSync(join(folder,'take.json'),JSON.stringify({clip:c,size:[W,H],frames:N,secondsEach:+each.toFixed(3),said,answered,log},null,1));
  await page.context().close();
  return {folder,frames:N,each};
}

/** A cut of a take, `from` seconds in: H.264, with the app's sound. */
function cut(c,folder,seconds,from){
  const file=join(out,`${c.name}-${seconds}s.mp4`),wav=join(folder,'sound.wav'),sound=existsSync(wav)&&c.sound!==false;
  const r=spawnSync(process.env.FFMPEG??'ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-start_number',String(Math.round(from*FPS)),'-i',join(folder,'%05d.jpg'),
    ...(sound?['-ss',String(from),'-i',wav]:[]),'-t',String(seconds),
    '-vf','scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-crf','18',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',
    ...(sound?['-c:a','aac','-b:a','192k','-af',`afade=t=in:d=0.15,afade=t=out:st=${seconds-.3}:d=0.3`]:[]),'-movflags','+faststart',file],{encoding:'utf8'});
  if(r.status!==0)throw new Error(`ffmpeg: ${String(r.stderr??r.error).slice(0,400)}`);
  return file;
}

(async()=>{
  mkdirSync(out,{recursive:true});
  let bad=0;
  for(const c of clips){
    // (Cut again from the frames kept: nothing filmed.)
    if(o.cut){for(const [seconds,from] of Object.entries(c.cuts))say(c,'made',cut(c,join(out,'takes',c.name),+seconds,from));continue}
    // (A browser each: a place's memory is all given back.)
    const browser=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--hide-scrollbars','--mute-audio']});
    try{
      const take=await film(browser,c),whole=take.frames/FPS;
      if(take.folder&&!o.look)for(const [seconds,from] of Object.entries(c.cuts??{[Math.floor(whole)]:0}))if(from+ +seconds<=whole+.01)say(c,'made',cut(c,take.folder,+seconds,from));
      if(take.folder&&!o.look&&!o.keep)rmSync(take.folder,{recursive:true,force:true});
      say(c,`done: ${take.frames} frames, ${take.each.toFixed(2)} s each`);
    }catch(e){bad=1;say(c,'FAILED',e.message.slice(0,400))}
    await browser.close().catch(()=>{});
  }
  process.exit(bad);
})();
