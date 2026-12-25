// The scenario sets' files: public/routes/<centre>.json.gz, public/routes/markings.json.gz and the index the app comes
// with (src/decision/sets/index.json), from the TypeScript routes and the sets in content/sets. See README.md here.
//
//   node tools/routes/sets.mjs                     writes the files that have changed
//   node tools/routes/sets.mjs --check             fails if any is out of date (npm run build runs this)
//   node tools/routes/sets.mjs --export <id>       a TypeScript route in the form of content/sets, printed
//   node tools/routes/sets.mjs --markings [words]  the markings there are, most used first, that say these words
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {gunzipSync,gzipSync} from 'node:zlib';
import {build} from 'vite';

const root=fileURLToPath(new URL('../..',import.meta.url)),DIR=path.join(root,'public/routes'),INDEX=path.join(root,'src/decision/sets/index.json');
const [mode,...rest]=process.argv.slice(2);
// (The unit tests keep what they last loaded, the list of files in content/sets with it: a set added since would be left
// out of every check, which then passes with nothing looked at.)
// (What a test running now is writing there meanwhile is of the sets as they are: left.)
if(!mode)try{fs.rmSync(path.join(root,'node_modules/.vitest-cache'),{recursive:true,force:true})}catch(e){if(e.code!=='ENOTEMPTY')throw e}

// (Bundled, then run: a few seconds, where loading 800 route files one by one takes fifteen.)
const cache=fs.mkdtempSync(path.join(root,'node_modules/.routes-'));
let E;
try{
  await build({configFile:false,root,logLevel:'error',publicDir:false,build:{ssr:'tools/routes/entry.ts',outDir:cache,emptyOutDir:true,minify:false,rollupOptions:{output:{entryFileNames:'entry.mjs'}}}});
  E=await import(pathToFileURL(path.join(cache,'entry.mjs')).href);
}finally{fs.rmSync(cache,{recursive:true,force:true})}

/** Small pieces on lines of their own: readable, and a change shows as one line. */
const line=v=>JSON.stringify(v);
function pretty(set){
  const {actors,challenges,...head}=set,field=(k,v,pad)=>`${pad}${line(k)}: ${line(v)}`;
  const thing=(o,open)=>`    {${Object.entries(o).map(([k,v])=>open.includes(k)&&Array.isArray(v)?`${line(k)}: [\n${v.map(x=>`        ${line(x)}`).join(',\n')}]`:`${line(k)}: ${line(v)}`).join(',\n      ')}}`;
  return `{\n${Object.entries(head).map(([k,v])=>field(k,v,'  ')).join(',\n')},\n  "actors": [\n${actors.map(a=>`    ${line(a)}`).join(',\n')}\n  ],\n  "challenges": [\n${challenges.map(c=>thing(c,['stages'])).join(',\n')}\n  ]\n}\n`;
}

if(mode==='--export'){
  const set=E.written(rest[0]);
  if(!set){console.error(`No TypeScript route ${rest[0]}`);process.exit(1)}
  process.stdout.write(pretty(set));
}else if(mode==='--markings'){
  const words=rest.map(w=>w.toLowerCase());
  for(const m of E.markings())if(words.every(w=>line(m).toLowerCase().includes(w)))
    console.log(`${m.uses} x  ${m.like}${m.turn?`  turn ${m.turn}`:''}  stages ${m.stages.join(', ')}\n     names: ${m.names.join(' | ')||'none'}\n     ${m.says}`);
}else{
  const {shared,centres}=E.files(),want=new Map([['markings',shared],...centres].map(([k,v])=>[`${k}.json.gz`,JSON.stringify(v)])),wrong=[];
  // (By what is in them: another version of gzip packs the same file differently.)
  const has=f=>{try{return gunzipSync(fs.readFileSync(path.join(DIR,f))).toString()}catch{return null}};
  const index=`${JSON.stringify(E.index()).replaceAll('{"key"','\n{"key"')}\n`;
  if((fs.existsSync(INDEX)?fs.readFileSync(INDEX,'utf8'):'')!==index)wrong.push(INDEX);
  for(const [f,text] of want)if(has(f)!==text)wrong.push(path.join(DIR,f));
  const left=(fs.existsSync(DIR)?fs.readdirSync(DIR):[]).filter(f=>!want.has(f)).map(f=>path.join(DIR,f));
  if(mode==='--check'){
    if(wrong.length+left.length){
      console.error(`Scenario sets out of date (${wrong.length+left.length} files, ${path.relative(root,[...wrong,...left][0])} first). Run: node tools/routes/sets.mjs`);
      process.exit(1);
    }
  }else{
    fs.mkdirSync(DIR,{recursive:true});
    for(const f of wrong)fs.writeFileSync(f,f===INDEX?index:gzipSync(want.get(path.basename(f)),{level:9}));
    for(const f of left)fs.rmSync(f);
    const sizes=[...centres.keys()].map(k=>fs.statSync(path.join(DIR,`${k}.json.gz`)).size);
    console.log(`${wrong.length} written, ${left.length} removed. ${centres.size} centres, ${sizes.reduce((a,b)=>a+b,0)} bytes, largest ${Math.max(...sizes)}; markings ${fs.statSync(path.join(DIR,'markings.json.gz')).size}; index ${gzipSync(index).length} gzipped`);
  }
}
