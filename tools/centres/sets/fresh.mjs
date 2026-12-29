// What each set of a centre brings that the sets before it have not: places (number.mjs: three at least, or it is not offered), and how much of its way is on
// roads they drive in the same direction.
//
//   node tools/centres/sets/fresh.mjs <centres> [--dir content/sets,content/sets/unchecked]      the sets in these folders, and the app's
//
// A line a set, in the order of their numbers; TOO LITTLE NEW where it has fewer. Exit 1: one has.
import fs from 'node:fs';
import {setEngine} from './engine.mjs';
import {judgeKit} from './judge.mjs';
import {loadCentre} from './centre.mjs';
import {NEW_PLACES,newPlaces,num,placeOf} from './number.mjs';

const args=process.argv.slice(2),i=args.indexOf('--dir'),DIRS=(i<0?'content/sets,content/sets/unchecked':args.splice(i,2)[1]).split(',');
if(!args.length){console.log('node tools/centres/sets/fresh.mjs <centres> [--dir <folders>]');process.exit(2)}
const E=await setEngine(),K=await judgeKit(E);let few=0;
for(const key of args){
  const C=await loadCentre(E,key,true),own=new Map(C.sets.map(r=>[r.id,r])),had=new Set(),driven=new Set();
  for(const dir of DIRS)for(const f of fs.existsSync(dir)?fs.readdirSync(dir):[])if(new RegExp(`^${key}-\\d+\\.json$`).test(f)&&!own.has(f.slice(0,-5)))own.set(f.slice(0,-5),K.route(JSON.parse(fs.readFileSync(`${dir}/${f}`,'utf8'))));
  for(const r of [...own.values()].sort((a,b)=>num(a.id)-num(b.id))){
    const from=C.net.locate(r.start.x,r.start.z,r.start.headingDeg*Math.PI/180),legs=(from&&C.net.planThrough(from,r.through,20,12000))?.legs??[],long=l=>Math.abs(l.to-l.from),all=legs.reduce((s,l)=>s+long(l),0);
    const fresh=newPlaces(r.challenges,had),same=legs.reduce((s,l)=>s+(driven.has(`${l.road.id}|${l.dir}`)?long(l):0),0),bad=had.size&&fresh.length<NEW_PLACES;
    if(bad)few++;
    console.log(`${r.id}: ${fresh.length} new of ${new Set(r.challenges.map(placeOf)).size}, ${all?`${Math.round(100*same/all)}% of its way on roads driven before`:'its way not on this map'}${bad?'  TOO LITTLE NEW':''}`);
    for(const c of r.challenges)had.add(placeOf(c));for(const l of legs)driven.add(`${l.road.id}|${l.dir}`);
  }
}
await E.vite.close();process.exit(few?1:0);
