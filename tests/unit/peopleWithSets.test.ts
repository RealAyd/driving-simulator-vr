import {describe,expect,it} from 'vitest';
import {PassingVehicle} from '../../src/actors/passingVehicle';
import {stepsOut} from '../../src/actors/stepOut';
import {parseScenario,type PassingVehicleActorDef} from '../../src/contracts';
import {actorDefs} from '../../src/decision/actors';
import {ALL_ROUTES} from '../../src/decision/routes';
import {withPassedTraffic} from '../../src/decision/passing';
import {decisionPath} from '../../src/decision/plan';
import {asked} from '../../src/decision/plainGreen';
import type {DecisionRoute} from '../../src/decision/route';
import {fromWritten,writeSet,type WrittenSet} from '../../src/decision/sets/build';
import {withStops} from '../../src/decision/stopLines';
import {surfaceAt} from '../../src/world/roadGeometry';
import {ground} from '../../src/world/peopleWith/way';
import {GOES,THINGS,type Thing} from '../../src/world/peopleWith/things';
import {drive,loadScene,misplaced} from './decisionDrive';

/** One field in a scenario's data gives whoever is on foot in it a pram, a dog, a wheelchair or a cane (src/world/peopleWith/README.md). */
const env=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
const having=(route:DecisionRoute,thing:Thing):DecisionRoute=>({...route,actors:route.actors.map(a=>a.kind==='pedestrian'?{...a,with:thing}:a)});
const onFoot=(route:DecisionRoute)=>route.challenges.flatMap((c,i)=>c.stages.some(s=>route.actors.find(a=>a.id===c.place[s.id]?.when?.actor)?.kind==='pedestrian')?[i]:[]);

describe('`with` in a set',()=>{
  const route=ALL_ROUTES.find(r=>r.actors.some(a=>a.kind==='pedestrian'))!;
  it('is read from the file, and carried to the road user the app drives',()=>{
    const set=JSON.parse(JSON.stringify(writeSet(route,c=>({stages:c.stages})))) as WrittenSet&{actors:Array<{id:string;kind?:string;with?:Thing}>};
    const who=set.actors.find(a=>a.kind==='pedestrian')!;who.with='pram';
    const read=fromWritten(set,()=>undefined);
    expect(read.actors.find(a=>a.id===who.id)!.with).toBe('pram');
    expect((actorDefs(read).find(a=>a.id===who.id) as {with?:Thing}).with).toBe('pram');
    // (And a scenario file may have it; and nothing else in its place.)
    const scenario=(thing:string)=>parseScenario({schemaVersion:1,id:'x',locationId:'x',title:'x',briefing:'x',rubricId:'none',actors:[{id:'p',kind:'passing-vehicle',body:'pedestrian',path:[{x:0,z:0},{x:9,z:0}],speed:1.2,colour:'#112233',with:thing}],end:{timeLimitSeconds:60}});
    expect(()=>scenario('trolley')).toThrow(/with/);
  });
  it.each(THINGS.map(t=>[t]))('a %s: at its own pace, and never out over the kerb while they wait there',async thing=>{
    const {place,keepClear}=await loadScene(route),r=withStops(place,having(route,thing),decisionPath(place,route,keepClear));
    for(const a of r.actors)if(a.kind==='pedestrian')expect(a.speed).toBe(GOES[thing].speed);
    let waited=0;
    for(const def of actorDefs(r) as PassingVehicleActorDef[]){
      if(def.body!=='pedestrian')continue;
      const p=new PassingVehicle({...def,delaySeconds:0});p.stepsOut=stepsOut(place,def.path);p.looks=()=>false;p.shownWaiting=true;
      if(!p.stepsOut.length)continue;
      for(let i=0;i<60*40;i++)p.fixedUpdate(1/60);
      expect(p.atKerb,def.id).toBe(true);waited++;
      const at=p.pose.position,next=p.stepsOut[0]!.line,h=Math.atan2(next.at(-1)!.x-next[0]!.x,-(next.at(-1)!.z-next[0]!.z));
      for(const g of ground({id:p.id,with:thing},{x:at.x,z:at.z,heading:h,walking:false}))expect(surfaceAt(place,g.x,g.z)?.kind,`${def.id}'s ${thing}`).not.toBe('carriageway');
    }
    expect(waited).toBeGreaterThan(0);
  },60_000);
});

/** Each question about somebody on foot still comes as it is depicted: `WITH=<route ids> npx vitest run tests/unit/peopleWithSets.test.ts` for others. */
const ROUTES=(env.WITH?env.WITH.split(','):['pontefract-1']).map(id=>ALL_ROUTES.find(r=>r.id===id)!);
describe('a scenario with somebody who has something with them',()=>{
  for(const authored of ROUTES)it.each((env.THING?[env.THING as Thing]:THINGS).map(t=>[t]))(`${authored.id} with a %s: every question about them comes as depicted`,async thing=>{
    const {place,keepClear}=await loadScene(authored),path=decisionPath(place,authored,keepClear),route=withPassedTraffic(withStops(place,having(authored,thing),path),()=>1,path),wrong:string[]=[];
    for(const i of onFoot(route)){
      const c=route.challenges[i]!,r=await drive({},i,0,undefined,route);
      if(!r.result||r.pauses.length!==asked(c).length)wrong.push(`${c.id}: ${r.pauses.length} of ${asked(c).length} pauses`);
      for(const p of r.pauses)if(p.at.place.when&&!p.at.challenge.passed){const out=misplaced(p);if(out)wrong.push(out)}
    }
    expect(wrong).toEqual([]);
  },600_000);
});
