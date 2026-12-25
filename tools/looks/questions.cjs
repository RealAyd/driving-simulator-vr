// A picture of every question of a Scenarios route at the moment it is asked, on sheets to be looked at, and what the app
// knew at that moment as a line of JSON each. How to run it and what to look for: README.md.
//   NODE_PATH=$(npm root -g) node tools/looks/questions.cjs <route ids> --out <folder> [--side=3] [--only=scenario,scenario]
//     [--phone=side] [--base=http://localhost:4173] [--quality=desktop] [--takes=2] [--passed=0] [--longest=150] [--conditions=night]
const {chromium}=require('playwright');const {spawn}=require('child_process');
const {readFileSync,writeFileSync,mkdirSync,rmSync,existsSync,readdirSync}=require('fs');const {join,resolve}=require('path');
const o={},ids=[];
for(let i=2;i<process.argv.length;i++){const a=process.argv[i];if(!a.startsWith('--')){ids.push(...a.split(',').filter(Boolean));continue}const [k,...v]=a.slice(2).split('=');o[k]=v.length?v.join('='):process.argv[i+1]&&!process.argv[i+1].startsWith('--')?process.argv[++i]:true}
if(!ids.length||!o.out){console.log('questions.cjs <route ids> --out <folder> [--side=3] [--only=scenario] [--base=url] [--phone=side] [--quality=desktop] [--passed=0] [--seed=1]');process.exit(2)}
const ROOT=resolve(__dirname,'../..'),VIDEO=join(ROOT,'tools/video'),out=resolve(o.out);process.chdir(ROOT);
// The app in a window as tall as a phone held upright (a touch screen held so is only asked to be turned: main.ts checkRotate); three pictures across a sheet, two rows, each cut where the question's panel begins
// at its lowest (CUT of the picture's height; the whole picture is kept beside it).
// (--phone=side: on its side, whole, the part under the panel darkened.)
const LYING=o.phone==='side',[W,H,ACROSS,ROWS,CUT]=LYING?[844,390,2,3,1]:[432,768,3,2,.75],SCALE=LYING?1:1.25;
/** The drive between questions: this much time at a step (ms), and no longer than this for one scenario (s; tried twice, the
 * traffic different the second time). */
const STEP=200,LONGEST=+(o.longest??150);
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),say=(id,...a)=>console.log(new Date().toISOString().slice(11,19),id,...a);
const HIDE=`#hud,body>*:not(#sim-canvas):not(:has(#sim-canvas)){visibility:hidden!important}#hud *{visibility:hidden!important}`;

/** Runs in the page: everything about the instant (marks.mjs reads it). */
const instant=()=>{
  const d=window.__drivingPractice,q=d.decision(),v=d.vehicle(),at=v.position,c=d.camera(),canvas=document.querySelector('#sim-canvas'),near=p=>Math.hypot(p.x-at.x,p.z-at.z)<90;
  const kinds=new Map(d.roadUsers().kinds.map(k=>[k.id,k.kind])),there=new Set(q.users.map(u=>u.id)),panel=document.querySelector('#decision-panel').getBoundingClientRect();
  return {challenge:q.at.challenge,stage:q.at.stage,time:d.simTime(),gap:q.gap,framed:!!q.shot,shot:q.shot&&[Math.round(q.shot.yaw),q.shot.pitch,q.shot.back],
    car:{x:at.x,z:at.z,heading:v.heading,speed:v.speed,indicator:v.indicator},
    actors:d.passersDetail().map(p=>({id:p.id,present:there.has(p.id),started:p.started,x:p.pose.position.x,z:p.pose.position.z,heading:p.pose.heading,speed:p.speed})),
    traffic:d.traffic().filter(t=>t.visible&&near(t.pose.position)).map(t=>({id:t.id,kind:kinds.get(t.id)??'car',x:t.pose.position.x,z:t.pose.position.z,heading:t.pose.heading,speed:t.speed,why:t.why})),
    crowd:d.people().crowd.filter(near).map(p=>({id:p.id,kind:p.id.startsWith('talking')?'talking':p.kind,x:p.x,z:p.z,heading:p.heading,walking:!!p.walking,speed:p.walking?1.3:0})),
    lights:d.signals().length,
    camera:{...c,halfAcross:Math.tan(q.shot?.halfAcross??95/2*Math.PI/180),wide:canvas.clientWidth,high:canvas.clientHeight},panelTop:panel.width>canvas.clientWidth*.6?panel.top:canvas.clientHeight,panel:[Math.round(panel.left),Math.round(panel.right)]};
};

async function shoot(browser,id,place,folder){
  const t0=Date.now();
  const page=await (await browser.newContext({viewport:{width:W,height:H},deviceScaleFactor:SCALE,isMobile:LYING,hasTouch:LYING})).newPage();
  let crashed=null,busy=0,quiet=Date.now();
  page.on('crash',()=>{crashed=new Error('the page crashed (out of memory?)')});
  page.on('pageerror',e=>say(id,'page error',String(e).slice(0,200)));
  page.on('request',()=>{busy++});for(const e of ['requestfinished','requestfailed'])page.on(e,()=>{busy--;quiet=Date.now()});
  const run=(f,a)=>{if(crashed)throw crashed;return page.evaluate(f,a)};
  const until=async(what,f,a,seconds=300)=>{const end=Date.now()+seconds*1000;while(!await run(f,a)){if(Date.now()>end)throw new Error(`waited ${seconds} s for ${what}`);await sleep(100)}};
  // (Chance is the same each time: a route taken again is the same drive, picture for picture.)
  await page.addInitScript({content:`${['pageClock.js','autopilot.js'].map(f=>readFileSync(join(VIDEO,f),'utf8')).join('\n')}
    {let a=${(+o.seed||1)>>>0};Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
    {const ask=matchMedia.bind(window);window.matchMedia=q=>ask(/portrait.*coarse/.test(q)?'not all':q)} // (A phone held upright is asked to turn, and the drive waits for it.)
    try{localStorage.setItem('dp-visits-off','1');${o.conditions?`localStorage.setItem('dp-conditions','${String(o.conditions).replace(/[^a-z-]/g,'')}')`:''}}catch{}`});
  await page.goto(`${base}/?${new URLSearchParams({tiles:'0',passed:String(o.passed??0),quality:o.quality??'desktop',shadows:'1'})}`);
  await until('the app',()=>!!window.__drivingPractice);
  await run(r=>window.__drivingPractice.openDecision(r),id);
  await until('the place',()=>!!document.querySelector('#start-practice')?.offsetParent);
  await until('the people',()=>window.__drivingPractice.people().animatedModelsLoaded,null,60).catch(e=>{if(crashed)throw e;say(id,e.message)});
  for(const end=Date.now()+30000;Date.now()<end&&(busy>0||Date.now()-quiet<700);)await sleep(100);
  await run(()=>{window.__clock.hold();window.__clock.drawing=false;window.__drivingPractice.mirrorsEnabled(false);document.querySelector('#start-practice').click()});
  for(let i=0;i<600&&await run(()=>window.__drivingPractice.session()!=='running');i++){await run(()=>window.__clock.step(33));await sleep(10)}
  // (Under way: a scenario practised before the drive's own clock has begun stands still.)
  for(let i=0;i<200&&!await run(()=>window.__drivingPractice.simTime()>.5);i++)await run(()=>window.__clock.step(100));
  await page.addStyleTag({content:HIDE});
  const loaded=Date.now()-t0,rows=[];let drawn=0;
  const about=place.def.challenges.map(c=>c.id).filter(c=>!o.only||String(o.only).split(',').includes(c));
  const cdp=await page.context().newCDPSession(page);
  /** The question on the screen now: the camera come to rest on it, then drawn and photographed. */
  const picture=async()=>{
    const t=Date.now();
    await run(async()=>{const c=window.__clock;for(let i=0;i<14;i++)await c.step(100);c.drawing=true;await c.step(16);await c.step(16);c.drawing=false});
    const n=rows.length+1,file=`${id}-${String(n).padStart(2,'0')}.jpg`;
    const s=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:92,clip:{x:0,y:0,width:W,height:H,scale:SCALE}});
    writeFileSync(join(folder,file),Buffer.from(s.data,'base64'));
    rows.push(place.line({...await run(instant),file}));
    drawn+=Date.now()-t;
  };
  const stuck=[];
  for(const [c,again] of (function*(){for(const c of about){yield [c,false];if(stuck.at(-1)===c)yield [c,true]}})()){
    const from=rows.length;
    await run(c=>{window.__pilot.on=false;window.__drivingPractice.decisionPractise(c)},c);
    let stages=0,time=0,by='';const want=place.def.challenges.find(x=>x.id===c).stages.length;
    while(time<LONGEST*1000){
      // (Many steps to one call: up to where a question comes, or the scenario is over.)
      const got=await run(async([step,n])=>{const d=window.__drivingPractice;for(let i=0;i<n;i++){const q=d.decision();if(q.state==='paused'||q.state==='finished'||d.session()!=='running')return [q.state,i];await window.__clock.step(step)}return ['drive',n]},[STEP,50]);
      time+=got[1]*STEP;
      if(got[0]==='drive'){
        const w=await run(()=>{const d=window.__drivingPractice,w=d.decision().heldBy.match(/traffic-\d+/)?.[0],t=d.traffic().find(t=>t.id===w);return t?`${w} (${t.why||'free'}) at p(${t.pose.position.x.toFixed(1)},${t.pose.position.z.toFixed(1)})`:''});
        if(w)by=w;
        continue;
      }
      if(got[0]!=='paused')break;
      await picture();
      const did=await run(()=>{const p=window.__pilot,n=p.log.length;p.on=true;p.answer();p.on=false;return {did:p.log.slice(n).map(l=>l[2]),state:window.__drivingPractice.decision().state}});
      rows.at(-1).model=did.did;
      stages++;
      if(did.state==='paused'){say(id,c,'the model answer did not get past the question');break}
      if(stages>=want)break;
    }
    if(stages<want){
      const why=await run(()=>{const d=window.__drivingPractice,q=d.decision(),v=d.vehicle();return `${q.state}, ${(v.speed*2.237).toFixed(0)} mph at p(${v.position.x.toFixed(1)},${v.position.z.toFixed(1)}), held by ${q.heldBy||'nothing'}`})+(by?`, last by ${by}`:'');
      stuck.push(c);rows.length=again?rows.length:from; // (Tried again from its start: its pictures are taken again.)
      rows.push({route:id,scenario:c,question:again?'never asked':'stood still',marks:[{kind:again?'never-asked':'stood-still',who:'',text:`${want-stages} of ${want} questions never came in ${Math.round(time/1000)} s: ${why}`}]});say(id,c,`${stages} of ${want} questions came: ${why}`)}
  }
  say(id,`loading ${Math.round(loaded/1000)} s, pictures ${Math.round(drawn/1000)} s, driving ${Math.round((Date.now()-t0-loaded-drawn)/1000)} s`);
  await page.context().close();
  writeFileSync(join(out,`${id}.jsonl`),rows.map(r=>JSON.stringify(r)).join('\n')+'\n');
  return rows;
}

const text=s=>String(s??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
/** The pictures of a route on sheets: what is asked over each, what is right and what was marked under it. */
async function sheets(browser,id,rows,folder){
  const page=await (await browser.newContext({viewport:{width:W*ACROSS,height:900},deviceScaleFactor:SCALE})).newPage(),each=ACROSS*ROWS,files=[];
  for(let i=0;i*each<rows.length;i++){
    const cell=(r,k)=>`<div class=c><p><b>${i*each+k+1}. ${text(r.scenario)}</b> / ${text(r.stage??r.question)}</p>
      ${r.file?`<p class=s>“${text(r.said)}” ${text(r.state)}</p><div class=p><img src="data:image/jpeg;base64,${readFileSync(join(folder,r.file)).toString('base64')}">${LYING?`<b style="left:${r.panel[0]/W*100}%;width:${(r.panel[1]-r.panel[0])/W*100}%"></b>`:''}${r.subject.filter(s=>s.at&&!s.gone).map(s=>`<i style="left:${s.at[0]/W*100}%;top:${s.at[1]/H/CUT*100}%"></i>`).join('')}</div><p class=a>${text(r.answer)}</p>`:''}
      ${r.marks.map(m=>`<p class=m>${text(m.text)}</p>`).join('')}</div>`;
    await page.setContent(`<style>body{margin:0;background:#fff;font:15px/1.25 system-ui,sans-serif;color:#111}.g{display:grid;grid-template-columns:repeat(${ACROSS},${W}px)}.c{box-sizing:border-box;padding:4px}p{margin:0 0 3px}.s{color:#444;height:57px;overflow:hidden}.a{color:#065f46}.m{color:#b91c1c;font-weight:600}.p{position:relative;overflow:hidden;height:${Math.round((W-8)/W*H*CUT)}px}.p b{position:absolute;top:0;bottom:0;background:#0009}.p img{width:100%;display:block}.p i{position:absolute;width:44px;height:44px;margin:-22px;border:1px solid #f0f;border-radius:50%;box-sizing:border-box}</style><h3 style="margin:4px">${text(id)}: sheet ${i+1} of ${Math.ceil(rows.length/each)}</h3><div class=g>${rows.slice(i*each,(i+1)*each).map(cell).join('')}</div>`);
    const file=join(out,`${id}-sheet-${i+1}.jpg`);
    await page.screenshot({path:file,type:'jpeg',quality:88,fullPage:true});files.push(file);
  }
  await page.context().close();return files;
}

/** Every mark of every route in the folder, in one list. */
function list(){
  const marks=readdirSync(out).filter(f=>f.endsWith('.jsonl')).sort().flatMap(f=>readFileSync(join(out,f),'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l)).flatMap((r,i)=>r.marks.map(m=>`${r.route} ${i+1} ${r.scenario}/${r.stage??r.question} [${m.kind}] ${m.text}${r.car?` at p(${r.car.x},${r.car.z})`:''}`)));
  writeFileSync(join(out,'marks.txt'),marks.join('\n')+'\n');
}

for(const s of ['SIGTERM','SIGINT'])process.on(s,()=>process.exit(1));
let base=o.base??'http://localhost:4173';
(async()=>{
  mkdirSync(out,{recursive:true});
  let server=null;
  if(!await fetch(base).then(r=>r.ok,()=>false)){
    if(o.base||!existsSync(join(ROOT,'dist-sim')))throw new Error(o.base?`nothing answers at ${base}`:'no dist-sim: npm run build first');
    server=spawn('npx',['vite','preview','--config','sim/vite.config.ts','--port','4173','--strictPort'],{stdio:'ignore',detached:true});
    for(let i=0;i<60&&!await fetch(base).then(r=>r.ok,()=>false);i++)await sleep(500);
  }
  const {marker}=await import('./marks.mjs'),M=await marker(),waiting=[...ids];let bad=0;
  for(const id of ids)if(!M.route(id)){console.log(`no route ${id}: ${M.ids.filter(x=>x.startsWith(id.split('-')[0])).join(' ')||'see src/decision/routes'}`);bad=1;waiting.splice(waiting.indexOf(id),1)}
  const one=async id=>{
    const began=Date.now(),folder=join(out,id);rmSync(folder,{recursive:true,force:true});mkdirSync(folder,{recursive:true});
    // (A browser each: a place's memory is all given back.)
    const browser=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--hide-scrollbars','--mute-audio']});
    try{
      const rows=await shoot(browser,id,{def:M.route(id),line:await M.place(id)},folder),made=await sheets(browser,id,rows,folder);
      list();
      say(id,`${rows.length} questions, ${made.length} sheets, ${rows.reduce((n,r)=>n+r.marks.length,0)} marks, ${Math.round((Date.now()-began)/1000)} s`);
    }catch(e){bad=1;say(id,'FAILED',String(e.stack??e).slice(0,600))}
    await browser.close().catch(()=>{});
  };
  await Promise.all(Array.from({length:Math.min(+o.side||3,waiting.length)},async()=>{while(waiting.length)await one(waiting.shift())}));
  await M.close();if(server)try{process.kill(-server.pid)}catch{}
  process.exit(bad);
})().catch(e=>{console.error(e.message);process.exit(1)});
