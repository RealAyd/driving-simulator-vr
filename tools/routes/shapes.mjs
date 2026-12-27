// The small drawing of every set's way, shown beside it in Test Route Scenarios, on Home and on Drive: worked out from
// the set's points and its scene's roads (shape.ts), into the built app only: dist-sim/routes/shapes.json.gz.
// It is never written into the repository: the ways are ours. `npm run build` runs this last; a set on offer without a
// drawing fails it, so a new set is never listed without one.
//
//   node tools/routes/shapes.mjs [out dir]        (dist-sim)
//
// What it worked out before is kept (node_modules/.route-shapes.json) and done again only where the roads, the set's
// points or the code have changed.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {gunzipSync,gzipSync} from 'node:zlib';

const root=fileURLToPath(new URL('../..',import.meta.url)),unpack=f=>JSON.parse(gunzipSync(fs.readFileSync(path.join(root,f))).toString());
const sceneFile=set=>`public/scenes/${set.scene}.json.gz`;

if(!isMainThread){
  const {shapeOf}=await import(workerData);
  parentPort.on('message',set=>parentPort.postMessage([set.id,shapeOf(unpack(sceneFile(set)),set)]));
}else{
  const {build}=await import('vite');
  const out=path.resolve(process.argv[2]??path.join(root,'dist-sim')),KEPT=path.join(root,'node_modules/.route-shapes.json');
  const index=JSON.parse(fs.readFileSync(path.join(root,'src/decision/sets/index.json'),'utf8'));
  // (Every set the app opens; one held back is in no list.)
  const sets=index.centres.flatMap(c=>{
    const open=new Set(c.sets.filter(s=>s[3]!=='held').map(s=>`${c.key}-${s[0]}`));
    return open.size?unpack(`public/routes/${c.key}.json.gz`).sets.filter(s=>open.has(s.id)).map(({id,scene,start,through})=>({id,scene,start,through})):[];
  });
  const code=fs.mkdtempSync(path.join(root,'node_modules/.shapes-'));
  try{
    await build({configFile:false,root,logLevel:'error',publicDir:false,build:{ssr:'tools/routes/shape.ts',outDir:code,emptyOutDir:true,minify:false,rollupOptions:{output:{entryFileNames:'shape.mjs'}}}});
    const file=path.join(code,'shape.mjs'),hash=(...parts)=>{const h=createHash('sha1');for(const p of parts)h.update(p);return h.digest('hex')};
    const made=hash(fs.readFileSync(file)),of=new Map(sets.map(s=>[s.id,hash(made,JSON.stringify(s),fs.readFileSync(path.join(root,sceneFile(s))))]));
    let was={};try{was=JSON.parse(fs.readFileSync(KEPT,'utf8'))}catch{/* none kept yet */}
    const shapes=new Map(sets.map(s=>[s.id,was[s.id]?.[0]===of.get(s.id)?was[s.id][1]:undefined])),todo=sets.filter(s=>shapes.get(s.id)===undefined);
    const count=todo.length;
    await Promise.all(Array.from({length:Math.min(os.availableParallelism(),count)},()=>new Promise((done,fail)=>{
      const w=new Worker(new URL(import.meta.url),{workerData:pathToFileURL(file).href}),next=()=>{const s=todo.shift();if(s)w.postMessage(s);else void w.terminate().then(done)};
      w.on('message',([id,shape])=>{shapes.set(id,shape);next()});
      w.on('error',fail);
      next();
    })));
    fs.writeFileSync(KEPT,JSON.stringify(Object.fromEntries(sets.map(s=>[s.id,[of.get(s.id),shapes.get(s.id)]]))));
    const without=sets.filter(s=>!shapes.get(s.id)).map(s=>s.id);
    if(without.length){console.error(`No drawing for ${without.join(', ')}: the set's points cannot be reached in their order.`);process.exitCode=1}
    else{
      const to=path.join(out,'routes/shapes.json.gz'),packed=gzipSync(JSON.stringify({version:1,shapes:Object.fromEntries(shapes)}),{level:9});
      fs.mkdirSync(path.dirname(to),{recursive:true});fs.writeFileSync(to,packed);
      console.log(`${shapes.size} routes drawn (${count} afresh), ${(packed.length/1024).toFixed(0)} kB`);
    }
  }finally{fs.rmSync(code,{recursive:true,force:true})}
}
