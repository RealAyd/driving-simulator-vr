import {expect,it} from 'vitest';
import {NotArrived,OWN_PLACES,fetchOwnPlace,ownPlace,ownPlaceName} from '../../src/app/ownPlaces';
import {planStreetKit} from '../../src/world/streetKit';
import {layoutStreetscape} from '../../src/world/streetscape';

const node=(m:string)=>import(/* @vite-ignore */ m);
/** The app's files, as a host serves them; `fail`: the first so many of each are refused. */
async function host(fail=0){
  const {readFileSync}=await node('node:fs') as {readFileSync(f:string,e:string):string},asked=new Map<string,number>();
  const fetcher=(async(url:string)=>{
    const n=asked.get(url)??0;asked.set(url,n+1);
    if(n<fail)throw new TypeError('Failed to fetch');
    return new Response(readFileSync(url.replace(/^\//,'').replace(/^.*?content\//,'content/').replace(/\?.*$/,''),'utf8'));
  }) as unknown as typeof fetch;
  return {fetcher,asked};
}

it('every place of the app\'s own comes with its map, and its hills where it has them',async()=>{
  const {fetcher}=await host();
  for(const id of OWN_PLACES){
    const {location,ground}=await fetchOwnPlace(id,fetcher);
    expect(location.id).toBe(id);
    expect(ownPlaceName(id)).toBeTruthy();
    expect(ground?.data.locationId??null).toBe(id==='practice-car-park'?null:id);
  }
});
it('a file that does not come is asked for once more; not then either, it is said, and opening it again asks again',async()=>{
  const once=await host(1);
  expect((await fetchOwnPlace('practice-car-park',once.fetcher,0)).location.id).toBe('practice-car-park');
  const never=await host(2);
  await expect(fetchOwnPlace('practice-car-park',never.fetcher,0)).rejects.toBeInstanceOf(NotArrived);
  expect((await fetchOwnPlace('practice-car-park',never.fetcher,0)).location.id).toBe('practice-car-park');
});
// Whatever a screen needs only when a place is opened is no part of what a phone reads before the home screen.
it('no map, and no heights of ground, is in the first script',async()=>{
  const {readdirSync,readFileSync}=await node('node:fs') as {readdirSync(d:string,o:{recursive:true}):string[];readFileSync(f:string,e:string):string};
  const big:string[]=[];
  for(const f of readdirSync('src',{recursive:true}).filter(f=>f.endsWith('.ts')))for(const m of readFileSync(`src/${f}`,'utf8').matchAll(/import \w+ from '[^']*content\/(locations|terrain)\/([^']+)'|glob\('[^']*content\/(?:locations|terrain)/g))
    if(!m[2]?.endsWith('?url'))big.push(`${f} ${m[2]??m[0]}`);
  // (Two short streets of a few kB: the first is what stands behind the home screen.)
  expect(big.sort()).toEqual(['app/main.ts representative-residential-straight.json','app/main.ts residential-moving-off.json']);
});
it('the small streets need nothing of the street kit, which comes after the home screen',async()=>{
  const {readFileSync}=await node('node:fs') as {readFileSync(f:string,e:string):string};
  for(const f of ['representative-residential-straight','residential-moving-off']){
    const layout=layoutStreetscape(ownPlace(JSON.parse(readFileSync(`content/locations/${f}.json`,'utf8'))));
    expect(layout,f).toBeTruthy();
    expect(planStreetKit(layout).placements,f).toEqual([]);
  }
});
