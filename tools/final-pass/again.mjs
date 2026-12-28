// After a mend: the sets to drive again, those whose drive the change can alter, as the line for .github/final-pass.txt.
//   node tools/final-pass/again.mjs <commit checked> <commit with the mend> [<drives of the pass>]      (from the repo's root, the mend checked out)
// A change to a set's own data, or a line of a table that begins with a set or a scene, alters that set. A change to anything else a
// drive is made of can alter any: `routes all`. With the drives of the pass, the sets that had something wrong are in the list too.
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {drivesIn,wrong} from './lines.mjs';

const git=(...a)=>execFileSync('git',a,{maxBuffer:1<<30});
/** Everything the drive's test is made of: what it imports, and what that imports. */
function madeOf(first){
  const seen=new Set();
  (function go(f){
    if(seen.has(f))return;
    seen.add(f);
    if(!/\.(ts|mjs)$/.test(f))return;
    for(const m of readFileSync(f,'utf8').matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)){
      const b=join(dirname(f),m[1]),c=[b,`${b}.ts`,`${b}.mjs`,`${b}/index.ts`].find(x=>existsSync(x)&&statSync(x).isFile());
      if(c)go(c);
    }
  })(first);
  return seen;
}
/** Every set as the app gets it at a version, its markings filled in: id to text. */
function setsAt(commit,files){
  const read=f=>{try{return JSON.parse(gunzipSync(git('show',`${commit}:${f}`)).toString())}catch{return null}},shared=read('public/routes/markings.json.gz'),out=new Map();
  // (Its parts are numbers, places in the lists of its own file, and those move when a marking is added: written out.)
  const whole=(book,key)=>book?.markings?.[key]?.map(n=>{const {buttons,neutral,accepted,rules,...rest}=book.stages[n],q=i=>book.sequences[i];return {...rest,buttons:q(buttons),neutral:q(neutral),accepted:accepted.map(q),rules:rules.map(r=>({...book.rules[r],fault:book.faults[book.rules[r].fault]}))}});
  for(const f of files){
    const file=read(f);
    for(const s of file?.sets??[])out.set(s.id,JSON.stringify([s,s.challenges.map(c=>whole(file.own,c.marking[0])??whole(shared,c.marking[0]))]));
  }
  return out;
}
export function toDrive(from,to){
  const files=git('diff','--name-only',from,to).toString().split('\n').filter(Boolean),index=JSON.parse(readFileSync('src/decision/sets/index.json','utf8')),sceneOf=new Map();
  for(const c of index.centres)for(const [n,,,,scene] of c.sets)sceneOf.set(`${c.key}-${n}`,scene||`${c.key}-route-${n}`);
  const ids=new Set(),all=[],on=scene=>{for(const [id,s] of sceneOf)if(s===scene)ids.add(id)},scenes=new Set(sceneOf.values());
  // (Markings two centres share: any centre can have changed.)
  const packs=files.includes('public/routes/markings.json.gz')?git('ls-tree','-r','--name-only',to,'public/routes').toString().split('\n').filter(Boolean):files.filter(f=>f.startsWith('public/routes/'));
  const was=setsAt(from,packs),now=setsAt(to,packs);
  for(const [id,s] of now)if(was.get(id)!==s)ids.add(id);
  const parts=madeOf('tests/unit/decisionDrive.centre.test.ts');
  for(const f of files){
    const scene=/^public\/scenes\/(.+)\.json\.gz$/.exec(f)?.[1];
    if(scene){on(scene);continue}
    if(!parts.has(f)||/^src\/decision\/(routes\/|sets\/index\.json)/.test(f))continue;
    // (Lines that are only comment or empty change nothing.)
    const lines=git('diff','-U0',from,to,'--',f).toString().split('\n').filter(l=>/^[-+](?![-+])/.test(l)).map(l=>l.slice(1).trim()).filter(l=>l&&!/^(\/\/|\/?\*)/.test(l));
    const own=lines.map(l=>/^[[{(]*['"]([a-z][a-z0-9-]*)(?:\/[^'"]*)?['"]/.exec(l)?.[1]);
    if(own.every(n=>sceneOf.has(n)||scenes.has(n)))for(const n of own)if(sceneOf.has(n))ids.add(n);else on(n);
    else if(lines.length)all.push(f);
  }
  return {ids:[...ids].sort(),all};
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
  const [,,from,to,drives]=process.argv;
  if(!from||!to){console.error('again.mjs <commit checked> <commit with the mend> [<drives of the pass>]');process.exit(2)}
  const {ids,all}=toDrive(from,to),bad=[...new Set(drivesIn(drives).filter(d=>wrong(d).length).map(d=>d.id))];
  if(all.length)console.log(`# any drive can change: ${all.join(', ')}\nroutes all\n# to go first, their own data changed: ${ids.join(',')}`);
  else if(!ids.length&&!bad.length)console.log('# no drive can change');
  else console.log(`# changed ${ids.length}, had something wrong ${bad.length}\nroutes ${[...new Set([...ids,...bad])].sort().join(',')}`);
}
