// Two minutes at the wheel at each of ten places, the camera behind the car (free drive, the lessons and the mock test share it): the
// seconds the camera is inside something solid, or has it between itself and the car, as it is and as it would be always as far behind.
//   node tools/looks/chase.cjs --base=http://localhost:4173 [--only=name] [--seconds=120] [--shots=folder]
// (Build and serve first. The car follows the way a mock test would take there, planned by the app's own planner, not stopping at lights.)
const {chromium}=require('playwright'),{readFileSync,mkdirSync}=require('fs'),{join}=require('path');
const o=Object.fromEntries(process.argv.slice(2).filter(a=>a.startsWith('--')).map(a=>{const [k,...v]=a.slice(2).split('=');return [k,v.join('=')||true]}));
const PLACES=[['test','tottenham-route-1'],['test','brentwood-routes'],['test','edinburgh-musselburgh-route-1'],['test','blyth-route-1'],['free','stirling-route-1'],['free','cheltenham-route-1'],['free','goodmayes-london-route-1'],['lesson','warrington-route-1'],['lesson','crieff-route-1'],['free','pwllheli-route-1']];
const V=join(__dirname,'../video');
(async()=>{
  const {engine}=await import('../centres/draft/lib.mjs'),E=await engine(),{RoadNetwork}=await E.L('/src/test/route.ts'),{tallThings,boxOf,hidden}=await E.L('/src/decision/framing.ts'),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts');
  const browser=await chromium.launch({...(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  for(const [mode,scene] of PLACES.filter(p=>!o.only||p[1].includes(o.only))){
    const route=ALL_ROUTES.find(r=>r.scene===scene);if(!route){console.log('no route on',scene);continue}
    const S=await E.loadScene(route),solid=tallThings(S.place,S.layout,S.signs).filter(t=>!t.thin&&!t.small&&!t.leaves).map(boxOf),net=new RoadNetwork(S.place);
    // (A drive that ends early, on a kerb or into someone, is followed by another, until there are the seconds asked for.)
    const want=+(o.seconds??120),n={at:0,moved:0,drives:0,was:{inside:0,behind:0},now:{inside:0,behind:0},least:99,jump:0};
    for(let seed=7;n.at<want-1&&seed<15;seed++){
    const page=await (await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true})).newPage();page.on('pageerror',e=>console.log(scene,'page error',String(e).slice(0,200)));
    await page.addInitScript({content:['pageClock.js','driver.js'].map(f=>readFileSync(join(V,f),'utf8')).join('\n')});
    await page.goto(`${o.base}/?scene=${scene}&tiles=0&passed=0&quality=phone&shadows=0&routeSeed=${seed}`);
    await page.waitForFunction(()=>!!window.__drivingPractice,null,{timeout:90000});
    await page.evaluate(m=>document.querySelector(`[data-drive-mode="${m}"]`).click(),mode);
    await page.waitForFunction(()=>window.__drivingPractice.session()==='ready'&&!!document.querySelector('#start-practice, #lesson-list button')?.offsetParent||!!document.querySelector('#start-practice')?.offsetParent,null,{timeout:180000});
    if(mode==='lesson'){await page.waitForTimeout(500);await page.evaluate(()=>document.querySelectorAll('#lesson-list button:not(:disabled)')[0]?.click());await page.waitForFunction(()=>!!document.querySelector('#start-practice')?.offsetParent,null,{timeout:60000})}
    await page.waitForTimeout(2500);
    await page.evaluate(()=>{window.__clock.hold();window.__clock.drawing=false;document.querySelector('#start-practice').click()});
    for(let i=0;i<600&&await page.evaluate(()=>window.__drivingPractice.session()!=='running');i++){await page.evaluate(()=>window.__clock.step(33));await page.waitForTimeout(5)}
    const at=await page.evaluate(()=>{const v=window.__drivingPractice.vehicle();return {x:v.position.x,z:v.position.z,h:v.heading,scenario:window.__drivingPractice.scenario()}});
    const from=net.locate(at.x,at.z,at.h);if(!from){console.log(scene,'no road at the start');await page.context().close();continue}
    // (The way: the left-hand lane of each road, joined up, a point every two metres.)
    const way=[{x:at.x,z:at.z}];
    for(const l of net.plan(from,1400,seed).legs){
      const c=l.road.centreline,cum=[0];for(let i=1;i<c.length;i++)cum.push(cum[i-1]+Math.hypot(c[i].x-c[i-1].x,c[i].z-c[i-1].z));
      const n=l.road.lanes.count,w=l.road.lanes.width,side=n>1||!l.road.oneway?(n/2-.5)*w:0;
      for(let k=Math.abs(l.to-l.from)<16?1:7;k<Math.abs(l.to-l.from)-(Math.abs(l.to-l.from)<16?0:5);k+=2){const s=l.from+l.dir*k;let i=1;while(i<c.length-1&&cum[i]<s)i++;const a=c[i-1],b=c[i],d=cum[i]-cum[i-1]||1,t=Math.max(0,Math.min(1,(s-cum[i-1])/d)),dx=(b.x-a.x)/d*l.dir,dz=(b.z-a.z)/d*l.dir;way.push({x:a.x+(b.x-a.x)*t+dz*side,z:a.z+(b.z-a.z)*t-dx*side})}
    }
    const log=await page.evaluate(async({way,seconds,seat})=>{
      const d=window.__drivingPractice,out=[],{pad}=window.__driver;window.__driver.on=true;
      d.behindView(true);let i=0,held=0,stuck=0;
      const pedal=v=>v>.005?.55+.45*(Math.min(1,v)-.01):0,stick=v=>Math.abs(v)<.002?0:Math.sign(v)*(.12+.88*Math.min(1,Math.abs(v))**(2/3));
      for(let n=0;n<seconds*30;n++){
        if(!document.querySelector('#hud-question').hidden){document.querySelector('#hud-question-choices button:not(:disabled)')?.click();document.querySelector('#hud-question-go')?.click()}const v=d.vehicle(),p=v.position,h=v.heading,fx=Math.sin(h),fz=-Math.cos(h);
        while(i<way.length-1&&Math.hypot(way[i].x-p.x,way[i].z-p.z)<5+v.speed*.4)i++;
        const q=way[i],a=(q.x-p.x)*fx+(q.z-p.z)*fz,r=-(q.x-p.x)*fz+(q.z-p.z)*fx,L=Math.hypot(a,r)||1,steer=Math.atan(2*2.6*r/(L*L)),most=Math.min(.55,Math.atan(4.5*2.6/Math.max(v.speed**2,1e-6)));
        const ahead=d.traffic().some(c=>{if(!c.visible)return false;const x=c.pose.position.x-p.x,z=c.pose.position.z-p.z,f=x*fx+z*fz,s=Math.abs(-x*fz+z*fx);return f>0&&f<9+v.speed&&s<1.9});
        stuck=ahead&&v.speed<.3?stuck+1:0;const want=ahead&&stuck<240?0:Math.min(8,1.6/Math.max(.05,Math.abs(steer))),e=want-v.speed;
        pad.axes=[stick(Math.max(-1,Math.min(1,steer/most))),pedal(e>0?Math.min(1,e/2):0),pedal(e<-.3||want===0?Math.min(.7,Math.max(.3,-e/4)):0)];
        await window.__clock.step(33.33);
        if(d.session()!=='running'){out.push({end:d.session()});break}
        if(n%3===0){const b=d.behind(),dbg=[ahead?1:0,+want.toFixed(1),i,...pad.axes.map(a=>+a.toFixed(2))].join(),c=d.camera().position,s=d.stillScene();out.push({t:n/30,x:p.x,z:p.z,h,v:v.speed,dbg,c,on:b.on,buses:[...s.cars.filter(c=>c.kind==='bus'&&c.visible)].map(c=>({x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading})).filter(c=>Math.hypot(c.x-p.x,c.z-p.z)<20)})}
      }
      return out;
    },{way,seconds:want-n.at});
    if(o.log)console.log(JSON.stringify(log.filter((_,i)=>i%20===0).map(f=>[f.t,f.x?.toFixed(1),f.z?.toFixed(1),f.v?.toFixed(1),f.dbg])));
    n.drives++;const t0=n.at;let last=null;
    for(const f of log){if(f.end)break;
      const things=[...solid.filter(t=>Math.hypot(t.x-f.x,t.z-f.z)<t.reach+12),...f.buses.map(b=>boxOf({...b,halfWidth:1.275,halfDepth:5.75,height:4.3,from:0}))],car={x:f.x,y:1.2,z:f.z};
      const old={x:f.x-Math.sin(f.h)*7.5,y:3.2,z:f.z+Math.cos(f.h)*7.5},now={x:f.c[0],y:f.c[1],z:f.c[2]};
      for(const [k,e] of [['was',old],['now',now]]){const inn=things.some(t=>{const dx=e.x-t.x,dz=e.z-t.z;return Math.abs(dx*t.c+dz*t.s)<t.halfWidth+.05&&Math.abs(-dx*t.s+dz*t.c)<t.halfDepth+.05&&e.y<t.height&&e.y>t.from&&!t.ring});if(inn)n[k].inside+=.1;else if(hidden(e,car,things))n[k].behind+=.1}
      const r=Math.hypot(now.x-f.x,now.z-f.z);n.least=Math.min(n.least,r);if(last){n.jump=Math.max(n.jump,Math.abs(r-last.r));n.moved+=Math.hypot(f.x-last.x,f.z-last.z)}last={r,x:f.x,z:f.z};n.at=t0+f.t}
    n.scenario=at.scenario;await page.context().close();
    }
    for(const k of ['was','now'])for(const j of ['inside','behind'])n[k][j]=+n[k][j].toFixed(1);
    console.log(scene,mode,n.scenario,`${n.at.toFixed(0)} s, ${n.moved.toFixed(0)} m, ${n.drives} drives; always as far: inside ${n.was.inside} s, behind ${n.was.behind} s; now: inside ${n.now.inside} s, behind ${n.now.behind} s; nearest ${n.least.toFixed(1)} m, most in 0.1 s ${n.jump.toFixed(2)} m`);
  }
  await browser.close();await E.vite.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
