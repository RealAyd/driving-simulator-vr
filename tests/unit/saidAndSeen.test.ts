import {describe,expect,it} from 'vitest';
import {onOwnSide} from '../../src/actors/ownWays';
import {parseLocation} from '../../src/contracts';
import {actorDefs} from '../../src/decision/actors';
import {onFoot,withStepsOff} from '../../src/decision/onFootAt';
import {NOT_YET_IN_ROAD,OUT_IN_ROAD} from '../../src/decision/onFoot';
import {ALL_ROUTES} from '../../src/decision/routes';
import {surfaceAt} from '../../src/world/roadGeometry';
import {prepareRoundabouts} from '../../src/world/roundabouts';

const node=(m:string)=>import(/* @vite-ignore */ m);
const stages=ALL_ROUTES.flatMap(r=>r.challenges.flatMap(c=>c.stages.map(st=>({id:`${r.id}/${c.id}/${st.id}`,said:[st.explain,c.place[st.id]!.state,...st.rules.flatMap(x=>[x.fault.title,x.fault.message])],explain:st.explain}))));

/** What a question says is what its picture shows (tools/looks). */
describe('the words and the picture',()=>{
  it('someone out in the road or not yet at it is not "stepping off the kerb"',()=>{
    for(const s of stages){
      if(OUT_IN_ROAD.has(s.id))for(const t of s.said)expect(t,s.id).not.toMatch(/stepping (off|on to|out|into)/i);
      if(NOT_YET_IN_ROAD.has(s.id))for(const t of s.said)expect(t,s.id).not.toMatch(/stepping (off|on to|out|into)|stepped|(pedestrian|someone) was (crossing|on the (zebra|crossing))/i);
    }
    const ids=new Set(stages.map(s=>s.id));
    for(const id of [...OUT_IN_ROAD,...NOT_YET_IN_ROAD])expect(ids.has(id),`${id}: node tools/centres/on_foot.mjs`).toBe(true);
  });

  it('where they are is as the map has it (src/decision/onFoot.ts: node tools/centres/on_foot.mjs)',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    for(const id of ['belfast-1','goodmayes-london-1','guildford-1','lanark-1','brentwood-3']){
      const r=ALL_ROUTES.find(x=>x.id===id)!,place=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${r.scene}.json.gz`)).toString()).location);
      prepareRoundabouts(place);
      const found=onFoot(place,withStepsOff(place,r)),of=(set:ReadonlySet<string>)=>[...set].filter(x=>x.startsWith(`${id}/`)).sort();
      expect(found.filter(f=>f.is==='still'),`${id}: still in the road as the answer is to go`).toEqual([]);
      expect(found.filter(f=>f.is==='out').map(f=>f.id).sort(),id).toEqual(of(OUT_IN_ROAD));
      expect(found.filter(f=>f.is==='yet').map(f=>f.id).sort(),id).toEqual(of(NOT_YET_IN_ROAD));
    }
  },30000);

  it('someone crossing sets off from the pavement or a refuge, not from the road (every route: node tools/centres/crossing_way.mjs all)',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    for(const [id,who] of [['brentwood-2','tc-pedestrian'],['belfast-1','stockmans-pedestrian'],['cardigan-1','north-crossing-pedestrian'],['tottenham-2','a10-pedestrian']] as const){
      const r=ALL_ROUTES.find(x=>x.id===id)!,place=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${r.scene}.json.gz`)).toString()).location);
      prepareRoundabouts(place);
      const from=withStepsOff(place,r).actors.find(a=>a.id===who)!.path[0]!;
      expect(['pavement','island'],id).toContain(surfaceAt(place,from.x,from.z)?.kind);
    }
  },30000);

  it('no answer tells of moving over for a right turn: the step is not asked',()=>{
    for(const s of stages)expect(s.explain,s.id).not.toMatch(/left of the middle|to the right of your lane|move over/i);
  });

  it('a grey road user is painted a grey that reads as grey in daylight, not silver or white',()=>{
    for(const r of ALL_ROUTES)for(const a of actorDefs(r))if(/^grey /.test(a.name))expect(parseInt(a.colour.slice(1,3),16),`${r.id} ${a.id}`).toBeLessThan(0x70);
  });

  it('a cyclist passing a car at the kerb stays within half a metre of the middle of the road, and is moved nowhere else',()=>{
    const l=parseLocation({schemaVersion:1,id:'s',name:'S',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
      roads:[{id:'street',name:'Street',centreline:[{x:-100,z:0},{x:100,z:0}],lanes:{count:2,width:2.75},pavementWidth:2}],spawn:{position:{x:-80,z:-1.4},headingDeg:90,roadId:'street'}});
    // (Eastwards: the left is z < 0.)
    const path=[-60,-40,-20,-10,0,10,30].map((x,i)=>({x,z:[-2,-2,-1,1.6,1.6,-.5,-2][i]!}));
    const own=onOwnSide(l,path);
    for(const p of own)expect(p.z).toBeLessThanOrEqual(.5+1e-6);
    expect(own.filter((p,i)=>p.z!==path[i]!.z)).toHaveLength(2);
  });
});
