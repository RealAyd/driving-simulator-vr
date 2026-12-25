import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {decisionPath} from '../../src/decision/plan';
import {roadHalfWidth,roadsNear,sampleRoad} from '../../src/world/roadGeometry';
import type {Location,Vec2} from '../../src/contracts';
import {drive,gapBetween,loadScene} from './decisionDrive';

/**
 * How near everyday road users come to the learner's car as they go by (not a check): routes driven with traffic, one JSON line a
 * drive appended to PASSES (a file path), with every one that came nearer than NEAR and who was out of place.
 *
 *   PASSES=/tmp/passes.jsonl DRIVES=swindon-2:4,haddington-1:4 npx vitest run tests/unit/passes.test.ts
 *
 * `gap`: as `gapBetween` has it; `apart`: the shortest distance. `me`, `it`: how far each is over the middle of the road, side to side (metres; below 0: on its own side of it). `half`: half the
 * road's width. `off`: how far right of its planned line the learner's car is.
 */
const env=(k:string)=>(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env[k];
const out=env('PASSES'),wanted=(out?env('DRIVES')??'':'').split(',').filter(Boolean).map(d=>d.split(':') as [string,string|undefined]);
/** Nearer than this is written down; nearer than TRAIL, with the seconds before it; looked at from BY away (metres). */
const NEAR=.5,TRAIL=.35,BY=8;
interface Body extends Vec2{id:string;heading:number;speed:number;halfWidth:number;halfLength:number;kind:string;why?:string}
interface Step{t:number;car:{position:Vec2;heading:number;speed:number};state:string;heldBy:string;traffic:Array<{id:string;why:string}>;everywhere:()=>Array<{id:string;kind:string;pose:{position:Vec2;heading:number};speed:number;halfWidth:number;halfLength:number}>}
const r2=(n:number)=>+n.toFixed(2);

/** The shortest distance between two bodies (`gapBetween` is the larger of along and across: less than this, corner to corner). */
function apart(a:Omit<Body,'id'|'kind'|'speed'>,b:Omit<Body,'id'|'kind'|'speed'>):number{
  if(gapBetween(a,b)===0)return 0;
  const corners=(c:typeof a)=>{const fx=Math.sin(c.heading),fz=-Math.cos(c.heading);
    return [[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>({x:c.x+fx*i!*c.halfLength-fz*j!*c.halfWidth,z:c.z+fz*i!*c.halfLength+fx*j!*c.halfWidth}))};
  const A=corners(a),B=corners(b);let best=Infinity;
  for(const [from,to] of [[A,B],[B,A]] as const)for(const p of from)for(let i=0;i<4;i++){
    const q=to[i]!,r=to[(i+1)%4]!,dx=r.x-q.x,dz=r.z-q.z,t=Math.max(0,Math.min(1,((p.x-q.x)*dx+(p.z-q.z)*dz)/(dx*dx+dz*dz)));
    best=Math.min(best,Math.hypot(q.x+dx*t-p.x,q.z+dz*t-p.z));
  }
  return best;
}

/** The road under somebody, and how far over its middle they are. */
function across(place:Location,b:{x:number;z:number;heading:number},halfWidth:number){
  const f={x:Math.sin(b.heading),z:-Math.cos(b.heading)};let best:{over:number;half:number;off:number;road:string}|null=null;
  for(const road of roadsNear(place.roads,b.x,b.z)){
    const s=sampleRoad(road,b.x,b.z),same=s.direction.x*f.x+s.direction.z*f.z;
    if(Math.abs(same)<.8||s.distance>roadHalfWidth(road)+1||best&&best.off<=s.distance)continue;
    best={over:road.oneway?-9:r2(Math.sign(same)*s.lateral+halfWidth),half:r2(roadHalfWidth(road)),off:s.distance,road:road.id};
  }
  return best;
}
/** How far right of its planned line the car is (metres; below 0: left). */
function beside(path:readonly Vec2[],me:Vec2&{heading:number}):number{
  let best=9,side=1;
  for(let i=1;i<path.length;i++){
    const a=path[i-1]!,b=path[i]!,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
    if(!l||(dx*Math.sin(me.heading)-dz*Math.cos(me.heading))/l<.3)continue;
    const t=Math.max(0,Math.min(1,((me.x-a.x)*dx+(me.z-a.z)*dz)/l/l)),d=Math.hypot(a.x+dx*t-me.x,a.z+dz*t-me.z);
    if(d<best){best=d;side=Math.sign((me.z-a.z)*dx-(me.x-a.x)*dz)}
  }
  return best*side;
}
(wanted.length?it:it.skip)('passes',async()=>{
  const {appendFileSync}=await import(/* @vite-ignore */ 'node:fs' as string) as {appendFileSync:(p:string,d:string)=>void};
  for(const [id,seed='4'] of wanted){
    const route=ALL_ROUTES.find(r=>r.id===id);
    if(!route)throw new Error(`no route ${id}`);
    const {place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,g=globalThis as {__driveTrace?:(x:object)=>void};
    const by=new Map<string,{gap:number;apart:number;note:object;trail:string[]}>(),passes:object[]=[],began=Date.now();
    let stands=0,still=0;
    const trails=new Map<string,string[]>(),over=(k:string)=>{const p=by.get(k)!;by.delete(k);if(p.gap<NEAR)passes.push({...p.note,apart:r2(p.apart),...p.gap<TRAIL?{trail:p.trail}:{}})};
    g.__driveTrace=x=>{
      const s=x as Step,me={x:s.car.position.x,z:s.car.position.z,heading:s.car.heading,halfWidth:.9,halfLength:2.15};
      still=s.state==='drive'&&s.car.speed<.1?still+1/60:0;if(still>20&&still-1/60<=20)stands++;
      for(const c of s.everywhere()){
        const o:Body={id:c.id,kind:c.kind,x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,speed:c.speed,halfWidth:c.halfWidth,halfLength:c.halfLength};
        const d=Math.hypot(o.x-me.x,o.z-me.z);
        if(d>BY+o.halfLength){if(by.has(c.id))over(c.id);continue}
        const gap=gapBetween(me,o),was=by.get(c.id),shortest=gap<1?apart(me,o):gap;
        if(was)was.apart=Math.min(was.apart,shortest);
        // (Its last few seconds, twice a second.)
        const why=s.traffic.find(q=>q.id===c.id)?.why,trail=trails.get(c.id)??[];
        if(Math.floor(s.t*2)!==Math.floor((s.t-1/60)*2)){trail.push(`${s.t.toFixed(1)} gap ${gap.toFixed(2)} it(${o.x.toFixed(1)},${o.z.toFixed(1)}) h${Math.round(o.heading*180/Math.PI)} v${o.speed.toFixed(1)} ${why}; me(${me.x.toFixed(1)},${me.z.toFixed(1)}) h${Math.round(me.heading*180/Math.PI)} v${s.car.speed.toFixed(1)} ${s.heldBy}`);if(trail.length>12)trail.shift();trails.set(c.id,trail)}
        if(was&&gap>=was.gap)continue;
        const parked=keepClear.filter(p=>(p.halfLength??2)>=1.2).map(p=>({p,mine:gapBetween(me,{x:p.x,z:p.z,heading:p.heading??0,halfWidth:p.halfWidth??.9,halfLength:p.halfLength??2.2}),its:gapBetween(o,{x:p.x,z:p.z,heading:p.heading??0,halfWidth:p.halfWidth??.9,halfLength:p.halfLength??2.2})}));
        const a=across(place,me,.9),b=across(place,o,o.halfWidth),off=beside(path,me);
        by.set(c.id,{gap,apart:Math.min(was?.apart??Infinity,shortest),trail:[...trail],note:{t:r2(s.t),gap:r2(gap),id:c.id,kind:c.kind,oncoming:Math.cos(o.heading-me.heading)<-.7,at:[r2(o.x),r2(o.z)],car:[r2(me.x),r2(me.z)],turn:Math.round((o.heading-me.heading)*180/Math.PI),mySpeed:r2(s.car.speed),itsSpeed:r2(o.speed),
          me:a?.over??null,it:b?.over??null,half:a?.half??b?.half??null,same:a?.road===b?.road,off:r2(off),myParked:r2(Math.min(9,...parked.map(q=>q.mine))),itsParked:r2(Math.min(9,...parked.map(q=>q.its))),why,held:s.heldBy,state:s.state}});
      }
    };
    try{
      const r=await drive({},null,30,Number(seed),route);
      for(const k of [...by.keys()])over(k);
      appendFileSync(out!,JSON.stringify({route:id,seed:Number(seed),closest:r2(r.closestTraffic),who:r.closestTrafficWho,longestStand:r2(r.longestStand),standAt:r.standAt,standsOver20:stands,seconds:Math.round(r.driven),finished:!!r.result,passed:r.result?.passed??null,touches:r.metWho,passes,wall:Math.round((Date.now()-began)/1000)})+'\n');
    }finally{delete g.__driveTrace}
  }
},6*3600_000);
