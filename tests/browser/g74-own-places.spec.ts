import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// The maps of the app's own places are fetched when one is opened.
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const keys=()=>{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1')};
const MAP=/\/assets\/(goodmayes|brentwood|practice-car-park)[^/]*\.json$/;
const home=async(page:Page,query='')=>{await page.goto(`./?tiles=0${query}`);await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000})};
test.beforeEach(async({page})=>{test.setTimeout(240_000);await page.addInitScript(keys)});

test('G74: a place\'s map comes when its exercise is opened; without a connection it is said, and opening it again works',async({page})=>{
  const asked:string[]=[];
  page.on('request',r=>{if(MAP.test(new URL(r.url()).pathname))asked.push(r.url())});
  await home(page);
  expect(asked).toEqual([]);
  await page.route(u=>MAP.test(u.pathname),r=>r.abort());
  await pick(page,'brentwood');
  await expect(page.locator('#open-status')).toContainText('no connection',{timeout:30_000});
  await expect(page.locator('#open-status')).toBeVisible();
  await expect(page.locator('#exercise-detail')).toBeHidden();
  await expect(page.locator('#screen-error')).toBeHidden();
  await page.unrouteAll();
  asked.length=0;
  await pick(page,'brentwood');
  await expect.poll(()=>read(page,'location()'),{timeout:60_000}).toBe('brentwood-paired-mini-roundabouts');
  await expect(page.locator('#busy')).toBeHidden({timeout:30_000});
  await expect(page.locator('#open-status')).toBeEmpty();
  // (Its map and its hills, and nobody else's.)
  expect(asked.every(u=>u.includes('brentwood-paired'))).toBe(true);
  expect(asked).toHaveLength(2);
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:60_000}).toBe('running');
});

test('G74: everything a place and a drive are drawn with compiles',async({page})=>{
  const said:string[]=[];
  page.on('console',m=>{if(/compil|SHADER ERROR/i.test(m.text()))said.push(m.text().slice(0,200))});
  await home(page);
  // (With everyday traffic about: its cars are copies of one model each.)
  await read(page,"openScene('fraserburgh-route-1','')");
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:90_000}).toBe('running');
  const t=await read(page,'simTime()');
  await expect.poll(()=>read(page,'simTime()'),{timeout:60_000}).toBeGreaterThan(t+1);
  expect(said).toEqual([]);
});

test('G74: on a phone, the car-park cars that are not drawn are not in the way',async({page})=>{
  await home(page,'&quality=phone');
  const r=await page.evaluate(async()=>{
    const D=(window as any).__drivingPractice;
    await D.openScene('gateshead-route-1','');
    const drawn=D.parkedAt() as Array<{x:number;z:number}>,solid=(D.assistNear(1e5).colliders as Array<{id:string;x:number;z:number}>).filter(c=>c.id.startsWith('park-car'));
    return {parked:solid.length,unseen:solid.filter(c=>!drawn.some(d=>Math.hypot(d.x-c.x,d.z-c.z)<.1)).map(c=>c.id)};
  });
  expect(r.parked).toBeGreaterThan(5);
  expect(r.unseen).toEqual([]);
});
