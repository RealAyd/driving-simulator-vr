// The Simulator's pictures of itself: the home page's, and the preview in the mobile app. Retake them all when the
// learner's car or the look changes:
//   npm run build && npx vite preview --config sim/vite.config.ts --port 4173 --strictPort
//   NODE_PATH=$(npm root -g) node tools/home-pictures/shoot.cjs <out folder> [--only=name] [--base=http://localhost:4173]
// Each is a phone's real screen on its side, held as the car passes `at` (within 2.5 m), the examiner's words showing.
const {chromium}=require('playwright');const {readFileSync,mkdirSync}=require('fs');const {join}=require('path');
const [,,folder,...rest]=process.argv,o=Object.fromEntries(rest.map(a=>{const [k,...v]=a.replace(/^--/,'').split('=');return [k,v.join('=')||true]}));
const shots=JSON.parse(readFileSync(o.shots??join(__dirname,'shots.json'),'utf8')).filter(s=>!o.only||String(o.only).split(',').includes(s.name));
mkdirSync(folder,{recursive:true});

async function shoot(browser,s){
  const [w,h]=s.screen??[844,390],page=await browser.newPage({viewport:{width:Math.round(w/4),height:Math.round(h/4)},deviceScaleFactor:(s.width??2000)/w,isMobile:true,hasTouch:true});
  page.on('pageerror',e=>console.log(s.name,'page error',e.message.slice(0,160)));
  await page.goto(`${o.base??'http://localhost:4173'}/?quality=desktop`);
  await page.waitForFunction(()=>!!window.__drivingPractice);
  await page.evaluate(r=>window.__drivingPractice.openDecision(r),s.route);
  await page.waitForFunction(()=>document.querySelector('#start-practice')?.offsetParent,null,{timeout:120000});
  await page.evaluate(()=>document.querySelector('#start-practice').click());
  await page.waitForFunction(()=>window.__drivingPractice.session()==='running',null,{timeout:120000});
  // (Driven small and without mirrors: a drawing is slow without a graphics card.)
  await page.evaluate(([c,behind])=>{window.__drivingPractice.mirrorsEnabled(false);window.__drivingPractice.decisionPractise(c);window.__drivingPractice.behindView(behind)},[s.challenge,s.view==='behind']);
  // (--log: where the car goes, to choose a place.)
  await page.evaluate(([x,z,log])=>{
    const f=()=>{
      const v=window.__drivingPractice.vehicle(),p=v.position,d=window.__drivingPractice.decision();
      if(log)(window.__trail??=[]).push([p.x,p.z,v.speed,d?.state,document.getElementById('hud-task')?.innerText]);
      if(d?.state==='drive'&&Math.hypot(p.x-x,p.z-z)<2.5){document.getElementById('hud-pause').click();window.__held=true}else requestAnimationFrame(f);
    };f();
  },[...(s.at??[1e9,1e9]),!!o.log]);
  const until=Date.now()+(s.seconds??100)*1000;
  for(;;){
    if(await page.evaluate(()=>!!window.__held))break;
    if(Date.now()>until){
      if(o.log)console.log(s.name,JSON.stringify(await page.evaluate(()=>window.__trail.filter((_,i,a)=>!i||Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1])>0).filter((_,i)=>i%12===0).map(t=>[+t[0].toFixed(1),+t[1].toFixed(1),+t[2].toFixed(1),t[3],(t[4]??'').slice(0,40)]))));
      throw new Error(`${s.name}: never came to ${s.at}`);
    }
    // Each question on the way answered with the model answer.
    await page.evaluate(()=>{
      const d=window.__drivingPractice.decision(),g=q=>document.querySelector(q)?.click(),c=d?.commit?.right;
      if(c){if(c.lane)g(`#decision-lanes [data-lane="${c.lane}"]`);g(`#decision-commit [data-signal="${c.signal}"]`);g('#decision-commit-go')}
      else if(d?.state==='paused'&&d.step?.target)g(`#decision-buttons [data-action="${d.step.target}"]`);
      else if(d?.state!=='drive')[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^(Continue|Next|Carry on|Drive on)/.test(b.innerText))?.click();
    });
    await page.waitForTimeout(250);
  }
  await page.evaluate(()=>window.__drivingPractice.mirrorsEnabled(true));
  await page.setViewportSize({width:w,height:h});
  // Without the pause card, the frame rate of the machine that took it, and the note that shows as a drive opens.
  await page.addStyleTag({content:'#screen-paused,#hud-fps,#hud-status{display:none!important}'});
  await page.evaluate(()=>{document.getElementById('hud-task').hidden=false});
  await page.waitForTimeout(s.settle??9000);
  await page.screenshot({path:join(folder,`${s.name}.png`)});
  console.log(s.name,'done');await page.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const queue=[...shots];let bad=0;
  await Promise.all([0,1,2].map(async()=>{for(let s;(s=queue.shift());)await shoot(browser,s).catch(e=>{bad=1;console.log('FAIL',e.message.slice(0,300))})}));
  await browser.close();process.exit(bad);
})();
