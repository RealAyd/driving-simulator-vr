// What the builder has given up at a centre, kept through a restart: scenarios that failed, corners the car cannot take, ways round
// that do not finish. A scenario that fails with everyday traffic (most of an hour's driving) is given up the first time, and has its
// second try only once nothing else is left; one that fails on the map (seconds) at the second.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {TRAFFIC} from './judge.mjs';

/** The map and the code it was given up by: the app's own (its roads, routes and traffic) and these tools. */
export const ofCode=scene=>createHash('sha256').update(fs.readFileSync(`public/scenes/${scene}.json.gz`)).update(execFileSync('git',['rev-parse','HEAD:src','HEAD:tools/centres'])).digest('hex').slice(0,16);

/** `failed`: how often each scenario has; `banned`: those not to use. Both are filled from `file` (null: nothing kept) where it is by the same `by`. */
export function memory(file,by,{failed,banned}){
  const old=file&&fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):null,was=old?.by===by?old:{failed:[],once:[],corners:[],rough:[],ways:[]};
  const once=new Set(was.once),G={corners:new Set(was.corners),rough:[...was.rough],ways:new Set(was.ways),
    size:was.failed.length+was.corners.length+was.rough.length+was.ways.length,
    /** A scenario failed: in a drive of `how`, or before any (null). */
    fail(key,how){
      const n=(failed.get(key)??0)+1;failed.set(key,n);
      if(n>=2){banned.add(key);once.delete(key)}else if(TRAFFIC.includes(how)){banned.add(key);once.add(key)}
    },
    /** Those that have failed once, with traffic, are free again: how many. */
    second(){const n=once.size;for(const k of once)banned.delete(k);once.clear();return n},
    keep(){if(!file)return;fs.writeFileSync(`${file}.new`,JSON.stringify({by,failed:[...failed],once:[...once],corners:[...G.corners],rough:G.rough,ways:[...G.ways]}));fs.renameSync(`${file}.new`,file)}};
  for(const [k,n] of was.failed){failed.set(k,n);if(n>=2||once.has(k))banned.add(k)}
  return G;
}
