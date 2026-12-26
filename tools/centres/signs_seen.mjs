// The signs a learner needs as they see them: from their own way and eye height, over every scene a route is driven in.
//
//   node tools/centres/signs_seen.mjs [scene ids] [--part=1/4] [--list] [--json=file]
//
// - seen: each sign they pass that faces them (give way, STOP, limits, roundabout ahead, keep left, mini-roundabout, school), and
//   zebra beacons: in view all of the last 40 m (as far back as the road is the same one, not round a corner), and what is before it if not.
// - posts: in the road, nearer the kerb than .45 m, in a drive or the way to a door, on a crossing's dropped kerb, in a building, two in one spot.
// - missing: a signed mouth, a change of limit or a roundabout on the way with no sign; two limits that contradict one another.
// Changes nothing.
import fs from 'node:fs';
import {engine,cumOf,at,dist} from './draft/lib.mjs';
const args=process.argv.slice(2),ids=args.filter(a=>!a.startsWith('--')),[k,n]=(args.find(a=>a.startsWith('--part='))?.slice(7)??'1/1').split('/').map(Number),LIST=args.includes('--list'),JSONF=args.find(a=>a.startsWith('--json='))?.slice(7);
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),F=await E.L('/src/decision/framing.ts'),{surfaceAt,sampleRoad,pointAtAlong,roadHalfWidth,insidePolygon}=await E.L('/src/world/roadGeometry.ts');
const {segDistance}=await E.L('/tests/unit/decisionDrive.ts'),{oneWayEnds}=await E.L('/src/world/oneWay.ts'),{zebraBeacons}=await E.L('/src/world/zebraBeacons.ts'),{junctionMouths}=await E.L('/src/world/junctionControls.ts'),{limitChangeInto}=await E.L('/src/world/signage.ts'),{polesOf}=await E.L('/src/world/lightView.ts'),{CAR_MODELS,parkedSize}=await E.L('/src/assets/carSpecs.ts');
const EYE=1.2,NEAR=10,FAR=40,STEP=2.5,ACROSS=Math.cos(45*Math.PI/180),GRID=[-.8,-.4,0,.4,.8].flatMap(u=>[-.6,0,.6].map(v=>[u,v])),NEEDED=new Set(['give-way','stop','speed-limit','roundabout-ahead','keep-left','mini-roundabout','school','beacon','one-way']);
const rows=[],sum={scenes:0,passed:{},whole:{},short:{},causes:{},posts:{},missing:{}},add=(o,key)=>{o[key]=(o[key]??0)+1};
const note=(scene,what,kind,p,more='')=>{rows.push({scene,what,kind,x:+p.x.toFixed(1),z:+p.z.toFixed(1),more});if(LIST)console.log(scene,what,kind,`${p.x.toFixed(1)},${p.z.toFixed(1)}`,more)};
for(const id of (ids.length?ids:[...new Set(ALL_ROUTES.map(r=>r.scene))]).filter((_,i)=>i%n===k-1)){
  const routes=ALL_ROUTES.filter(r=>r.scene===id);
  let S;try{S=await E.loadScene(routes[0])}catch(e){console.log(id,'not laid out',e.message);continue}
  const {place,layout,signs,keepClear}=S,none={...place,blocks:[],woods:[]},poles=polesOf(place),roadOf=new Map(place.roads.map(r=>[r.id,r]));sum.scenes++;
  const beacons=zebraBeacons(place).map(b=>({id:b.id,road:roadOf.get(b.crossing.roadId),x:b.x,z:b.z,y:2.7}));
  const kinds=[['building',F.tallThings({...place,woods:[]},layout&&{colliders:layout.colliders,town:layout.town})],['tree',F.tallThings({...place,blocks:[]},layout&&{trees:layout.trees})],
    ['lamp post',F.tallThings(none,layout&&{lamps:layout.lamps}).map(t=>t.thin?{...t,halfWidth:.08,halfDepth:.08}:t)],['pole or container',F.tallThings(none,layout&&{items:layout.items})],['hedge or wall',F.tallThings(none,layout&&{strips:layout.strips})],
    ['bus shelter',F.tallThings(none,null,{panels:[],shelters:signs.shelters})],['traffic light',F.lightsInTheWay([...poles.primaries,...poles.secondaries])],
    ['parked vehicle',[...(layout?.cars??[]).map(c=>{const s=parkedSize(CAR_MODELS[c.model]);return {x:c.x,z:c.z,halfWidth:s.width/2,halfDepth:s.length/2,heading:c.heading,height:s.height,from:0}}),
      ...place.blocks.filter(b=>b.kind==='parked-vehicle').map(b=>({x:b.position.x,z:b.position.z,halfWidth:b.size.width/2,halfDepth:b.size.depth/2,heading:b.headingDeg*Math.PI/180,height:b.size.height,from:0}))]],
    ['zebra beacon',beacons.map(b=>({x:b.x,z:b.z,halfWidth:.06,halfDepth:.06,heading:0,height:2.9,from:0}))],
    ...signs.panels.filter(p=>p.posts.length).map(p=>[p.face.kind==='street-name'?'name plate':`${p.face.kind} sign`,F.tallThings(none,null,{panels:[p],shelters:[]}).map(t=>t.thin?{...t,halfWidth:.045,halfDepth:.045}:t),p.id])];
  const boxes=kinds.flatMap(([kind,list,own])=>list.map(t=>({kind,own,box:F.boxOf(t)})));
  const wanted=[...signs.panels.filter(p=>NEEDED.has(p.face.kind)).map(p=>({id:p.id,kind:p.face.kind,x:p.x,z:p.z,y:p.y,w:p.width/2,h:p.height/2,normal:p.normal})),...beacons.map(b=>({...b,kind:'beacon',w:.1,h:.1,normal:null}))];
  const ways=routes.map(r=>{const w=E.decisionPath(place,r,keepClear);return w&&{r,w,c:cumOf(w)}}).filter(Boolean),worst=new Map();
  for(const {r,w,c} of ways){
    // (A limit is signed on both sides and a zebra has two beacons: the better seen of each.)
    const best2=new Map(),pairOf=s=>s.kind==='speed-limit'?s.id.slice(0,-2):s.kind==='beacon'?s.id.replace(/-beacon-.*/,''):s.id;
    for(const s of wanted){
    // (Every time it is passed: the nearest place of each run of the way within 9 m of it.)
    let best=null;const passes=[];
    for(let i=0;i<=w.length;i++){const d=i<w.length?dist(w[i],s):Infinity;if(d<9.5){if(!best||d<best.d)best={d,i}}else if(best){passes.push(best);best=null}}
    for(const {i} of passes){
      const here=at(w,c,c[i]),ahead=c[i]+(s.x-here.x)*here.dx+(s.z-here.z)*here.dz,h=at(w,c,ahead-3);
      if(s.normal&&h.dx*-s.normal.x+h.dz*-s.normal.z<.7||ahead<NEAR+5)continue;
      // (A keep-left sign is for those who go by just left of it.)
      const right=-(s.x-here.x)*here.dz+(s.z-here.z)*here.dx;if(s.kind==='keep-left'&&(right<0||right>5))continue;
      const on=surfaceAt(place,h.x,h.z)?.roadId,near=s.road?.id??[...place.roads].map(q=>({q,d:sampleRoad(q,s.x,s.z).distance-roadHalfWidth(q)})).sort((a,b)=>a.d-b.d)[0]?.q.id;
      if(s.kind!=='keep-left'&&on!==near&&roadOf.get(on)?.name!==roadOf.get(near)?.name)continue;
      const close=boxes.filter(b=>b.own!==s.id&&Math.hypot(b.box.x-s.x,b.box.z-s.z)<FAR+15+b.box.reach&&!(s.kind==='beacon'&&b.kind==='zebra beacon'));
      let seenTo=null,full=NEAR,why=null,cut=false;
      for(let d=NEAR;d<=FAR&&ahead-d>0;d+=STEP){
        const e=at(w,c,ahead-d),l=Math.hypot(s.x-e.x,s.z-e.z);
        if(e.dx*h.dx+e.dz*h.dz<.64)break;   // round a corner: not this road yet
        full=d;
        if(((s.x-e.x)*e.dx+(s.z-e.z)*e.dz)/l<ACROSS){if(!cut){cut=true;why??='out to the side'}continue}
        const t={x:-(s.z-e.z)/l,z:(s.x-e.x)/l},eye={x:e.x+t.x*.35,y:EYE,z:e.z+t.z*.35},by={};let hid=0;
        for(const [u,v] of GRID){
          const q={x:s.x+t.x*u*s.w,y:s.y+v*s.h,z:s.z+t.z*u*s.w},b=close.find(b=>F.hidden(eye,q,[b.box]));
          if(b){hid++;add(by,b.kind)}
        }
        if(hid>=GRID.length/2){if(!cut)why=Object.entries(by).sort((a,b)=>b[1]-a[1])[0][0];cut=true}
        if(!cut)seenTo=d;
      }
      const o={s,r:r.id,seenTo:seenTo??0,full,why,x:s.x,z:s.z,whole:!cut},pair=pairOf(s),was=best2.get(pair);
      if(!was||o.full-o.seenTo<was.full-was.seenTo)best2.set(pair,o);
    }
    }
    for(const [key,o] of best2){const was=worst.get(key);if(!was||o.full-o.seenTo>was.full-was.seenTo)worst.set(key,o)}
  }
  for(const o of worst.values()){
    add(sum.passed,o.s.kind);
    if(o.whole)add(sum.whole,o.s.kind);
    else{add(sum.short,`${o.s.kind} ${o.seenTo<20?'under 20 m':'20 m or more'}`);add(sum.causes,`${o.s.kind}: ${o.why}`);note(id,'short',`${o.s.kind}: ${o.why}`,o.s,`seen ${o.seenTo} of ${o.full} m, ${o.r}, ${o.s.id}`)}
  }
  // ---- Posts ----
  const mine=signs.panels.filter(p=>p.face.kind!=='street-name').flatMap(p=>p.posts.map(q=>({x:q.x,z:q.z,kind:p.face.kind,id:p.id}))).concat(beacons.map(b=>({x:b.x,z:b.z,kind:'beacon',id:b.id,road:b.road})),poles.primaries.map(p=>({x:p.x,z:p.z,kind:'light',id:p.stop.id,pole:p.pole})),poles.secondaries.filter(p=>!p.on).map(p=>({x:p.x,z:p.z,kind:'light',id:`${p.stop.id}-far`})));
  const other=[...(layout?.lamps??[]).map((p,i)=>({x:p.x,z:p.z,kind:'lamp',id:`lamp-${i}`})),...(layout?.items??[]).filter(p=>p.kind!=='container'&&p.kind!=='pallets').map((p,i)=>({x:p.x,z:p.z,kind:p.kind,id:`item-${i}`})),...(layout?.trees??[]).map((p,i)=>({x:p.x,z:p.z,kind:'tree',id:`tree-${i}`}))];
  const inPad=(p,kind)=>(layout?.pads??[]).some(q=>q.kind===kind&&Math.hypot(q.corners[0].x-p.x,q.corners[0].z-p.z)<25&&insidePolygon(p,q.corners));
  const all=[...mine,...other];
  for(const p of [...mine,...other.filter(o=>o.kind==='lamp')]){
    const here=surfaceAt(place,p.x,p.z)?.kind,say=(what,more='')=>{add(sum.posts,`${p.kind}: ${what}`);note(id,'post',`${p.kind}: ${what}`,p,`${p.id} ${more}`)};
    if(p.kind!=='keep-left'&&p.kind!=='chevrons'){
      if(here==='carriageway')say('in the road');
      else if(Array.from({length:16},(_,i)=>i*Math.PI/8).some(a=>surfaceAt(place,p.x+Math.cos(a)*.4,p.z+Math.sin(a)*.4)?.kind==='carriageway'))say('under .4 m from a kerb');
      if(p.kind==='beacon'&&!here)say('on open ground');
      if(place.crossings.some(c=>{const r=roadOf.get(c.roadId);if(!r)return false;const q=sampleRoad(r,p.x,p.z);return Math.abs(q.along-c.along)<c.width/2&&q.distance<roadHalfWidth(r)+2.5}))say('on a crossing\'s dropped kerb');
    }
    if(p.pole!==false&&ways.some(({w})=>w.some((q,i)=>i&&Math.abs(q.x-p.x)<30&&Math.abs(q.z-p.z)<30&&segDistance(w[i-1],q,p)<1.2)))say('under 1.2 m from the learner\'s line');
    if(inPad(p,'drive'))say('in a drive');if(inPad(p,'path'))say('on the path to a door');
    if(place.buildings.some(b=>b.outline&&insidePolygon(p,b.outline)))say('in a building');
    const o=all.find(q=>q.id!==p.id&&(q.id>p.id||!mine.includes(q))&&Math.hypot(q.x-p.x,q.z-p.z)<(q.kind==='tree'?.45:.4));if(o)say(`with a ${o.kind}`,o.id);
  }
  // ---- Missing, and at odds ----
  const have=new Set(signs.panels.map(p=>p.id)),onWay=p=>ways.some(({w})=>w.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<9)),miss=(kind,p)=>{const way=onWay(p);add(sum.missing,`${kind}${way?' on the way':''}`);note(id,'missing',kind,p,way?'on the way':'')};
  for(const m of junctionMouths(place))if(m.signed&&!have.has(`${m.id}-sign`))miss(m.kind,pointAtAlong(m.road,m.lineAlong));
  const long=r=>cumOf(r.centreline).at(-1);
  for(const r of place.roads)for(const end of [false,true]){
    if(r.oneway&&end||long(r)<15||!limitChangeInto(place,r,end))continue;
    const key=`speed-${r.id}-${end?'end':'start'}`;
    if(!have.has(`${key}-l`)&&!have.has(`${key}-r`))miss('limit',end?r.centreline.at(-1):r.centreline[0]);
  }
  const said=new Set(),limits=signs.panels.filter(p=>p.face.kind==='speed-limit');
  limits.forEach((p,i)=>limits.slice(i+1).forEach(q=>{
    const side=Math.abs((q.x-p.x)*p.normal.z-(q.z-p.z)*p.normal.x),along=Math.abs((q.x-p.x)*p.normal.x+(q.z-p.z)*p.normal.z);
    if(p.normal.x*q.normal.x+p.normal.z*q.normal.z<.9||along>50||side>12||p.id.slice(0,-2)===q.id.slice(0,-2)||said.has(p.id.slice(0,-2)+q.id.slice(0,-2)))return;
    said.add(p.id.slice(0,-2)+q.id.slice(0,-2));
    const what=p.face.mph===q.face.mph?'the same limit twice within 50 m':'two limits within 50 m',way=onWay(p);add(sum.missing,what+(way?' on the way':''));note(id,'odds',what,p,`${p.face.mph} ${p.id}, ${q.face.mph} ${q.id} ${along.toFixed(0)} m${way?' on the way':''}`);
  }));
  // (One-way streets: their ends, those with a sign, and a no entry the learner is sent past.)
  for(const {road,out} of oneWayEnds(place)){
    const n=out?['l','r'].filter(s=>have.has(`no-entry-${road.id}-${s}`)).length:+have.has(`one-way-${road.id}`);
    add(sum.oneWay??={},out?`way out, ${n} no entry signs`:`way in, ${n} one-way signs`);
    if(out&&n)for(const {r,w,c} of ways){
      const q=pointAtAlong(road,cumOf(road.centreline).at(-1)-3),d=q.direction;let i=0;w.forEach((v,j)=>{if(dist(v,q)<dist(w[i],q))i=j});
      const g=at(w,c,c[i]);if(dist(w[i],q)<roadHalfWidth(road)&&g.dx*d.x+g.dz*d.z<-.7){add(sum.missing,'a no entry the learner is sent past');note(id,'odds','sent past a no entry',q,`${r.id} ${road.id}`)}
    }
  }
  const nearest=p=>place.roads.reduce((m,q)=>{if(!q.centreline.some(v=>Math.hypot(v.x-p.x,v.z-p.z)<250))return m;const d=sampleRoad(q,p.x,p.z).distance;return d<m.d?{q,d}:m},{q:null,d:12}).q;
  for(const {r,w,c} of ways){
    let against=0;
    for(let s=5;s<c.at(-1)-5;s+=3){const p=at(w,c,s),on=nearest(p);if(!on?.oneway){against=0;continue}const q=sampleRoad(on,p.x,p.z),d=pointAtAlong(on,q.along).direction;
      against=d.x*p.dx+d.z*p.dz<-.8?against+1:0;if(against===5){add(sum.missing,'the way against a one-way road');note(id,'odds','against a one-way road',p,`${r.id} ${on.id}`)}}
  }
}
if(JSONF)fs.writeFileSync(JSONF,JSON.stringify({sum,rows}));
console.log(JSON.stringify(sum));await E.vite.close();process.exit(0);
