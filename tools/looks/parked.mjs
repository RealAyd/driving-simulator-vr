// Parked cars that look in the picture like the next one coming: at every question whose answer is to go, those that stand facing the
// learner, or the junction, on the side traffic would come on. From the scenes frames.mjs kept (--keep), no pictures needed.
//   node tools/looks/parked.mjs <kept folder> [--json file] [--within 70] [--px 8] [--moving [--part 1/4]]
// Listed: how far off, where (metres right of the car and ahead of it), how high on a phone on its side and on a computer (0: not in the
// picture there), and why: `way`, on the way the question's own road user came; `meets`, straight on from it is the learner's way.
// --moving: each set listed is driven whole in the traffic every learner has (main.ts DECISION_TRAFFIC), and who of it stands or comes in that
// lane, in the picture, is listed too (`moving`, with its mph): words that call the cars there parked are then wrong.
import fs from 'node:fs';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
import {engine} from '../centres/draft/lib.mjs';
import {groundOf,lens,screens} from './picture.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},folder=process.argv[2],WITHIN=+arg('--within',70),PX=+arg('--px',8);
/** A parked car's height as frames.mjs has it (its road users are taller); beside the way someone comes (metres), and the same way as it (cosine); how
 * far straight on from it the learner's way is looked for, and how far to the side of that. */
const HIGH=1.5,BESIDE=3.3,SAME=.7,ON=75,ACROSS=2.8;
const E=await engine(),F=await E.L('/src/decision/framing.ts'),rows=[];let asked=0;
const computer=panel=>({w:1280,h:720,free:{left:panel==='right'?-1:2*345/1280-1,right:panel==='right'?1-2*345/1280:1,bottom:-1,top:1-120/720}});
const turn=(way,i)=>{const a=way[Math.max(0,i-1)],b=way[Math.min(way.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;return {x:(b.x-a.x)/l,z:(b.z-a.z)/l}};
const scenes=[];
/** Whether it stands or comes where the next one would (null: no). */
const why=(q,t)=>{
  const dir={x:Math.sin(t.heading),z:-Math.cos(t.heading)},near=(q.comes??[]).reduce((b,p,i)=>{const d=Math.hypot(p.x-t.x,p.z-t.z);return !b||d<b.d?{d,i}:b},null);
  if(near&&near.d<BESIDE&&near.i<q.comes.length-1){const w=turn(q.comes,near.i);if(w.x*dir.x+w.z*dir.z>SAME)return 'way'}
  return q.ahead.some((p,i)=>{const x=p.x-t.x,z=p.z-t.z,on=x*dir.x+z*dir.z,w=turn(q.ahead,i);if(on<3||on>ON||Math.abs(x*dir.z-z*dir.x)>ACROSS)return false;return w.x*dir.x+w.z*dir.z<SAME||!!q.off&&t.z>2})?'meets':null;
};
/** How high each is on a phone on its side and on a computer (0: not in the picture). */
const inPicture=(q,cars)=>{
  const ground=groundOf(q.ground),solid=q.tall.filter(t=>!t.thin&&!t.small&&!t.low&&!t.leaves),high={};
  for(const [name,{w,h,free}] of Object.entries({phone:screens(q.panel).side,computer:computer(q.panel)})){
    const usual=lens(w,h),shot=F.frameQuestion(q.frame,q.subject,free,usual,q.tall,(x,z)=>ground(x,z)==='grass')??F.ownShot(q.frame),out=F.leaveOut(shot,q.subject,free,usual,q.tall),e=F.shotEye(shot),own=F.lensOf(shot,usual),on=p=>F.onScreen(e,shot.look,p,own);
    high[name]=cars.map(({t})=>{const m=on({x:t.x,y:.8,z:t.z}),a=on({x:t.x,y:0,z:t.z}),b=on({x:t.x,y:t.height,z:t.z});return m&&a&&b&&!out.has(t.out)&&m.x>free.left&&m.x<free.right&&m.y>free.bottom&&m.y<free.top&&!F.standsBetween(e,{x:t.x,y:1.2,z:t.z},solid)?Math.round((b.y-a.y)*h/2):0});
  }
  return cars.map((_,i)=>[high.phone[i],high.computer[i]]);
};
for(const f of fs.readdirSync(folder).filter(f=>f.endsWith('.json.gz')).sort())for(const l of gunzipSync(fs.readFileSync(path.join(folder,f))).toString().split('\n').filter(Boolean)){
  const q=JSON.parse(l);if(q.safe!=='go'||!q.ahead?.length)continue;
  asked++;
  const cars=[...q.tall,...(q.far??[])].filter(t=>t.small&&!t.sign&&Math.abs(t.height-HIGH)<.01&&t.halfDepth>1.2&&Math.hypot(t.x,t.z)<=WITHIN).map(t=>({t,why:why(q,t)})).filter(x=>x.why);
  if(!cars.length)continue;
  const seen=inPicture(q,cars).map((high,i)=>({...cars[i],high})).map(({t,why,high})=>({far:Math.round(Math.hypot(t.x,t.z)),right:+t.x.toFixed(1),ahead:+(-t.z).toFixed(1),phone:high[0],computer:high[1],why})).filter(c=>Math.max(c.phone,c.computer)>=PX).sort((a,b)=>a.far-b.far);
  if(seen.length)rows.push({route:q.route,scenario:q.scenario,stage:q.stage,cars:seen})&&scenes.push(q);
}
if(process.argv.includes('--moving')){
  const {drive}=await E.L('/tests/unit/decisionDrive.ts'),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),[part,of]=arg('--part','1/1').split('/').map(Number),ids=[...new Set(rows.map(r=>r.route))].filter((_,i)=>i%of===part-1);
  for(const id of ids){
    const {pauses}=await drive({},null,30,undefined,ALL_ROUTES.find(r=>r.id===id));
    rows.forEach((r,i)=>{
      const p=r.route===id&&pauses.find(p=>p.at.challenge.id===r.scenario&&p.at.stage.id===r.stage);if(!p)return;
      const {position:c,heading:h}=p.car,C=Math.cos(h),D=Math.sin(h),them=p.traffic.map(t=>{const x=t.x-c.x,z=t.z-c.z;return {id:t.id,mph:Math.round(t.speed*2.237),t:{x:x*C+z*D,z:-x*D+z*C,heading:t.heading-h,height:HIGH}}}).filter(m=>Math.hypot(m.t.x,m.t.z)<=WITHIN).map(m=>({...m,why:why(scenes[i],m.t)})).filter(m=>m.why);
      const high=inPicture(scenes[i],them);r.moving=them.map(({id,mph,t,why},k)=>({id,mph,far:Math.round(Math.hypot(t.x,t.z)),right:+t.x.toFixed(1),ahead:+(-t.z).toFixed(1),phone:high[k][0],computer:high[k][1],why})).filter(m=>m.phone||m.computer);
    });
    if(arg('--json'))fs.writeFileSync(arg('--json'),rows.filter(r=>r.moving).map(r=>JSON.stringify(r)).join('\n')+'\n');
  }
  for(let i=rows.length;i--;)if(!rows[i].moving)rows.splice(i,1);
}
if(arg('--json'))fs.writeFileSync(arg('--json'),rows.map(r=>JSON.stringify(r)).join('\n')+'\n');
for(const r of rows)console.log(`${r.route} ${r.scenario}/${r.stage}: ${r.cars.map(c=>`${c.far} m off (${c.right}, ${c.ahead}), ${c.phone} and ${c.computer} px, ${c.why}`).join('; ')}${r.moving?.length?` | MOVING: ${r.moving.map(m=>`${m.id} ${m.far} m off, ${m.mph} mph`).join('; ')}`:''}`);
console.log(`${rows.length} of ${asked} questions whose answer is to go`);
await E.vite.close();process.exit(0);
