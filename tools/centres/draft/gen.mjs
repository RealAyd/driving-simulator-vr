// node gen.mjs <spec.json> [--dry]   : writes src/decision/routes/<camel>Route<N>.ts and ...Paths.ts from a short spec.
import fs from 'node:fs';
import {engine,dist,cumOf,at as atS,project,roadAt,hdg,r1} from './lib.mjs';
import * as T from './templates.mjs';
const spec=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),dry=process.argv.includes('--dry');
const E=await engine();
const {ringWays,shifted}=await E.L('/src/decision/plan.ts');
const base={id:spec.id,scene:spec.scene,start:spec.start,through:spec.through.map(([x,z])=>({x,z})),actors:[],challenges:[],shifts:[]};
const {place,kerb,keepClear}=await E.loadScene(base);
let path=E.decisionPath(place,base,keepClear);if(!path){console.error('cannot plan');process.exit(1)}
let cum=cumOf(path);
// (`lanes`: the car kept to another lane from one distance to another, `left` metres over; everything after is placed on that way.)
const laneShifts=(spec.lanes??[]).map(h=>({from:atS(path,cum,h.fromS),to:atS(path,cum,h.toS),left:h.left}));
if(laneShifts.length){path=shifted(path,laneShifts);cum=cumOf(path)}
const LEN=cum.at(-1);
const P=s=>atS(path,cum,s);
const sig=new E.TrafficSignals(place);
const rings=E.roundaboutRings(place),ways=ringWays(place,path);
const warn=[];const W=m=>{warn.push(m);console.log('  WARN',m)};
const f1=v=>(Math.round(v*10)/10).toFixed(1);
const pt=v=>`p(${f1(v.x)},${f1(v.z)})`;
const polyDist=(c,p)=>{let m=Infinity;for(let i=1;i<c.length;i++){const a=c[i-1],b=c[i],dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l2));m=Math.min(m,Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z))}return m};
const halfW=r=>r.lanes.count*r.lanes.width/2;
/** A road's centreline carried on through the roads it runs into end to end (the least bend, under 55 degrees, 75 for a road of the same name). */
function chain(road){
  let poly=road.centreline.map(p=>({x:p.x,z:p.z}));const used=new Set([road.id]);
  const grow=()=>{let added=0;
    while(added<400){const e=poly.at(-1),pv=poly.at(-2),d0=Math.atan2(e.x-pv.x,e.z-pv.z);let best=null;
      for(const o of place.roads){if(used.has(o.id))continue;const c=o.centreline;
        for(const rev of [false,true]){const a=rev?c.at(-1):c[0],b=rev?c.at(-2):c[1];if(Math.hypot(a.x-e.x,a.z-e.z)>1.5)continue;
          let bend=Math.abs(Math.atan2(b.x-a.x,b.z-a.z)-d0);bend=Math.min(bend,2*Math.PI-bend);
          // (The road of the same name first: a side road can carry straight on where the road itself bends.)
          if(bend<(road.name&&o.name===road.name?75:55)*Math.PI/180){if(road.name&&o.name!==road.name)bend+=2;if(!best||bend<best.bend)best={o,rev,bend}}}}
      if(!best)break;used.add(best.o.id);const c=best.rev?[...best.o.centreline].reverse():best.o.centreline;
      for(const q of c.slice(1)){added+=Math.hypot(q.x-poly.at(-1).x,q.z-poly.at(-1).z);poly.push({x:q.x,z:q.z})}}};
  grow();poly.reverse();grow();poly.reverse();return poly;
}
/** A lane path planned on the scene's roads, as the car's own is. */
function plan(start,heading,through){
  const p=E.decisionPath(place,{...base,start:{x:start.x,z:start.z,headingDeg:heading},through,shifts:[]},keepClear);
  return p;
}
/** A road's own centreline between two distances along it (driven from `a` to `b`), offset into the left lane of travel. */
function lane(ch,cc,road,a,b,extra=0){const dir=b>=a?1:-1,off=(road.lanes.count/2-.5)*road.lanes.width*(road.oneway&&road.lanes.count===1?0:1)+extra,out=[];
  for(let s=a;dir>0?s<=b:s>=b;s+=dir*2.5){const q=atS(ch,cc,s),dx=q.dx*dir,dz=q.dz*dir;out.push({x:q.x+dz*off,z:q.z-dx*off})}
  return out}
const resample=(p,step=5)=>{const c=cumOf(p),out=[];for(let s=0;s<c.at(-1);s+=step){const q=atS(p,c,s);out.push({x:q.x,z:q.z})}out.push(p.at(-1));return out};
/** Along a road user's path: the first distance at which it is within `near` metres of the car's way between s0 and s1. */
function meetAt(ap,s0,s1,near=3.5,from=0){const c=cumOf(ap);for(let s=from;s<=c.at(-1);s+=.5){const q=atS(ap,c,s),o=project(path,cum,q,s0,s1);if(o&&o.d<near)return s}return null}
const along=(ap,q)=>project(ap,cumOf(ap),q).s;
const apt=(ap,s)=>{const q=atS(ap,cumOf(ap),s);return {x:q.x,z:q.z}};
const CARS=[['white car','#e5e7eb'],['grey car','#9ca3af'],['blue car','#1d4ed8'],['red car','#b91c1c'],['black car','#1f2328'],['silver car','#cbd5e1']];let carN=0;
const PEDS=['#b45309','#7c3aed','#0e7490','#be123c'];let pedN=0;
const actors=[],chall=[],before=[],shifts=[],rows=[],marks=[],aheadKeys=[];
for(const h of laneShifts)shifts.push(`{from:${pt(h.from)},to:${pt(h.to)},left:${h.left}}`);
for(const h of spec.shifts??[])shifts.push(`{from:${pt(P(h.fromS))},to:${pt(P(h.toS))},left:${h.left}}`);
const CN=id=>id.toUpperCase().replace(/-/g,'_');
function vehicle(c,ap,doc,speed){const [name,colour]=CARS[carN++%CARS.length];const id=c.actorId??`${c.id}-car`;
  const near=kerb.filter(k=>ap.some((p,i)=>i>0&&polyDist([ap[i-1],p],k)<k.halfWidth+1.2));if(near.length)W(`${id}: path passes ${near.length} parked car(s) too close`);
  actors.push({id,name,colour,speed,path:ap,doc});c.actorName=name;return id}
const chk=(c,cond,msg)=>{if(!cond)W(`${c.id}: ${msg}`)};
const mark=(c,s,kind)=>{const q=P(s);marks.push([r1(q.x),r1(q.z)]);c._s=s;c._kind=kind};
const place3=(a,b,cc)=>`      place:{\n        ${a},\n        ${b}${cc?`,\n        ${cc}`:''}\n      },`;
const frame=(yaw,pitch,shift)=>`frame:{yaw:${yaw},pitch:${pitch}${shift===undefined?'':`,shift:${shift}`}}`;
const st=s=>s.replace(/'/g,"\\'");
let lastPull=null;
for(const c of spec.challenges){
  console.log(`${c.id} (${c.type})`);
  let body='',head='';
  if(c.type==='emerge'){
    const major=roadAt(place.roads,P(c.at+14)).road,need=halfW(major)+(c.back??5.0);
    let lineS=null;for(let s=c.at+5;s>c.at-45;s-=.25)if(polyDist(major.centreline,P(s))>=need){lineS=s;break}
    if(c.line!==undefined)lineS=c.line;
    const approachS=lineS-18,dA=P(c.at+25),ch=chain(major),cc=cumOf(ch),J=project(ch,cc,P(c.at+6)),cd=atS(ch,cc,J.s),sign=Math.sign(cd.dx*dA.dx+cd.dz*dA.dz)||1;
    const speed=c.speed??9;let ap;
    if(c.dir==='left'){const back=Math.min(95,sign>0?J.s-2:cc.at(-1)-J.s-2);chk(c,back>=40,`only ${Math.round(back)} m of ${major.name} before the junction`);
      const on=Math.min(c.run??150,sign>0?cc.at(-1)-J.s-2:J.s-2);ap=c.actorVia?plan(atS(ch,cc,J.s-sign*back),hdg(atS(ch,cc,J.s-sign*back).dx*sign,atS(ch,cc,J.s-sign*back).dz*sign),c.actorVia.map(([x,z])=>({x,z}))):lane(ch,cc,major,J.s-sign*back,J.s+sign*on);
    }else{const back=Math.min(c.lead??95,sign>0?cc.at(-1)-J.s-2:J.s-2),on=Math.min(90,sign>0?J.s-2:cc.at(-1)-J.s-2);chk(c,back>=40,`only ${Math.round(back)} m of ${major.name} before the junction`);
      const q0=atS(ch,cc,J.s+sign*back);ap=c.actorVia?plan(q0,hdg(-q0.dx*sign,-q0.dz*sign),c.actorVia.map(([x,z])=>({x,z}))):lane(ch,cc,major,J.s+sign*back,J.s-sign*on)}
    if(!ap){W(`${c.id}: the road user's path cannot be planned`);continue}
    const meet=c.dir==='left'?meetAt(ap,lineS-2,c.at+45):meetAt(ap,lineS,c.at+18,1.5);if(meet===null){let m=1e9,ms=0;const cc2=cumOf(ap);for(let q=0;q<cc2.at(-1);q+=1){const o=project(path,cum,atS(ap,cc2,q),lineS,c.at+18);if(o&&o.d<m){m=o.d;ms=q}}W(`${c.id}: road user never meets the car's way (nearest ${m.toFixed(1)} m at ${ms} m along; its path (${ap[0].x.toFixed(0)},${ap[0].z.toFixed(0)}) to (${ap.at(-1).x.toFixed(0)},${ap.at(-1).z.toFixed(0)}), ${Math.round(cc2.at(-1))} m; line ${Math.round(lineS)} at (${P(lineS).x.toFixed(0)},${P(lineS).z.toFixed(0)}))`);continue}
    const Tm=c.dir==='left'?2.8:3.4;ap=ap.slice();const total=cumOf(ap).at(-1);
    const cut=Math.min(total,meet+(c.dir==='left'?(c.run??150)-10:c.run??140));ap=resample(ap.filter((_,i)=>cumOf(ap)[i]<=cut));
    const wl=apt(ap,Math.max(0,meet-Tm*speed)),wc=apt(ap,meet+(c.dir==='left'?32:24));
    chk(c,meet-Tm*speed>32,`road user starts only ${Math.round(meet-Tm*speed)} m before its point`);
    const id=vehicle(c,ap,`${c.dir==='left'?'Along':'Along'} ${c.to} from the right, past the end of ${c.from}.`,speed);
    chk(c,P(approachS)&&c.I<approachS-10,`instruction ${Math.round(approachS-c.I)} m before the approach pause`);
    const end=c.end??c.at+50;
    head=`      turn:'${c.dir}',\n      title:'Emerging, ${c.dir} turn',\n      where:'${st(`${c.leaving?'Leaving the test centre: the':'The'} end of ${c.from}, ${c.dir} on to ${c.to}`)}',\n      instruction:'At the end of the road, turn ${c.dir}, please.',\n      instructAt:${pt(P(c.I))},\n      starts:[{actor:'${id}',at:${pt(P(c.I))},delay:0}],\n      endAt:${pt(P(end))},\n      quiet:[{x:${Math.round(P(lineS).x)},z:${Math.round(P(lineS).z)},radius:18},{x:${Math.round(wl.x)},z:${Math.round(wl.z)},radius:14}],\n`+
      place3(`approach:{pause:{kind:'moving',at:${pt(P(approachS))}},${frame(0,22)},state:'${st(`On ${c.from}, ${c.to} ahead.`)}'}`,
        `line:{pause:{kind:'stop',at:${pt(P(lineS))}},when:{actor:'${id}',at:${pt(wl)}},${frame(-60,26)},state:'At the give way line.'}`,
        `clear:{pause:{kind:'stop',at:${pt(P(lineS))}},when:{actor:'${id}',at:${pt(wc)}},${frame(c.dir==='left'?10:-10,26)},state:'Still at the give way line.'}`);
    before.push(`  '${c.id}':{first:'approach',second:'line',place:{pause:{kind:'stop',at:${pt(P(lineS))}},when:{actor:'${id}',at:${pt(wl)}},${frame(-60,40,-4)},\n    state:'${st(`At the end of ${c.from}, at the edge of ${c.to}.`)}'}}`);
    body=T.emerge(c);mark(c,lineS,`emerging-${c.dir}`);c._end=end;
    rows.push([`Emerging ${c.dir}: ${c.from} on to ${c.to}`,`A ${c.actorName} from the right`,`Mirrors, signal ${c.dir}; look right, give way; look right and left, go`]);
    console.log(`  line ${Math.round(lineS)} approach ${Math.round(approachS)} meet ${Math.round(meet)} m along its path (${Math.round(total)} m planned)`);
  }else if(c.type==='right'){
    const old=roadAt(place.roads,P(c.at-30)).road,ds=[];for(let s=c.at-50;s<=c.at-30;s+=2)ds.push(polyDist(old.centreline,P(s)));ds.sort((a,b)=>a-b);const b0=ds[ds.length>>1];
    let stopS=c.at-30;for(let s=c.at-30;s<=c.at+2;s+=.25){if(Math.abs(polyDist(old.centreline,P(s))-b0)<.15)stopS=s;else break}
    stopS=c.stop??stopS-1.5;const approachS=stopS-24,d0=P(stopS-10),ch=chain(old),cc=cumOf(ch),J=project(ch,cc,P(stopS)),cd=atS(ch,cc,J.s),sign=Math.sign(cd.dx*d0.dx+cd.dz*d0.dz)||1;
    const ahead=Math.min(c.ahead??110,sign>0?cc.at(-1)-J.s-2:J.s-2),behind=Math.min(c.behind??110,sign>0?J.s-2:cc.at(-1)-J.s-2);chk(c,ahead>=55,`only ${Math.round(ahead)} m of ${old.name} beyond the turn`);
    const speed=c.speed??9;
    const s0q=atS(ch,cc,J.s+sign*ahead);let ap=c.actorVia?plan(s0q,hdg(-s0q.dx*sign,-s0q.dz*sign),c.actorVia.map(([x,z])=>({x,z}))):lane(ch,cc,old,J.s+sign*ahead,J.s-sign*behind,c.actorExtra??(old.lanes.width<3.3?Math.min(.5,3.3-old.lanes.width+.2):0));console.log(`  ${old.name}: lanes ${old.lanes.count} x ${old.lanes.width}; the car ${polyDist(old.centreline,P(stopS)).toFixed(2)} m from the centre line at its stop (usual ${b0.toFixed(2)})`);if(!ap){W(`${c.id}: oncoming path cannot be planned`);continue}
    const meet=meetAt(ap,stopS+3,c.at+25,2.2);if(meet===null){W(`${c.id}: oncoming car never crosses the car's turn`);continue}
    const pass=along(ap,P(stopS));ap=resample(ap.filter((_,i)=>cumOf(ap)[i]<=pass+150));
    const wl=apt(ap,Math.max(0,meet-3.2*speed)),wc=apt(ap,pass+21);
    chk(c,meet-3.2*speed>32,`oncoming car starts only ${Math.round(meet-3.2*speed)} m before its point`);
    const id=vehicle(c,ap,`Along ${c.road} towards the car waiting to turn right.`,speed);
    chk(c,c.I<approachS-10,`instruction ${Math.round(approachS-c.I)} m before the approach pause`);
    const end=c.end??c.at+28;
    head=`      turn:'right',\n      title:'Right turn across oncoming traffic',\n      where:'${st(`${c.road}, right into ${c.to}`)}',\n      instruction:'Take the next road on the right, please.',\n      instructAt:${pt(P(c.I))},\n      starts:[{actor:'${id}',at:${pt(P(c.I))},delay:0}],\n      endAt:${pt(P(end))},\n      quiet:[{x:${Math.round(P(stopS).x)},z:${Math.round(P(stopS).z)},radius:14},{x:${Math.round(wl.x)},z:${Math.round(wl.z)},radius:22},{x:${Math.round(P(c.I).x)},z:${Math.round(P(c.I).z)},radius:16}],\n`+
      place3(`approach:{pause:{kind:'moving',at:${pt(P(approachS))}},${frame(0,20)},state:'${st(`On ${c.road}.`)}'}`,
        `centre:{pause:{kind:'stop',at:${pt(P(stopS))}},when:{actor:'${id}',at:${pt(wl)}},${frame(0,32)},\n          state:'${st(`Waiting to turn right into ${c.to}.`)}'}`,
        `clear:{pause:{kind:'stop',at:${pt(P(stopS))}},when:{actor:'${id}',at:${pt(wc)}},${frame(40,32)},\n          state:'Still waiting to turn right.'}`);
    before.push(`  '${c.id}':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:${pt(P(stopS))}},when:{actor:'${id}',at:${pt(wl)}},${frame(-10,40,-4)},\n    state:'${st(`Waiting to turn right into ${c.to}.`)}'}}`);
    body=T.right(c);mark(c,stopS,'right-turn');c._end=end;
    rows.push([`Right turn across oncoming traffic: ${c.road} into ${c.to}`,`A ${c.actorName} coming towards`,'Mirrors, signal right; wait; check the side road, turn']);
    console.log(`  stop ${Math.round(stopS)} approach ${Math.round(approachS)} meet ${Math.round(meet)} pass ${Math.round(pass)}`);
  }else if(c.type==='ped'){
    const X=P(c.at),L={x:X.dz,z:-X.dx},off=[-5.2,-1.7,1.8,5.3,8.8].map(o=>c.side==='right'?3.6-o:o),pp=off.map(o=>({x:X.x-L.x*o,z:X.z-L.z*o}));
    const id=`${c.id}`,colour=PEDS[pedN++%PEDS.length];actors.push({id,name:'pedestrian',colour,speed:1.3,kind:'pedestrian',path:pp,doc:`Across ${c.road} from the ${c.side==='right'?'far':'near'} footway.`});
    const approachS=c.at-(c.see??38),heldS=c.at-16,I=c.I??c.at-62,end=c.end??c.at+37;c.I=I;
    {const near=kerb.filter(k=>pp.some((q,i)=>i>0&&polyDist([pp[i-1],q],k)<k.halfWidth+1.2));if(near.length)W(`${c.id}: the pedestrian's path passes ${near.length} parked car(s)`)}
    head=`      title:'Pedestrian stepping out',\n      where:'${st(`${c.road}, someone stepping out`)}',\n      instruction:'Follow the road ahead, please.',\n      instructAt:${pt(P(I))},\n      starts:[{actor:'${id}',at:${pt(P(I))},delay:0}],\n      endAt:${pt(P(end))},\n      quiet:[{x:${Math.round(X.x)},z:${Math.round(X.z)},radius:26}],\n`+
      place3(`approach:{pause:{kind:'moving',at:${pt(P(approachS))}},when:{actor:'${id}',at:${pt(pp[1])}},${frame(0,28)},\n          state:'${st(`On ${c.road}.`)}'}`,
        `held:{pause:{kind:'stop',at:${pt(P(heldS))}},when:{actor:'${id}',at:${pt(pp[3])}},${frame(0,26)},\n          state:'Stopped short of where the pedestrian crossed.'}`);
    body=T.ped();mark(c,c.at,'pedestrian');c._end=end;aheadKeys.push(c.id);
    rows.push([`Pedestrian stepping out: ${c.road}`,'A pedestrian crossing','Interior mirror, slow and stop; go once across']);
  }else if(c.type==='sideped'){
    // The side road's mouth: `into` metres past the turn (at), across the road there, from its far side to its near one.
    const X=P(c.at+(c.into??11)),side=roadAt(place.roads,P(c.at+25)).road,o0=Math.min(...place.roads.filter(r=>r===side||(r.name&&r.name===side.name)).map(r=>polyDist(r.centreline,X))),hw=halfW(side),near=-(hw-o0+2.6),far=hw+o0+2.6,step=(far-near)/4;
    const pp=[0,1,2,3,4].map(k=>far-step*k).map(o=>({x:X.x-X.dz*o,z:X.z+X.dx*o})),id=c.id+'-pedestrian',colour=PEDS[pedN++%PEDS.length];
    actors.push({id,name:'pedestrian',colour,speed:1.3,kind:'pedestrian',path:pp,doc:`Across the end of ${c.to}.`});
    {const cars=kerb.filter(k=>pp.some((q,i)=>i>0&&polyDist([pp[i-1],q],k)<k.halfWidth+1.2));if(cars.length)W(`${c.id}: the pedestrian's path passes ${cars.length} parked car(s)`)}
    const stopS=c.stop??c.at-9,approachS=stopS-24,I=c.I??approachS-30,end=c.end??c.at+45;c.I=I;chk(c,I<approachS-10,`instruction ${Math.round(approachS-I)} m before the approach pause`);
    const wl=apt(pp,far-1.2),wc=apt(pp,far-near-.6);
    head=`      turn:'left',\n      title:'Left turn, someone crossing the side road',\n      where:'${st(`${c.road}, left into ${c.to}`)}',\n      instruction:'${st(c.instruction??'Take the next road on the left, please.')}',\n      instructAt:${pt(P(I))},\n      starts:[{actor:'${id}',at:${pt(P(I))},delay:0}],\n      endAt:${pt(P(end))},\n      quiet:[{x:${Math.round(X.x)},z:${Math.round(X.z)},radius:20},{x:${Math.round(P(c.at).x)},z:${Math.round(P(c.at).z)},radius:16}],\n`+
      place3(`approach:{pause:{kind:'moving',at:${pt(P(approachS))}},${frame(0,22)},state:'${st(`On ${c.road}, ${c.to} ahead on the left.`)}'}`,
        `mouth:{pause:{kind:'stop',at:${pt(P(stopS))}},when:{actor:'${id}',at:${pt(wl)}},${frame(...(c.look??[10,30]))},\n          state:'${st(`Waiting to turn left into ${c.to}.`)}'}`,
        `clear:{pause:{kind:'stop',at:${pt(P(stopS))}},when:{actor:'${id}',at:${pt(wc)}},${frame(...(c.look??[10,30]))},\n          state:'Still waiting to turn left.'}`);
    before.push(`  '${c.id}':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:${pt(P(stopS))}},when:{actor:'${id}',at:${pt(wl)}},panel:'right',${frame(...(c.look??[10,40,-2]))},\n    state:'${st(`Waiting to turn left into ${c.to}.`)}'}}`);
    body=T.sideped(c);mark(c,stopS,'left-turn');c._end=end;
    rows.push([`Left turn, someone crossing the side road: ${c.road} into ${c.to}`,'A pedestrian crossing the end of the road','Mirrors, signal left; wait; look into the road, left mirror, go']);
    console.log(`  stop ${Math.round(stopS)} approach ${Math.round(approachS)} side road half width ${hw.toFixed(1)}`);
  }else if(c.type==='zebra'||c.type==='crossing'){
    const zeb=c.type==='zebra';
    const C=place.crossings.map(k=>{const r=place.roads.find(x=>x.id===k.roadId);if(!r)return null;const q=atS(r.centreline,cumOf(r.centreline),k.along);return {x:q.x,z:q.z,kind:k.kind}}).filter(Boolean).sort((a,b)=>dist(a,P(c.at))-dist(b,P(c.at)))[0];
    chk(c,dist(C,P(c.at))<8&&(C.kind==='zebra')===zeb,`nearest crossing is ${C.kind}, ${Math.round(dist(C,P(c.at)))} m off`);
    const sC=project(path,cum,C,c.at-30,c.at+30).s,X=P(sC),R={x:-X.dz,z:X.dx},pp=[-2,-1,0,1,2].map(k=>({x:C.x+R.x*k*3.5,z:C.z+R.z*k*3.5}));
    const sl=zeb?null:sig.stops.map(q=>project(path,cum,q.lane,sC-12,sC+2)).filter(o=>o&&o.d<3.5).sort((x,y)=>x.s-y.s)[0];const stopS=zeb?sC-8.6:Math.min(sC-7.5,(sl?sl.s:sC)-6.5),approachS=stopS-(zeb?42:36),I=c.I??approachS-25,end=c.end??sC+25;c.I=I;
    const id=`${c.id}-pedestrian`,colour=PEDS[pedN++%PEDS.length];actors.push({id,name:'pedestrian',colour,speed:1.3,kind:'pedestrian',path:pp,doc:`Across ${c.road} on the ${zeb?'zebra':'signal'} crossing.`});
    const w=s=>apt(pp,s),lr=zeb?'':`lights:'red',`,stg=zeb?'zebra':'line';
    chk(c,I<approachS-8,`instruction ${Math.round(approachS-I)} m before the approach pause`);
    head=`      title:'${zeb?'Zebra crossing':'Pedestrian crossing'}',\n      where:'${st(`${c.road}, the ${zeb?'zebra':'signal'} crossing`)}',\n      instruction:'Follow the road ahead, please.',\n      instructAt:${pt(P(I))},\n      starts:[{actor:'${id}',at:${pt(P(I))},delay:0}],\n${zeb?'':`      lights:p(${C.x.toFixed(2)},${C.z.toFixed(2)}),\n`}      endAt:${pt(P(end))},\n      quiet:[{x:${Math.round(C.x)},z:${Math.round(C.z)},radius:18}],\n`+
      place3(`approach:{pause:{kind:'moving',at:${pt(P(approachS))}},${lr}${frame(0,24)},state:'${st(`On ${c.road}, the crossing ahead.`)}'}`,
        `${stg}:{pause:{kind:'stop',at:${pt(P(stopS))}},${lr}when:{actor:'${id}',at:${pt(w(5.9))}},${frame(0,30)},\n          state:'Stopped at the crossing.'}`,
        `clear:{pause:{kind:'stop',at:${pt(P(stopS))}},${lr}when:{actor:'${id}',at:${pt(w(13.4))}},${frame(0,30)},\n          state:'Still at the crossing.'}`);
    before.push(`  '${c.id}':{first:'approach',second:'${stg}',place:{pause:{kind:'moving',at:${pt(P(approachS))}},${lr}when:{actor:'${id}',at:${pt(w(1))}},panel:'right',${frame(0,44,4)},\n    state:'${st(`On ${c.road}, the crossing just ahead.`)}'}}`);
    body=T.crossing(c);mark(c,stopS,'crossing');c._end=end;aheadKeys.push(c.id);
    rows.push([`${zeb?'Zebra crossing':'Pedestrian crossing (lights)'}: ${c.road}`,'A pedestrian on the crossing','Interior mirror, slow; wait; look both ways, go']);
    console.log(`  crossing ${Math.round(sC)} stop ${Math.round(stopS)} approach ${Math.round(approachS)} I ${Math.round(I)}`);
  }else if(c.type==='lights'){
    const cands=sig.stops.map(s=>({s,o:project(path,cum,s.lane,c.at-25,c.at+25)})).filter(x=>x.o&&x.o.d<3.5).sort((a,b)=>Math.abs(a.o.s-c.at)-Math.abs(b.o.s-c.at));
    if(!cands.length){W(`${c.id}: no stop line near ${c.at}`);continue}
    const Lp=cands[0].s.lane,sL=cands[0].o.s,grp=place.signals.find(g=>g.id===cands[0].s.group);
    const stopS=sL-6.5,approachS=stopS-21,I=c.I??approachS-20,end=c.end??sL+(c.dir?42:35);c.I=I;
    chk(c,I<approachS-8,`instruction ${Math.round(approachS-I)} m before the approach pause`);
    const q=c.quietAt??[grp.position.x,grp.position.z];
    head=`${c.dir?`      turn:'${c.dir}',\n`:''}      title:'Traffic lights, ${c.dir?`${c.dir} turn`:'ahead'}',\n      where:'${st(c.dir?`${c.road}, ${c.dir} at the lights on to ${c.to}`:`${c.road}, the lights at ${c.to}`)}',\n      instruction:'${c.instruction?st(c.instruction):c.dir?`At the traffic lights, turn ${c.dir}, please.`:'Follow the road ahead, please.'}',\n      instructAt:${pt(P(I))},\n      starts:[],\n      lights:p(${Lp.x.toFixed(1)},${Lp.z.toFixed(1)}),${c.all?'lightsAll:true,':''}\n      endAt:${pt(P(end))},\n      quiet:[{x:${Math.round(q[0])},z:${Math.round(q[1])},radius:${c.quietR??24}}${(c.quietMore??[]).map(([x,z,r])=>`,{x:${x},z:${z},radius:${r}}`).join('')}],\n`+
      place3(`approach:{pause:{kind:'moving',at:${pt(P(approachS))}},lights:'red',${frame(0,24)},state:'${st(`Approaching the lights on ${c.road}.`)}'}`,
        `line:{pause:{kind:'stop',at:${pt(P(stopS))}},lights:'red',${frame(0,30)},state:'Stopped at the stop line.'}`,
        `clear:{pause:{kind:'stop',at:${pt(P(stopS))}},lights:'red',${frame(10,30)},state:'At the stop line. The lights have turned green.'}`);
    before.push(`  '${c.id}':{first:'approach',second:'line',place:{pause:{kind:'moving',at:${pt(P(approachS))}},lights:'red',${frame(0,44,c.dir==='right'?4:-4)},\n    state:'${st(`Approaching the lights on ${c.road}. They are red.`)}'}}`);
    body=T.lights(c);mark(c,stopS,'lights');c._end=end;if(!c.dir)aheadKeys.push(c.id);
    rows.push([`Traffic lights, ${c.dir??'ahead'}: ${c.road}${c.dir?` on to ${c.to}`:` at ${c.to}`}`,'(lights red)',c.dir?`Mirrors, signal ${c.dir}; wait at the line; look, go on green`:'Interior mirror, slow; wait at the line; look, go on green']);
    console.log(`  stop line ${Math.round(sL)} (${grp.id} ${grp.kind}) stop ${Math.round(stopS)} approach ${Math.round(approachS)} I ${Math.round(I)}`);
  }else if(c.type==='pullup'){
    const lf=c.left??.5,approachS=c.stop-25,Sp=P(c.stop),sh={x:Sp.x+Sp.dz*lf,z:Sp.z-Sp.dx*lf};
    const from=Math.max(2,c.I-80),to=Math.min(LEN-2,c.stop+150),cp=[];
    const smooth=t=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)};
    for(let s=from;s<=to;s+=5){const q=P(s),o=1.9*Math.min(smooth((s-(c.stop-30))/15),smooth((c.stop+32-s)/15));cp.push({x:q.x-q.dz*o,z:q.z+q.dx*o})}
    actors.push({id:c.cyclist??'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:cp,doc:`Along ${c.road} behind the car, out round it at the kerb, and on.`});
    {const near=kerb.filter(k=>cp.some((q,i)=>i>0&&polyDist([cp[i-1],q],k)<k.halfWidth+1.2));if(near.length)W(`${c.id}: the cyclist's path passes ${near.length} parked car(s): ${near.map(k=>`(${k.x.toFixed(0)},${k.z.toFixed(0)})`).join(' ')}`)}
    shifts.push(`{from:${pt(P(approachS))},to:${pt(sh)},left:${lf}}`);lastPull={c,cp,sh};
    chk(c,c.I<approachS-12,`instruction ${Math.round(approachS-c.I)} m before the approach pause`);
    head=`      turn:'left',\n      title:'Pulling up on the left',\n      where:'${st(`${c.road}, on the straight`)}',\n      instruction:'Pull up on the left at a convenient place, please.',\n      instructAt:${pt(P(c.I))},\n      starts:[{actor:'${c.cyclist??'cyclist'}',at:${pt(P(c.I))},delay:0}],\n      endAt:${pt(sh)},\n      selfCancel:false,\n      quiet:[{x:${Math.round(sh.x)},z:${Math.round(sh.z)},radius:36}],\n`+
      place3(`approach:{pause:{kind:'moving',at:${pt(P(approachS))}},${frame(-15,28)},state:'${st(`On ${c.road}.`)}'}`,`stopped:{pause:{kind:'stop',at:${pt(sh)}},${frame(20,30)},state:'Stopped at the kerb.'}`);
    body=T.pullup();mark(c,c.stop,'pull-up');c._end=c.stop;
    rows.push([`Pull up on ${c.road}`,'A cyclist behind','Mirrors, place, signal; handbrake, neutral, cancel signal']);
  }else if(c.type==='moveoff'){
    const {c:pu,cp,sh}=lastPull,cid=pu.cyclist??'cyclist',end=c.end??pu.stop+35;c.I=pu.stop;
    const w=d=>apt(cp,along(cp,P(pu.stop))+d);
    head=`      turn:'right',\n      title:'Moving off',\n      where:'${st(`${pu.road}, from the kerb`)}',\n      instruction:'Move off when you\\'re ready, please.',\n      instructAt:${pt(sh)},\n      starts:[{actor:'${cid}',at:${pt(P(pu.I))},delay:0}],\n      endAt:${pt(P(end))},\n      quietUntil:${pt(P(Math.min(LEN-3,c.quietUntilS??pu.stop+75)))},\n      quiet:[{x:${Math.round(sh.x)},z:${Math.round(sh.z)},radius:42}${(c.quietMore??[]).map(([x,z,r])=>`,{x:${x},z:${z},radius:${r}}`).join('')}],\n`+
      place3(`check:{pause:{kind:'stop',at:${pt(sh)}},when:{actor:'${cid}',at:${pt(w(-21))}},${frame(-155,26)},\n          state:'Stopped at the kerb, handbrake on.'}`,`clear:{pause:{kind:'stop',at:${pt(sh)}},when:{actor:'${cid}',at:${pt(w(35))}},${frame(-170,26)},\n          state:'Still at the kerb.'}`);
    body=T.moveoff();mark(c,pu.stop+3,'move-off');c._end=end;
    rows.push(['Move off','The cyclist coming past','Mirror and blind spot, wait; again, go']);
  }else if(c.type==='mini'||c.type==='roundabout'){
    const mini=c.type==='mini',what=mini?'mini-roundabout':'roundabout',speed=c.speed??8;let M,sM,lineS;
    if(mini){M=place.junctions.filter(j=>j.kind==='mini-roundabout').map(j=>({...j.position,r:j.radius,entries:j.entries})).sort((a,b)=>dist(a,P(c.at))-dist(b,P(c.at)))[0];sM=project(path,cum,M,c.at-40,c.at+40).s;lineS=c.line??sM-(M.r+5.5)}
    else{const g=rings.map(r=>({...r.position,r:r.reach})).sort((a,b)=>dist(a,P(c.at))-dist(b,P(c.at)))[0];M=g;sM=project(path,cum,M,c.at-80,c.at+80).s;const w=ways.filter(x=>Math.abs(x.on-c.at)<90).sort((a,b)=>Math.abs(a.on-c.at)-Math.abs(b.on-c.at))[0];if(!w){W(`${c.id}: the way does not go on to a ring near ${c.at}`);continue}lineS=c.line??w.on-2.65;c._off=w.off}
    const approachS=lineS-28;let ap;
    if(c.actorFromS!==undefined){const q=P(c.actorFromS);ap=plan({x:q.x,z:q.z},hdg(-q.dx,-q.dz),c.actorVia.map(([a,b])=>({x:a,z:b})))}
    else if(c.actorFrom){const [x,z,h]=c.actorFrom;ap=plan({x,z},h,c.actorVia.map(([a,b])=>({x:a,z:b})))}
    else{
      const arms=(M.entries??[]).map(id=>place.roads.find(r=>r.id===id)).filter(Boolean).map(r=>{const cl=r.centreline,rev=dist(cl.at(-1),M)<dist(cl[0],M),c2=rev?[...cl].reverse():cl,q=atS(c2,cumOf(c2),Math.min(15,cumOf(c2).at(-1)));return {r,b:hdg(q.x-M.x,q.z-M.z)}});
      const bC=hdg(P(sM-18).x-M.x,P(sM-18).z-M.z),da=(a,b)=>{const d=Math.abs(a-b)%360;return Math.min(d,360-d)};
      const carArm=arms.slice().sort((a,b)=>da(a.b,bC)-da(b.b,bC))[0],rest=arms.filter(a=>a!==carArm);
      const R=rest.slice().sort((a,b)=>((bC-a.b+360)%360)-((bC-b.b+360)%360))[0];if(!R){W(`${c.id}: no arm to the right`);continue}
      const others=rest.filter(a=>a!==R).sort((a,b)=>da(b.b,R.b)-da(a.b,R.b)),X=c.exitToCar?carArm:(others[0]??carArm);
      const out=(arm,d)=>{const ch=chain(arm.r),cc=cumOf(ch),j=project(ch,cc,M),q0=atS(ch,cc,Math.min(cc.at(-1),j.s+15)),sg=Math.sign((q0.x-M.x)*Math.sin(arm.b*Math.PI/180)-(q0.z-M.z)*Math.cos(arm.b*Math.PI/180))||1;
        const room=sg>0?cc.at(-1)-j.s-2:j.s-2,q=atS(ch,cc,j.s+sg*Math.min(d,room));return {x:q.x,z:q.z,h:hdg(-q.dx*sg,-q.dz*sg),room}};
      const a0=out(R,70),a1=out(X,60);console.log(`  arms ${arms.map(a=>`${a.r.name??a.r.id}@${Math.round(a.b)}`).join(', ')}; car ${carArm.r.name}@${Math.round(bC)}; right ${R.r.name}; road user leaves by ${X.r.name}`);
      c._right=R.r.name;c._exit=X.r.name;
      ap=plan(a0,a0.h,[{x:a1.x,z:a1.z}]);
    }
    if(!ap){W(`${c.id}: the road user's path cannot be planned`);continue}
    const meet=meetAt(ap,lineS+2,mini?sM+3:lineS+2.65+14);if(meet===null){W(`${c.id}: road user never meets the car's way`);continue}
    ap=resample(ap.filter((_,i)=>cumOf(ap)[i]<=meet+(c.run??90)));
    const wl=apt(ap,Math.max(0,meet-2.8*speed)),wc=apt(ap,meet+(c.clear??22));
    chk(c,meet-2.8*speed>30,`road user starts only ${Math.round(meet-2.8*speed)} m before its point`);
    const id=vehicle(c,ap,`Round the ${what} from the right, across the car's way.`,speed);
    chk(c,c.I<approachS-10,`instruction ${Math.round(approachS-c.I)} m before the approach pause`);
    const end=c.end??(mini?sM+38:c._off+25);
    const title=c.title??(mini?(c.dir?`Mini-roundabout, turn ${c.dir}`:'Mini-roundabout, ahead'):`Roundabout, ${c.dir?`turn ${c.dir}`:'ahead'} (${c.exit} exit)`);
    const instr=c.instruction??(mini?(c.dir?`At the mini-roundabout, turn ${c.dir}, please.`:'At the mini-roundabout, follow the road ahead, please.'):`At the roundabout, take the ${c.exit} exit, please.`);
    if(!mini&&c.dir)c.signalMsg=`Signal ${c.dir} on the approach: you are taking the ${c.exit} exit.`;
    head=`${c.dir?`      turn:'${c.dir}',\n`:''}      title:'${title}',\n      where:'${st(`${c.road} at ${c.name}, ${c.dir??'ahead'} on to ${c.to}`)}',\n      instruction:'${instr}',\n      instructAt:${pt(P(c.I))},\n      starts:[{actor:'${id}',at:${pt(P(c.I))},delay:0}],\n      endAt:${pt(P(end))},\n      quiet:[{x:${Math.round(M.x)},z:${Math.round(M.z)},radius:${mini?16:Math.round(M.r+(c.quietPad??4))}},{x:${Math.round(P(approachS+10).x)},z:${Math.round(P(approachS+10).z)},radius:14}],\n`+
      place3(`approach:{pause:{kind:'moving',at:${pt(P(approachS))}},${frame(0,22)},state:'${st(`On ${c.road}, the ${what} ahead.`)}'}`,
        `line:{pause:{kind:'stop',at:${pt(P(lineS))}},when:{actor:'${id}',at:${pt(wl)}},${frame(-60,28)},state:'At the give way line.'}`,
        `clear:{pause:{kind:'stop',at:${pt(P(lineS))}},when:{actor:'${id}',at:${pt(wc)}},${frame(-10,28)},state:'Still at the give way line.'}`);
    before.push(`  '${c.id}':{first:'approach',second:'line',place:{pause:{kind:'stop',at:${pt(P(lineS))}},when:{actor:'${id}',at:${pt(wl)}},${frame(-60,40,-4)},\n    state:'At the give way line of the ${what}.'}}`);
    body=T.ring(c);mark(c,lineS,what);c._end=end;if(!c.dir)aheadKeys.push(c.id);
    rows.push([`${mini?'Mini-roundabout':'Roundabout'}, ${c.dir??'ahead'}: ${c.road} at ${c.name}`,`A ${c.actorName} from the right`,`${c.dir?`Mirrors, signal ${c.dir}`:'Interior mirror, no signal'}; look right, give way; look right, go`]);
    console.log(`  centre ${Math.round(sM)} line ${Math.round(lineS)} approach ${Math.round(approachS)} meet ${Math.round(meet)}`);
  }else{W(`${c.id}: unknown type ${c.type}`);continue}
  if(c.quietMore&&c.type!=='lights'&&c.type!=='moveoff')head=head.replace(/(      quiet:\[.*)\],\n/,(m,g)=>`${g}${c.quietMore.map(([x,z,r])=>`,{x:${x},z:${z},radius:${r}}`).join('')}],\n`);
  // (`view`: the camera of the pause it waits at, where the usual one does not show the road user: fit_frames.mjs.)
  if(c.view){const f=`frame:{yaw:${c.view.yaw},pitch:${c.view.pitch}${c.view.shift?`,shift:${c.view.shift}`:''}}`,set=t=>t.replace(/frame:\{[^}]*\}/,f);
    if(before.at(-1)?.startsWith(`  '${c.id}':`))before.push(set(before.pop()));else head=set(head)}
  // (A narrow stretch just past it, with no room to meet traffic: kept clear until the car is through.)
  if(c.quietUntilS&&c.type!=='moveoff')head=head.replace(/(\n      quiet:\[)/,`\n      quietUntil:${pt(P(c.quietUntilS))},$1`);
  chall.push(`    {\n      id:'${c.id}',\n${head}\n${body}\n    }`);
}
// spacing and the long gap
let prev=null;for(const c of spec.challenges){if(prev&&c.type!=='moveoff'&&c.I-prev.I<300)W(`${c.id}: instruction only ${Math.round(c.I-prev.I)} m after ${prev.id}'s`);if(prev)console.log(`   gap ${prev.id} end -> ${c.id} instruction: ${Math.round(c.I-prev._end)} m`);prev=c}
console.log(`route ${Math.round(LEN)} m; last challenge ends ${Math.round(prev._end)}; ${warn.length} warnings`);
const org=JSON.parse((await import('node:zlib')).gunzipSync(fs.readFileSync(`public/scenes/${spec.scene}.json.gz`)).toString()).origin,KX=111320*Math.cos(org.lat*Math.PI/180);
const ll=(x,z)=>`${(org.lat-z/111320).toFixed(5)}, ${(org.lon+x/KX).toFixed(5)}`;
fs.writeFileSync(process.argv[2].replace(/\.json$/,'.out.json'),JSON.stringify({rows,marks,aheadKeys,warn,length:LEN,latlon:spec.challenges.map(c=>({id:c.id,kind:c._kind,s:Math.round(c._s??0),ll:c._s!==undefined?ll(P(c._s).x,P(c._s).z):null})),start:ll(spec.start.x,spec.start.z),end:ll(path.at(-1).x,path.at(-1).z),actors:actors.map(a=>({id:a.id,name:a.name}))},null,1));
if(!dry){
  const names=actors.map(a=>CN(a.id));
  const route=`import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {${names.slice().sort().join(',')}} from './${spec.camel}Route${spec.n}Paths';

/**
 * ${spec.doc} Chosen from the map and the published evidence (content/packs/${spec.slug}/ROUTES.md). Scene ${spec.scene}
 * (OpenStreetMap). A practice route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

${T.HEAD}
/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
${before.join(',\n')}
};

export const ${spec.CONST}:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'${spec.id}',
  title:'${st(spec.title)}',
  scene:'${spec.scene}',
  briefing:'${st(spec.title)}: scenarios\\n\\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\\n\\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\\'s assessment, not a DVSA result.',
  start:{x:${spec.start.x},z:${spec.start.z},headingDeg:${spec.start.headingDeg}},
  through:pts(${JSON.stringify(spec.through)}),
  shifts:[${shifts.join(',')}],
  actors:[
${actors.map(a=>`    {id:'${a.id}',name:'${a.name}',colour:'${a.colour}',speed:${a.speed},${a.kind?`kind:'${a.kind}',`:''}path:pts(${CN(a.id)})}`).join(',\n')}
  ],
  challenges:[
${chall.join(',\n')}
  ]
},BEFORE));
`;
  const paths=`/**
 * ${spec.name} route ${spec.n}'s road users' paths (scene ${spec.scene}, metres: x east, z south): lane paths planned on the scene's roads, pedestrians' straight across, and the cyclist's the car's own lane eased out round it pulled up at the kerb. Regenerate with the scene's too.
 */
${actors.map(a=>`/** ${a.doc} */\nexport const ${CN(a.id)}:readonly (readonly number[])[]=${JSON.stringify(a.path.map(q=>[+f1(q.x),+f1(q.z)]))};`).join('\n')}
`;
  fs.writeFileSync(`src/decision/routes/${spec.camel}Route${spec.n}.ts`,route);fs.writeFileSync(`src/decision/routes/${spec.camel}Route${spec.n}Paths.ts`,paths);
  console.log('written');
}
await E.vite.close();process.exit(warn.length?3:0);
