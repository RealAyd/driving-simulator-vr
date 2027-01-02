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
const {readdirSync,readFileSync}=await node('node:fs'),{gunzipSync}=await node('node:zlib');
const {NEW_PLACES,newPlaces,placeOf}=await node('../../tools/centres/sets/number.mjs') as {NEW_PLACES:number;newPlaces:(c:readonly ChallengeDef[],had:ReadonlySet<string>)=>string[];placeOf:(c:ChallengeDef)=>string};
const {onOneMap}=await node('../../tools/centres/sets/centre.mjs') as {onOneMap:(key:string,own:DecisionRoute[])=>{sets:DecisionRoute[]}};
/** A centre's sets, their places all on one map: older ones can each have a map of their own. */
const setsOf=(key:string)=>onOneMap(key,ALL_ROUTES.filter(r=>centre(r.id)===key).sort((a,b)=>+/\d+$/.exec(a.id)![0]-+/\d+$/.exec(b.id)![0])).sets;
const ids:string[]=(readdirSync('content/sets') as string[]).filter(f=>/-\d+\.json$/.test(f)).map(f=>f.slice(0,-5));
const centre=(id:string)=>id.replace(/-\d+$/,'');
/** Two scenarios are in one place within this (metres). */
const SAME=9;
/** Pairs of older sets, not the builder's, that were in the app before this was looked for at their centres: most of them the way out of the test centre. No new set is to be here. */
const OLDER=new Set(['bedford-1 leave-test-centre and bedford-2 leave-test-centre','bedford-1 brickhill-lights and bedford-2 test-centre-lights',
  'birmingham-kingstanding-1 leave-test-centre and birmingham-kingstanding-4 leave-test-centre','birmingham-kingstanding-2 leave-test-centre and birmingham-kingstanding-3 leave-test-centre',
  // (Aberdeen Cove and Pontefract had no set of the builder's until now, so their first two were not looked at.)
  'aberdeen-south-cove-1 wellington-roundabout and aberdeen-south-cove-2 leave-test-centre','aberdeen-south-cove-1 wellington-emerge and aberdeen-south-cove-2 wellington-emerge','pontefract-1 leave-test-centre and pontefract-2 leave-test-centre']);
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
  it('each has its number of scenarios, and a varied mix',()=>{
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
      const all=setsOf(key).flatMap(asked);
      const same=all.flatMap((a,i)=>all.slice(i+1).filter(b=>b.what===a.what&&Math.hypot(a.x-b.x,a.z-b.z)<SAME).map(b=>`${a.route} ${a.id} and ${b.route} ${b.id}`));
      expect(same.filter(s=>!OLDER.has(s)),key).toEqual([]);
    }
  });
  it('each brings at least three places that no earlier set of its centre has',()=>{
    for(const key of new Set(ids.map(centre))){
      const had=new Set<string>();
      for(const r of setsOf(key)){
        if(ids.includes(r.id))expect(newPlaces(r.challenges,had).length,r.id).toBeGreaterThanOrEqual(NEW_PLACES);
        for(const c of r.challenges)had.add(placeOf(c));
      }
    }
  });
  it('sets on maps of their own are compared where they are on the earth',()=>{
    for(const key of ['isleworth-fleming-way','pembroke-dock','salisbury']){
      const own=ALL_ROUTES.filter(r=>centre(r.id)===key),sets=setsOf(key);
      expect(new Set(own.map(r=>r.scene)).size,key).toBeGreaterThan(1);
      const {location}=JSON.parse(gunzipSync(readFileSync(`public/scenes/${sets[0]!.scene}.json.gz`)).toString()) as {location:{roads:Array<{centreline:Array<{x:number;z:number}>}>}};
      const toRoad=(p:{x:number;z:number})=>Math.min(...location.roads.flatMap(r=>r.centreline.slice(1).map((b,i)=>{const a=r.centreline[i]!,l=(b.x-a.x)**2+(b.z-a.z)**2||1,t=Math.max(0,Math.min(1,((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/l));return Math.hypot(a.x+t*(b.x-a.x)-p.x,a.z+t*(b.z-a.z)-p.z)})));
      for(const r of sets.slice(1))for(const q of asked(r))expect(toRoad(q),`${r.id} ${q.id}`).toBeLessThan(12);
    }
  });
  it('a junction that is on two maps of a centre is one place, so a scenario there in both sets is found',()=>{
    const key='salisbury',[one,two]=ALL_ROUTES.filter(r=>centre(r.id)===key) as [DecisionRoute,DecisionRoute];
    const junctions=(r:DecisionRoute)=>(JSON.parse(gunzipSync(readFileSync(`public/scenes/${r.scene}.json.gz`)).toString()) as {location:{roads:Array<{id:string;centreline:Array<{x:number;z:number}>}>}}).location.roads.map(q=>({id:q.id,at:q.centreline[0]!}));
    const there=junctions(two),both=junctions(one).flatMap(a=>there.filter(b=>b.id===a.id).map(b=>({a:a.at,b:b.at})));
    expect(both.length).toBeGreaterThan(20);
    const moved=onOneMap(key,[one,{...two,through:both.map(q=>q.b)}]).sets[1]!.through,near=both.filter(({a},i)=>Math.hypot(moved[i]!.x-a.x,moved[i]!.z-a.z)<SAME).length;
    // (A road cut off at the edge of one of the maps begins elsewhere there.)
    expect(near/both.length).toBeGreaterThan(.8);
  });
  it('no two sets of a centre have the same title, either way round',()=>{
    for(const key of new Set(ids.map(centre))){const t=ALL_ROUTES.filter(r=>centre(r.id)===key).map(r=>r.title.replace(/^(.*: )(.*) and (.*)$/,(_,c:string,a:string,b:string)=>c+[a,b].sort().join(' and ')));expect(new Set(t).size,key).toBe(t.length)}
  });
});
