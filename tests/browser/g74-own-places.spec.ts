import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// The maps of the app's own places are fetched when one is opened, and a place is built with the page still answering.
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

test('G74: while a place is built the page goes on drawing; on a phone what is not drawn is not in the way',async({page})=>{
  await home(page,'&quality=phone');
  const r=await page.evaluate(async()=>{
    const D=(window as any).__drivingPractice;let frames=0,going=true;
    const count=()=>{frames++;if(going)requestAnimationFrame(count)};requestAnimationFrame(count);
    await D.openScene('gateshead-route-1','');going=false;
    const drawn=D.parkedAt() as Array<{x:number;z:number}>,solid=(D.assistNear(1e5).colliders as Array<{id:string;x:number;z:number}>).filter(c=>c.id.startsWith('park-car'));
    return {frames,parked:solid.length,unseen:solid.filter(c=>!drawn.some(d=>Math.hypot(d.x-c.x,d.z-c.z)<.1)).map(c=>c.id)};
  });
  expect(r.parked).toBeGreaterThan(5);
  expect(r.unseen).toEqual([]);
  // (Two for each of its ten stages were all there were.)
  expect(r.frames).toBeGreaterThan(60);
});
