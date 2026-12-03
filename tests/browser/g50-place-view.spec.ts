import {expect,test,type Page} from '@playwright/test';

// See the place: with a map key from the server and a place whose position is known, the start sheet offers the
// place in Google's 3D tiles; Google's logo is shown; a refused key is a plain status line (the key never shown).
// Google's hosts are answered here: nothing leaves the machine.
const KEY='test-maps-key-not-real';

async function open(page:Page,mapsKey:string|null){
  // (As on the hosted copies: gated, where the server's settings are read.)
  await page.route('**/access.json',r=>r.fulfill({json:{gate:true}}));
  await page.route('**/api/config',r=>r.fulfill({json:{gate:true,googleClientId:null,appleServicesId:null,appleRedirect:'',packs:[],devCheckout:false,mapsKey}}));
  await page.route('**/api/me',r=>r.fulfill({json:{signedIn:false,balance:0,allowances:{lesson:0,test:0,free:0},trial:{lesson:1,test:1,free:1}}}));
  await page.route('https://maps.gstatic.com/**',r=>r.fulfill({status:200,contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=','base64')}));
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-drive-mode=free]');
  await page.click('#centre-browser summary >> text=A–D');
  await page.click('#centre-browser button:has(b:text-is("Brentwood (London)"))');
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:90_000});
}

test('G50: See the place shows the tiles view with Google\'s logo, and a refused key as a status line',async({page})=>{
  test.setTimeout(180_000);
  const asked:string[]=[];
  await page.route('https://tile.googleapis.com/**',r=>{
    asked.push(r.request().url());
    return r.fulfill({status:403,contentType:'application/json',body:JSON.stringify({error:{code:403,message:`Requests from referer http://localhost are blocked. key=${KEY}`,status:'PERMISSION_DENIED',details:[{reason:'API_KEY_HTTP_REFERRER_BLOCKED'}]}})});
  });
  await open(page,KEY);
  await expect(page.locator('#see-place')).toBeVisible();
  await page.click('#see-place');
  await expect(page.locator('#place-view')).toBeVisible();
  await expect(page.locator('#place-view-status')).toHaveText('The map key does not allow this address or the 3D map.',{timeout:30_000});
  expect(asked.some(u=>u.includes(`key=${KEY}`))).toBe(true);
  await expect(page.locator('#place-view .tiles-credit img')).toHaveAttribute('src',/maps\.gstatic\.com/);
  expect(await page.locator('#place-view').innerText()).not.toContain(KEY);
  await page.click('#place-view-close');
  await expect(page.locator('#place-view')).toBeHidden();
  await expect(page.locator('#exercise-detail')).toBeVisible();
});

test('G50: an empty tileset loads and the status clears',async({page})=>{
  test.setTimeout(180_000);
  await page.route('https://tile.googleapis.com/**',r=>r.fulfill({json:{asset:{version:'1.0'},geometricError:0,root:{boundingVolume:{sphere:[3980000,-50000,4970000,100]},geometricError:0,refine:'REPLACE'}}}));
  await open(page,KEY);
  await page.click('#see-place');
  await expect(page.locator('#place-view-status')).toBeEmpty({timeout:30_000});
  await page.click('#place-view-close');
  await expect(page.locator('#place-view')).toBeHidden();
});

test('G50: no map key, no See the place',async({page})=>{
  test.setTimeout(180_000);
  await open(page,null);
  await expect(page.locator('#start-practice')).toBeVisible();
  await expect(page.locator('#see-place')).toBeHidden();
});
