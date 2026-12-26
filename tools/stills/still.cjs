// Still pictures of scenarios, from behind the learner's car, with nothing drawn over them. 1080 x 1920, JPG.
//   npm run build && npx http-server dist-sim -p 4175 -s &
//   NODE_PATH=$(npm root -g) node tools/stills/still.cjs <out folder> [part of a name ...]
// Every picture (or those named) of set.txt beside this file. README.md says how a picture is described there.
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{chromium}=require('playwright');
const SMALL={width:72,height:128};
const BASE=process.env.STILL_BASE??'http://localhost:4175';

const BUS_RED='#c8102e';
/** set.txt: a picture a paragraph, its name first, then "what: values" lines (`car:` and `person:` once each). */
function readSet(file=path.join(__dirname,'set.txt')){
  return fs.readFileSync(file,'utf8').split(/\n\s*\n/).map(b=>b.split('\n').filter(l=>l.trim()&&!l.startsWith('#'))).filter(b=>b.length).map(([name,...lines])=>{
    const s={name:name.trim(),cars:[],people:[],lights:[]};
    for(const l of lines){
      const [,k,v]=/^\s*(\w+):\s*(.*)$/.exec(l)??(()=>{throw new Error(`${name}: ${l}`)})(),w=v.trim().split(/\s+/);
      if(k==='route')s.route=v.trim();
      else if(k==='learner'||k==='car'){
        const kind=k==='car'?w.shift():'learner',colour=w[0]?.startsWith('#')?w.shift():BUS_RED,[x,z,heading]=w.splice(0,3).map(Number);
        const c={id:k==='car'?`${kind}${colour}`:kind,kind,colour,x,z,heading,signal:w.find(q=>q==='left'||q==='right')??'off',reverse:w.includes('reverse'),opposite:w.includes('opposite')};
        if(k==='car')s.cars.push(c);else s.learner=c;
      }else if(k==='person'){const [kind,x,z,heading,step,...more]=w;s.people.push({kind,x:+x,z:+z,heading:+heading,step:+(step??.3),steppingOut:more.includes('out'),as:more.find(q=>q!=='out')})}
      else if(k==='light')s.lights.push({x:+w[0],z:+w[1],state:w[2]});
      else if(k==='eye'||k==='look')s[k]=w.map(Number);
      else if(k==='fov'||k==='seed')s[k]=+w[0];
      else throw new Error(`${name}: ${l}`);
    }
    return s;
  });
}

/** No real shop's name in a picture (they come with the map): each shop is called by what it sells, in its trade's colours. */
const TRADES={hairdresser:['Barbers','Hairdresser','Hair Salon'],takeaway:['Fish & Chips','Pizza Takeaway','Kebab House'],restaurant:['Restaurant','Curry House','Bistro'],convenience:['Newsagent','Food & Wine','Mini Market'],
  pub:['The Inn','Public House','Tavern'],cafe:['Café','Coffee Shop','Tea Room'],charity:['Charity Shop'],bank:['Bank'],pharmacy:['Pharmacy','Chemist'],supermarket:['Supermarket'],bookmaker:['Bookmaker'],
  'post-office':['Post Office'],'estate-agent':['Estate Agent','Lettings'],shop:['Bakery','Florist','Butcher','Greengrocer','Shoes','Books','Gifts','Hardware','Toys','Cycles','Carpets','Dry Cleaner','Optician','Pet Shop','Furniture','Jeweller']};
function plainShops(location){
  const used={};
  for(const b of location.buildings){
    if(!b.name||!b.business&&b.use!=='shop')continue;
    const trade=TRADES[b.business]?b.business:'shop',n=used[trade]=(used[trade]??-1)+1;
    b.name=TRADES[trade][n%TRADES[trade].length];delete b.brand;
  }
  for(const f of location.furniture)if(f.kind==='fuel-station'){f.name='PETROL';delete f.brand}
}
async function plainScene(route){
  const r=await route.fetch(),raw=Buffer.from(await r.body()),d=JSON.parse(raw[0]===0x1f?zlib.gunzipSync(raw):raw);
  if(d.location?.buildings)plainShops(d.location);
  await route.fulfill({status:200,contentType:'application/octet-stream',body:zlib.gzipSync(JSON.stringify(d),{level:1})});
}

async function launch(){return chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})}

/** A page with a route's scene open and held still, its own traffic and people ready to be placed. `seed`: who is about (the people's looks differ). */
async function open(browser,route,seed=1,shadows=1,people=[]){
  // (Opened and built as a very small picture: software drawing is slow, and the building waits for it.)
  const p=await browser.newPage({viewport:SMALL,deviceScaleFactor:2});
  p.on('pageerror',e=>console.log('page error',e.message.slice(0,160)));
  await p.route(/\/(scenes|centres)\/[^/]*\.json\.gz/,plainScene);
  await p.addInitScript(s=>{let a=s*7919;Math.random=()=>{a=(a+0x6d2b79f5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}},seed);
  // (A route's scene, or a practice of the app's own: practice/reverse-bay is its car park.)
  const practice=route.startsWith('practice/');
  await p.goto(`${BASE}/?${practice?`go=${route}&`:''}quality=desktop&shadows=${shadows}&time=day&weather=dry${people.length?`&people=${people.join()}`:''}`);
  await p.waitForFunction(()=>!!window.__drivingPractice);
  await p.waitForFunction(()=>window.__drivingPractice.people().animatedModelsLoaded,null,{timeout:60000});
  if(!practice)await p.evaluate(r=>window.__drivingPractice.openDecision(r),route);
  await p.waitForFunction(()=>{const b=document.getElementById('start-practice');return b?.offsetParent&&!b.disabled},null,{timeout:120000});
  await p.evaluate(()=>document.getElementById('start-practice').click());
  await p.waitForFunction(()=>window.__drivingPractice.session()==='running',null,{timeout:120000});
  await p.evaluate(()=>{window.__drivingPractice.mirrorsEnabled(false);document.getElementById('hud-pause').click()});
  await p.waitForFunction(()=>window.__drivingPractice.session()==='paused');
  return p;
}

/** Puts everyone where the picture has them: only those it names are in it. */
async function pose(p,s){
  await p.evaluate(async s=>{
    const dp=window.__drivingPractice,{scene,vehicle,crowd,people,cars,stops}=dp.stillScene(),rad=d=>d*Math.PI/180,t=dp.simTime();
    const l=s.learner;
    vehicle.state={...vehicle.state,position:{x:l.x,y:0,z:l.z},heading:rad(l.heading),speed:0,steerAngle:0};
    vehicle.indicators.state=l.signal;
    // (The gear is changed only while driving: on, changed and held again in one go, with no time passing.)
    if((dp.gear()==='reverse')!==!!l.reverse)for(const a of ['pause','gear','pause'])dp.act(a);
    // (Kept as first found: a scene can be posed again and again.)
    window.__crowd??=crowd.map(q=>({...q}));
    const near=stops.length?q=>stops.reduce((a,b)=>Math.hypot(a.lane.x-q.x,a.lane.z-q.z)<Math.hypot(b.lane.x-q.x,b.lane.z-q.z)?a:b):null;
    if(s.lights.length)for(const st of stops)st.state='red';
    for(const q of s.lights)near(q).state=q.state;
    // (The picture's own vehicles, each its model and colour: the drive's are out of it.)
    for(const c of cars){c.visible=false;c.speed=0;c.indicating='off'}
    await dp.stillCars(s.cars.map((q,i)=>({id:`still-${i}`,kind:q.kind,colour:q.colour,x:q.x,z:q.z,heading:rad(q.heading),signal:q.signal})));
    // (Who someone is drawn as: `person: walk x z heading step rb-man-5`.)
    const modelOf=(id,child)=>people.animated?.urls[people.animated.modelFor(id,child)]?.replace(/^.*\/|\.glb$/g,'');
    let added=0;for(const id of people.ids())if(id.startsWith('still-'))people.remove(id);
    const free={adult:crowd.filter((q,i)=>!window.__crowd[i].child),child:crowd.filter((q,i)=>window.__crowd[i].child)};
    crowd.forEach((q,i)=>{const o=window.__crowd[i];for(const k of Object.keys(q))if(!(k in o))delete q[k];Object.assign(q,o);q.away=true});
    const PAVEMENT=window.__crowd.find(q=>q.kind==='walker')?.y??.12;
    for(const w of s.people){
      const child=w.kind.startsWith('child');
      const own=free[child?'child':'adult'],as=w.as?own.findIndex(o=>modelOf(o.id,child)===w.as):0;
      let q=own.splice(Math.max(0,as),1)[0];
      const y=dp.surfaceAt(w.x,w.z)==='carriageway'?0:PAVEMENT,h=rad(w.heading),D=10+w.step,speed=1.3,dx=Math.sin(h),dz=-Math.cos(h);
      if(!q){
        // (A place with few people of its own, as the car park: someone added.)
        const walking=!w.kind.endsWith('stand'),n=added++;
        people.add({id:`still-${n}`,child,look:{top:[.2,.24,.3],legs:[.16,.17,.2],skin:[.8,.6,.48],hair:[.1,.08,.07],height:child?1.35:1.64+n*.07%.2,build:1,coat:0,hair_style:1},pose:()=>({x:w.x,y,z:w.z,heading:h,stride:D,walking})});
        continue;
      }
      for(const k of ['a','b','x','z','talking','heading','speed','offset'])delete q[k];
      delete q.away;
      if(w.kind.endsWith('stand'))Object.assign(q,{kind:'stander',x:w.x,z:w.z,y,heading:h,talking:true});
      // (Walking: that far along a stretch at this moment. `step` is where in their stride they are.)
      else Object.assign(q,{kind:'walker',a:{x:w.x-dx*D,z:w.z-dz*D},b:{x:w.x+dx*30,z:w.z+dz*30},y,speed,offset:D-t*speed});
    }
    for(const q of crowd)if(q.away){delete q.away;Object.assign(q,q.kind==='walker'?{a:{x:9e4,z:9e4},b:{x:9e4,z:9.1e4}}:{x:9e4,z:9e4})}
    // (A bay practice marks its bay and where to stop: not in a picture.)
    for(const m of scene.meshes)if(/^bay-(highlight|pin|ref)/.test(m.name))m.setEnabled(false);
    // (The driver's-seat door mirrors hang beside the car's own when it is seen from outside.)
    for(const m of scene.meshes)if(m.name.startsWith('mirror-'))m.layerMask=0;
    dp.stillView({eye:{x:s.eye[0],y:s.eye[1],z:s.eye[2]},look:{x:s.look[0],y:s.look[1],z:s.look[2]},fov:s.fov??44});
  },s);
}

/** The roads, houses and parked cars round the car built (a few milliseconds' work a frame). */
async function built(p,small=true){
  if(small)await p.setViewportSize(SMALL);
  let last='',same=0;
  for(let i=0;i<120&&same<5;i++){
    await p.waitForTimeout(400);
    const now=await p.evaluate(()=>{const s=window.__drivingPractice.sceneStats();return `${s.meshes} ${s.triangles} ${s.textures}`});
    same=now===last?same+1:0;last=now;
  }
}

async function shoot(p,out,scale=2){
  await p.addStyleTag({content:'body *{visibility:hidden!important}canvas:not(#drive-map){visibility:visible!important}'});
  await p.setViewportSize({width:270*scale,height:480*scale});
  // (Drawn a few times at its full size: shadows and the nearest models follow a frame or two behind.)
  await p.evaluate(()=>new Promise(r=>{let n=6;const f=()=>n--?requestAnimationFrame(f):r();f()}));
  await p.screenshot({path:out,type:'jpeg',quality:92,timeout:120000});
}

/** How many vehicles are whole in the picture, parked ones too, and those cut off at its edge near by. */
async function vehicles(p,s){
  return p.evaluate(s=>{
    const rad=d=>d*Math.PI/180,L=s.learner,h=rad(L.heading),[ex,ey,ez]=s.eye,[lx,ly,lz]=s.look,v=[lx-ex,ly-ey,lz-ez],n=Math.hypot(...v),F=v.map(q=>q/n),m=Math.hypot(F[0],F[2]),R=[-F[2]/m,0,F[0]/m],U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]],t=Math.tan(rad((s.fov??44)/2));
    const inside=(x,z,y)=>{const dx=x-L.x,dz=z-L.z,q=[dx*Math.cos(h)+dz*Math.sin(h)-ex,y-ey,-(dx*Math.sin(h)-dz*Math.cos(h))-ez],d=F[0]*q[0]+F[1]*q[1]+F[2]*q[2];return d>.5&&d<90&&Math.abs(R[0]*q[0]+R[2]*q[2])<=d*t&&Math.abs(U[0]*q[0]+U[1]*q[1]+U[2]*q[2])<=d*t*16/9};
    const all=[...s.cars.map(c=>({x:c.x,z:c.z,h:rad(c.heading),l:/^bus/.test(c.kind)?5.5:/^(cyclist|motorbike)/.test(c.kind)?.9:2.15})),...window.__drivingPractice.stillScene().parked.map(c=>({x:c.x,z:c.z,h:c.heading??0,l:2.1}))];
    let whole=0,cut=0;for(const c of all){const k=[-1,1].filter(a=>inside(c.x+Math.sin(c.h)*c.l*a,c.z-Math.cos(c.h)*c.l*a,.5)).length;if(k===2)whole++;else if(k===1&&Math.hypot(c.x-L.x,c.z-L.z)<30)cut++}
    return {whole,cut};
  },s);
}

module.exports={vehicles,readSet,launch,open,pose,built,shoot};
if(require.main===module)(async()=>{
  const [,,dir,...names]=process.argv,b=await launch();
  fs.mkdirSync(dir,{recursive:true});
  for(const s of readSet().filter(s=>!names.length||names.some(n=>s.name.toLowerCase().includes(n.toLowerCase())))){
    const p=await open(b,s.route,s.seed,1,s.people.flatMap(q=>q.as??[]));
    await pose(p,s);await built(p);await shoot(p,path.join(dir,`${s.name}.jpg`));
    const n=await vehicles(p,s);console.log(`${s.name}: ${n.whole} vehicles whole in the picture${n.cut?`, ${n.cut} cut off at the edge`:''}`);await p.close();
  }
  await b.close();
})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
