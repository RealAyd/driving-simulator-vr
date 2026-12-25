import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// Goodmayes (generated from map data, tools/centres/build_centre.mjs): a free drive on a street network with
// terraced side roads, on real ground. Starts, drives off along Ashgrove Road without leaving the route.
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;

test('G19: Goodmayes free drive starts on real ground and drives off along the road',async({page},testInfo)=>{
  test.setTimeout(540_000);
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await pick(page,'goodmayes','free');
  // Building the place takes a few seconds: the loading screen says so meanwhile.
  await expect(page.locator('#busy')).toBeVisible();
  await expect(page.locator('#busy-text')).toContainText('Loading Goodmayes');
  await page.screenshot({path:testInfo.outputPath('g19-00-loading.png')});
  await expect(page.locator('#busy')).toBeHidden({timeout:90_000});
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
  // The traffic lights mapped at Goodmayes run (two junctions and two crossings).
  const lights=await read(page,'signals()');
  expect(lights.length).toBeGreaterThan(10);
  expect(new Set(lights.map((s:{state:string})=>s.state)).has('red')).toBe(true);
  const t=await read(page,'terrain()');
  expect(t.on).toBe(true);
  const cam=await read(page,'camera()');
  expect(cam.position[1]-t.heightUnderCar).toBeGreaterThan(.9);
  expect(cam.position[1]-t.heightUnderCar).toBeLessThan(1.5);
  await page.screenshot({path:testInfo.outputPath('g19-start.png')});
  // Drive west along Ashgrove Road: steady, on the carriageway, still running.
  await page.keyboard.down('KeyW');
  await expect.poll(async()=>(await read(page,'vehicle()')).speed,{timeout:60_000}).toBeGreaterThan(5);
  await page.keyboard.up('KeyW');
  await page.waitForTimeout(1500);
  expect(await read(page,'session()')).toBe('running');
  await page.screenshot({path:testInfo.outputPath('g19-driving.png')});
  // Assisted steering with no route: along the lane past the parked cars, then (signalling left) into the next
  // turning on the left, Granton Road, without hitting anything or leaving the road.
  await page.click('#hud-ind-left');
  // (Wall-clock time: on a slow software-rendered test machine the simulation runs at a few frames a second.)
  // A free drive ends after a minute and a half, so the car is driven steadily: the pedal off at 14 mph and the brake
  // only over 20 mph, then slowly round the turn. (Each press lasts at least one look, which is long on a slow machine:
  // braking for every little bit of speed had the car stopping and starting all the way, and the drive ended first.)
  const end=Date.now()+240_000;
  let held:string|null=null;
  const hold=async(key:string|null)=>{if(held===key)return;if(held)await page.keyboard.up(held);if(key)await page.keyboard.down(key);held=key};
  while(Date.now()<end&&!(await page.locator('#hud-place').textContent())?.includes('Granton Road')){
    const v=await read(page,'vehicle()');
    // Giving way as a learner should: held back for a car close ahead in the car's path (one coming the other way
    // while the learner is out past parked cars on its own side included).
    const fx=Math.sin(v.heading),fz=-Math.cos(v.heading);
    // One that has stopped a little way off, or backed up, is letting the learner by: on past it, slowly. (Waiting for it
    // as it waited for the learner, the two stood there until the drive was over.)
    // (One facing the same way is a queue, at lights or a junction: the learner waits behind it.)
    const cars=(await read(page,'traffic()')).filter((c:{visible:boolean})=>c.visible).map((c:{speed:number;pose:{heading:number;position:{x:number;z:number}}})=>{
      const ox=c.pose.position.x-v.position.x,oz=c.pose.position.z-v.position.z,queue=Math.cos(c.pose.heading-v.heading)>.5;
      return {ahead:ox*fx+oz*fz,side:Math.abs(ox*fz-oz*fx),still:Math.abs(c.speed)<.3&&!queue};
    });
    const inWay=cars.filter((c:{ahead:number;side:number})=>c.ahead>0&&c.ahead<14&&c.side<2.1);
    // (Or alongside, going by: wait for it to clear before moving on.)
    const blocked=inWay.some((c:{ahead:number;still:boolean})=>!c.still||c.ahead<7)||cars.some((c:{ahead:number;side:number})=>Math.abs(c.ahead)<5&&c.side<2.6);
    const speed=Math.abs(v.speed),turning=Math.hypot(v.position.x+188,v.position.z-50)<30,[go,stop]=inWay.length?[2,3.5]:turning?[4,6.5]:[6.5,9];
    await hold(blocked?(speed>.2?'KeyS':null):speed<go?'KeyW':speed>stop?'KeyS':null);
    await page.waitForTimeout(150);
    expect(await read(page,'session()')).toBe('running');
  }
  await hold(null);
  await expect(page.locator('#hud-place')).toContainText('Granton Road');
  expect(await read(page,'session()')).toBe('running');
  await page.screenshot({path:testInfo.outputPath('g19-turned-left.png')});
  expect(errors).toEqual([]);
});
