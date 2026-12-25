// Films the Simulator, smooth however slowly this machine draws it. How it works, and the clips' settings: README.md.
//   NODE_PATH=$(npm root -g) node tools/video/record.cjs <out folder> [--only=name,name] [--base=http://localhost:4173]
//     [--clips=clips.json] [--size=1280x720] [--scan=6] [--look] [--keep] [--cut] [--sound]
const {chromium}=require('playwright');const {spawnSync}=require('child_process');
const {readFileSync,writeFileSync,mkdirSync,rmSync,existsSync}=require('fs');const {join}=require('path');
const [,,out,...rest]=process.argv,o=Object.fromEntries(rest.map(a=>{const [k,...v]=a.replace(/^--/,'').split('=');return [k,v.join('=')||true]}));
if(!out){console.log('record.cjs <out folder> [--only=name] [--base=url] [--size=1920x1080] [--scan=6] [--look] [--keep] [--cut] [--sound]');process.exit(2)}
const all=JSON.parse(readFileSync(o.clips??join(__dirname,'clips.json'),'utf8'));
const clips=all.clips.filter(c=>!o.only||String(o.only).split(',').includes(c.name)).map(c=>({...all.every,...all.styles?.[c.like],...c}));
// (A frame is a hair over 1/30 s, so the app's 1/60 s steps always come out as two of them, never one or three.)
const FPS=30,FRAME=1000/FPS+.0005,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const say=(c,...a)=>console.log(new Date().toISOString().slice(11,19),c.name,...a);

/** What stays on the screen: the picture, the map's credit (small, in the corner) and what the clip asks for. */
const tidy=show=>`#hud>*${show.map(s=>`:not(${s})`).join('')},body>*:not(#sim-canvas):not(#hud):not(:has(#sim-canvas)):not(:has(#hud)){visibility:hidden!important}
body::after{content:"© OpenStreetMap contributors";position:fixed;right:1.1vw;bottom:1.3vh;z-index:99;font:500 max(10px,1.6vh)/1 system-ui,sans-serif;color:#f1f5f9;opacity:.9;text-shadow:0 0 3px #000,0 0 3px #000}`;

/** Films the app being used: the clip's `steps`, a finger's (hand.js). What the app takes to load is not filmed. */
async function screens(page,cdp,c,{run,until,drawing,view,scale,size}){
  await until('the home screen',()=>window.__drivingPractice.session()==='ready'&&!!document.querySelector('#home-main')?.offsetParent);
  await until('the people',()=>window.__drivingPractice.people().animatedModelsLoaded,null,30).catch(()=>{});
  await sleep(1500);
  const folder=join(out,o.look?'looks':'takes',c.name);rmSync(folder,{recursive:true,force:true});mkdirSync(folder,{recursive:true});
  if(c.hide)await page.addStyleTag({content:`${c.hide}{visibility:hidden!important}`});
  // (Its sound starts with the first tap, as a phone allows: here, just before the film.)
  await run(()=>{window.__clock.hold();document.dispatchEvent(new Event('click',{bubbles:true}))});
  const step=(sound=true,ms=FRAME)=>run(async([ms,sound])=>{await window.__clock.step(ms);if(sound)await window.__filmSound.step(ms)},[ms,sound]);
  /** One frame of the steps; those left out are gone through without drawing or sound until the next that is filmed. */
  const next=async what=>{
    let skipped=0,told=Date.now();
    for(let end=Date.now()+150000;;skipped++){
      // (Gone through quickly, thirty steps to a call.)
      const now=await run(async()=>{let r=window.__hand.frame();for(let i=0;i<30&&r==='fast'&&!window.__clock.drawing;i++){await window.__clock.step(100);r=window.__hand.frame()}return r});
      if(now!=='skip'&&now!=='fast'){if(skipped){await drawing(true);for(let i=0;i<2;i++)await step(false)}return now}
      if(Date.now()-told>10000&&(told=Date.now()))say(c,what,JSON.stringify(await run(()=>{const d=window.__drivingPractice,q=d.decision();return [window.__hand.missing?.slice(0,50),d.session(),Math.round(d.simTime()),q?.state,q?.at?.challenge,q?.heldBy,+window.__filmSound.at.toFixed(1)]})));
      if(Date.now()>end)throw new Error(`waited too long for ${await run(()=>window.__hand.missing)} (${what})`);
      if(!skipped)await drawing(false);
      await step(false,now==='fast'?100:FRAME);if(now==='skip')await sleep(4);else end=Date.now()+150000;
    }
  };
  if(c.before){await run(s=>window.__hand.begin(s),c.before);while(await next('before the film')!=='over')await step()}
  for(let i=0;i<4;i++)await step();
  await run(s=>window.__hand.begin(s),c.steps);
  const N=Math.round(c.seconds*FPS),soundFrom=await run(()=>window.__filmSound.at),began=Date.now();
  for(let i=0;i<N;i++){
    // (A look: a picture a second, only the frames just before it drawn.)
    if(o.look)await drawing(i%FPS===0||i%FPS>FPS-3);
    await next('filming');await step();
    if(o.look&&i%FPS)continue;
    if(o.sound){log.push(await run(where));continue}
    const s=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:95,optimizeForSpeed:true,clip:{x:0,y:0,...view,scale}});
    writeFileSync(join(folder,`${String(i).padStart(5,'0')}.jpg`),Buffer.from(s.data,'base64'));
    if(!o.look&&i%60===59)say(c,`frame ${i+1} of ${N}: ${((Date.now()-began)/1000/(i+1)).toFixed(2)} s each`);
  }
  const each=(Date.now()-began)/1000/N,wav=o.look?null:await run(([a,b])=>window.__filmSound.wav(a,b),[soundFrom,soundFrom+N/FPS]);
  if(wav)writeFileSync(join(folder,'sound.wav'),Buffer.from(wav,'base64'));
  const drill=await run(()=>({marks:window.__hand.marks,missing:window.__hand.missing}));
  say(c,'marks',JSON.stringify(drill));
  writeFileSync(join(folder,'take.json'),JSON.stringify({clip:c,size,frames:N,secondsEach:+each.toFixed(3),drill,said:await run(()=>window.__drivingPractice.voiceLog())},null,1));
  await page.context().close();
  return {folder,frames:N,each};
}

/** Opens a Scenarios route, ready to start. */
const openRoute=(c,run)=>run(r=>window.__drivingPractice.openDecision(r),c.route);

/** Opens one of the test's manoeuvres (or a free drive, "free"), ready to start: the bay parks in their car park, the others on the streets of `scene`. */
const openDrill=async(c,run,until)=>{
  await until('the app to be ready',()=>window.__drivingPractice.session()==='ready');
  await run(async([kind,scene])=>{
    const d=window.__drivingPractice;
    if(scene)await d.openScene(scene,'');
    // ("free": a free drive there, nobody speaking.)
    if(kind!=='free')await d.openManoeuvre(kind,scene?d.location():'goodmayes');
  },[c.drill,c.scene]);
};

/** The practice car park's bays, as the driver works with them. */
const bays=()=>Object.fromEntries(JSON.parse(readFileSync(join(__dirname,'../../content/locations/practice-car-park.json'),'utf8')).bays.map(b=>{
  const h=b.headingDeg*Math.PI/180;return [b.id,{x:b.position.x,z:b.position.z,h,width:b.width,depth:b.depth,row:{x:Math.cos(h),z:Math.sin(h)}}];
}));

/** The car put where the clip says, and its driver told what to do (driver.js). */
const startDrill=async(c,run,step)=>{
  await run(([at,conditions])=>{const d=window.__drivingPractice;if(at)d.placeCar(...at);if(conditions&&d.conditions()!==conditions)d.setConditions(conditions)},[c.place,c.conditions]);
  for(let i=0;i<4;i++)await step();
  if(c.without)await run(ids=>{for(const id of ids)window.__drivingPractice.showActor(id,false)},c.without);
  await run(([act,settings,bays,upright])=>{Object.assign(window.__driver,{bays,upright});window.__driver.begin(act,settings)},[c.act??c.drill,c.drive??{},bays(),(([w,h])=>+h>+w)(String(o.size??c.size).split('x'))]);
};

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
  const full=String(o.size??c.size).split('x').map(Number),view={width:Math.round(full[0]/c.scale),height:Math.round(full[1]/c.scale)};
  // (A look: the same page, its picture a third of the size.)
  const scale=o.look?640/Math.max(view.width,view.height):c.scale,[W,H]=[view.width*scale,view.height*scale].map(Math.round);
  const page=await (await browser.newContext({viewport:o.look||c.steps?view:{width:320,height:180},deviceScaleFactor:scale,...(c.steps?{isMobile:true}:{}),...(c.touch?{isMobile:true,hasTouch:true}:{})})).newPage();
  const cdp=await page.context().newCDPSession(page);
  let crashed=null,busy=0,quiet=Date.now();
  page.on('crash',()=>{crashed=new Error('the page crashed (out of memory?)')});
  page.on('pageerror',e=>say(c,'page error',String(e).slice(0,200)));
  page.on('request',()=>{busy++});for(const e of ['requestfinished','requestfailed'])page.on(e,()=>{busy--;quiet=Date.now()});
  const run=(f,a)=>{if(crashed)throw crashed;return page.evaluate(f,a)};
  // (Asked from here, not by the page's own timers: those stand still once time is held.)
  const until=async(what,f,a,seconds=400)=>{const end=Date.now()+seconds*1000;while(!await run(f,a)){if(Date.now()>end)throw new Error(`waited ${seconds} s for ${what}`);await sleep(200)}};
  const TAKE=c.takeSeconds??60,takes=o.scan?Number(o.scan===true?6:o.scan):(c.take??1)-1;
  // (A drill's run-up is as long as its driver takes: 90 s at most.)
  const soundFor=c.steps?240:takes*TAKE+(c.drill?120:0)+(o.scan?15:(o.look?(c.lookFrom??0)+(c.look??c.seconds):(c.from??0)+c.seconds)+15);
  // (One script: the order of several is not promised. Chance is the same each time, so a clip taken again is the same drive.)
  await page.addInitScript({content:`${['pageClock.js','autopilot.js','filmSound.js','driver.js','hand.js'].map(f=>readFileSync(join(__dirname,f),'utf8')).join('\n')}
    window.__filmSound.seconds=${soundFor};
    {let a=${(c.seed??1)>>>0};Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
    try{for(const [k,v] of Object.entries(${JSON.stringify({'dp-visits-off':'1',...c.stored})}))localStorage.setItem(k,v)}catch{}`});
  await page.goto(`${o.base??'http://localhost:4173'}/?${new URLSearchParams({tiles:'0',passed:'0',quality:c.steps?'phone':'desktop',...c.query})}`);
  await until('the app',()=>!!window.__drivingPractice);
  if(c.steps)return screens(page,cdp,c,{run,until,drawing:on=>run(on=>{window.__clock.drawing=on},on),view,scale,size:[W,H]});
  await (c.drill?openDrill:openRoute)(c,run,until);
  await until('the place',()=>!!document.querySelector('#start-practice')?.offsetParent);
  await until('the people',()=>window.__drivingPractice.people().animatedModelsLoaded,null,60).catch(e=>{if(crashed)throw e;say(c,e.message)});
  for(const end=Date.now()+60000;Date.now()<end&&(busy>0||Date.now()-quiet<2000);)await sleep(200);
  say(c,'loaded',c.route??c.drill);

  // From here time is held, and moved on a frame at a time: the picture, then the sound for as long.
  const step=()=>run(async ms=>{await window.__clock.step(ms);await window.__filmSound.step(ms)},FRAME);
  await run(()=>{window.__clock.hold();document.querySelector('#start-practice').click()});
  for(let i=0;i<600&&await run(()=>window.__drivingPractice.session()!=='running');i++){await step();await sleep(20)}
  await page.addStyleTag({content:tidy(c.show??[])});
  const begin=c.drill?()=>startDrill(c,run,step):()=>run(([challenge,conditions,warm])=>{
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
    while(acts.length&&acts[0].at<=now+.02)await run(a=>{const d=window.__drivingPractice;if(a.act==='say-again')d.filmSay();else if(a.act)d.act(a.act);if(a.yaw!==undefined)d.behindView(true,a.yaw)},acts.shift());
    now=await run(async ms=>{window.__driver.frame();await window.__clock.step(ms);await window.__filmSound.step(ms);return window.__drivingPractice.simTime()},ms);
  };
  // (A drill's film starts at one of its driver's own marks, the same place however long it takes to get there.)
  const N=Math.round((o.look?c.look??c.seconds:c.seconds)*FPS),from=c.drill?0:o.look?c.lookFrom??0:c.from??0;
  const folder=join(out,o.look?'looks':'takes',c.name);if(!o.sound)rmSync(folder,{recursive:true,force:true});mkdirSync(folder,{recursive:true});
  let t=Date.now();
  if(c.drill){
    const reached=()=>run(m=>m in window.__driver.marks,c.from??'start');
    for(let i=0;!await reached();i++){if(i>90*FPS)throw new Error(`the driver never came to "${c.from??'start'}"`);await move()}
    await drawing(true);for(let i=0;i<3;i++)await move();
  }
  // Up to where the film starts: not drawn, a tenth of a second at a time but for the last second.
  for(let i=0;now<from-.02;i++){
    if(i>from*40+300)throw new Error(`the drive stood still at ${now} s, before ${from} s`);
    if(now>=from-1.1)await drawing(true);
    await move(now<from-1.1?100:FRAME);
  }
  await drawing(true);
  if(from)say(c,`run-up of ${from} s took ${((Date.now()-t)/1000).toFixed(0)} s`);
  {
    await page.setViewportSize(view);
    await run(()=>window.__clock.shown());await run(()=>window.__clock.shown());
  }
  const soundFrom=await run(()=>window.__filmSound.at),log=[],began=Date.now();
  let stepping=0;
  if(o.sound)await drawing(false);
  // (A look: a tenth of a second at a time, and a picture a second. A drill's driver works frame by frame, as it will when
  // filmed: only the frames just before each picture are drawn.)
  const stride=o.look&&!c.drill?3:1;
  for(let i=0;i<N;i+=stride){
    if(o.look&&c.drill)await drawing(i%FPS===0||i%FPS>FPS-3);
    t=Date.now();await move(stride>1?100:FRAME);stepping+=Date.now()-t;
    if(o.look&&i%FPS)continue;
    if(o.sound){log.push(await run(where));continue}
    const s=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:95,optimizeForSpeed:true,clip:{x:0,y:0,...view,scale}});
    writeFileSync(join(folder,`${String(i).padStart(5,'0')}.jpg`),Buffer.from(s.data,'base64'));
    const at=await run(where);log.push(at);
    if(o.look)say(c,JSON.stringify(at));
    else if(i%60===59)say(c,`frame ${i+1} of ${N}: ${((Date.now()-began)/1000/(i+1)).toFixed(2)} s each (${(stepping/(i+1)/1000).toFixed(2)} of it the step)`);
  }
  const each=(Date.now()-began)/1000/N;
  const wav=o.look?null:await run(([a,b])=>window.__filmSound.wav(a,b),[soundFrom,soundFrom+N/FPS]);
  if(wav){
    // (`--sound`: only if it is the drive the pictures were taken of.)
    if(o.sound&&JSON.stringify(JSON.parse(readFileSync(join(folder,'take.json'),'utf8')).log)!==JSON.stringify(log))throw new Error('not the drive that was filmed: film it again');
    writeFileSync(join(folder,'sound.wav'),Buffer.from(wav,'base64'));
  }
  if(o.sound){await page.context().close();return {folder,frames:N,each:0}}
  const said=await run(()=>window.__drivingPractice.voiceLog()),answered=await run(()=>window.__pilot.log);
  const drill=c.drill?await run(from=>{const d=window.__driver,at=d.marks[from]+.1;return {marks:Object.fromEntries(Object.entries(d.marks).map(([k,t])=>[k,+(t-at).toFixed(2)])),log:d.log}},c.from??'start'):undefined;
  if(drill)say(c,'driven',JSON.stringify(drill));
  writeFileSync(join(folder,'take.json'),JSON.stringify({clip:c,size:[W,H],frames:N,secondsEach:+each.toFixed(3),drill,said,answered,log},null,1));
  await page.context().close();
  return {folder,frames:N,each};
}

/** Where a cut starts (seconds into the film): a number, or a mark of the driver's with seconds before or after it ("back-1"). */
const cutFrom=(cut,take,most)=>{
  const [from,moving]=[cut].flat();
  const [,mark,plus]=/^([a-z]+)([+-][\d.]+)?$/.exec(String(from))??[];
  const at=mark?take.drill.marks[mark]+Number(plus??0):+from;
  return [Math.round(Math.max(0,Math.min(most,at))*FPS)/FPS,moving];
};

/** A cut of a take, `from` seconds in: H.264, with the app's sound. A cut given as [from, seconds] keeps its last picture from there on. */
function cut(c,folder,seconds,from,moving=seconds){
  const file=join(out,`${c.name}-${seconds}s.mp4`),wav=join(folder,'sound.wav'),sound=existsSync(wav)&&c.sound!==false;
  const r=spawnSync(process.env.FFMPEG??'ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-start_number',String(Math.round(from*FPS)),'-t',String(moving),'-i',join(folder,'%05d.jpg'),
    ...(sound?['-ss',String(from),'-i',wav]:[]),'-t',String(seconds),
    '-vf',`${moving<seconds?'tpad=stop=-1:stop_mode=clone,':''}scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p`,'-c:v','libx264','-preset','slow','-crf','22','-maxrate','6M','-bufsize','6M',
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
    if(o.cut){for(const [seconds,from] of Object.entries(c.cuts)){const folder=join(out,'takes',c.name),take=JSON.parse(readFileSync(join(folder,'take.json'),'utf8'));say(c,'made',cut(c,folder,+seconds,...cutFrom(from,take,c.seconds-seconds)))}continue}
    // (A browser each: a place's memory is all given back.)
    const browser=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--hide-scrollbars','--mute-audio']});
    try{
      const take=await film(browser,c),whole=take.frames/FPS;
      if(take.folder&&!o.look)for(const [seconds,from] of Object.entries(c.cuts??{[Math.floor(whole)]:0}))if(+seconds<=whole+.01)say(c,'made',cut(c,take.folder,+seconds,...cutFrom(from,JSON.parse(readFileSync(join(take.folder,'take.json'),'utf8')),whole-seconds)));
      if(take.folder&&!o.look&&!o.keep&&!o.sound)rmSync(take.folder,{recursive:true,force:true});
      say(c,`done: ${take.frames} frames, ${take.each.toFixed(2)} s each`);
    }catch(e){bad=1;say(c,'FAILED',e.message.slice(0,400))}
    await browser.close().catch(()=>{});
  }
  process.exit(bad);
})();
