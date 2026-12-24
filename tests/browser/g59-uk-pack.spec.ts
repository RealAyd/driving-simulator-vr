import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// The owner's UK pack road users (public/assets/models/road-users) and the CC0 photo textures (public/assets/textures):
// at Goodmayes on Standard traffic one of the cars is a motorbike, drawn with the pack's model; the ground, kerbs and
// houses wear the photos (with their normal maps), not the drawn fallback.
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;

test('G59: the pack motorbike drives among the traffic and the surfaces wear the photo textures',async({page})=>{
  test.setTimeout(300_000);
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await pick(page,'goodmayes','free');
  await expect(page.locator('#busy')).toBeHidden({timeout:90_000});
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
  const users=await read(page,'roadUsers()');
  expect(users.models).toEqual(expect.arrayContaining(['uk-motorbike-rider','uk-delivery-cyclist']));
  const bikes=users.kinds.filter((k:{kind:string})=>k.kind==='motorbike');
  expect(bikes.length).toBe(1);
  expect(bikes[0].drawn.some((n:string)=>n.includes('uk-motorbike-rider'))).toBe(true);
  // Cyclists: a person on a bicycle in a helmet, once those have loaded (drawn shapes until then).
  await expect.poll(async()=>(await read(page,'roadUsers()')).kinds.filter((k:{kind:string})=>k.kind==='cycle')
    .every((c:{drawn:string[]})=>['-bicycle-','-rider-','-helmet-'].every(part=>c.drawn.some(n=>n.includes(part)))),{timeout:60_000}).toBe(true);
  // (The photos load alongside the first place: by the time a drive is running they are on.)
  await expect.poll(async()=>Object.values(await read(page,'surfaceTextures()')).every((t:any)=>/assets\/textures\/.+\.webp/.test(t.colour)&&/-normal\.webp/.test(t.normal)),{timeout:30_000}).toBe(true);
  expect(errors).toEqual([]);
});
