import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {finishPlace} from '../../src/decision/finishPlace';
import {linesOf} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {roadLines} from '../../src/decision/stopLines';
import {junctionMouths} from '../../src/world/junctionControls';
import {filledSlivers,kerbCorners,taperedKerbs} from '../../src/world/kerbCorners';
import {roadsChanged,surfaceAt} from '../../src/world/roadGeometry';
import {layoutRoundabouts} from '../../src/world/roundaboutLayout';
import {drivingView} from '../../src/world/roundabouts';
import {Sea} from '../../src/world/sea';
import {levelStrips,trafficIslands} from '../../src/world/trafficIslands';

/** Everything that is worked out from a place and kept. Whatever is kept next goes in here. */
function everything(l:Location):string{
  const ids=(k:string,v:unknown)=>v instanceof Set?[...v]:(k==='road'||k==='main'||k==='main2'||k==='wide')&&v&&typeof v==='object'?(v as {id:string}).id:v;
  const xs=l.roads.flatMap(r=>r.centreline.map(p=>p.x)),zs=l.roads.flatMap(r=>r.centreline.map(p=>p.z)),view=drivingView(l),ground:string[]=[];
  const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  for(let i=0;i<=120;i++)for(let j=0;j<=120;j++){const s=surfaceAt(l,x0+(x1-x0)*i/120,z0+(z1-z0)*j/120);ground.push(s?`${s.kind} ${s.roadId}`:'')}
  const {islands,splitters,bollards}=layoutRoundabouts(l);
  return JSON.stringify([kerbCorners(l),filledSlivers(l),taperedKerbs(l),trafficIslands(l),levelStrips(l),junctionMouths(l),roadLines(l),l.roads.map(q=>[linesOf(l)(q,1),linesOf(l)(q,-1)]),
    islands.map(i=>i.outline),splitters,bollards,view.roads.map(r=>r.id),view.junctions.map(j=>[j.id,j.entries]),ground],ids);
}

const node=(m:string)=>import(/* @vite-ignore */ m);
async function read(file:string){const {gunzipSync}=await node('node:zlib'),{readFileSync,existsSync}=await node('node:fs');return existsSync(file)?JSON.parse(gunzipSync(readFileSync(file)).toString()):null}
/** A place finished as the app does, with everything asked of it after each step (`early`) or not. */
async function finished(at:string,early:boolean):Promise<Location>{
  const [dir,name]=at.split('/') as [string,string],l=parseLocation((await read(`public/${at}.json.gz`)).location),scene=dir==='scenes'?name:undefined,sea=await read(`public/sea/${name}.json.gz`);
  if(early)everything(l);
  finishPlace(l,{scene,routes:scene?ALL_ROUTES.filter(r=>r.scene===scene):[],sea:sea&&new Sea(sea),...(early?{after:()=>{everything(l)}}:{})});
  return l;
}

/** `PLACES=all|<places> [PART=0/4] npx vitest run tests/unit/finishPlace.test.ts`: those, in place of these few. */
const env=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env??{},[part,of]=(env['PART']??'0/1').split('/').map(Number) as [number,number];
const FEW=['scenes/erith-london-route-1','scenes/lanark-route-1','scenes/newport-gwent-route-1','centres/lanark','centres/aberdeen-north','centres/newton-abbot'];
async function places():Promise<string[]>{
  if(!env['PLACES'])return FEW;
  const {readdirSync}=await node('node:fs') as {readdirSync(d:string):string[]};
  return env['PLACES']==='all'?['centres','scenes'].flatMap(d=>readdirSync(`public/${d}`).filter(f=>f.endsWith('.json.gz')).map(f=>`${d}/${f.slice(0,-8)}`)).filter((_,i)=>i%of===part):env['PLACES'].split(',');
}

const LIST=await places();
describe('a place is finished in one order, and nothing worked out before then is kept',()=>{
  it.each(LIST)('%s',async at=>{
    const plain=await finished(at,false),was=everything(plain),asked=everything(await finished(at,true));
    expect(asked===was,'the same whoever asked before it was finished').toBe(true);
    // (And the steps that say they change nothing kept, the road ends, do not.)
    roadsChanged(plain);
    expect(everything(plain)===was,'the same worked out again now').toBe(true);
  },60_000);

  it('a sharp corner is rounded no further than where a route\'s person waits or ends (Knaresborough, York Road; Chichester, Oving Road)',async()=>{
    for(const [scene,x,z] of [['knaresborough-route-1',-756.5,-303.2],['knaresborough-route-2',126.6,108.7],['chichester-route-2',-1198.9,858.4]] as const){
      expect(surfaceAt(await finished(`scenes/${scene}`,false),x,z)?.kind,scene).not.toBe('carriageway');
    }
  },60_000);

  // What is kept by the place itself is not let go with its roads. Each of these is what a step above made (rings, islands, bridges,
  // closed ends) or looks at the lists it was made from; anything new is kept by `location.roads`.
  it('nothing else is kept by the place',async()=>{
    const {readdirSync,readFileSync}=await node('node:fs') as {readdirSync(d:string):string[];readFileSync(f:string,e:string):string};
    const by=['src/world','src/actors','src/decision'].flatMap(d=>readdirSync(d).filter(f=>f.endsWith('.ts')).flatMap(f=>[...readFileSync(`${d}/${f}`,'utf8').matchAll(/(\w+)=new WeakMap<Location(?:,|\['(?!roads'))/g)].map(m=>`${f} ${m[1]}`)));
    // (ground.ts goes by nothing but the areas.)
    expect(by.sort()).toEqual(['ground.ts boxes','junctionControls.ts known','passingRoads.ts closed','roadBridges.ts built','roadEnds.ts closed','roundaboutIslands.ts laid','roundabouts.ts found','trafficIslands.ts laid','trafficIslands.ts strips']);
  });
});
