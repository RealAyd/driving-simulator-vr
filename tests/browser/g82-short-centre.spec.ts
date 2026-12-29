import {expect,test,type Page} from '@playwright/test';
import {driving} from './home';

// A test centre whose own map has only a few streets (Chester's: one direction, 66 m): its mock test and its free drive are on the
// bigger map of one of its scenario sets, under the same name; its lessons on its own streets.
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const keys=()=>{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1');
  localStorage.setItem('dp-centre',JSON.stringify({label:'Chester test centre',lat:53.24675,lon:-2.93282,testCentre:true,centre:'Chester'}))};
const MAPS=/\/(scenes|centres)\/([a-z0-9-]+)\.json\.gz$/;

test('G82: a mock test at a centre with a small map is a whole one, on its bigger map; a lesson there is on its own streets',async({page})=>{
  // (The first place opens in 87 to 111 s on GitHub's machines, in 129 to 144 on a slow one; three are opened.)
  test.setTimeout(900_000);
  const errors:string[]=[],asked:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{const m=MAPS.exec(new URL(r.url()).pathname);if(m&&!r.url().includes('/sea/'))asked.push(`${m[1]}/${m[2]}`)});
  await page.addInitScript(keys);
  await page.goto('./?go=test/chester&tiles=0&routeSeed=1');
  await expect(page.locator('#exercise-title')).toHaveText('Chester test centre (mock test)',{timeout:300_000});
  await expect(page.locator('#busy')).toBeHidden({timeout:200_000});
  expect(asked).toEqual(['scenes/chester-route-1']);
  expect(await read(page,'location()')).toBe('area-chester-test-centre');
  const start=(await read(page,'vehicle()')).position;
  // (The same streets for a free drive; others for a lesson, and back.)
  await page.click('[data-run=free]');
  await expect(page.locator('#exercise-title')).toHaveText('Chester test centre (free drive)');
  expect(asked).toHaveLength(1);
  await page.click('[data-run=lesson]');
  await expect(page.locator('#exercise-title')).toHaveText('Chester test centre (lesson)',{timeout:200_000});
  await expect(page.locator('#busy')).toBeHidden({timeout:200_000});
  expect(asked).toEqual(['scenes/chester-route-1','centres/chester']);
  await expect(page.locator('#exercise-back')).toHaveText('← Drive');
  await page.click('[data-run=test]');
  await expect(page.locator('#exercise-title')).toHaveText('Chester test centre (mock test)',{timeout:200_000});
  await expect(page.locator('#busy')).toBeHidden({timeout:200_000});
  expect(asked.at(-1)).toBe('scenes/chester-route-1');
  expect((await read(page,'vehicle()')).position).toEqual(start);
  await page.click('#start-practice');
  await driving(page);
  expect((await read(page,'examiner()')).steps.length).toBeGreaterThanOrEqual(5);
  expect(await read(page,'builds()')).toBe(3);
  expect(errors).toEqual([]);
});

test('G82: where the bigger map does not come, the centre opens on its own, and on the bigger one once it does',async({page})=>{
  test.setTimeout(600_000);
  await page.addInitScript(keys);
  await page.route('**/scenes/**',r=>r.abort());
  await page.goto('./?go=drive/chester&tiles=0&routeSeed=1');
  await expect(page.locator('#exercise-title')).toHaveText('Chester test centre (free drive)',{timeout:300_000});
  // (The connection back, the same again is on the bigger one.)
  await page.unroute('**/scenes/**');
  await page.click('#exercise-back');
  await page.click('#drive-actions .learn-row:has-text("Mock test")');
  await expect(page.locator('#exercise-title')).toHaveText('Chester test centre (mock test)',{timeout:200_000});
  await page.click('#start-practice');
  await driving(page);
  expect((await read(page,'examiner()')).steps.length).toBeGreaterThanOrEqual(5);
});

test('G82: a centre whose own map is enough from another start has its mock test from there, its lessons from its own (Mallusk)',async({page})=>{
  test.setTimeout(900_000);
  const errors:string[]=[],scenes:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/\/scenes\/.*\.json\.gz$/.test(new URL(r.url()).pathname))scenes.push(r.url())});
  await page.addInitScript(keys);
  await page.addInitScript(()=>localStorage.setItem('dp-centre',JSON.stringify({label:'Mallusk test centre',lat:54.67524,lon:-5.98482,testCentre:true,centre:'Mallusk'})));
  await page.goto('./?go=test/mallusk&tiles=0&routeSeed=1');
  const at=async(kind:string)=>{
    await expect(page.locator('#exercise-title')).toHaveText(`Mallusk test centre (${kind})`,{timeout:300_000});
    await expect(page.locator('#busy')).toBeHidden({timeout:200_000});
    const {x,z}=(await read(page,'vehicle()')).position;return [x,z] as [number,number];
  };
  const far=(a:[number,number],b:[number,number])=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const start=await at('mock test');
  await page.click('[data-run=lesson]');
  expect(far(await at('lesson'),start)).toBeGreaterThan(50);
  await page.click('[data-run=test]');
  expect(far(await at('mock test'),start)).toBeLessThan(.1);
  await page.click('#start-practice');
  await driving(page);
  expect((await read(page,'examiner()')).steps.length).toBeGreaterThanOrEqual(5);
  expect(scenes).toEqual([]);
  expect(errors).toEqual([]);
});
