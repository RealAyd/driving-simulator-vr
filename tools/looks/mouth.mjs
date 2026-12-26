// How much of the mouth of the road a question turns into is behind a wall, in the picture each kept scene gets (frames.mjs --keep).
//   node tools/looks/mouth.mjs <kept folder> --json <file> [--framing <another framing.ts>] [--jobs 4] [--shape phone|all]
import fs from 'node:fs';import path from 'node:path';import {gunzipSync} from 'node:zlib';import {fork} from 'node:child_process';import {rolldown} from 'rolldown';
import {groundOf,lens,screens} from './picture.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},folder=process.argv[2],out=arg('--json'),files=fs.readdirSync(folder).filter(f=>f.endsWith('.json.gz')).sort();
/** Points over the mouth: across the lane pair, at two depths (metres). */
export const mouthOf=q=>{const into=q.subject.into;if(!into)return null;const w=q.subject.way??[],p=w.at(-1)??{x:0,z:0};let dx=into.x-p.x,dz=into.z-p.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
  return [-4.5,-2,0].flatMap(d=>[-1.5,0,1.5,3,4.5].map(a=>({x:into.x+dx*d-dz*a,y:.2,z:into.z+dz*d+dx*a})))};
if(!process.send){
  const jobs=+arg('--jobs',4),src=path.resolve(arg('--framing','src/decision/framing.ts')),mjs=path.join(path.dirname(path.resolve(out)),`mouth-${process.pid}.mjs`);
  const b=await rolldown({input:src,logLevel:'silent',treeshake:true,plugins:[{name:'no-files',resolveId:id=>/[?]|\.(glb|pack|png|jpg|webp)$/.test(id)?{id:'\0none',external:false}:null,load:id=>id==='\0none'?'export default ""':null}]});await b.write({file:mjs,format:'esm',codeSplitting:false});
  const parts=await Promise.all(Array.from({length:jobs},(_,k)=>new Promise((ok,no)=>{const c=fork(process.argv[1],[folder,'--json',out,'--mjs',mjs,'--part',`${k}/${jobs}`]);let got='';c.on('message',m=>{got+=m});c.on('exit',code=>code?no(new Error(`part ${k}`)):ok(got))})));
  fs.writeFileSync(out,parts.join(''));fs.rmSync(mjs);console.log(parts.join('').split('\n').length-1,'pictures');
}else{
  const F=await import(arg('--mjs')),[k,n]=arg('--part').split('/').map(Number);
  for(const f of files.filter((_,i)=>i%n===k)){const rows=[];
    for(const l of gunzipSync(fs.readFileSync(path.join(folder,f))).toString().split('\n').filter(Boolean)){
      const q=JSON.parse(l);q.ground=groundOf(q.ground);const pts=mouthOf(q);
      for(const [name,{w,h,free}] of Object.entries(screens(q.panel))){
        const usual=lens(w,h),t0=performance.now(),shot=F.frameQuestion(q.frame,q.subject,free,usual,q.tall,(x,z)=>q.ground(x,z)==='grass'),ms=performance.now()-t0,use=shot??F.ownShot(q.frame),e=F.shotEye(use),L=F.lensOf(use,usual);
        const walls=q.tall.filter(t=>!t.thin&&!t.small&&!t.leaves&&!t.low);let wall=null,outside=null;
        if(pts){const hid=pts.map(p=>F.standsBetween(e,p,walls)),inn=pts.map(p=>{const s=F.onScreen(e,use.look,p,L);return !!s&&s.x>=free.left&&s.x<=free.right&&s.y>=free.bottom&&s.y<=free.top});
          wall=hid.filter(Boolean).length/pts.length;outside=inn.filter(x=>!x).length/pts.length}
        rows.push({route:q.route,scenario:q.scenario,stage:q.stage,gone:!!q.gone,screen:name,none:!shot,wall,outside,yaw:use.yaw,pitch:use.pitch,back:use.back,look:use.look,half:use.halfAcross??null,ms:+ms.toFixed(1)});
      }}
    process.send(rows.map(r=>JSON.stringify(r)+'\n').join(''))}
  process.disconnect();
}
