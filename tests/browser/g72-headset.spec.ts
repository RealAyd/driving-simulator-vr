import fs from 'node:fs';
import {expect,test,type Page} from '@playwright/test';

// A drive in a WebXR headset (emulated: iwer), first visit and all.
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const IWER=fs.readFileSync(new URL('../../node_modules/iwer/build/iwer.min.js',import.meta.url),'utf8');
const enter=async(page:Page,url:string)=>{
  // (What is waited for here and in the tests takes a slow machine up to three and a half minutes in all.)
  test.setTimeout(240_000);
  await page.addInitScript(`${IWER};(()=>{const x=new IWER.XRDevice(IWER.metaQuest3);x.installRuntime({forceInstall:true});window.headset=x})();
    Object.defineProperty(navigator,'webdriver',{get:()=>false});for(const k of ['dp-tour-home','dp-tour-place'])localStorage.setItem(k,'1')`);
  await page.goto(url);
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  await page.click('[data-tab=me]');
  await page.click('#xr-button');
  await expect.poll(()=>page.evaluate(()=>!!(window as any).headset.activeSession),{timeout:30_000}).toBe(true);
};

test('G72: the drive goes on in a headset, and asks for nothing from another site',async({page})=>{
  const errors:string[]=[],away:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/babylonjs\.com/,r=>{away.push(r.request().url());return r.abort()});
  await enter(page,'./?tiles=0');
  await page.waitForTimeout(6000);
  expect(errors).toEqual([]);
  expect(away.filter(u=>/hand/i.test(u))).toEqual([]);
  expect(await read(page,'session()')).toBe('running');
});

test('G72: in a headset the first drive is not held by a tour on the page, every frame is drawn, and the view does not tip with the car',async({page})=>{
  await page.route(/babylonjs\.com/,r=>r.abort());
  // (A phone's picture, as a headset that is a computer of its own has: a phone's screen is held to 30 frames a second.)
  await enter(page,'./?tiles=0&quality=phone');
  await page.waitForTimeout(1500);
  await expect.soft(page.locator('#tour')).toBeHidden();
  // (Nothing to draw, so frames come as fast as they are asked for.)
  const seen=await page.evaluate(async()=>{
    const D=(window as any).__drivingPractice,{scene}=D.stillScene(),car=scene.getTransformNodeByName('learner-car'),out={drawn:0,asked:0,tip:0,speed:0};
    for(const m of scene.meshes)m.setEnabled(false);
    scene.onAfterRenderObservable.add(()=>{out.drawn++;out.tip=Math.max(out.tip,Math.abs(car.rotation.x),Math.abs(car.rotation.z));out.speed=Math.max(out.speed,D.vehicle().speed)});
    const session=(window as any).headset.activeSession,next=()=>{out.asked++;session.requestAnimationFrame(next)};session.requestAnimationFrame(next);
    const key=(type:string,code:string)=>window.dispatchEvent(new KeyboardEvent(type,{code,key:code==='KeyW'?'w':'s',bubbles:true}));
    // (So many frames, however long they take: under way, then braking.)
    const until=async(done:()=>boolean,most:number)=>{for(const end=Date.now()+most;!done()&&Date.now()<end;)await new Promise(r=>setTimeout(r,50))};
    key('keydown','KeyW');await until(()=>out.asked>100&&out.speed>3,60_000);key('keyup','KeyW');key('keydown','KeyS');const n=out.asked;await until(()=>out.asked>n+40,30_000);
    return out;
  });
  expect.soft(seen.speed).toBeGreaterThan(2);
  expect.soft(seen.tip).toBe(0);
  expect.soft(seen.asked).toBeGreaterThan(120);
  expect.soft(seen.drawn).toBeGreaterThan(seen.asked*.9);
});

test('G72: the drive waits while the headset is off; left with its own button, it goes on on the screen; a second one starts',async({page})=>{
  // (Two drives started in one test: each takes half a minute and more where there is no graphics card.)
  test.setTimeout(240_000);
  await page.route(/babylonjs\.com/,r=>r.abort());
  // (The tour, not shown in the headset, would open on the screen afterwards.)
  await page.addInitScript(()=>localStorage.setItem('dp-tour-drive','1'));
  await enter(page,'./?tiles=0');
  const seen=(state:string)=>page.evaluate(s=>(window as any).headset.updateVisibilityState(s),state);
  const moves=async()=>{await page.waitForTimeout(300);const t=await read(page,'simTime()');await page.waitForTimeout(1200);return await read(page,'simTime()')>t};
  await expect.poll(moves,{timeout:30_000}).toBe(true);
  for(const away of ['hidden','visible-blurred']){
    await seen(away);
    expect.soft(await moves(),away).toBe(false);
    await seen('visible');
    await expect.poll(moves,{timeout:30_000}).toBe(true);
  }
  // (Left while its menu is over the picture, as its own button does it.)
  await seen('visible-blurred');
  await page.evaluate(()=>(window as any).headset.activeSession.end());
  await expect.poll(()=>read(page,'session()')).toBe('paused');
  await page.click('#resume-button');
  await expect.poll(moves,{timeout:30_000}).toBe(true);
  await page.evaluate(()=>document.getElementById('hud-pause')!.click());
  await page.click('#end-button');
  await page.click('#menu-button');
  await page.click('[data-tab=me]');
  await page.click('#xr-button');
  await expect.poll(()=>page.evaluate(()=>!!(window as any).headset.activeSession),{timeout:30_000}).toBe(true);
  await expect.poll(moves,{timeout:30_000}).toBe(true);
});

test('G72: driven with the headset\'s own controllers, paused from them, and its result read on the page',async({page})=>{
  // (A whole drive, to its end, and another started: longer than the 90 s of a test where there is no graphics card.)
  test.setTimeout(240_000);
  await page.route(/babylonjs\.com/,r=>r.abort());
  await page.addInitScript(()=>localStorage.setItem('dp-tour-drive','1'));
  await enter(page,'./?tiles=0');
  const hand=(side:'left'|'right',what:string,...to:unknown[])=>page.evaluate(([s,w,t])=>(window as any).headset.controllers[s as string][w as string](...t as unknown[]),[side,what,to] as const);
  const inHeadset=()=>page.evaluate(()=>!!(window as any).headset.activeSession);
  const speed=()=>read(page,'vehicle().speed');
  await hand('right','updateButtonValue','trigger',1);
  await expect.poll(speed,{timeout:20_000}).toBeGreaterThan(3);
  await hand('right','updateButtonValue','trigger',0);
  // (The lane is followed until the stick says otherwise.)
  expect(await read(page,'steering()')).toBe('assist');
  await hand('left','updateAxes','thumbstick',1,0);
  await expect.poll(()=>read(page,'vehicle().steerAngle')).toBeGreaterThan(.05);
  await hand('left','updateAxes','thumbstick',0,0);
  await hand('left','updateButtonValue','x-button',1);
  await expect.poll(()=>read(page,'vehicle().indicator')).toBe('left');
  await hand('left','updateButtonValue','x-button',0);
  await hand('right','updateButtonValue','a-button',1);
  await expect.poll(()=>read(page,'vehicle().indicator')).toBe('right');
  await hand('right','updateButtonValue','a-button',0);
  await hand('left','updateButtonValue','trigger',1);
  await expect.poll(speed,{timeout:20_000}).toBeLessThan(.2);
  await hand('left','updateButtonValue','trigger',0);
  // Paused: out to the Pause menu; Resume, back in.
  await hand('right','updateButtonValue','b-button',1);
  await expect.poll(inHeadset).toBe(false);
  await hand('right','updateButtonValue','b-button',0);
  expect(await read(page,'session()')).toBe('paused');
  await page.click('#resume-button');
  await expect.poll(inHeadset,{timeout:20_000}).toBe(true);
  expect(await read(page,'session()')).toBe('running');
  // To its end (up on the pavement, say): out to the result; Try again, back in.
  await hand('left','updateAxes','thumbstick',-1,0);
  await hand('right','updateButtonValue','trigger',1);
  await expect.poll(()=>read(page,'session()'),{timeout:90_000}).toBe('finished');
  await hand('right','updateButtonValue','trigger',0);await hand('left','updateAxes','thumbstick',0,0);
  await expect.poll(inHeadset).toBe(false);
  await expect(page.locator('#screen-results')).toBeVisible();
  await page.click('#retry-button');
  await expect.poll(inHeadset,{timeout:20_000}).toBe(true);
  expect(await read(page,'session()')).toBe('running');
});

test('G72: in the headset the driver looks along the car whichever way it faces: going in, going in again, and after Recentre',async({page})=>{
  test.setTimeout(240_000);
  await page.route(/babylonjs\.com/,r=>r.abort());
  await page.addInitScript(()=>localStorage.setItem('dp-tour-drive','1'));
  // The car is turned while the headset is asked for, so it faces `faces` when the driver goes in. How far round from the way it faces they look
  // (degrees) is read a few pictures later, and again after Recentre; then the car is
  // turned back, before the drive ends for having left its route, and the drive paused.
  await page.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{
    const w=window as any,xr=(navigator as any).xr,ask=xr.requestSession.bind(xr),yaw=(m:ArrayLike<number>)=>Math.atan2(-m[8]!,m[10]!)*180/Math.PI;
    w.faces=258;
    xr.requestSession=async(...a:unknown[])=>{
      const d=w.__drivingPractice,{scene}=d.stillScene(),{x,z}=d.vehicle().position;
      d.placeCar(x,z,w.faces);await new Promise(r=>setTimeout(r,500));
      const session=await ask(...a),looks:unknown[]=[];w.looks=null;let n=0;
      const look=()=>{const car=yaw(scene.getTransformNodeByName('driver-seat').computeWorldMatrix(true).m);return {car:Math.round(car+360)%360,off:Math.round(Math.abs((yaw(scene.activeCamera.computeWorldMatrix(true).m)-car+540)%360-180))}};
      const seen=scene.onAfterRenderObservable.add(()=>{
        if(scene.activeCamera.getClassName()!=='WebXRCamera')return;
        n++;
        if(n===3){looks.push(look());window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyC',key:'c',bubbles:true}))}
        if(n===5){looks.push(look());d.placeCar(x,z,0)}
        if(n===8){w.looks=looks;scene.onAfterRenderObservable.remove(seen);document.getElementById('hud-pause')!.click()}
      });
      return session;
    };
  }));
  const looks=async(faces:number,when:string)=>{
    await expect.poll(()=>page.evaluate(()=>(window as any).looks),{timeout:40_000}).not.toBeNull();
    expect.soft(await page.evaluate(()=>(window as any).looks),`${when}, the car facing ${faces}: at once, and after Recentre`).toEqual([{car:faces,off:0},{car:faces,off:0}]);
    await expect.poll(()=>page.evaluate(()=>!!(window as any).headset.activeSession)).toBe(false);
  };
  await enter(page,'./?tiles=0&quality=phone');
  await looks(258,'going in');
  for(const faces of [0,90,180,258]){
    await page.evaluate(f=>{const w=window as any;w.faces=f;w.looks=null},faces);
    await page.locator('#resume-button:visible,#retry-button:visible').click();
    await looks(faces,'going in again');
  }
});

test('G72: Recentre in the headset: where the head is and points becomes the seat and straight ahead, and the road stays level',async({page})=>{
  test.setTimeout(180_000);
  await page.route(/babylonjs\.com/,r=>r.abort());
  await page.addInitScript(()=>localStorage.setItem('dp-tour-drive','1'));
  await enter(page,'./?tiles=0&quality=phone');
  const look=()=>page.evaluate(()=>{
    const {scene}=(window as any).__drivingPractice.stillScene(),{position:p,rotationQuaternion:q}=scene.activeCamera,deg=180/Math.PI;
    const ahead={x:-2*(q.x*q.z+q.w*q.y),y:-2*(q.y*q.z-q.w*q.x),z:-(1-2*(q.x*q.x+q.y*q.y))},right=2*(q.x*q.y+q.w*q.z);
    return {side:Math.round(Math.atan2(ahead.x,-ahead.z)*deg)+0,up:Math.round(Math.asin(ahead.y)*deg)+0,tip:Math.round(Math.asin(right)*deg)+0,from:Math.round(p.length()*100)};
  });
  // The head 30 cm to one side, turned 40 degrees to the right and 10 down.
  await page.evaluate(()=>{
    const h=(window as any).headset,y=-20*Math.PI/180,x=-5*Math.PI/180;
    h.position.set(h.position.x+.3,h.position.y,h.position.z);
    h.quaternion.set(Math.cos(y)*Math.sin(x),Math.sin(y)*Math.cos(x),-Math.sin(y)*Math.sin(x),Math.cos(y)*Math.cos(x));
  });
  await expect.poll(look,{timeout:20_000}).toEqual({side:40,up:-10,tip:0,from:30});
  await page.keyboard.press('c');
  await expect.poll(look,{timeout:20_000}).toEqual({side:0,up:-10,tip:0,from:0});
  // It stays so, and a turn of the head from there is seen as one.
  await page.waitForTimeout(1500);
  expect(await look()).toEqual({side:0,up:-10,tip:0,from:0});
  await page.evaluate(()=>(window as any).headset.quaternion.set(0,0,0,1));
  await expect.poll(look,{timeout:20_000}).toEqual({side:-40,up:0,tip:0,from:0});
});

test('G72: in a headset each mirror is drawn when the head turns to it',async({page})=>{
  await page.route(/babylonjs\.com/,r=>r.abort());
  await enter(page,'./?tiles=0');
  await expect.poll(()=>read(page,'session()'),{timeout:60_000}).toBe('running');
  const drawn=(id:string)=>page.evaluate(id=>(window as any).__drivingPractice.mirrors().find((m:any)=>m.id===id).active,id);
  // Degrees to the left of straight ahead.
  const look=(yaw:number)=>page.evaluate(a=>(window as any).headset.quaternion.set(0,Math.sin(a/2),0,Math.cos(a/2)),yaw*Math.PI/180);
  await look(35);
  await expect.poll(()=>drawn('left-door'),{timeout:30_000}).toBe(true);
  // (Its own picture: the street behind, where a glass never drawn is one colour all over.)
  await expect.poll(()=>page.evaluate(async()=>{
    const {scene}=(window as any).__drivingPractice.stillScene(),glass=scene.getMeshByName('mirror-glass-left-door').material.emissiveTexture,px=await glass.readPixels();
    const colours=new Set<number>();for(let i=0;i<px.length;i+=4)colours.add(px[i]>>4<<8|px[i+1]>>4<<4|px[i+2]>>4);
    return colours.size;
  }),{timeout:30_000}).toBeGreaterThan(20);
  await look(-80);
  await expect.poll(()=>drawn('left-door'),{timeout:30_000}).toBe(false);
  expect(await drawn('right-door')).toBe(true);
});
