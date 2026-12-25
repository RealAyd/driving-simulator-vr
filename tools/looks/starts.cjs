// Where the free drive begins at every test centre, as the learner sees it: from the seat and from behind the car, on sheets
// to be looked at. Serve dist-sim first (npx vite preview --config sim/vite.config.ts, or --base).
//   NODE_PATH=$(npm root -g) PW_CHROMIUM=/opt/pw-browsers/chromium node tools/looks/starts.cjs --out=<folder> [--part=0/2] [--only=Goodmayes (London);Bala] [--phone=up|side]
//     [--base=http://localhost:4173]
const {chromium}=require('playwright');const {readFileSync,mkdirSync,existsSync}=require('fs');const {join,resolve}=require('path');
const o=Object.fromEntries(process.argv.slice(2).map(a=>{const [k,...v]=a.replace(/^--/,'').split('=');return [k,v.join('=')||true]}));
const ROOT=resolve(__dirname,'../..'),out=resolve(o.out),base=o.base??'http://localhost:4173';mkdirSync(out,{recursive:true});
const [W,H]=o.phone==='up'?[390,844]:o.phone==='side'?[844,390]:[960,540];
const centres=JSON.parse(readFileSync(join(ROOT,'content/centres/test-centres.json'),'utf8')),list=Array.isArray(centres)?centres:centres.centres;
const built=JSON.parse(readFileSync(join(ROOT,'public/centres/index.json'),'utf8')).centres,[part,of]=String(o.part??'0/1').split('/').map(Number);
const names=(typeof o.only==='string'?o.only.split(';'):built).filter((_,i)=>i%of===part),slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
async function shoot(browser,name){
  const at=list.find(c=>c.name===name);if(!at)throw new Error('not in the list');
  const context=await browser.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,...(o.phone?{isMobile:true,hasTouch:true}:{})}),page=await context.newPage();
  try{
    await page.addInitScript({content:`${readFileSync(join(ROOT,'tools/video/pageClock.js'),'utf8')}
      {let a=1;Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
      try{localStorage.setItem('dp-visits-off','1');localStorage.setItem('dp-centre',${JSON.stringify(JSON.stringify({label:`${name} test centre`,lat:at.lat,lon:at.lon,testCentre:true,centre:name}))})}catch{}`});
    await page.goto(`${base}/?quality=${o.phone?'phone':'desktop'}&shadows=1&time=day&weather=dry`);
    await page.waitForFunction(()=>!!window.__drivingPractice,null,{timeout:90000});
    await page.evaluate(()=>{window.__clock.drawing=false;document.querySelector('[data-drive-mode=free]').click()});
    await page.waitForFunction(()=>!document.querySelector('#screen-start').hidden&&[...document.querySelectorAll('#drive-actions .learn-row')].some(b=>/Free drive/.test(b.textContent)),null,{timeout:60000});
    await page.evaluate(()=>[...document.querySelectorAll('#drive-actions .learn-row')].find(b=>/Free drive/.test(b.textContent)).click());
    await page.waitForFunction(()=>!!document.querySelector('#start-practice')?.offsetParent&&document.querySelector('#busy').hidden,null,{timeout:240000});
    await page.waitForFunction(()=>window.__drivingPractice.people().animatedModelsLoaded,null,{timeout:40000}).catch(()=>{});
    await page.waitForLoadState('networkidle',{timeout:20000}).catch(()=>{});
    await page.evaluate(()=>document.querySelector('#start-practice').click());
    await page.waitForFunction(()=>window.__drivingPractice.session()==='running',null,{timeout:60000});
    // (Any tour or card over it put away; the hands-on part of the screen hidden.)
    await page.addStyleTag({content:'#hud,body>*:not(#sim-canvas):not(:has(#sim-canvas)){visibility:hidden!important}#hud *{visibility:hidden!important}'});
    for(const view of ['seat','behind']){
      await page.evaluate(async v=>{const d=window.__drivingPractice,c=window.__clock;c.hold();c.drawing=false;d.mirrorsEnabled(v==='seat');d.behindView(v==='behind');for(let i=0;i<12;i++)await c.step(60);c.drawing=true;await c.step(16);await c.step(16);c.drawing=false},view);
      await page.screenshot({path:join(out,`${slug(name)}-${view}.jpg`),type:'jpeg',quality:86});
    }
    return page.evaluate(()=>window.__drivingPractice.vehicle().position);
  }finally{await context.close()}
}
(async()=>{
  let browser=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{}),n=0;
  for(const name of names){
    if(existsSync(join(out,`${slug(name)}-behind.jpg`))&&!o.again)continue;
    const t=Date.now();
    for(let k=0;k<2;k++)try{const p=await shoot(browser,name);console.log(name,p.x.toFixed(1),p.z.toFixed(1),`${((Date.now()-t)/1000).toFixed(0)} s`);break}
    catch(e){console.log('FAILED',name,String(e).split('\n')[0]);await browser.close().catch(()=>{});browser=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{})}
    if(++n%15===0){await browser.close();browser=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{})}
  }
  await browser.close();
})();
