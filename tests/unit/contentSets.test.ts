import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {examinerPhrases,phraseFile,sentences} from '../../src/audio/phrases';
import {challengesFor} from '../../tools/centres/challengeCount.mjs';
import type {ChallengeDef,DecisionRoute} from '../../src/decision/route';
import examinerClips from '../../public/voice/examiner/index.json';

/**
 * The sets the builder wrote (tools/centres/sets, content/sets): each has passed every check, says only what is recorded,
 * and no two sets of a centre ask the same thing: the same place, the same way through it, the same kind of road user.
 */
const node=(m:string)=>import(/* @vite-ignore */ m);
const {readdirSync,readFileSync}=await node('node:fs');
const ids:string[]=(readdirSync('content/sets') as string[]).filter(f=>/-\d+\.json$/.test(f)).map(f=>f.slice(0,-5));
const centre=(id:string)=>id.replace(/-\d+$/,'');
/** Two scenarios are in one place within this (metres). */
const SAME=9;
interface Asked{route:string;id:string;x:number;z:number;what:string}
const asked=(r:DecisionRoute):Asked[]=>r.challenges.filter(c=>!/^Moving off/.test(c.title)).map(c=>{
  const at=c.place[c.stages.at(-1)!.id]!.pause.at,who=(c.starts[0]&&r.actors.find(a=>a.id===c.starts[0]!.actor)?.kind)??'car';
  return {route:r.id,id:c.id,x:at.x,z:at.z,what:`${kindOf(c)}|${c.turn??'ahead'}|${who}|${side(r,c)}`};
});
const kindOf=(c:ChallengeDef)=>c.title.replace(/^Leaving the test centre: emerging/,'Emerging').replace(/\s*\(.*\)$/,'');
/** Which side its road user comes from, as the words say it: a car from the left is another question than one from the right. */
const side=(_:DecisionRoute,c:ChallengeDef)=>/from the left was close/.test(c.stages[0]!.explain)?'left':'';

describe('the sets written as data',()=>{
  it('each is ready: every check passed, and kept with it',()=>{
    for(const id of ids){
      const r=JSON.parse(readFileSync(`content/sets/results/${id}.json`,'utf8'));
      expect(r.id).toBe(id);expect(r.ready,id).toBe(true);
    }
  });
  it('each says only what the examiner has recorded',()=>{
    const files=new Set(examinerClips.files);void examinerPhrases;
    for(const r of ALL_ROUTES.filter(r=>ids.includes(r.id)))for(const c of r.challenges)for(const s of sentences(c.instruction))expect(files.has(phraseFile(s)),`${r.id} ${c.id}: ${s}`).toBe(true);
  });
  it('each has its number of scenarios, pulling up and moving off among them, and a varied mix',()=>{
    for(const r of ALL_ROUTES.filter(r=>ids.includes(r.id))){
      expect(r.challenges.length,r.id).toBe(challengesFor(r.id));
      expect(new Set(r.challenges.map(kindOf)).size,r.id).toBeGreaterThanOrEqual(6);
    }
  });
  // (A route's own scenario can be changed for another: whoever borrowed its marking would then be marked for that one.)
  it('each marking borrowed from another scenario is still of the same kind of scenario',()=>{
    const all=new Map(ALL_ROUTES.map(r=>[r.id,r]));
    for(const id of ids)for(const c of (JSON.parse(readFileSync(`content/sets/${id}.json`,'utf8')) as {challenges:Array<{id:string;title:string;turn?:string;like?:string}>}).challenges){
      if(!c.like)continue;
      const [route,name]=c.like.split('/'),from=all.get(route!)?.challenges.find(x=>x.id===name);
      expect(from&&`${kindOf(from)} ${from.turn??''}`,`${id} ${c.id}, like ${c.like}`).toBe(`${kindOf(c as ChallengeDef)} ${c.turn??''}`);
    }
  });
  it('no scenario comes twice, in one set of a centre or in two',()=>{
    for(const key of new Set(ids.map(centre))){
      const all=ALL_ROUTES.filter(r=>centre(r.id)===key).flatMap(asked);
      const same=all.flatMap((a,i)=>all.slice(i+1).filter(b=>b.what===a.what&&Math.hypot(a.x-b.x,a.z-b.z)<SAME).map(b=>`${a.route} ${a.id} and ${b.route} ${b.id}`));
      expect(same,key).toEqual([]);
    }
  });
  it('no two sets of a centre have the same title, either way round',()=>{
    for(const key of new Set(ids.map(centre))){const t=ALL_ROUTES.filter(r=>centre(r.id)===key).map(r=>r.title.replace(/^(.*: )(.*) and (.*)$/,(_,c:string,a:string,b:string)=>c+[a,b].sort().join(' and ')));expect(new Set(t).size,key).toBe(t.length)}
  });
});
