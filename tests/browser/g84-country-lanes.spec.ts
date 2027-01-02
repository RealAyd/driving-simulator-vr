import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {expect,test,type Page} from '@playwright/test';

// (A phone: its steering is assisted.)
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
/** The Country roads chapter in the app: each lesson opens on its lane, and one coming the other way is met there. */
interface Sim{session():string;simTime():number;placeCar(x:number,z:number,heading:number):void;vehicle():{position:{x:number;z:number};speed:number;surface:string}}
const sim=<T,>(page:Page,f:(d:Sim)=>T)=>page.evaluate(`(${f.toString()})(window.__drivingPractice)`) as Promise<T>;
/** A place on a lane, so many metres along its way, `lat` to the right of its middle. */
function on(scene:string,at:number,lat=0){
  const {location:l}=JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()) as {location:{roads:Array<{id:string;centreline:Array<{x:number;z:number}>}>;lane:{way:Array<{roadId:string;dir:number}>}}};
  const w=l.lane.way[0]!,line=[...l.roads.find(r=>r.id===w.roadId)!.centreline];if(w.dir<0)line.reverse();
  let s=0;
  for(let i=1;i<line.length;i++){const a=line[i-1]!,b=line[i]!,d=Math.hypot(b.x-a.x,b.z-a.z);if(s+d>=at){const k=(at-s)/d,ux=(b.x-a.x)/d,uz=(b.z-a.z)/d;return [a.x+(b.x-a.x)*k-uz*lat,a.z+(b.z-a.z)*k+ux*lat,Math.atan2(ux,-uz)*180/Math.PI] as const}s+=d}
  throw new Error('past the end');
}
async function open(page:Page,title:string){
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-tab=learn]');
  await page.locator('#chapter-list .learn-row',{hasText:'Country roads'}).click();
  await expect(page.locator('#chapter-title')).toHaveText('Country roads');
  await expect(page.locator('#chapter-items .learn-row')).toHaveCount(3);
  await page.locator('#chapter-items .learn-row',{hasText:title}).click();
  await expect(page.locator('#exercise-title')).toHaveText(title);
  await expect(page.locator('#start-practice')).toBeEnabled({timeout:60_000});
}
const start=async(page:Page)=>{await page.click('#start-practice');await expect.poll(()=>sim(page,d=>d.session()),{timeout:60_000}).toBe('running')};

test('G84: meeting a car on a country lane: told to pull into the place on the left, the assisted steering does, and it goes by',async({page},testInfo)=>{
  test.setTimeout(180_000);
  await open(page,'Meeting other traffic');
  await expect(page.locator('#exercise-briefing > ol > li').nth(1)).toHaveText('On your left: pull into it');
  await start(page);
  const [x,z,h]=on('country-lane-meeting',345,-.2),place=on('country-lane-meeting',430,-2.95),said=page.locator('#hud-task');
  await page.evaluate(`window.__drivingPractice.placeCar(${x},${z},${h})`);
  // At 15 mph or so, and to a stop in the place.
  let held='',told=false;
  const hold=async(key:string)=>{if(held===key)return;if(held)await page.keyboard.up(held);if(key)await page.keyboard.down(key);held=key};
  const away=(v:{position:{x:number;z:number}})=>Math.hypot(v.position.x-place[0],v.position.z-place[1]);
  for(const end=Date.now()+120_000;Date.now()<end;){
    const v=await sim(page,d=>d.vehicle()),d=away(v),top=Math.min(5.5,Math.sqrt(3*Math.max(0,d-1.2)));
    told||=/^Someone's coming: pull into the passing place on your left/.test(await said.textContent()??'');
    if(d<2&&v.speed<.2)break;
    await hold(v.speed<top-.4?'KeyW':v.speed>top+.3?'KeyS':'');
    await page.waitForTimeout(60);
  }
  await hold('KeyS');await page.waitForTimeout(300);await hold('');
  expect(told).toBe(true);
  const v=await sim(page,d=>d.vehicle());
  expect(away(v)).toBeLessThan(2.5);expect(v.surface).toBe('carriageway');
  await page.screenshot({path:testInfo.outputPath('g84-in-the-place.png')});
  // It goes by, and that is that: in the report, met well.
  await expect(said).toHaveText(/^(Good|Well done)/,{timeout:60_000});
  await page.screenshot({path:testInfo.outputPath('g84-by.png')});
});
for(const title of ['Bends and speed','Round the next bend'])test(`G84: ${title} opens on its lane, and starts`,async({page})=>{
  await open(page,title);await start(page);
  await expect(page.locator('#hud-task')).toContainText('lane',{timeout:30_000});
});
