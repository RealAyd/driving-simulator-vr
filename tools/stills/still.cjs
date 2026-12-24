// A still picture of a scenario, from behind the learner's car, with nothing drawn over it.
//   NODE_PATH=$(npm root -g) node tools/stills/still.cjs <route> <challenge> <stage> <out.jpg> [--freeze=ring-car,-23.4,-370.9] [--behind] [--move=lights-cyclist,497,408.4] [--left|--right] [--eye=-1,3.4,8.5] [--look=1.5,.6,-8] [--fov=44] [--colour=2878D8] [--base=http://localhost:4175]
// 1080 x 1920, JPG. Credit with every use: "© OpenStreetMap contributors"; car model by muha692 (Sketchfab, CC BY 4.0), recoloured.
const {chromium}=require('playwright');
const [,,route,challenge,stage,out,...rest]=process.argv,o=Object.fromEntries(rest.map(a=>{const [k,v]=a.replace(/^--/,'').split('=');return [k,v??true]}));
(async()=>{
  const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:180,height:320},deviceScaleFactor:2});
  p.on('pageerror',e=>console.log('page error',e.message.slice(0,160)));
  await p.goto(`${o.base??'http://localhost:4175'}/?quality=${o.quality??'desktop'}&carColour=${o.colour??'2878D8'}`);
  await p.waitForFunction(()=>!!window.__drivingPractice);
  await p.evaluate(r=>window.__drivingPractice.openDecision(r),route);
  await p.click('#start-practice',{timeout:120000});
  await p.waitForFunction(()=>window.__drivingPractice.session()==='running',null,{timeout:120000});
  await p.evaluate(c=>{window.__drivingPractice.mirrorsEnabled(false);window.__drivingPractice.decisionPractise(c)},challenge);
  if(o.left||o.right)await p.evaluate(a=>window.__drivingPractice.act(a),o.left?'indicator-left':'indicator-right');
  if(o.log)console.log('driving',Math.round(performance.now()/1000)+' s');
  // (--freeze: the scene stopped as that road user comes within 2 m of a point, instead of at a question. --behind: only once that road user is moving and the learner is standing.)
  const [who,fx,fz]=String(o.freeze??'').split(',');
  if(who)await p.evaluate(([id,x,z,behind])=>{const f=()=>{const a=window.__drivingPractice.passersDetail().find(q=>q.id===id);if(a?.started&&window.__drivingPractice.decision()?.state==='drive'&&Math.hypot(a.pose.position.x-x,a.pose.position.z-z)<2&&(!behind||a.speed>.5&&Math.abs(window.__drivingPractice.vehicle().speed)<.1)){document.getElementById('hud-pause').click();window.__held=true}else requestAnimationFrame(f)};f()},[who,+fx,+fz,!!o.behind]);
  // Driven small and quick, each question answered with the model answer, until the moment wanted.
  const until=Date.now()+240000;let last='';
  for(;;){
    const d=await p.evaluate(()=>{const d=window.__drivingPractice.decision();return d&&{state:d.state,at:d.at,target:d.step?.target,commit:d.commit?.right}});
    if(o.trace)console.log(await p.evaluate(id=>{const a=window.__drivingPractice.passersDetail().find(q=>q.id===id),v=window.__drivingPractice.vehicle();return JSON.stringify([id,a?.pose.position.x.toFixed(1),a?.pose.position.z.toFixed(1),a?.speed.toFixed(1),'learner',v.position.x.toFixed(1),v.position.z.toFixed(1),v.speed.toFixed(2)])},who));
    const key=JSON.stringify(d);if(key!==last&&o.log)console.log(key);last=key;
    if(await p.evaluate(()=>!!window.__held))break;
    if(!who&&d?.state==='paused'&&d.at?.challenge===challenge&&d.at?.stage===stage)break;
    if(Date.now()>until)throw new Error('not reached: '+key);
    if(d?.commit){await p.evaluate(c=>{const g=q=>document.querySelector(q)?.click();if(c.lane)g(`#decision-lanes [data-lane="${c.lane}"]`);g(`#decision-commit [data-signal="${c.signal}"]`);g('#decision-commit-go')},d.commit);await p.waitForTimeout(400);continue}
    if(d?.state==='paused'&&d.target)await p.evaluate(t=>document.querySelector(`#decision-buttons [data-action="${t}"]`)?.click(),d.target);
    else await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^(Continue|Next|Carry on|Drive on)/.test(b.innerText))?.click());
    await p.waitForTimeout(250);
  }
  await p.setViewportSize({width:540,height:960});
  // (--move: a road user put nearer or further once the scene has stopped.)
  if(o.move){const [id,x,z]=o.move.split(',');await p.evaluate(([id,x,z])=>{const a=window.__drivingPractice.passersDetail().find(q=>q.id===id);a.pose.position.x=x;a.pose.position.z=z},[id,+x,+z])}
  // (Car-local metres: right, up, back. Always behind the car.)
  const n=(s,d)=>String(s??d).split(',').map(Number),[ex,ey,ez]=n(o.eye,'-1,3.4,8.5'),[lx,ly,lz]=n(o.look,'1.5,.6,-8');
  await p.evaluate(v=>window.__drivingPractice.stillView(v),{eye:{x:ex,y:ey,z:ez},look:{x:lx,y:ly,z:lz},fov:+(o.fov??44)});
  // Everything but the picture itself out of the way.
  await p.addStyleTag({content:'body *{visibility:hidden!important}canvas:not(#drive-map){visibility:visible!important}'});
  await p.waitForTimeout(9000);
  await p.screenshot({path:out,type:'jpeg',quality:92});
  console.log(out,await p.evaluate(()=>JSON.stringify({r:window.__drivingPractice.renderer().size,q:window.__drivingPractice.quality,v:window.__drivingPractice.vehicle().indicator})));
  await b.close();
})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
