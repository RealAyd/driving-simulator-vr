import {expect,test,type Page} from '@playwright/test';
import {mostSets} from './sets';

// A second set of the same test centre, opened without reloading the page: its own streets, signs and parked cars, as when it is
// the first one opened. (Every set of a centre has the same place id: the first one's streets were kept.)
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const open=async(page:Page,id:string)=>{
  await read(page,`openDecision('${id}')`);
  return page.evaluate(()=>{const d=(window as any).__drivingPractice;return {parked:d.parkedAt(),signs:d.signs().panels.map((p:any)=>[p.id,p.x,p.z]),
    van:d.staticObstacleAt(862.8,-849.2,0,.3,.3)}});
};
// Two scenes, and one scene with a vehicle only the first set parks.
for(const [first,second] of [['salisbury-1','salisbury-2'],['brentwood-1','brentwood-2']] as const)test(`G61: ${second} after ${first} is as it is on its own`,async({page,context})=>{
  test.setTimeout(400_000);
  await context.addInitScript(()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1')}catch{}});
  await page.goto('./?tiles=0');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  const alone=await open(page,second);
  expect(alone.signs.length).toBeGreaterThan(5);
  await page.reload();
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  const before=await open(page,first);
  expect(before).not.toEqual(alone);
  // (The same set again, as from "Try again": its streets stand, there is nothing to wait for.)
  const builds=await read(page,'builds()');
  expect(await open(page,first)).toEqual(before);
  expect(await read(page,'builds()')).toBe(builds);
  if(first==='brentwood-1')expect([before.van,alone.van]).toEqual([expect.any(String),null]);
  expect(await open(page,second)).toEqual(alone);
  expect(await read(page,'builds()')).toBe(builds+1);
});

// Three sets of the centre with the most, one after another in one page: each with its own streets, parked vehicles and title.
test('G61: three of a centre\'s sets, one after another, are each as on their own',async({page,context})=>{
  test.setTimeout(900_000);
  await context.addInitScript(()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1')}catch{}});
  const all=mostSets(),ids=[all[0]!,all[all.length>>1]!,all.at(-1)!];
  const fresh=async()=>{await page.goto('./?tiles=0');await page.reload();await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000})};
  const seen=async(id:string)=>({...await open(page,id),title:await page.locator('#exercise-title').textContent()});
  const alone=[];
  for(const id of ids){await fresh();alone.push(await seen(id))}
  expect(new Set(alone.map(a=>a.title)).size).toBe(ids.length);
  await fresh();
  for(const [i,id] of ids.entries())expect(await seen(id),id).toEqual(alone[i]);
});
