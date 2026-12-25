// The cameras of every question worked out again from the scenes frames.mjs kept (--keep), in a minute for all routes: before and
// after a change to src/decision/framing.ts.
//   node tools/looks/again.mjs <kept folder> --json <file> [--framing <another framing.ts>] [--jobs 4]
//   node tools/looks/again.mjs --table <before.jsonl> <after.jsonl> [--worse <file>]
import fs from 'node:fs';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
import {fork} from 'node:child_process';
import {rolldown} from 'rolldown';
import {FAULTS,badness,groundOf,lens,measure,screens} from './picture.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]};
const read=f=>fs.readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l));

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
      // (An older framing.ts knows no garden walls, nor that a sign's back may go.)
      const tall=(knows?q.tall:q.tall.filter(t=>!t.low)).map(t=>t.sign&&!F.turnedAway?{...t,back:undefined,faces:undefined}:t);
      for(const [name,{w,h,free}] of Object.entries(screens(q.panel))){
        const usual=lens(w,h),t0=performance.now(),shot=F.frameQuestion(q.frame,q.subject,free,usual,tall,knows?(x,z)=>q.ground(x,z)==='grass':undefined),ms=+(performance.now()-t0).toFixed(2),use=shot??F.ownShot(q.frame),out=shot&&F.leaveOut?F.leaveOut(shot,q.subject,free,usual,tall):new Set(),m=measure(F,{...q,tall:q.tall.filter(t=>!out.has(t.out)&&!out.has(t.back))},use,free,usual);
        rows.push({route:q.route,scenario:q.scenario,stage:q.stage,screen:name,about:q.subject.up?q.subject.up[0]>1?'lights':'place':q.gone?'gone':'user',...(shot?{}:{none:true}),px:Math.round(m.high*h),lens:Math.round(F.lensOf(use,usual).halfAcross*360/Math.PI),yaw:Math.round(use.yaw),pitch:use.pitch,back:use.back,ms,without:out.size,...m});
      }
    }
    process.send(rows.map(r=>JSON.stringify(r)+'\n').join(''));
  }
  process.disconnect();
}
