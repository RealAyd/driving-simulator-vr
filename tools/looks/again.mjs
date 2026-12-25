// The cameras of every question worked out again from the scenes frames.mjs kept (--keep), in a minute for all routes: before and
// after a change to src/decision/framing.ts.
//   node tools/looks/again.mjs <kept folder> --json <file> [--framing <another framing.ts>] [--jobs 4]
//   node tools/looks/again.mjs --table <before.jsonl> <after.jsonl> [--worse <file>]
import fs from 'node:fs';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
import {fork} from 'node:child_process';
import {rolldown} from 'rolldown';
import {groundOf,lens,measure,screens} from './picture.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]};
const read=f=>fs.readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l));

/** What is wrong with a picture, each with how bad (0: nothing), from its numbers. */
export const FAULTS={
  'car covered (sign, post, person, car)':r=>r.carBy>=.1?r.carBy:0,
  'car covered by a quarter or more':r=>r.car>=.25?r.car:0,
  'the one asked about covered (sign, post, person, car)':r=>r.about!=='gone'&&r.userBy>=.3?r.userBy:0,
  'the one asked about half hidden or more':r=>r.about!=='gone'&&r.user>=.45?r.user:0,
  'the one asked about cut or out of the picture':r=>r.about!=='gone'&&r.out>0?r.out:0,
  'the one asked about at the very edge':r=>r.about!=='gone'&&r.out===0&&r.edge<.05?1:0,
  'the one asked about under 12 px high':r=>r.about==='user'&&r.px<12?1:0,
  'where the next would come from hidden or out':r=>r.about==='gone'&&(r.user>=.45||r.out>.4)?1:0,
  'a quarter or more walls, roofs, fences near':r=>r.built>=.25?r.built:0,
  'four tenths or more houses within 25 m':r=>r.house>=.4?r.house:0,
  'a third or more bare grass near':r=>r.grass>=.33?r.grass:0,
  'half or more of the two':r=>r.built+r.grass>=.5?r.built+r.grass:0,
  'a vehicle or sign over a tenth of the picture':r=>r.thing>=.1?r.thing:0,
  'a post over 4% of the picture':r=>r.post>=.04?r.post:0,
  'things before the car over an eighth of the picture':r=>r.front>=.125?r.front:0,
  'the same over a quarter':r=>r.front>=.25?r.front:0,
  'a tree over an eighth':r=>r.crown>=.125?r.crown:0,
  'the road the next comes along half hidden or more':r=>r.next>=.5?r.next:0,
  'the road turned into not in it':r=>r.into===0?1:0,
  'the learner\'s car under a tenth of the width upright, a twelfth on its side':r=>r.own<(r.screen==='upright'?.1:1/12)?1:0,
  'the sign it waits at behind another':r=>r.sign>=.5?1:0,
  'a post cut open by the near plane':r=>r.cut>0?1:0,
  'the back of a traffic light within 6 m of the camera':r=>r.backs>0?1:0,
  'no sky line':r=>r.sky<=0?1:0
};
/** One number for a picture's faults, for telling a better from a worse one. */
export const badness=r=>4*r.carBy+3*Math.max(0,r.car-r.carBy)+(r.about==='gone'?1.5:5)*Math.min(1,Math.max(r.user,r.out))+3*Math.max(0,r.built-.12)+2.5*Math.max(0,r.house-.25)+2*Math.max(0,r.grass-.2)+4*Math.max(0,r.thing-.04)+6*Math.max(0,r.post-.02)+3*Math.max(0,r.front-.08)+2*r.next+(r.about==='user'?1.2*Math.max(0,1-r.px/16):0);

if(arg('--table')){
  const i=process.argv.indexOf('--table'),key=r=>`${r.route} ${r.scenario}/${r.stage} [${r.screen}]`,a=read(process.argv[i+1]),b=new Map(read(process.argv[i+2]).map(r=>[key(r),r]));
  const pairs=a.flatMap(r=>b.has(key(r))?[[r,b.get(key(r))]]:[]),line=(...c)=>console.log(`| ${c.join(' | ')} |`),of=s=>pairs.filter(([r])=>r.screen===s);
  line('','Upright before','after','On its side before','after');line('---','---:','---:','---:','---:');
  line('Pictures',...['upright','side'].flatMap(s=>[of(s).length,of(s).length]));
  for(const [n,f] of Object.entries(FAULTS))line(n,...['upright','side'].flatMap(s=>[0,1].map(k=>of(s).filter(p=>f(p[k])>0).length)));
  const mean=(s,k,f)=>of(s).reduce((t,p)=>t+f(p[k]),0)/of(s).length;
  line('road in the picture, mean',...['upright','side'].flatMap(s=>[0,1].map(k=>`${(mean(s,k,r=>r.road)*100).toFixed(1)}%`)));
  line('things before the car, mean',...['upright','side'].flatMap(s=>[0,1].map(k=>`${(mean(s,k,r=>r.front)*100).toFixed(1)}%`)));
  line('pictures with something left out',...['upright','side'].flatMap(s=>[0,1].map(k=>of(s).filter(p=>p[k].without>0).length)));
  line('height of the one asked about, median px',...['upright','side'].flatMap(s=>[0,1].map(k=>{const v=of(s).filter(p=>p[k].about==='user').map(p=>p[k].px).sort((x,y)=>x-y);return v[v.length>>1]})));
  line('working out, mean and 99th of 100 (ms)',...['upright','side'].flatMap(s=>[0,1].map(k=>{const v=of(s).map(p=>p[k].ms).sort((x,y)=>x-y);return `${(v.reduce((x,y)=>x+y,0)/v.length).toFixed(1)}, ${v[Math.floor(v.length*.99)].toFixed(0)}`})));
  const turned=([x,y])=>Math.abs(((y.yaw-x.yaw+540)%360)-180),same=([x,y])=>x.yaw===y.yaw&&x.pitch===y.pitch&&x.back===y.back&&x.lens===y.lens;
  line('the same camera',...['upright','side'].flatMap(s=>['',of(s).filter(same).length]));
  for(const [n,lo,hi] of [['turned by up to 20 degrees, or only nearer or higher',0,20],['turned by 21 to 60',21,60],['turned by more',61,181]])line(n,...['upright','side'].flatMap(s=>['',of(s).filter(p=>!same(p)&&turned(p)>=lo&&turned(p)<=hi).length]));
  // Better, worse: by the one number, and any fault that was not there.
  const worse=pairs.filter(([x,y])=>!same([x,y])&&(badness(y)>badness(x)+.15||Object.values(FAULTS).some(f=>f(y)>0&&!(f(x)>0)))).sort((p,q)=>(badness(q[1])-badness(q[0]))-(badness(p[1])-badness(p[0])));
  line('better (by more than .15)',...['upright','side'].flatMap(s=>['',of(s).filter(([x,y])=>badness(y)<badness(x)-.15).length]));
  line('worse (by more than .15)',...['upright','side'].flatMap(s=>['',of(s).filter(([x,y])=>badness(y)>badness(x)+.15).length]));
  line('worse, or with a fault it had not',...['upright','side'].flatMap(s=>['',worse.filter(p=>p[0].screen===s).length]));
  if(arg('--worse'))fs.writeFileSync(arg('--worse'),worse.map(([x,y])=>`${key(x)} ${badness(x).toFixed(2)} -> ${badness(y).toFixed(2)}: ${Object.entries(FAULTS).filter(([,f])=>f(y)>0&&!(f(x)>0)).map(([n])=>n).join('; ')} (${['car','user','out','built','house','grass','thing','post','px','yaw','back','lens'].map(k=>`${k} ${x[k]}>${y[k]}`).join(', ')})`).join('\n')+'\n');
  process.exit(0);
}
const folder=process.argv[2],files=fs.readdirSync(folder).filter(f=>f.endsWith('.json.gz')).sort(),out=arg('--json');
if(!process.send){
  const jobs=+arg('--jobs',4),t0=Date.now(),src=path.resolve(arg('--framing','src/decision/framing.ts')),mjs=path.join(path.dirname(path.resolve(out)),`framing-${process.pid}.mjs`);
  const b=await rolldown({input:src,logLevel:'silent',treeshake:true,plugins:[{name:'no-files',resolveId:id=>/[?]|\.(glb|pack|png|jpg|webp)$/.test(id)?{id:'\0none',external:false}:null,load:id=>id==='\0none'?'export default ""':null}]});await b.write({file:mjs,format:'esm',codeSplitting:false});
  const parts=await Promise.all(Array.from({length:jobs},(_,k)=>new Promise((ok,no)=>{const c=fork(process.argv[1],[folder,'--json',out,'--mjs',mjs,'--part',`${k}/${jobs}`]);let got='';c.on('message',m=>{got+=m});c.on('exit',code=>code?no(new Error(`part ${k}`)):ok(got))})));
  fs.writeFileSync(out,parts.join(''));fs.rmSync(mjs);
  console.log(`${parts.join('').split('\n').length-1} pictures, ${Math.round((Date.now()-t0)/1000)} s`);
}else{
  const F=await import(arg('--mjs')),[k,n]=arg('--part').split('/').map(Number),knows=/\.low/.test(fs.readFileSync(arg('--mjs'),'utf8'));
  for(const f of files.filter((_,i)=>i%n===k)){
    const rows=[];
    for(const l of gunzipSync(fs.readFileSync(path.join(folder,f))).toString().split('\n').filter(Boolean)){
      const q=JSON.parse(l);q.ground=groundOf(q.ground);
      // (An older framing.ts knows no garden walls.)
      const tall=knows?q.tall:q.tall.filter(t=>!t.low);
      for(const [name,{w,h,free}] of Object.entries(screens(q.panel))){
        const usual=lens(w,h),t0=performance.now(),shot=F.frameQuestion(q.frame,q.subject,free,usual,tall,knows?(x,z)=>q.ground(x,z)==='grass':undefined),ms=+(performance.now()-t0).toFixed(2),use=shot??F.ownShot(q.frame),out=shot&&F.leaveOut?F.leaveOut(shot,q.subject,free,usual,tall):new Set(),m=measure(F,{...q,tall:q.tall.filter(t=>!out.has(t.out)&&!out.has(t.back))},use,free,usual);
        rows.push({route:q.route,scenario:q.scenario,stage:q.stage,screen:name,about:q.subject.up?q.subject.up[0]>1?'lights':'place':q.gone?'gone':'user',...(shot?{}:{none:true}),px:Math.round(m.high*h),lens:Math.round(F.lensOf(use,usual).halfAcross*360/Math.PI),yaw:Math.round(use.yaw),pitch:use.pitch,back:use.back,ms,without:out.size,...m});
      }
    }
    process.send(rows.map(r=>JSON.stringify(r)+'\n').join(''));
  }
  process.disconnect();
}
