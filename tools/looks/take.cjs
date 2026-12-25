// Pictures of the same places in every condition, to judge the light, sky and weather by. How to use it: README.md.
//   NODE_PATH=$(npm root -g) node tools/looks/take.cjs <out folder> [--only=name,name] [--conditions=day,night]
//     [--views=behind,seat] [--yaw=90] [--quality=phone] [--base=http://localhost:4173] [--scan=route,route]
const {chromium}=require('playwright');
const {readFileSync,writeFileSync,mkdirSync}=require('fs');const {join}=require('path');
const [,,out,...rest]=process.argv,o=Object.fromEntries(rest.map(a=>{const [k,...v]=a.replace(/^--/,'').split('=');return [k,v.join('=')||true]}));
if(!out){console.log('take.cjs <out folder> [--only=name] [--conditions=day,rain] [--views=behind,seat] [--yaw=90] [--quality=phone] [--base=url] [--scan=route]');process.exit(2)}
const list=v=>String(v).split(',').filter(Boolean),sleep=ms=>new Promise(r=>setTimeout(r,ms)),FRAME=1000/30+.0005;
const conditions=list(o.conditions??'day,dusk,night,rain,night-rain'),views=list(o.views??'behind,seat');
const say=(...a)=>console.log(new Date().toISOString().slice(11,19),...a);
const video=f=>readFileSync(join(__dirname,'../video',f),'utf8');
/** Only the picture: none of the app's own buttons and words over it. */
const TIDY='#hud,body>*:not(#sim-canvas):not(#hud):not(:has(#sim-canvas)){visibility:hidden!important}#hud *{visibility:hidden!important}';

async function open(browser,route){
  const page=await (await browser.newContext({viewport:{width:1280,height:720}})).newPage();
  page.on('pageerror',e=>say(route,'page error',String(e).slice(0,200)));
  let busy=0,quiet=Date.now();
  page.on('request',()=>{busy++});for(const e of ['requestfinished','requestfailed'])page.on(e,()=>{busy--;quiet=Date.now()});
  const until=async(what,f,seconds=400)=>{const end=Date.now()+seconds*1000;while(!await page.evaluate(f)){if(Date.now()>end)throw new Error(`waited ${seconds} s for ${what}`);await sleep(200)}};
  // (Chance is the same each time: the same traffic and people in the pictures before a change and after it.)
  await page.addInitScript({content:`${video('pageClock.js')}\n${video('autopilot.js')}
    {let a=1;Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
    try{localStorage.setItem('dp-visits-off','1')}catch{}`});
  await page.goto(`${o.base??'http://localhost:4173'}/?${new URLSearchParams({tiles:'0',passed:'0',shadows:'1',quality:o.quality??'desktop'})}`);
  await until('the app',()=>!!window.__drivingPractice);
  await page.evaluate(r=>window.__drivingPractice.openDecision(r),route);
  await until('the place',()=>!!document.querySelector('#start-practice')?.offsetParent);
  await until('the people',()=>window.__drivingPractice.people().animatedModelsLoaded,60).catch(e=>say(route,e.message));
  for(const end=Date.now()+60000;Date.now()<end&&(busy>0||Date.now()-quiet<2000);)await sleep(200);
  await page.evaluate(()=>{window.__clock.hold();document.querySelector('#start-practice').click()});
  const step=ms=>page.evaluate(ms=>window.__clock.step(ms),ms);
  for(let i=0;i<600&&await page.evaluate(()=>window.__drivingPractice.session()!=='running');i++){await step(FRAME);await sleep(20)}
  await page.addStyleTag({content:TIDY});
  const drawing=on=>page.evaluate(on=>{window.__clock.drawing=on},on);
  return {page,step,drawing,
    /** Drives the scenario `challenge` for `seconds`, not drawn. */
    async drive(challenge,seconds){
      await drawing(false);
      await page.evaluate(c=>{window.__pilot.on=true;if(c!==null)window.__drivingPractice.decisionPractise(c);window.__drivingPractice.behindView(true)},challenge);
      for(let t=0;t<seconds;t+=.1)await step(100);
    },
    async shoot(file,type='png'){
      await page.evaluate(()=>window.__clock.shown());
      writeFileSync(file,await page.screenshot({type,...(type==='jpeg'?{quality:90}:{})}));
    }};
}

/** A few small pictures of every scenario on a route, to choose places from: <route>-<scenario>-<seconds>.jpg */
async function scan(browser,route){
  const a=await open(browser,route);
  await a.page.setViewportSize({width:640,height:360});
  for(let c=0;c<20;c++){
    let at=0;
    try{await a.drive(c,0)}catch{break} // (No more scenarios.)
    for(const s of [4,14]){
      await a.drive(at?null:c,s-at);at=s;
      await a.drawing(true);for(let i=0;i<2;i++)await a.step(FRAME);
      await a.shoot(join(out,`${route}-${c}-${String(s).padStart(2,'0')}.jpg`),'jpeg');
    }
  }
  await a.page.context().close();
}

async function take(browser,p){
  const a=await open(browser,p.route);
  await a.drive(p.challenge,p.seconds);
  await a.drawing(true);
  for(const c of conditions){
    await a.page.evaluate(c=>window.__drivingPractice.setConditions(c),c);
    for(const v of views){
      await a.page.evaluate(([on,yaw])=>window.__drivingPractice.behindView(on,yaw),[v==='behind',Number(o.yaw??p.yaw??0)]);
      // (The frames after a change: the shadows and mirrors are redrawn every few. The car hardly moves meanwhile.)
      // (The phone's own frame cap skips a frame that comes too soon.)
      for(let i=0;i<4;i++)await a.step(o.quality==='phone'?FRAME:i?2:8);
      await a.shoot(join(out,`${p.name}-${c}-${v}.png`));
    }
  }
  say(p.name,'done',JSON.stringify(await a.page.evaluate(()=>{const v=window.__drivingPractice.vehicle();return {x:+v.position.x.toFixed(1),z:+v.position.z.toFixed(1),h:Math.round(v.heading*180/Math.PI)}})));
  await a.page.context().close();
}

(async()=>{
  mkdirSync(out,{recursive:true});
  const jobs=o.scan?list(o.scan):JSON.parse(readFileSync(join(__dirname,'places.json'),'utf8')).filter(p=>!o.only||list(o.only).includes(p.name));
  let bad=0;
  for(const j of jobs){
    // (A browser each: a place's memory is all given back.)
    const browser=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--hide-scrollbars','--mute-audio']});
    try{await (o.scan?scan:take)(browser,j)}catch(e){bad=1;say(j.name??j,'FAILED',e.message.slice(0,400))}
    await browser.close().catch(()=>{});
  }
  process.exit(bad);
})();
