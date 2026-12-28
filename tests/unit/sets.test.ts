import {describe,expect,it} from 'vitest';
import {DECISION_ROUTES,HELD_ROUTES,RULED_ROUTES,setStatus} from '../../src/decision/routes';
import {withStillCrossing} from '../../src/decision/stillCrossing';
import {ROUTE_CENTRE} from '../../src/decision/routeCentres';
import {withOwnerRules} from '../../src/decision/ownerRules';
import type {DecisionRoute} from '../../src/decision/route';
import {ALL_SETS,findSet,listedCentres,listedSets,SETS,SET_IDS,setCentre} from '../../src/decision/sets';
import {buildFiles,fromWritten,readBuilt,toTenths,writeSet,type WrittenSet} from '../../src/decision/sets/build';
import type {CentreFile,SharedFile} from '../../src/decision/sets/form';
import {SetLoader} from '../../src/decision/sets/load';
import {buildArea} from '../../src/generator/area';
import indexJson from '../../src/decision/sets/index.json';

// (Node's modules without their types: the app's tsconfig has none.)
const node=(m:string)=>import(/* @vite-ignore */ m);
const {readFileSync,readdirSync,statSync}=await node('node:fs'),{gunzipSync,gzipSync}=await node('node:zlib');
const DIR='public/routes/';
/** The app's own way to the files, with a count of what was asked for and `fail` first answers refused. */
const server=(fail:Record<string,number>={},change:(name:string,init:RequestInit|undefined,body:Uint8Array)=>Uint8Array=(_,__,b)=>b)=>{
  const asked:string[]=[];
  const fetcher=(async(url:string,init?:RequestInit)=>{
    const name=/^routes\/([a-z0-9-]+)\.json\.gz/.exec(url)![1]!;asked.push(name);
    if((fail[name]??0)>0){fail[name]!--;return new Response('',{status:503})}
    return new Response(change(name,init,readFileSync(`${DIR}${name}.json.gz`)) as unknown as BodyInit);
  }) as unknown as typeof fetch;
  return {asked,loader:new SetLoader(fetcher,1)};
};

/** Deep-equal, but for positions (x and z together): within 0.05 m. */
function differences(a:unknown,b:unknown,at='',out:string[]=[]):string[]{
  const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object';
  if(!object(a)||!object(b)||Array.isArray(a)!==Array.isArray(b)){if(!Object.is(a,b))out.push(`${at}: ${String(a)} / ${String(b)}`);return out}
  const keys=Object.keys(a),position=typeof a['x']==='number'&&typeof a['z']==='number';
  if(keys.length!==Object.keys(b).length||!keys.every(k=>Object.hasOwn(b,k)))out.push(`${at}: has ${keys} / ${Object.keys(b)}`);
  for(const k of keys){
    if(position&&(k==='x'||k==='z')&&typeof b[k]==='number'){if(Math.abs((a[k] as number)-b[k])>.05+1e-9)out.push(`${at}.${k}: ${a[k]} / ${b[k]}`)}
    else differences(a[k],b[k],`${at}.${k}`,out);
  }
  return out;
}

describe('scenario sets as data',()=>{
  it('every TypeScript route comes back from the files the app fetches just as it was written, positions within 0.05 m',async()=>{
    const {loader,asked}=server();
    // (Every set that is not held as data.)
    const held=new Set((readdirSync('content/sets') as string[]).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)));
    expect(RULED_ROUTES.map(r=>r.id).sort()).toEqual(ALL_SETS.map(s=>s.id).filter(id=>!held.has(id)).sort());expect(RULED_ROUTES.length).toBeGreaterThan(300);
    for(const r of RULED_ROUTES.map(withStillCrossing)){
      const entry=ALL_SETS.find(s=>s.id===r.id)!;
      expect(differences(r,await loader.route(entry)),r.id).toEqual([]);
    }
    // (Each file once, whatever is opened.)
    expect(asked.length).toBe(new Set(asked).size);
  });
  it('a difference is seen (the comparison above compares)',()=>{
    const r=RULED_ROUTES[0]!,c=r.challenges[0]!;
    const far:DecisionRoute={...r,start:{...r.start,x:r.start.x+.06}},turned:DecisionRoute={...r,start:{...r.start,headingDeg:r.start.headingDeg+.01}};
    const worded:DecisionRoute={...r,challenges:[{...c,stages:c.stages.map(s=>({...s,explain:`${s.explain} `}))},...r.challenges.slice(1)]};
    for(const other of [far,turned,worded])expect(differences(r,other).length).toBeGreaterThan(0);
  });
  it('is small: under 8 kB a set, under 60 kB for ten, the index under 100 kB for 3,000',()=>{
    const files=(readdirSync(DIR) as string[]).filter(f=>f!=='markings.json.gz');
    expect(files.length).toBe(new Set(ALL_SETS.map(s=>s.key)).size);
    for(const f of files){
      const sets=ALL_SETS.filter(s=>`${s.key}.json.gz`===f).length,size=statSync(DIR+f).size;
      expect(size,f).toBeLessThan(Math.min(sets*8000,60000));
    }
    expect(statSync(`${DIR}markings.json.gz`).size).toBeLessThan(60000);
    expect(gzipSync(JSON.stringify(indexJson)).length/ALL_SETS.length*3000).toBeLessThan(100000);
  });
});

describe('fetching a set',()=>{
  const lanark=findSet('lanark-1')!;
  it('asks once more for a file that fails, then gives up; the next opening starts afresh',async()=>{
    const once=server({lanark:1,markings:1});
    expect((await once.loader.route(lanark)).id).toBe('lanark-1');
    expect(once.asked.sort()).toEqual(['lanark','lanark','markings','markings']);
    const down=server({lanark:2});
    await expect(down.loader.route(lanark)).rejects.toThrow('lanark');
    expect((await down.loader.route(lanark)).id).toBe('lanark-1');
  });
  it('asks for the shared markings afresh when the browser kept old ones',async()=>{
    const old=gzipSync(JSON.stringify({version:1,faults:[],rules:[],sequences:[],stages:[],markings:{}}));
    const {loader,asked}=server({},(name,init,body)=>name==='markings'&&init?.cache!=='reload'?old:body);
    expect(differences(RULED_ROUTES.find(r=>r.id==='lanark-1'),await loader.route(lanark))).toEqual([]);
    expect(asked.filter(n=>n==='markings')).toHaveLength(2);
  });
  it('gives every route on a scene, and the scene does not wait for the set nor the set for the scene',async()=>{
    const brentwood=(await server().loader.onScene('brentwood-routes')).map(r=>r.id);
    expect(brentwood.slice(0,2)).toEqual(['brentwood-1','brentwood-2']);
    expect(brentwood).toEqual(DECISION_ROUTES.filter(r=>r.scene==='brentwood-routes').map(r=>r.id));
    expect(await server().loader.onScene('nowhere')).toEqual([]);
    const order:string[]=[];
    const stage=new Promise<{actors:unknown[]}>((_,no)=>setTimeout(()=>{order.push('set');no(new Error('no set'))},5));
    const fetcher=(async()=>{order.push('scene');return new Response(readFileSync('public/scenes/lanark-route-1.json.gz'))}) as unknown as typeof fetch;
    await expect(buildArea({label:'',lat:0,lon:0,scene:'lanark-route-1',stage},()=>{},fetcher)).rejects.toThrow('no set');
    expect(order).toEqual(['scene','set']);
  });
});

describe('the index',()=>{
  it('has every set a learner can open, in order, with its title, scene and centre',()=>{
    expect(SET_IDS).toEqual(DECISION_ROUTES.map(r=>r.id));
    for(const r of DECISION_ROUTES)expect(findSet(r.id),r.id).toMatchObject({title:r.title,scene:r.scene,centre:ROUTE_CENTRE[r.id.replace(/-\d+$/,'')],status:setStatus(r.id)??'offered'});
    for(const id of HELD_ROUTES){expect(findSet(id)).toBeUndefined();expect(ALL_SETS.some(s=>s.id===id)).toBe(true)}
    expect(findSet('nowhere-1')).toBeUndefined();expect(setCentre('nowhere-1')).toBeNull();
  });
  it('lists the sets on offer by test centre, A to Z, and by number',()=>{
    const listed=listedSets(),ids=listed.map(s=>s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(SETS.filter(s=>!ids.includes(s.id)).every(s=>s.status==='unlisted'||s.status==='retired')).toBe(true);
    const centres=listedCentres(),names=centres.map(c=>c.name);
    expect(names.slice(0,3)).toEqual(['Aberdeen North','Aberdeen South (Cove)','Abergavenny']);
    expect(names).toEqual([...new Set(names)].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})));
    for(const {name,sets} of centres){
      expect(sets.map(s=>s.name),name).toEqual(sets.map(s=>`${name} route ${s.number}`));
      expect(sets.map(s=>s.number),name).toEqual(sets.map(s=>s.number).sort((a,b)=>a-b));
    }
    expect(listed.find(s=>s.id==='birmingham-kingstanding-3')).toMatchObject({name:'Birmingham (Kingstanding) route 3',colour:'#a78bfa'});
  });
});

describe('a set written as data',()=>{
  const find=(id:string)=>RULED_ROUTES.find(r=>r.id===id);
  const from=find('worksop-1')!,challenge=from.challenges[0]!;
  const set=(more:Partial<WrittenSet['challenges'][number]>):WrittenSet=>({...writeSet(from,()=>({})),id:'worksop-9',challenges:[{...writeSet({...from,challenges:[challenge]},()=>({})).challenges[0]!,...more}]});
  it('takes another\'s marking with its own names, and is built and read back the same',()=>{
    const r=fromWritten(set({like:'worksop-1/leave-test-centre',names:{'Coach Road':'High Street','white car':'red car'}}),find);
    const words=JSON.stringify(r.challenges[0]!.stages);
    expect(words).toContain('High Street');expect(words).toContain('red car');expect(words).not.toMatch(/Coach Road|white car/);
    const {shared,centres}=buildFiles([r]);
    const again=<T>(v:T):T=>JSON.parse(JSON.stringify(v)) as T;
    expect(readBuilt(again(centres.get('worksop') as CentreFile).sets[0]!,centres.get('worksop')!.own,again(shared) as SharedFile)).toEqual(r);
  });
  it('gets the owner\'s rules once when its stages are written in full',()=>{
    const plain=RULED_ROUTES.find(r=>r.challenges.some(c=>/-move-off$/.test(c.id)))!,c=plain.challenges.find(x=>/-move-off$/.test(x.id))!;
    const one={...plain,challenges:[c]},written={...writeSet(one,x=>({stages:x.stages})),challenges:writeSet(one,x=>({stages:x.stages})).challenges};
    expect(fromWritten(written,find)).toEqual(toTenths(withOwnerRules(one)));
  });
  it('says what is wrong with it',()=>{
    const wrong=(more:Parameters<typeof set>[0])=>()=>fromWritten(set(more),find),like='worksop-1/leave-test-centre';
    expect(wrong({})).toThrow('"like" or "stages"');
    expect(wrong({like:'worksop-1/nothing'})).toThrow('no challenge');
    expect(wrong({like,names:{'Nowhere Lane':'High Street'}})).toThrow('does not say "Nowhere Lane"');
    expect(wrong({like,turn:'left'})).toThrow('turns left');
    expect(wrong({like,place:{}})).toThrow('its places');
    expect(wrong({like,starts:[['nobody',0,0,0]]})).toThrow('no road user nobody');
  });
});
