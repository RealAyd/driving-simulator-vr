// Checks the pictures listed in set.txt (tools/stills/README.md) before they are taken:
//   node tools/stills/check.mjs [part of a name ...]
// People: on a pavement (or a crossing that is there), walking along the kerb with room for their next ten steps, never
// at a road where nobody crosses; a child beside an adult, on the side away from the road. Vehicles: on the road, on the
// left of it, facing the right way, none in another, the learner's car on the way the app drives, clear
// of middle lines, hatching and bollards, and nothing coming at it in a manoeuvre. In the picture: eight
// people or more, and no one cut off at the edge (still.cjs counts the vehicles, parked ones too). What it cannot see (signs, walls, faces) is looked at by eye.
import {createRequire} from 'node:module';
import {engine,cumOf,project,at,hdg,dist} from '../centres/draft/lib.mjs';
const {readSet}=createRequire(import.meta.url)('./still.cjs'),want=process.argv.slice(2).map(s=>s.toLowerCase());
const E=await engine(),{AUTHORED_ROUTES}=await E.L('/src/decision/routes/index.ts'),{surfaceAt,sampleRoad,pointAtAlong,onOtherCarriageway}=await E.L('/src/world/roadGeometry.ts');
const {layoutRoundabouts,splitterMarks,standingBollards}=await E.L('/src/world/roundaboutLayout.ts');
// Clear road to be seen between the learner's car and any middle line, hatching or bollard (metres), and how far off
// anything coming at it must be while it does a manoeuvre.
const CLEAR=.3,COMING=80,MANOEUVRE=/^(pulling up|parallel parking|moving off|forward bay|reverse bay)/i;
const rad=d=>d*Math.PI/180,turn=(a,b)=>Math.abs(((a-b)%360+540)%360-180),STEPS=7.5;
const {CAR_MODELS,PARKED_CAR_COLOURS,parkedSize}=await E.L('/src/assets/carSpecs.ts');
const half=c=>/^bus/.test(c.kind)?[5.5,1.25]:/^(cyclist|motorbike)$/.test(c.kind)?[.85,.25]:[c.kind in CAR_MODELS?parkedSize(CAR_MODELS[c.kind]).length/2:2.15,.88];
// The colours traffic has (src/actors/traffic.ts) and the streets' parked cars; none white, silver or pale grey.
const PAINT=new Set([...PARKED_CAR_COLOURS,'#1f2a44','#7a1e1e','#2e3a2f','#cc5a14']);
const pairs=new Map(),folk=new Map();
const corners=(c,l,w)=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>({x:c.x+Math.sin(rad(c.heading))*l*a+Math.cos(rad(c.heading))*w*b,z:c.z-Math.cos(rad(c.heading))*l*a+Math.sin(rad(c.heading))*w*b}));
const meet=(P,Q)=>[P,Q].every(S=>S.every((a,i)=>{const b=S[(i+1)%4],nx=b.z-a.z,nz=a.x-b.x,d=q=>q.x*nx+q.z*nz,p=P.map(d),q=Q.map(d);return Math.max(...p)>Math.min(...q)&&Math.max(...q)>Math.min(...p)}));
let bad=0;
for(const s of readSet()){
  if(want.length&&!want.some(w=>s.name.toLowerCase().includes(w)))continue;
  const say=[],route=AUTHORED_ROUTES.find(r=>r.id===s.route),scene=route&&await E.loadScene(route),place=scene?.place;
  // Across and down the picture (0 to 1), for a point at a height.
  const h=rad(s.learner.heading),[ex,ey,ez]=s.eye,[lx,ly,lz]=s.look,v=[lx-ex,ly-ey,lz-ez],n=Math.hypot(...v),F=v.map(q=>q/n),m=Math.hypot(F[0],F[2]),R=[-F[2]/m,0,F[0]/m],U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]],t=Math.tan(rad((s.fov??44)/2));
  const seen=(p,y)=>{const dx=p.x-s.learner.x,dz=p.z-s.learner.z,q=[dx*Math.cos(h)+dz*Math.sin(h)-ex,y-ey,-(dx*Math.sin(h)-dz*Math.cos(h))-ez],d=F[0]*q[0]+F[1]*q[1]+F[2]*q[2];return d<.5?null:{x:.5+(R[0]*q[0]+R[2]*q[2])/d/t/2,y:.5-(U[0]*q[0]+U[1]*q[1]+U[2]*q[2])/d/t/2*9/16}};
  const inView=(pts)=>{const q=pts.map(([p,y])=>seen(p,y)),k=q.filter(a=>a&&a.x>=0&&a.x<=1&&a.y>=0&&a.y<=1).length;return k===q.length?'whole':k?'cut':'out'};
  let vehicles=0,people=0;
  const all=[{...s.learner,id:'learner'},...s.cars],boxes=all.map(c=>corners(c,...half(c)));
  all.forEach((c,i)=>{
    const where=i?inView(boxes[i].flatMap(p=>[[p,.2],[p,/^bus/.test(c.kind)?2.9:1.4]])):'whole';
    if(where==='whole')vehicles++;else if(where==='cut')say.push(`${c.id} is cut off at the edge`);
    for(let k=0;k<i;k++)if(meet(boxes[i],boxes[k]))say.push(`${c.id} is in ${all[k].id}`);
    if(!place)return;
    const off=corners(c,half(c)[0]*.9,half(c)[1]).filter(p=>surfaceAt(place,p.x,p.z)?.kind==='pavement').length;
    if(off)say.push(`${c.id} is over the kerb`);
    const on=surfaceAt(place,c.x,c.z),road=place.roads.find(r=>r.id===on?.roadId),turning=place.junctions.some(j=>dist(j.position,c)<j.radius+6);
    if(!road&&turning)return;
    if(!road){say.push(`${c.id} is not on a road`);return}
    if(c.opposite)return;
    const q=sampleRoad(road,c.x,c.z),d=pointAtAlong(road,q.along).direction,same=d.x*Math.sin(rad(c.heading))-d.z*Math.cos(rad(c.heading));
    if(turning||Math.abs(same)<.9)return;
    if(road.oneway){if(same<0)say.push(`${c.id} faces the wrong way on a one-way road`)}
    else if(road.lanes.count===2&&(same>0?1:-1)*q.lateral+half(c)[1]>.1)say.push(`${c.id} is over the middle line`);
  });
  // No two alike in a picture, the streets' own parked cars counted; every colour one that is about.
  const parked=(scene?.layout?.cars??[]).filter(c=>dist(c,s.learner)<60&&seen(c,.7)&&inView([[c,.7]])==='whole').map(c=>({id:`a parked ${c.model}`,kind:c.model,colour:c.colour}));
  s.cars.forEach((c,i)=>{
    if(/^bus/.test(c.kind))return;
    if(c.kind in CAR_MODELS&&!PAINT.has(c.colour))say.push(`${c.id} is a colour of nobody's`);
    if([...s.cars.slice(0,i),...parked].some(o=>o.kind===c.kind&&o.colour===c.colour))say.push(`${c.id} is there twice`);
  });
  for(const c of [...s.cars,...parked])pairs.set(`${c.kind} ${c.colour}`,new Set([...(pairs.get(`${c.kind} ${c.colour}`)??[]),s.name]));
  s.people.forEach((p,i)=>{if(p.as&&s.people.slice(0,i).some(q=>q.as===p.as))say.push(`${p.as} is there twice`)});
  for(const p of s.people)folk.set(p.as??'whoever comes',new Set([...(folk.get(p.as??'whoever comes')??[]),s.name]));
  const sameLane=(c,L)=>{const r=place.roads.find(q=>q.id===surfaceAt(place,L.x,L.z)?.roadId);return !!r&&sampleRoad(r,L.x,L.z).lateral*sampleRoad(r,c.x,c.z).lateral>0};
  // The learner's car where the app drives it (a manoeuvre stands off that way on purpose: `opposite`).
  if(route&&!s.learner.opposite){
    const path=E.decisionPath(place,route,scene.keepClear),cum=cumOf(path);let best=null;
    for(let i=1;i<path.length;i++)if(dist(path[i],s.learner)<cum[i]-cum[i-1]+2)for(let k=cum[i-1];k<=cum[i];k+=.1){const p=at(path,cum,k),d=dist(p,s.learner);if(turn(hdg(p.dx,p.dz),s.learner.heading)<25&&(!best||d<best.d))best={d,turn:turn(hdg(p.dx,p.dz),s.learner.heading)}}
    if(!best||best.d>.45||best.turn>6)say.push(`the learner's car is ${best?best.d.toFixed(1)+' m and '+best.turn.toFixed(0)+' degrees':'nowhere near'} off the way driven`);
  }
  if(place){
    // (From the car's sides and ends to a place: 0 inside it.)
    const L=s.learner,[hl,hw]=half(L),a=rad(L.heading),off=p=>{const dx=p.x-L.x,dz=p.z-L.z;return Math.hypot(Math.max(0,Math.abs(dx*Math.sin(a)-dz*Math.cos(a))-hl),Math.max(0,Math.abs(dx*Math.cos(a)+dz*Math.sin(a))-hw))};
    const along=(p,q)=>{const n=Math.max(1,Math.ceil(dist(p,q)/.1));return Math.min(...Array.from({length:n+1},(_,k)=>off({x:p.x+(q.x-p.x)*k/n,z:p.z+(q.z-p.z)*k/n})))};
    const rounds=layoutRoundabouts(place),near=[],inJunction=(x,z,extra)=>place.junctions.some(j=>Math.hypot(x-j.position.x,z-j.position.z)<=j.radius+extra);
    for(const m of rounds.splitters.flatMap(splitterMarks))near.push(['the hatching',along(m.a,m.b)-m.width/2]);
    for(const b of standingBollards(place,rounds))near.push(['a bollard',off(b.at)-.2]);
    const on=surfaceAt(place,L.x,L.z),road=place.roads.find(r=>r.id===on?.roadId);
    if(road&&!road.oneway&&road.lanes.count===2&&road.markings.centre!=='none'){
      // (As it is painted: buildWorld.ts, none of it where roads meet. Dashes and the gaps between them.)
      const [dash,gap]={dashed:[3,6],hazard:[6,3]}[road.markings.centre]??[1,0],q=sampleRoad(road,L.x,L.z),end=cumOf(road.centreline).at(-1);
      for(let k=road.markings.centreFrom??0;k<end;k+=dash+gap)if(Math.abs(k-q.along)<12){
        const p=pointAtAlong(road,k),n=pointAtAlong(road,Math.min(end,k+dash)),m={x:(p.x+n.x)/2,z:(p.z+n.z)/2};
        if(!inJunction(m.x,m.z,.5)&&!onOtherCarriageway(place,m.x,m.z,road.id))near.push(['the middle line',along(p,n)-.05]);
      }
    }
    for(const what of new Set(near.map(n=>n[0]))){const d=Math.min(...near.filter(n=>n[0]===what).map(n=>n[1]));if(d<CLEAR)say.push(`the learner's car is ${Math.max(0,d).toFixed(2)} m from ${what}, not ${CLEAR}`)}
    if(MANOEUVRE.test(s.name))for(const c of s.cars){
      const dx=c.x-L.x,dz=c.z-L.z,f=dx*Math.sin(a)-dz*Math.cos(a);
      if(f>0&&Math.hypot(dx,dz)<COMING&&turn(c.heading,L.heading)>120&&(L.opposite||sameLane(c,L)))say.push(`${c.id} comes at the learner's car, ${Math.hypot(dx,dz).toFixed(0)} m off`);
    }
  }
  const edge=p=>place.roads.reduce((a,r)=>{const q=sampleRoad(r,p.x,p.z),d=q.distance-r.lanes.count*r.lanes.width/2;return d<a.d?{d,way:hdg(q.direction.x,q.direction.z)}:a},{d:Infinity,way:0});
  const wayOn=p=>place.crossings.find(c=>{const r=place.roads.find(q=>q.id===c.roadId);if(!r)return false;const q=sampleRoad(r,p.x,p.z);return q.distance<r.lanes.count*r.lanes.width/2+3&&Math.abs(q.along-c.along)<(c.width??3)/2+.6&&Math.abs(turn(p.heading,hdg(q.direction.x,q.direction.z))-90)<20});
  // (Round a bend: the way ahead is the kerb's own line, the same distance from the road.)
  const alongKerb=(p,kind)=>place.roads.some(r=>{
    const q=sampleRoad(r,p.x,p.z);if(q.distance>r.lanes.count*r.lanes.width/2+6)return false;
    const fwd=turn(p.heading,hdg(q.direction.x,q.direction.z))<90?1:-1,cum=cumOf(r.centreline);if(Math.min(turn(p.heading,hdg(q.direction.x,q.direction.z)),turn(p.heading+180,hdg(q.direction.x,q.direction.z)))>12)return false;
    for(let k=0;k<=STEPS;k+=.25){const a=q.along+k*fwd;if(a<0||a>cum.at(-1))return false;const c=pointAtAlong(r,a),x={x:c.x-c.direction.z*q.lateral,z:c.z+c.direction.x*q.lateral};if(kind(x)==='carriageway')return false}
    return true;
  });
  s.people.forEach((p,i)=>{
    const tall=p.kind.startsWith('child')?1.35:1.8,where=inView([[p,0],[p,tall],[{x:p.x+Math.cos(h)*.3,z:p.z+Math.sin(h)*.3},1],[{x:p.x-Math.cos(h)*.3,z:p.z-Math.sin(h)*.3},1]]),who=`person ${i+1} (${p.kind})`;
    if(where==='whole')people++;else if(where==='cut')say.push(`${who} is cut off at the edge`);
    if(!place)return;
    if(p.steppingOut||wayOn(p))return;
    const kind=q=>surfaceAt(place,q.x,q.z)?.kind,ahead=k=>({x:p.x+Math.sin(rad(p.heading))*k,z:p.z-Math.cos(rad(p.heading))*k});
    if(kind(p)==='carriageway'){say.push(`${who} is in the road`);return}
    const hit=k=>scene.obstacles.firstCollision({position:{...ahead(k),y:0},heading:rad(p.heading)},.25,.25);
    if(hit(0)||(p.kind.endsWith('walk')&&hit(1.2)))say.push(`${who} is in or at something fixed`);
    const e=edge(p);
    if(p.kind.endsWith('walk')){
      let k=0;while(k<=STEPS&&kind(ahead(k))!=='carriageway')k+=.25;
      if(k<=STEPS&&alongKerb(p,kind))k=Infinity;
      if(k<=STEPS)say.push(`${who} walks into the road in ${k} m`);
      else if(!p.kind.startsWith('child')&&e.d<4&&!alongKerb(p,kind)&&Math.min(turn(p.heading,e.way),turn(p.heading,e.way+180))>25)say.push(`${who} does not walk along the kerb`);
    }else if(e.d<2.5&&kind(ahead(e.d+.7))==='carriageway')say.push(`${who} faces the road`);
    if(p.kind.startsWith('child')){
      const a=s.people.filter(q=>!q.kind.startsWith('child')).reduce((b,q)=>!b||dist(q,p)<dist(b,p)?q:b,null);
      if(!a||dist(a,p)>1.3)say.push(`${who} is alone`);else if(edge(a).d>e.d+.05)say.push(`${who} is between their adult and the road`);
    }
  });
  if(people<8)say.push(`${people} people whole in view, not eight`);
  bad+=say.length;console.log(`${say.length?'✗':'✓'} ${s.name} (${vehicles} vehicles, ${people} people)${say.map(q=>'\n    '+q).join('')}`);
}
// How varied they are together: each model and colour, and each person, and the one in most pictures.
const most=m=>[...m].reduce((a,b)=>b[1].size>a[1].size?b:a,['',new Set()]);
if(pairs.size)console.log(`${pairs.size} different vehicles (most often ${most(pairs)[0]}: ${most(pairs)[1].size} pictures), ${folk.size} different people (most often ${most(folk)[0]}: ${most(folk)[1].size})`);
await E.vite.close();process.exit(bad?1:0);
