import {expect,test,type Page} from '@playwright/test';
import {MENU_MUSIC} from '../../src/audio/menuMusic';
import {openMenu,pick} from './home';

// Quiet music in the menus, listened to where the app's sound leaves the page: from the first tap to the start of a
// drive, back again in the menus, and never once the learner has turned it off.
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
test.setTimeout(240_000);
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const playing=async(page:Page):Promise<boolean>=>(await read(page,'music()')).playing;
/** How loud the page is now (0 is silence, 1 the loudest there is), whatever is making the sound. */
const heard=(page:Page)=>page.evaluate(()=>(window as any).__heard()) as Promise<number>;

/** Opens the app with an ear on its sound; returns the downloads of music so far. */
async function open(page:Page):Promise<string[]>{
  const downloads:string[]=[];
  page.on('request',r=>{if(r.url().includes('/assets/music/'))downloads.push(r.url())});
  await page.addInitScript(()=>{
    const w=window as any,ears:AnalyserNode[]=[],connect=AudioNode.prototype.connect as any,samples=new Float32Array(2048);
    AudioNode.prototype.connect=function(this:any,to:any,...rest:any[]){
      if(to instanceof AudioDestinationNode){const ear=this.context.createAnalyser();ears.push(ear);connect.call(this,ear)}
      return connect.call(this,to,...rest);
    } as any;
    w.__heard=()=>Math.sqrt(ears.reduce((sum,ear)=>{ear.getFloatTimeDomainData(samples);return sum+samples.reduce((s,v)=>s+v*v,0)/samples.length},0));
  });
  await page.goto('./');
  await ready(page);
  return downloads;
}
async function ready(page:Page):Promise<void>{
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await expect.poll(()=>read(page,'session()'),{timeout:60_000}).toBe('ready');
}

test('G60: the menus have quiet music from the first tap; a drive has none, nor its pause and results; the menus have it again',async({page})=>{
  const downloads=await open(page);
  await page.waitForTimeout(1500);
  expect(downloads).toEqual([]);
  await page.click('[data-tab=learn]');
  await expect.poll(()=>heard(page),{timeout:30_000}).toBeGreaterThan(.004);
  // Quiet: the voices are about four times this.
  await page.waitForTimeout(3000);
  expect(await heard(page)).toBeLessThan(.1);
  expect(downloads).toHaveLength(1);

  await pick(page,'moving-off');
  expect(await playing(page)).toBe(true);
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:60_000}).toBe('running');
  await expect.poll(async()=>(await read(page,'music()')).level,{timeout:3000}).toBe(0);
  await page.click('#hud-pause');
  await expect.poll(()=>read(page,'session()')).toBe('paused');
  await page.waitForTimeout(1500);
  expect(await playing(page)).toBe(false);
  expect(await heard(page)).toBeLessThan(.001);
  await page.click('#end-button');
  await expect.poll(()=>read(page,'session()')).toBe('finished');
  await page.waitForTimeout(1500);
  expect(await playing(page)).toBe(false);
  await page.click('#menu-button');
  await expect.poll(()=>heard(page),{timeout:15_000}).toBeGreaterThan(.004);
  expect(downloads).toHaveLength(1);

  // Another app or tab in front: silence until the learner is back.
  const away=(hidden:boolean)=>page.evaluate(h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'))},hidden);
  await away(true);
  await expect.poll(()=>heard(page)).toBeLessThan(.0001);
  await away(false);
  await expect.poll(()=>heard(page),{timeout:15_000}).toBeGreaterThan(.004);
});

test('G60: Music in Me turns it off for good, and on again; with all sound off it is off',async({page})=>{
  const downloads=await open(page);
  await openMenu(page);
  const music=page.locator('#music-toggle');
  await expect(music).toHaveText('Music on');
  await expect.poll(()=>heard(page),{timeout:30_000}).toBeGreaterThan(.004);
  await music.click();
  await expect(music).toHaveText('Music off');await expect(music).toHaveAttribute('aria-pressed','false');
  await expect.poll(()=>heard(page)).toBeLessThan(.0001);

  // The next visit: still off, and not downloaded.
  downloads.length=0;
  await page.reload();
  await ready(page);
  await openMenu(page);
  await expect(music).toHaveText('Music off');
  await page.waitForTimeout(2500);
  expect(await heard(page)).toBeLessThan(.0001);expect(downloads).toEqual([]);

  // The speaker button in a drive turns all sound off: no music either, until it is asked for.
  await music.click();
  await expect.poll(()=>playing(page),{timeout:30_000}).toBe(true);
  await page.click('[data-tab=home]');
  await pick(page,'moving-off');
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:60_000}).toBe('running');
  await page.click('#hud-sound');
  await page.click('#hud-pause');await page.click('#end-button');await page.click('#menu-button');
  await expect.poll(()=>read(page,'session()')).toBe('ready');
  await page.waitForTimeout(2500);
  expect(await heard(page)).toBeLessThan(.0001);
  await openMenu(page);
  await expect(music).toHaveText('Music off');
  await music.click();
  await expect(music).toHaveText('Music on');
  await expect.poll(()=>heard(page),{timeout:15_000}).toBeGreaterThan(.004);
  await expect(page.locator('#hud-sound')).toHaveAttribute('aria-pressed','true');
});

test('G60: the music repeats with no gap and no click: it sounds the same around the two points it jumps between',async({page})=>{
  await page.goto('./legal/credits.html');
  const alike=await page.evaluate(async({url,from,to})=>{
    const file=await (await fetch(new URL(`../${url}`,location.href))).arrayBuffer();
    const sound=(await new OfflineAudioContext(1,1,48_000).decodeAudioData(file)).getChannelData(0);
    const around=(at:number)=>sound.subarray(Math.round((at-.3)*48_000),Math.round((at+.3)*48_000));
    const a=around(from),b=around(to);
    let both=0,aa=0,bb=0;
    a.forEach((v,i)=>{both+=v*b[i]!;aa+=v*v;bb+=b[i]!*b[i]!});
    return both/Math.sqrt(aa*bb);
  },MENU_MUSIC);
  expect(alike).toBeGreaterThan(.98);
});
