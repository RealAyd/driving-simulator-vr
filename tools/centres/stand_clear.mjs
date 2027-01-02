// Where a scenario has the learner's car, a parked van or somebody crossing as no examiner would have it: the car's side near the middle line
// where it is not turning right (begun to go out round something it is to wait behind); stopped at the kerb on or by a school's KEEP CLEAR
// or a crossing's zigzags, or waiting on them where the wait could be elsewhere; and someone on a crossing that is not drawn there, or that ends on no pavement.
// Where it waits at a turn is on the road the words turn out of. Nobody steps off the kerb close to a crossing.
// Said to be at the give way line, there is one painted in front of it.
// Pulled up, it is well away from the set's own parked vehicles, on either side.
// None of the set's own parked vehicles stands before who a question is about, but where that is what it is about.
//
//   node tools/centres/stand_clear.mjs <route ids, or files of sets: content/sets/unchecked/*.json> [--list]
//
// A line a place, and at the end the sets with one (--list: only these, one a line). Nothing else printed: well.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {cumOf,at,project,r1} from './draft/lib.mjs';
import {OFF_CROSSING} from './sets/number.mjs';
import {overKit} from './over_at_line.mjs';

/** Half the learner's car across and along; its side is to be this far from the middle line (metres), or, in a lane too narrow for that,
 * within NEARLY of where the middle of the lane has it. */
const HALF=.875,LONG=2.15,FROM_MIDDLE=.4,NEARLY=.05;
/** A car at the kerb is this far from the ends of such markings (metres), and this far to the side of them. */
const ROOM=5,ASIDE=.5;
/** A line the car is at is this far from its front (metres). */
const AT=4;
/** Pulled up, this far along the road from a parked vehicle of the set's own, on the other side too (metres), and that one this near to the side. */
const APART=20,BESIDE=12;
/** Someone crossing is on the marks of a crossing drawn within this (metres). */
const DRAWN=3;
/** Half a parked vehicle across and along (metres). */
const PARKED={van:[1,2.7],car:[.9,2.2]};
/** Someone the question is about is seen past the set's own parked vehicles with this much between them and the line there (metres). */
const PAST=1.5;

export async function clearKit(E,over){return {over:over??await overKit(E),surfaceAt:E.surfaceAt,RoadPaint:(await E.L('/src/world/roadPaint.ts')).RoadPaint,controls:await E.L('/src/world/junctionControls.ts'),mouths:new WeakMap(),paint:new WeakMap()}}

/** `path`: the car's planned way (decisionPath). */
export function standClear(K,r,{place},path){
  const {withStops,Way,placeRoutePoints,G,L}=K.over,out=[],cum=cumOf(path),way=new Way(path),app=withStops(place,r,path),points=placeRoutePoints(app,path),seen=new Set();
  for(const c of app.challenges){
    // (Turning right it waits just left of the middle; the one that has moved off is on its way out. Still on its way to a right turn it is not over the middle either.)
    const right=/\bright\b|moving off/i.test(c.title);
    for(const st of c.stages){
      const q=c.place[st.id];if(right&&q.pause.kind==='stop')continue;
      const s=points.get(q.pause.at),key=`${c.id} ${s.toFixed(1)}`;if(seen.has(key))continue;seen.add(key);
      const m=at(path,cum,s),f=way.dir(s);let on=null;
      for(const road of G.roadsNear(place.roads,m.x,m.z)){const k=G.sampleRoad(road,m.x,m.z),same=k.direction.x*f.x+k.direction.z*f.z;if(k.distance<=G.roadHalfWidth(road)&&Math.abs(same)>=.9&&(!on||k.distance<on.k.distance))on={road,k,same}}
      if(!on||on.road.oneway||on.road.lanes.count!==2)continue;
      const dir=on.same>0?1:-1,middle=L.dividerOf(on.road)*dir,left=-(dir*on.k.lateral+HALF+middle),lane=(G.roadHalfWidth(on.road)-middle)/2-HALF;
      if(right?left<-.1:left<Math.min(FROM_MIDDLE,lane-NEARLY)-.005)out.push({challenge:c.id,check:'near the middle',text:`${st.id}: ${q.pause.kind==='stop'?'stands':'is'} ${left<0?`${(-left).toFixed(2)} m over`:`${left.toFixed(2)} m from`} the middle line p(${r1(m.x)},${r1(m.z)})`});
    }
  }
  // (At a turn it stands on the road the words turn out of: not at the junction before, where two follow close on one another.)
  const plain=n=>n.toLowerCase().replace(/^the /,'').replace(/[’']/g,'');
  for(const c of app.challenges){
    const from=/^The end of (.+?)(?: at .+)?, (?:left|right)\b/.exec(c.where)?.[1]??/^(.+?)(?: at (?:the |its ).+)?, (?:left|right) into /.exec(c.where)?.[1],st=c.stages.at(-1),q=c.place[st.id];if(!from||q.pause.kind!=='stop')continue;
    const m=at(path,cum,points.get(q.pause.at)),on=G.roadsNear(place.roads,m.x,m.z).filter(r=>r.name&&G.sampleRoad(r,m.x,m.z).distance<=G.roadHalfWidth(r)+.5);
    // (On the road turned into already, it stands at a crossing there, or its last piece has that name.)
    const [,side,to]=/, (left|right) (?:at .+ )?(?:into|on to) (.+)$/.exec(c.where)??[],named=n=>on.some(r=>plain(r.name)===plain(n));if(to&&named(to)&&!named(from))continue;
    if(on.length&&!named(from)){out.push({challenge:c.id,check:'the road before',text:`"${c.where}", but it stands on ${on[0].name} p(${r1(m.x)},${r1(m.z)})`});continue}
    // (Nor with another road on that side still between it and its own: that one is the next. One it stands level with counts as passed.)
    if(!side||!/ into /.test(c.where))continue;
    if(!K.mouths.has(place))K.mouths.set(place,K.controls.junctionMouths(place).map(q=>({at:K.controls.mouthPoint(q,0,q.road.oneway?0:q.road.lanes.width/2),road:q.road})));
    const s0=points.get(q.pause.at),h=way.dir(s0);let turn=s0;while(turn<s0+45&&turn<cum.at(-1)-1){const f=way.dir(turn);if(f.x*h.x+f.z*h.z<.87)break;turn+=.5}
    for(const o of K.mouths.get(place)){
      if(!o.road.name||plain(o.road.name)===plain(to)||plain(o.road.name)===plain(from))continue;
      for(let u=s0+3;u<turn-4;u+=.5){const p=at(path,cum,u),f=way.dir(u),dx=o.at.x-p.x,dz=o.at.z-p.z,right=-dx*f.z+dz*f.x;if(Math.abs(dx*f.x+dz*f.z)<.5&&right*(side==='right'?1:-1)>.5&&Math.abs(right)<12){out.push({challenge:c.id,check:'the road before',text:`"${c.where}", but ${o.road.name} is the next on the ${side} from where it stands p(${r1(m.x)},${r1(m.z)})`});break}}
    }
  }
  if(!K.paint.has(place))K.paint.set(place,new K.RoadPaint(place).markings.filter(m=>['school','zigzag','crossing','zebra'].includes(m.kind)));
  const all=K.paint.get(place),marks=all.filter(m=>m.kind==='school'||m.kind==='zigzag'),on=(x,z,h,half,long,room=ROOM)=>marks.find(m=>m.strokes.some(({a,b})=>{
    const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.3)),fx=Math.sin(h),fz=-Math.cos(h);
    for(let i=0;i<=n;i++){const dx=a.x+(b.x-a.x)*i/n-x,dz=a.z+(b.z-a.z)*i/n-z;if(Math.abs(dx*fx+dz*fz)<long+room&&Math.abs(dx*fz-dz*fx)<half+ASIDE)return true}
    return false;
  })),NAME={school:"a school's KEEP CLEAR",zigzag:"a crossing's zigzags"};
  for(const c of app.challenges)if(/pull(ing)? up/i.test(c.title)&&c.place.stopped){
    const s=points.get(c.place.stopped.pause.at),m=at(path,cum,s),f=way.dir(s),k=on(m.x,m.z,Math.atan2(f.x,-f.z),HALF,LONG);
    if(k)out.push({challenge:c.id,check:'pull-up',text:`stops on, or within ${ROOM} m of, ${NAME[k.kind]} p(${r1(m.x)},${r1(m.z)})`});
    // (Ayr 2: opposite the van of a meeting, passed again the other way, and a cyclist came between the two.)
    const v=(r.parked??[]).find(v=>{const dx=v.x-m.x,dz=v.z-m.z;return Math.abs(dx*f.x+dz*f.z)<APART&&Math.abs(dx*f.z-dz*f.x)<BESIDE});
    if(v)out.push({challenge:c.id,check:'pull-up',text:`stops ${Math.hypot(v.x-m.x,v.z-m.z).toFixed(1)} m from a parked ${v.kind??'car'} of the set's own p(${r1(v.x)},${r1(v.z)})`});
  }
  // (Any other question that has it standing: at a crossing, lights or a junction the road tells it where; for somebody in the road it stops where it is.)
  for(const c of app.challenges)if(!/pull(ing)? up|crossing|lights|stepping out|emerging|turn|roundabout/i.test(c.title)){
    const st=c.stages.find(st=>{const q=c.place[st.id];if(q.pause.kind!=='stop')return false;const m=at(path,cum,points.get(q.pause.at)),f=way.dir(points.get(q.pause.at));return on(m.x,m.z,Math.atan2(f.x,-f.z),HALF,LONG,0)});if(!st)continue;
    const m=c.place[st.id].pause.at;out.push({challenge:c.id,check:'zigzags',text:`${st.id}: "${c.title}" has it standing on keep-clear marks p(${r1(m.x)},${r1(m.z)})`});
  }
  for(const p of r.parked??[]){
    const [half,long]=PARKED[p.kind==='van'?'van':'car'],k=on(p.x,p.z,(p.headingDeg??0)*Math.PI/180,half,long);if(!k)continue;
    const near=app.challenges.map(c=>({c,d:Math.min(...Object.values(c.place).map(v=>Math.hypot(v.pause.at.x-p.x,v.pause.at.z-p.z)))})).sort((a,b)=>a.d-b.d)[0];
    out.push({challenge:near?.c.id??null,check:'parked',text:`a parked ${p.kind??'car'} on, or within ${ROOM} m of, ${NAME[k.kind]} p(${r1(p.x)},${r1(p.z)})`});
  }
  // (Bradford Thornbury 3: the van of the meeting further on, before somebody stepping out.)
  for(const c of app.challenges)if(!/meeting/i.test(c.title))for(const st of c.stages){
    const {pause:{at:e},when}=c.place[st.id];if(!when)continue;
    const w=when.at,l=Math.hypot(w.x-e.x,w.z-e.z),p=(r.parked??[]).find(p=>{
      const [half,long]=PARKED[p.kind==='van'?'van':'car'],h=(p.headingDeg??0)*Math.PI/180,fx=Math.sin(h),fz=-Math.cos(h);
      for(let d=2;d<l-.5;d+=.2){const x=e.x+(w.x-e.x)*d/l-p.x,z=e.z+(w.z-e.z)*d/l-p.z;if(Math.hypot(Math.max(0,Math.abs(x*fx+z*fz)-long),Math.max(0,Math.abs(z*fx-x*fz)-half))<PAST)return true}
      return false;
    });
    if(p){out.push({challenge:c.id,check:'hidden',text:`${st.id}: the parked ${p.kind??'car'} p(${r1(p.x)},${r1(p.z)}) stands before ${when.actor}`});break}
  }
  // (Said to wait in the junction, it is past the line there.)
  for(const c of app.challenges)for(const st of c.stages){
    const q=c.place[st.id];if(q.pause.kind!=='stop'||!/waiting in the junction/i.test(q.state))continue;
    const s=points.get(q.pause.at),l=K.over.linesOn(place,way).find(l=>l.s>s+LONG&&l.s<s+8);if(l){out.push({challenge:c.id,check:'behind the line',text:`${st.id}: "in the junction", but the line is ${(l.s-s-LONG).toFixed(1)} m in front of the car`});break}
  }
  // (Chippenham 3: on to a roundabout by a way in with lights of its own and no give way line, and said to be at one.)
  for(const c of app.challenges)for(const st of c.stages){
    const q=c.place[st.id];if(q.pause.kind!=='stop'||!/\bat the give way line/i.test(q.state??''))continue;
    const s=points.get(q.pause.at),near=K.over.linesOn(place,way).filter(l=>l.s>s-LONG&&l.s<s+LONG+AT);if(near.some(l=>l.line.kind==='give-way'||l.line.kind==='mini'))continue;
    out.push({challenge:c.id,check:'no give way line',text:`${st.id}: "${q.state}" none painted there${near.length?` (${[...new Set(near.map(l=>l.line.kind))].join(', ')})`:''} p(${r1(q.pause.at.x)},${r1(q.pause.at.z)})`});break;
  }
  // (Nobody steps off the kerb near a crossing on the road the learner is on: they would cross there.)
  for(const c of app.challenges)if(/stepping out/i.test(c.title)){
    const st=c.stages.find(s=>c.place[s.id].when),a=st&&r.actors.find(a=>a.id===c.place[st.id].when.actor);if(!a)continue;
    const p=a.path[a.path.length>>1],s=project(path,cum,p).s;let best=null;
    for(const m of all)if(m.kind==='crossing'||m.kind==='zebra')for(const {a:u,b:v} of m.strokes){const x={x:(u.x+v.x)/2,z:(u.z+v.z)/2},d=Math.hypot(x.x-p.x,x.z-p.z);if(d>=OFF_CROSSING||best&&d>=best)continue;const n=project(path,cum,x);if(n.d<4&&Math.abs(n.s-s)<OFF_CROSSING)best=d}
    if(best!==null)out.push({challenge:c.id,check:'near a crossing',text:`they step off the kerb ${Math.round(best)} m from a crossing on that road p(${r1(p.x)},${r1(p.z)})`});
  }
  // (Someone at a roundabout "coming towards you": out of a road that is ahead, not from the right.)
  for(const c of app.challenges){
    const st=c.stages.find(s=>/coming towards you was turning right|coming round from your right/.test(s.explain));if(!st||!/roundabout/i.test(c.title))continue;
    const q=c.place[st.id],a=r.actors.find(a=>a.id===q.when?.actor);if(!a)continue;
    const w=q.when.at,ac=cumOf(a.path);let i=0;a.path.forEach((p,k)=>{if(Math.hypot(p.x-w.x,p.z-w.z)<Math.hypot(a.path[i].x-w.x,a.path[i].z-w.z))i=k});
    const p=at(a.path,ac,Math.max(1,ac[i]-14)),f=way.dir(points.get(q.pause.at)),off=Math.acos(Math.max(-1,Math.min(1,-(p.dx*f.x+p.dz*f.z))))*180/Math.PI;
    // (Out of the road the learner goes on by, going ahead: that is ahead, however it bends. Round a large one it does come from the right.)
    const end=project(path,cum,c.endAt).s,theirs=/ahead/i.test(c.title)&&a.path.slice(0,i).some(q=>{const n=project(path,cum,q);return n.d<4.5&&n.s>end-8});
    if(/from your right/.test(st.explain)){if(theirs&&/^mini/i.test(c.title))out.push({challenge:c.id,check:'words',text:`${st.id}: "coming round from your right", out of the road the learner goes on by`});continue}
    if(off>40&&!theirs)out.push({challenge:c.id,check:'words',text:`${st.id}: "coming towards you", out of a road ${Math.round(off)} degrees off straight ahead`});
  }
  // (Someone the words have on a crossing: at lights, a zebra, a signal crossing; and over the end of a side road.)
  for(const c of app.challenges){
    const side=/side road/i.test(c.title);if(!side&&!/crossing|lights/i.test(c.title))continue;
    const a=r.actors.find(a=>a.kind==='pedestrian'&&c.starts.some(s=>s.actor===a.id));if(!a)continue;
    const near=p=>all.some(m=>(m.kind==='crossing'||m.kind==='zebra')&&m.strokes.some(({a:u,b:v})=>Math.min(Math.hypot(u.x-p.x,u.z-p.z),Math.hypot(v.x-p.x,v.z-p.z),Math.hypot((u.x+v.x)/2-p.x,(u.z+v.z)/2-p.z))<DRAWN)),mid=a.path[a.path.length>>1];
    if(!side&&!near(mid))out.push({challenge:c.id,check:'crossing',text:`nobody is to cross here: no crossing is drawn p(${r1(mid.x)},${r1(mid.z)})`});
    for(const e of [a.path[0],a.path.at(-1)])if(K.surfaceAt(place,e.x,e.z)?.kind!=='pavement')out.push({challenge:c.id,check:'crossing',text:`${side?'they cross where there is':'the crossing has'} no pavement at one end p(${r1(e.x)},${r1(e.z)})`});
  }
  return out;
}

/** (Not waited for here: judge.mjs reads this file too.) */
async function main(){
  const LIST=process.argv.includes('--list'),args=process.argv.slice(2).filter(a=>!a.startsWith('--'));
  if(!args.length){console.log('node tools/centres/stand_clear.mjs <route ids or set files> [--list]');process.exit(1)}
  const {setEngine}=await import('./sets/engine.mjs'),{judgeKit}=await import('./sets/judge.mjs'),E=await setEngine(),J=await judgeKit(E),K=J.clearKit,{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),bad=[];
  for(const a of args){
    const r=a.endsWith('.json')?J.route(JSON.parse(fs.readFileSync(a,'utf8'))):ALL_ROUTES.find(q=>q.id===a);if(!r){console.log(`${a}: no such route`);process.exitCode=1;continue}
    const scene=await E.loadScene(r),path=E.decisionPath(scene.place,r,scene.keepClear),l=path?standClear(K,r,scene,path):[{challenge:null,check:'plan',text:'no way'}];
    if(l.length)bad.push(r.id);if(!LIST)for(const f of l)console.log(`${r.id}/${f.challenge} [${f.check}] ${f.text}`);
  }
  if(LIST)console.log(bad.join('\n'));else console.log(`${args.length} sets, ${bad.length} with a fault: ${bad.join(' ')}`);
  process.exit();
}
if(import.meta.url===pathToFileURL(process.argv[1]).href)main();
