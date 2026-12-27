import type {ChildProcess} from 'node:child_process';
import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';
import {startServer,stopServer} from './server';

// Ten drives in one visit, as a learner mixes them: each is its own (place, set, weather, car), the same one twice is the same
// both times, and nothing is left behind that adds up.
let api:ChildProcess|undefined;
test.beforeAll(async()=>{api=await startServer({ADMIN_EMAILS:'boss@example.com'})});
test.afterAll(()=>stopServer(api));
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;

test('G74: ten drives in a visit: each its own, and nothing adds up',async({page})=>{
  // (Sixteen minutes on one core without a graphics card; GitHub's machines can be slower.)
  test.setTimeout(1_800_000);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1');
    // Listeners on the page and timers, and sounds still playing.
    const w=window as any,add=EventTarget.prototype.addEventListener,off=EventTarget.prototype.removeEventListener;w.listeners=0;w.timers=new Set();w.sounds=0;
    EventTarget.prototype.addEventListener=function(...a:any){if(this===window||this===document)w.listeners++;return (add as any).apply(this,a)};
    EventTarget.prototype.removeEventListener=function(...a:any){if(this===window||this===document)w.listeners--;return (off as any).apply(this,a)};
    const every=window.setInterval,stop=window.clearInterval;
    w.setInterval=(...a:any)=>{const i=(every as any)(...a);w.timers.add(i);return i};w.clearInterval=(i:any)=>{w.timers.delete(i);stop(i)};
    const play=AudioScheduledSourceNode.prototype.start;
    AudioScheduledSourceNode.prototype.start=function(...a:any){w.sounds++;this.addEventListener('ended',()=>w.sounds--);return (play as any).apply(this,a)};
  });
  await page.route('**/access.json',r=>r.fulfill({json:{gate:true}}));
  // (Raining in Salisbury only.)
  await page.route('**/api/weather?*',r=>r.fulfill({json:{rain:Math.abs(Number(new URL(r.request().url()).searchParams.get('lat'))-51.07)<.2}}));
  await page.request.post('/api/dev/signin',{data:{email:'boss@example.com'},headers:{Origin:'http://localhost:4173'}});
  await page.goto('./?tiles=0&weather=live&passed=1&routeSeed=7');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  await expect(page.locator('#account-chip')).toHaveText('Admin',{timeout:60_000});

  const home=async()=>{for(const id of ['#exercise-back','#place-back','#chapter-back'])if(await page.locator(id).isVisible())await page.click(id);await page.click('[data-tab=home]')};
  const set=(id:string)=>async()=>{await read(page,`openDecision('${id}')`)};
  const lesson=async()=>{
    await page.click('[data-tab=learn]');
    await page.locator('#learn-pane .learn-row',{hasText:'Roundabouts'}).first().click();
    await page.locator('#chapter-pane .learn-row',{hasText:'Mini-roundabouts'}).first().click();
  };
  const account=async()=>{await page.click('#account-chip');await expect(page.locator('#screen-account')).toBeVisible();await page.click('#account-close')};
  const drive=async(open:()=>Promise<unknown>,again=false)=>{
    await open();
    await expect(page.locator('#exercise-detail')).toBeVisible({timeout:120_000});
    await expect(page.locator('#busy')).toBeHidden({timeout:120_000});
    const title=await page.locator('#exercise-title').textContent();
    await page.click('#start-practice');
    await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
    await expect(page.locator('#busy')).toBeHidden({timeout:60_000});
    const leave=async()=>{
      await page.evaluate(()=>{document.getElementById('hud-pause')!.click();document.getElementById('end-button')!.click()});
      await expect.poll(()=>read(page,'session()')).toBe('finished');
    };
    if(again){
      await leave();await page.click('#retry-button');
      await expect.poll(()=>read(page,'session()'),{timeout:60_000}).toBe('running');
    }
    // (The two people at a free drive's roadworks are a file of their own, there a moment after the street: counted or not by chance.)
    await expect.poll(()=>page.evaluate(()=>{const D=(window as any).__drivingPractice;return !D.works().length||!!D.stillScene().scene.getTransformNodeByName('actor-roadworks-1')}),{timeout:60_000}).toBe(true);
    const now=await page.evaluate(()=>{
      const D=(window as any).__drivingPractice,{scene}=D.stillScene(),w=window as any,d=D.decision(),p=D.vehicle().position;
      // (Materials by name, the numbers of the copies left out.)
      const looks:Record<string,number>={};
      for(const m of scene.materials){const k=m.name.replace(/\d+/g,'#');looks[k]=(looks[k]??0)+1}
      return {looks,is:{scenario:D.scenario(),place:D.location(),set:!!d,weather:D.conditions(),car:D.carModel(),mock:!!D.examiner(),
          signs:D.signs().panels.map((s:any)=>[s.id,s.x,s.z]),parked:D.parkedAt()},
        near:[p.x,p.z],
        left:{materials:scene.materials.length,textures:scene.textures.length,nodes:scene.transformNodes.length,lights:scene.lights.length,cameras:scene.cameras.length,skeletons:scene.skeletons.length,
          listeners:w.listeners,timers:w.timers.size,sounds:w.sounds,page:document.querySelectorAll('*').length}};
    });
    await leave();
    await page.click('#menu-button');
    await expect.poll(()=>read(page,'session()')).toBe('ready');
    await home();
    return {title,...now};
  };
  const d=[
    await drive(set('salisbury-1')),
    await drive(set('salisbury-2'),true),
    await drive(set('brentwood-2')),
    await drive(lesson),
    await drive(()=>pick(page,'goodmayes','free')),
    await drive(()=>pick(page,'goodmayes','test'),true),
    await account().then(()=>drive(set('pembroke-dock-2'))),
    await drive(lesson),
    await drive(set('salisbury-1')),
    await drive(()=>pick(page,'goodmayes','free'))
  ];
  const what=d.map(x=>[x.is.scenario,x.is.set,x.is.weather,x.is.mock]);
  expect(what).toEqual([
    ['area-salisbury-free-drive',true,'rain',false],['area-salisbury-free-drive',true,'rain',false],[expect.stringMatching(/^area-brentwood/),true,'day',false],
    ['area-pembroke-dock-lesson',false,'day',true],['goodmayes-free-drive',false,'day',false],['goodmayes-mock-test',false,'day',true],
    ['area-pembroke-dock-free-drive',true,'day',false],['area-pembroke-dock-lesson',false,'day',true],['area-salisbury-free-drive',true,'rain',false],['goodmayes-free-drive',false,'day',false]]);
  expect(new Set(d.map(x=>x.is.car)).size).toBe(1);
  expect(new Set([0,1,2,6].map(i=>d[i]!.title)).size).toBe(4);
  // The same drive again is the same, start and streets.
  for(const [first,again] of [[0,8],[3,7],[4,9]] as const){
    expect(d[again]!.title).toBe(d[first]!.title);
    expect(d[again]!.is).toEqual(d[first]!.is);
    for(const k of [0,1])expect(Math.abs(d[again]!.near[k]-d[first]!.near[k])).toBeLessThan(8);
    // (What loads while the first drives are under way, people and cyclists say, is there once: a few, not a few a drive.)
    const more=Object.fromEntries(Object.entries(d[again]!.left).map(([k,n])=>[k,n-(d[first]!.left as Record<string,number>)[k]!]));
    test.info().annotations.push({type:`left ${first+1} to ${again+1}`,description:JSON.stringify(more)});
    // A look counted before is not there more often (a bus's glass is one for each kind of bus, made when it first comes).
    const grown=Object.entries(d[again]!.looks as Record<string,number>).filter(([k,n])=>n>((d[first]!.looks as Record<string,number>)[k]??n)&&k!=='vehicle-glass-shell');
    expect(grown).toEqual([]);
    expect(more,JSON.stringify(more)).toMatchObject({lights:0,cameras:0,listeners:0,timers:0});
  }
  // Five drives on, Goodmayes holds no more pictures or parts than it did.
  for(const k of ['textures','nodes'] as const)expect(d[9]!.left[k]-d[4]!.left[k],k).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
