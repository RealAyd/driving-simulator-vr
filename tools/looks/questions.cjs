// A picture of every question of a Scenarios route at the moment it is asked, on sheets to be looked at, and what the app
// knew at that moment as a line of JSON each. How to run it and what to look for: README.md.
//   NODE_PATH=$(npm root -g) node tools/looks/questions.cjs <route ids> --out <folder> [--side=3] [--only=scenario,scenario]
//     [--people] (only the questions about someone on foot or on a bicycle, and how well they can be seen: clear.js)
//     [--phone=side|both] [--keep] [--plain] [--base=http://localhost:4173] [--quality=desktop] [--takes=2] [--passed=0] [--panel] [--longest=150] [--conditions=night]
//     [--looks=rb-man-2,rb-woman-7] (these people first among those the visit loads)
const {chromium}=require('playwright');const {spawn}=require('child_process');
const {readFileSync,writeFileSync,mkdirSync,rmSync,existsSync,readdirSync}=require('fs');const {join,resolve}=require('path');
const o={},ids=[];
for(let i=2;i<process.argv.length;i++){const a=process.argv[i];if(!a.startsWith('--')){ids.push(...a.split(',').filter(Boolean));continue}const [k,...v]=a.slice(2).split('=');o[k]=v.length?v.join('='):process.argv[i+1]&&!process.argv[i+1].startsWith('--')?process.argv[++i]:true}
if(!ids.length||!o.out){console.log('questions.cjs <route ids> --out <folder> [--side=3] [--only=scenario] [--base=url] [--phone=side|both] [--keep] [--quality=desktop] [--passed=0] [--panel] [--seed=1]');process.exit(2)}
const ROOT=resolve(__dirname,'../..'),VIDEO=join(ROOT,'tools/video'),out=resolve(o.out);process.chdir(ROOT);
// The app in a window as tall as a phone held upright (a touch screen held so is only asked to be turned: main.ts checkRotate); three pictures across a sheet, two rows, each cut where the question's panel begins
// at its lowest (CUT of the picture's height; the whole picture is kept beside it).
// (--phone=side: on its side, whole, the part under the panel darkened. --phone=both: on its side and, turned at each question, upright;
// round.cjs takes them so. --keep: a route already in the folder is not taken again.)
const BOTH=o.phone==='both',LYING=BOTH||o.phone==='side',[W,H,ACROSS,ROWS,CUT]=LYING?[844,390,2,3,1]:[432,768,3,2,.75],SCALE=LYING&&!BOTH?1:1.25;
/** The phone upright, for `both`: its size, and how much of its height is shown. */
const UP={w:432,h:768,cut:.75};
/** The drive between questions: this much time at a step (ms), and no longer than this for one scenario (s; tried twice, the
 * traffic different the second time). */
const STEP=200,LONGEST=+(o.longest??150);
/** A picture of fewer bytes than this has nothing on it. */
const BLANK=14000;
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),say=(id,...a)=>console.log(new Date().toISOString().slice(11,19),id,...a);
const HIDE=`#hud,body>*:not(#sim-canvas):not(:has(#sim-canvas)){visibility:hidden!important}#hud *{visibility:hidden!important}`;

/** Runs in the page: everything about the instant (marks.mjs reads it). */
const instant=()=>{
  const d=window.__drivingPractice,q=d.decision(),v=d.vehicle(),at=v.position,c=d.camera(),canvas=document.querySelector('#sim-canvas'),near=p=>Math.hypot(p.x-at.x,p.z-at.z)<90;
  const kinds=new Map(d.roadUsers().kinds.map(k=>[k.id,k.kind])),there=new Set(q.users.map(u=>u.id)),panel=document.querySelector('#decision-panel').getBoundingClientRect();
  return {challenge:q.at.challenge,stage:q.at.stage,time:d.simTime(),gap:q.gap,framed:!!q.shot,view:q.shot,about:q.subject,leftOut:q.leftOut,shot:q.shot&&[Math.round(q.shot.yaw),q.shot.pitch,q.shot.back],
    car:{x:at.x,z:at.z,heading:v.heading,speed:v.speed,indicator:v.indicator},
    actors:d.passersDetail().map(p=>({id:p.id,present:there.has(p.id),started:p.started,x:p.pose.position.x,z:p.pose.position.z,heading:p.pose.heading,speed:p.speed})),
    traffic:d.traffic().filter(t=>t.visible&&near(t.pose.position)).map(t=>({id:t.id,kind:kinds.get(t.id)??'car',x:t.pose.position.x,z:t.pose.position.z,heading:t.pose.heading,speed:t.speed,why:t.why})),
    crowd:d.people().crowd.filter(near).map(p=>({id:p.id,kind:p.id.startsWith('talking')?'talking':p.kind,x:p.x,z:p.z,heading:p.heading,walking:!!p.walking,speed:p.walking?1.3:0})),
    lights:d.signals().length,states:d.signals().map(q=>({id:q.id,state:q.state})),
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
    window.__resized=0;addEventListener('resize',()=>{window.__resized++});
    {const ask=matchMedia.bind(window);window.matchMedia=q=>ask(/portrait.*coarse/.test(q)?'not all':q)} // (A phone held upright is asked to turn, and the drive waits for it.)
    try{localStorage.setItem('dp-visits-off','1');for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-scenario-view'])localStorage.setItem(k,'1');${o.conditions?`localStorage.setItem('dp-conditions','${String(o.conditions).replace(/[^a-z-]/g,'')}')`:''}}catch{}`});
  await page.goto(`${base}/?${new URLSearchParams({tiles:'0',passed:String(o.passed??0),quality:o.quality??'desktop',shadows:'1',...(o.looks?{people:o.looks}:{})})}`);
  await until('the app',()=>!!window.__drivingPractice);
  await run(r=>window.__drivingPractice.openDecision(r),id);
  await until('the place',()=>!!document.querySelector('#start-practice')?.offsetParent);
  await until('the people',()=>window.__drivingPractice.people().animatedModelsLoaded,null,60).catch(e=>{if(crashed)throw e;say(id,e.message)});
  for(const end=Date.now()+30000;Date.now()<end&&(busy>0||Date.now()-quiet<700);)await sleep(100);
  await run(()=>{window.__clock.hold();window.__clock.drawing=false;window.__drivingPractice.mirrorsEnabled(false);document.querySelector('#start-practice').click()});
  for(let i=0;i<600&&await run(()=>window.__drivingPractice.session()!=='running');i++){await run(()=>window.__clock.step(33));await sleep(10)}
  // (Under way: a scenario practised before the drive's own clock has begun stands still.)
  for(let i=0;i<200&&!await run(()=>window.__drivingPractice.simTime()>.5);i++)await run(()=>window.__clock.step(100));
  if(!o.panel)await page.addStyleTag({content:HIDE});
  const loaded=Date.now()-t0,rows=[];let drawn=0;
  const on=new Set(place.def.actors.filter(a=>a.kind==='pedestrian'||a.kind==='cyclist').map(a=>a.id)),whom=(c,stage)=>c.place[stage]?.when?.actor;
  const about=place.def.challenges.filter(c=>!o.only||String(o.only).split(',').includes(c.id)).filter(c=>!o.people||c.stages.some(s=>on.has(whom(c,s.id)))).map(c=>c.id);
  if(o.people)await run(readFileSync(join(__dirname,'clear.js'),'utf8'));
  const cdp=await page.context().newCDPSession(page);
  /** The question on the screen now: the camera come to rest on it, then drawn and photographed. The app draws a street held still for a
   * question every 100 ms, no more (stillPicture.ts): each step drawn is longer than that. */
  const STILL=110;
  const settle=()=>run(async STILL=>{
    const c=window.__clock;for(let i=0;i<14;i++)await c.step(100);
    c.drawing=true;await c.step(STILL);c.drawing=false;
    // (Indicators flash: on to where the learner's and everyone else's (3 half flashes a second, actorVisuals.ts) are both lit, and still are one step on.)
    const side=window.__drivingPractice.vehicle().indicator,lamp=side==='off'?null:document.querySelector(`#hud-ind-${side}`);
    for(let i=0,lit=0;i<400;i++){lit=!lamp?1:lamp.classList.contains('lit')?lit+1:0;if(lit>0&&lit<11&&performance.now()/1000*3%2<.6)break;await c.step(16)}
    c.drawing=true;await c.step(STILL);c.drawing=false;
  },STILL);
  /** The screen turned: not gone on from until the app has heard of it (its canvas is cleared then: a picture drawn before would be blank). */
  const turn=async(width,height)=>{const n=await run(()=>window.__resized);await page.setViewportSize({width,height});await until('the screen to turn',([n,w])=>window.__resized>n&&innerWidth===w,[n,width],20)};
  const picture=async()=>{
    const t=Date.now();
    await settle();if(o.panel)await sleep(500);
    const n=String(rows.length+1).padStart(2,'0'),take=async(file,w,h)=>{
      let b;
      // (The browser may show the canvas cleared, not drawn, just after a turn: drawn again until there is something on it.)
      for(let i=0;i<4;i++){
        if(i)await settle();
        b=Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:92,clip:{x:0,y:0,width:w,height:h,scale:SCALE}})).data,'base64');
        if(b.length>BLANK)break;
        if(i===3)say(id,`${file} is blank`);
      }
      writeFileSync(join(folder,file),b);return file};
    const now=await run(instant),row=place.line({...now,screen:LYING?'side':'upright',file:await take(`${id}-${n}.jpg`,W,H)});
    // (Everyday traffic within 90 m, for atgo.mjs.)
    row.around=now.traffic.map(t=>({id:t.id,kind:t.kind,x:+t.x.toFixed(2),z:+t.z.toFixed(2),heading:+t.heading.toFixed(3),speed:+t.speed.toFixed(2),why:t.why}));
    // (The questions' own road users, however far off: atgo.mjs --own.)
    row.own=now.actors.filter(a=>a.present).map(a=>({id:a.id,started:a.started,x:+a.x.toFixed(2),z:+a.z.toFixed(2),heading:+a.heading.toFixed(3),speed:+a.speed.toFixed(2)}));
    if(o.people){
      // (Those it is about who are there still.)
      const who=row.subject.filter(s=>on.has(s.id)&&!s.gone);row.clear=[];
      // (Its number among all the route's questions, as a round counts them.)
      let before=0;for(const c of place.def.challenges){if(c.id===row.scenario)break;before+=place.asked[c.id]}row.n=before+1+rows.filter(r=>r.scenario===row.scenario&&r.stage).length;
      for(const s of who)row.clear.push(await run(id=>window.__clear(id),s.id));
    }
    if(BOTH){
      // (Turned: the app frames the question anew for the other shape.)
      await turn(UP.w,UP.h);await settle();
      const up=place.line({...await run(instant),screen:'upright',file:await take(`${id}-${n}-up.jpg`,UP.w,UP.h)}),had=new Set(row.marks.map(m=>m.kind+m.who));
      row.up={file:up.file,shot:up.shot,leftOut:up.leftOut,subject:up.subject,panelTop:up.panelTop,numbers:up.numbers};
      row.marks.push(...up.marks.filter(m=>!had.has(m.kind+m.who)).map(m=>({...m,text:`upright: ${m.text}`})));
      await turn(W,H);await run(async()=>{for(let i=0;i<3;i++)await window.__clock.step(16)});
    }
    rows.push(row);
    drawn+=Date.now()-t;
  };
  const stuck=[];
  for(const [c,again] of (function*(){for(const c of about){yield [c,false];if(stuck.at(-1)===c)yield [c,true]}})()){
    const from=rows.length;
    await run(c=>{window.__pilot.on=false;window.__drivingPractice.decisionPractise(c)},c);
    let stages=0,time=0,by='';const want=place.asked[c];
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
  return rows;
}

const text=s=>String(s??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
/** The pictures of a route on sheets: what is asked over each, what is right and what was marked under it. */
async function sheets(browser,id,rows,folder){
  if(BOTH)return pairs(browser,rows.map((r,i)=>({...r,n:i+1})),6,k=>`${id}-sheet-${k}.jpg`,k=>`${id}: sheet ${k}`,640);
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

/** Questions on sheets of `each`, two across: on its side and upright beside it, `wide` pixels for the first; what is asked, what is right
 * and what is doubtful by the numbers under them. */
async function pairs(browser,rows,each,name,title,wide){
  const tall=Math.round(wide*H/W),upWide=Math.round(tall*UP.w/(UP.h*UP.cut)),cell=wide+upWide+14,across=each>3?2:1,files=[];
  const page=await (await browser.newContext({viewport:{width:cell*across,height:900},deviceScaleFactor:1})).newPage(),data=(r,f)=>readFileSync(join(out,r.route,f)).toString('base64');
  const rings=(r,q,w,h,cut)=>(q.subject??[]).filter(s=>s.at&&!s.gone).map(s=>`<i style="left:${s.at[0]/w*100}%;top:${s.at[1]/h/cut*100}%"></i>`).join('');
  for(let i=0;i*each<rows.length;i++){
    const one=r=>`<div class=c><p><b>${text(r.route)} ${r.n}. ${text(r.scenario)}</b> / ${text(r.stage??r.question)}${r.car?` <span>${r.car.mph} mph, signal ${text(r.car.signal)}${r.street?`; ${r.street.people} people, ${r.street.traffic} in traffic, ${r.street.parked} parked`:''}</span>`:''}</p>
      ${r.file?`<div class=f><div class=p style="width:${wide}px"><img src="data:image/jpeg;base64,${data(r,r.file)}"><b style="left:${r.panel[0]/W*100}%;width:${(r.panel[1]-r.panel[0])/W*100}%"></b>${rings(r,r,W,H,1)}</div>
      <div class=p style="width:${upWide}px">${r.up?`<img src="data:image/jpeg;base64,${data(r,r.up.file)}">${rings(r,r.up,UP.w,UP.h,UP.cut)}`:''}</div></div>
      <p class=s>“${text(r.said)}” ${text(r.state)}</p><p class=a>${text(r.answer)}</p>`:''}${doubts(r).map(d=>`<p class=m>${text(d)}</p>`).join('')}</div>`;
    await page.setContent(`<style>body{margin:0;background:#fff;font:15px/1.25 system-ui,sans-serif;color:#111}.g{display:grid;grid-template-columns:repeat(${across},${cell}px)}.c{box-sizing:border-box;padding:4px 4px 10px;min-width:0}.f{display:flex;gap:4px;margin-bottom:3px}p{margin:0 0 3px}span{color:#666}.s{color:#444}.a{color:#065f46}.m{color:#b91c1c;font-weight:600}.p{position:relative;overflow:hidden;height:${tall}px;flex:none}.p b{position:absolute;top:0;bottom:0;background:#0009}.p img{width:100%;display:block}.p i{position:absolute;width:40px;height:40px;margin:-20px;border:1px solid #f0f;border-radius:50%;box-sizing:border-box}h3{margin:4px}</style><h3>${text(title(i+1))} of ${Math.ceil(rows.length/each)}</h3><div class=g>${rows.slice(i*each,(i+1)*each).map(one).join('')}</div>`);
    const file=join(out,name(i+1));await page.screenshot({path:file,type:'jpeg',quality:88,fullPage:true});files.push(file);
  }
  await page.context().close();return files;
}
/** How doubtful each kind of mark makes a question; those not here count one. (`faces-road`: the commonest, and one cause.) */
const WEIGH={'never-asked':9,'light-colour':8,'traffic-between':7,'light-unseen':5,'subject-missing':8,'subject-hidden':6,'subject-out':6,'subject-under-panel':6,'learner-under-panel':6,'learner-off-road':6,'in-building':5,'still-crossing':5,'learner-past-line':4,'learner-middle':6,'learner-astride':6,'learner-signal':5,'learner-kerb':4,'learner-hatching':4,
  overlap:4,'vehicle-off-road':4,'subject-small':3,'learner-short':3,'crosses-anywhere':3,'on-road':6,'vehicle-kerb':2,'stood-still':2,'faces-road':.3,'walks-to-road':3,'empty-street':.5};
/** What the numbers find doubtful in a question, in words. (What only the shape of the picture costs is left to the eye: the road turned into, the car a little small.) */
const QUIET=/road turned into|under a tenth of the width|sky line|post over 4%|cut open|under 12 px/;
const faults=r=>[...new Set([...(r.numbers?.faults??[]),...(r.up?.numbers?.faults??[]).filter(f=>!(r.numbers?.faults??[]).includes(f)).map(f=>`upright: ${f}`)])];
const doubts=r=>[...r.marks.map(m=>m.text),...faults(r).filter(f=>!QUIET.test(f))];
const doubt=r=>r.marks.reduce((n,m)=>n+(m.kind==='crosses-anywhere'&&r.users?.some(u=>u.id===m.who&&u.about)?.5:WEIGH[m.kind]??1)*(m.text.startsWith('upright')?.4:1)*(/\(passing /.test(m.text)?.3:1),0)+2*(r.numbers?.bad??0)+.6*(r.up?.numbers?.bad??0);
const taken=()=>readdirSync(out).filter(f=>f.endsWith('.jsonl')).sort().flatMap(f=>readFileSync(join(out,f),'utf8').trim().split('\n').filter(Boolean).map((l,i)=>({...JSON.parse(l),n:i+1})));
/** The most doubtful questions of the folder: a table, and (`browser`) their pictures large, three to a sheet. */
async function doubtful(browser){
  const all=taken().map(r=>({...r,score:doubt(r)})),list=all.filter(r=>r.score>=1).sort((a,b)=>b.score-a.score);
  writeFileSync(join(out,'doubtful.md'),`# Doubtful by the Numbers, Worst First\n\n${list.length} of ${all.length} questions, ${new Set(all.map(r=>r.route)).size} routes. The first ${Math.min(list.length,LARGE)} are large on \`doubtful-sheet-1.jpg\` and on.\n\n| | Route, question | Scenario / stage | Why | Picture |\n| ---: | --- | --- | --- | --- |\n${list.map(r=>`| ${r.score.toFixed(1)} | ${r.route} ${r.n} | ${r.scenario} / ${r.stage??r.question} | ${(doubts(r).join('; ')||faults(r).join('; ')||`the picture's shape: ${r.numbers.bad}`).replace(/\|/g,'/')} | ${r.file?`${r.route}/${r.file}`:''} |`).join('\n')}\n`);
  if(!browser)return;
  for(const f of readdirSync(out))if(/^doubtful-sheet-\d+\.jpg$/.test(f))rmSync(join(out,f));
  await pairs(browser,list.slice(0,LARGE).filter(r=>r.file),3,k=>`doubtful-sheet-${k}.jpg`,k=>`Doubtful, worst first: sheet ${k}`,1100);
}
const LARGE=60;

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
  const {marker}=await import('./marks.mjs'),M=await marker(),waiting=ids.filter(id=>!(o.keep&&existsSync(join(out,`${id}.jsonl`))));let bad=0;
  for(const id of ids)if(!M.route(id)){console.log(`no route ${id}: ${M.ids.filter(x=>x.startsWith(id.split('-')[0])).join(' ')||'see src/decision/routes'}`);bad=1;if(waiting.includes(id))waiting.splice(waiting.indexOf(id),1)}
  // (What is new in this version first: roadworks, a bus to go round, lights that change as they are asked about; those of --last at the end.)
  const last=String(o.last??'').split(','),fresh=id=>{const r=M.route(id);return last.includes(id)?2:r.works||r.challenges.some(c=>c.passes||Object.values(c.place).some(p=>/amber|green/.test(p.lights??'')))?0:1};waiting.sort((a,b)=>fresh(a)-fresh(b));
  const open=()=>chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--hide-scrollbars','--mute-audio']});
  const one=async id=>{
    const began=Date.now(),folder=join(out,id);rmSync(folder,{recursive:true,force:true});mkdirSync(folder,{recursive:true});
    // (A browser each: a place's memory is all given back.)
    const browser=await open();
    try{
      const rows=await shoot(browser,id,{def:M.route(id),line:await M.place(id),asked:Object.fromEntries(M.route(id).challenges.map(c=>[c.id,M.asked(c).length]))},folder),made=await sheets(browser,id,rows,folder);
      // (Last: a route with its line file is done, --keep.)
      writeFileSync(join(out,`${id}.jsonl`),rows.map(r=>JSON.stringify(r)).join('\n')+'\n');
      list();if(BOTH)await doubtful(null);
      say(id,`${rows.length} questions, ${made.length} sheets, ${rows.reduce((n,r)=>n+r.marks.length,0)} marks, ${Math.round((Date.now()-began)/1000)} s`);
    }catch(e){bad=1;say(id,'FAILED',String(e.stack??e).slice(0,600))}
    await browser.close().catch(()=>{});
  };
  await Promise.all(Array.from({length:Math.min(+o.side||3,waiting.length)},async()=>{while(waiting.length)await one(waiting.shift())}));
  if(BOTH){const b=await open();await doubtful(b);await b.close()}
  await M.close();if(server)try{process.kill(-server.pid)}catch{}
  process.exit(bad);
})().catch(e=>{console.error(e.message);process.exit(1)});
