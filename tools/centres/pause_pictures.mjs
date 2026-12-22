// Opens every pause of a decision route in the app and checks that the learner can see the road user it is about: in
// the picture, not behind a building, sign, tree or vehicle, not under the panel, not too small (pausePicture.mjs).
// The drives check none of this: a road user at its point behind a corner building passes them.
//
//   npm run build && PW_CHROMIUM=/opt/pw-browsers/chromium node tools/centres/pause_pictures.mjs <out dir, outside the repository> <route-id> [...] [--only <challenge>]
//
// Each pause: a picture as the learner first sees it (<route>/<challenge>-<stage>.png), and one of each look when the
// first does not show it. A line for each note and fault, and <route>/report.json. Exits 1 with a fault.
//
// What it sees of a road user is the difference between the picture with it and without it (the app's showActor).
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {createServer,preview} from 'vite';
import {hullOf,judgePause,judgeView,readPng} from './pausePicture.mjs';

const args=process.argv.slice(2),oi=args.indexOf('--only'),only=oi<0?null:args.splice(oi,2)[1],[out,...ids]=args;
if(!out||!ids.length){console.error('Usage: node tools/centres/pause_pictures.mjs <out dir> <route-id> [...] [--only <challenge>]');process.exit(2)}
if(!path.relative(process.cwd(),path.resolve(out)).startsWith('..')){console.error('The pictures stay out of the repository: give a folder outside it.');process.exit(2)}
const {chromium}=createRequire(import.meta.url)('playwright');
const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true,ws:false},appType:'custom',logLevel:'error'});
const {DECISION_ROUTES}=await vite.ssrLoadModule('/src/decision/routes/index.ts');
const {ACTION_LOOK}=await vite.ssrLoadModule('/src/decision/actions.ts');
await vite.close();
const server=await preview({preview:{port:0,host:'127.0.0.1'},build:{outDir:'dist-sim'},logLevel:'error'}),url=`http://127.0.0.1:${server.httpServer.address().port}/?passed=0`;
const browser=await chromium.launch({...(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
/** A phone on its side; the app's own field of view across it. */
const VIEW={w:844,h:390},FOV=95*Math.PI/180;
/** Where the head turns for each look, as the app's own (radians right). Mirrors: the app's view of that mirror. */
const TURN={right:Math.atan2(6,2.5),left:-Math.atan2(6,2.5)};
let faults=0;

async function route(id){
  const r=DECISION_ROUTES.find(x=>x.id===id);if(!r){console.log(`${id}: no such route`);faults++;return}
  const dir=path.join(out,id);fs.mkdirSync(dir,{recursive:true});
  const page=await browser.newPage({viewport:{width:VIEW.w,height:VIEW.h}}),report=[];
  await page.addInitScript(()=>{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1')});
  const app=e=>page.evaluate(`window.__drivingPractice.${e}`),frames=(n=2)=>page.evaluate(n=>new Promise(d=>{const f=()=>n--?requestAnimationFrame(f):d();f()}),n);
  const until=async(f,s)=>{for(let i=0;i<s*4;i++){if(await f())return true;await page.waitForTimeout(250)}return false};
  await page.goto(url);await page.waitForSelector('#screen-start',{timeout:60000});await app(`openDecision('${id}')`);
  await page.waitForSelector('#exercise-detail',{state:'visible',timeout:300000});await page.click('#start-practice');
  if(!await until(async()=>await app('session()')==='running',180))throw new Error('the drive did not start');
  await page.addStyleTag({content:'.bare *{visibility:hidden!important}.bare canvas{visibility:visible!important}'});
  const bare=on=>page.evaluate(on=>document.body.classList.toggle('bare',on),on),shot=async()=>readPng(await page.screenshot());
  /** The camera come to rest (it turns to a view over many frames where the drawing is slow). */
  const still=async()=>{let was='',same=0;for(let i=0;i<80&&same<3;i++){await frames(2);const now=JSON.stringify(await app('camera()'),(k,v)=>typeof v==='number'?Math.round(v*500):v);same=now===was?same+1:0;was=now}};
  /** The road user drawn or not. (People on foot are animated models of their own, named person-…: all of them.) */
  const draw=async(actor,kind,on)=>{await app(`showActor('${actor}',${on})`);if(kind==='pedestrian')await app(`showMeshes('person-',${on})`)};
  /** What of the road user is in the view now. */
  const see=async(actor,kind,panel)=>{
    const [cam,pose,ground]=[await app('camera()'),(await app('passers()')).find(p=>p.id===actor)?.pose,await app('terrain().heightUnderCar')];
    if(!pose)return {state:'hidden',share:0,height:0,pixels:0};
    await bare(true);const shown=await shot();await draw(actor,kind,false);await frames();const gone=await shot();
    await draw(actor,kind,true);await frames();const again=await shot();await bare(false);
    return judgeView({shown,gone,again,panel,kind,hull:hullOf(cam,FOV,VIEW,{x:pose.position.x,y:ground,z:pose.position.z,heading:pose.heading},kind)});
  };
  for(const c of r.challenges){
    if(only&&c.id!==only)continue;
    await app(`decisionPractise('${c.id}')`);
    for(const st of c.stages){
      const key=`${c.id}/${st.id}`;
      if(!await until(async()=>{const d=await app('decision()');return d?.state==='paused'&&d.at?.challenge===c.id&&d.at?.stage===st.id},150)){report.push({key,verdict:'fault',why:'the pause never came'});break}
      const when=c.place[st.id].when,actor=when&&r.actors.find(a=>a.id===when.actor),frame=c.place[st.id].frame;
      // (The lane and signal are asked first, from above, on some: that picture is the approach's, not the road user's.)
      if(st.safe!=='go'){await app(`decisionFrame(${JSON.stringify(frame)})`);await page.waitForTimeout(300);await still()}
      await page.screenshot({path:path.join(dir,`${c.id}-${st.id}.png`)});
      // (Where the answer is to go, the road user has gone by: not seeing it is right.)
      if(actor&&st.safe!=='go'){
        const kind=actor.kind??'car',marker=await page.evaluate(()=>{const e=document.getElementById('gap-label');return !!e&&!e.hidden});
        const panel=await page.evaluate(()=>{const e=document.getElementById('decision-panel');if(!e||e.hidden)return null;const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}});
        const me=await app('vehicle()'),them=(await app('passers()')).find(p=>p.id===actor.id)?.pose.position,behind=!!them&&(them.x-me.position.x)*Math.sin(me.heading)-(them.z-me.position.z)*Math.cos(me.heading)<-2;
        const first=await see(actor.id,kind,panel),looks=[];
        if(first.state!=='seen')for(const look of new Set(st.buttons.map(b=>ACTION_LOOK[b]).filter(Boolean))){
          // (A mirror shows what is behind: someone ahead, seen past its edge, is not what it is for.)
          if(/interior|door/.test(look)&&!behind)continue;
          await app('behindView(false)');await app(TURN[look]!==undefined?`look(${TURN[look]},0)`:`holdView('${look}')`);await page.waitForTimeout(300);await still();
          let v;
          if(/interior|door/.test(look)){
            // (In a mirror: the road user's own pixels anywhere in it; its place there is not worked out.)
            await bare(true);const a=await shot();await draw(actor.id,kind,false);await frames(4);const b=await shot();await draw(actor.id,kind,true);await frames(4);const e=await shot();await bare(false);
            const all=[{x:0,y:0},{x:VIEW.w,y:0},{x:VIEW.w,y:VIEW.h},{x:0,y:VIEW.h}],m=judgeView({shown:a,gone:b,again:e,hull:all,panel:null,kind});
            v={...m,state:m.pixels>60&&m.height>=8?'seen':'outside'};
          }else v=await see(actor.id,kind,null);
          looks.push({look,...v});if(v.state!=='seen'||looks.length===1)await page.screenshot({path:path.join(dir,`${c.id}-${st.id}-${look}.png`)});
          await app('holdView(null)');if(v.state==='seen')break;
        }
        await app(`decisionFrame(${JSON.stringify(frame)})`);
        const j=judgePause(first,looks,marker);report.push({key,actor:actor.id,kind,...j,marker,first,looks});
        if(j.verdict==='fault')faults++;
        if(j.verdict!=='ok')console.log(`${j.verdict==='fault'?'FAULT':'note '} ${id} ${key}: the ${actor.name} is ${j.why}`);
      }
      // On to the next stage: the model answer, step by step.
      for(let n=0;n<16;n++){
        await page.waitForTimeout(450);const d=await app('decision()');
        if(d?.commit){if(d.commit.right.lane)await page.click(`#decision-lanes [data-lane="${d.commit.right.lane}"]`);await page.click(`#decision-commit [data-signal="${d.commit.right.signal}"]`);await page.click('#decision-commit-go');continue}
        if(!d?.step)break;
        await page.click(`#decision-buttons [data-action="${d.step.target}"]`);
      }
      await page.click('#decision-continue').catch(()=>{});
    }
  }
  fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(report,null,1));await page.close();
  const n=v=>report.filter(x=>x.verdict===v).length;
  for(const x of report.filter(x=>x.why==='the pause never came')){faults++;console.log(`FAULT ${id} ${x.key}: ${x.why}`)}
  console.log(`${id}: ${report.length} pauses with a road user, ${n('ok')} in the first view, ${n('note')} notes, ${n('fault')} faults`);
}
for(const id of ids){try{await route(id)}catch(e){faults++;console.log(`FAULT ${id}: ${String(e.message??e).split('\n')[0]}`)}}
await browser.close();await server.close();process.exit(faults?1:0);
