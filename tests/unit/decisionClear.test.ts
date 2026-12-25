import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {metresToMeet,samples} from '../../src/decision/gap';
import {colourOf} from '../../src/actors/colourNames';
import type {Vec2} from '../../src/contracts';
import {decisionPath} from '../../src/decision/plan';
import {drive,loadScene} from './decisionDrive';

/**
 * Every "go" question of a route as it comes: who is still coming across the car's way, whether whoever
 * the words say has gone off has, and which everyday car near whoever is asked about is of the same colour.
 *
 *   CLEAR=isleworth-fleming-way-1 OUT=clear.jsonl npx vitest run tests/unit/decisionClear.test.ts   (the route's own road users: about 15 s)
 *   CLEAR=... TRAFFIC=30 ...                                                                        (with everyday traffic: about 50 s)
 *   CLEAR=all PART=1/3 ...                                                                          (a third of them all)
 *
 * A line a question: `coming` (within COMING seconds of the car's way), `early` ("had gone off along ..." and it has metres to go to
 * where the route has it) and `same` (cars of the colour named, within NEAR metres of the car, of those `close`).
 */
const env=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
const [part,parts]=(env['PART']??'1/1').split('/').map(Number) as [number,number];
const wanted=env['CLEAR']?.split(',').map(s=>s.trim()).filter(Boolean)??[];
const ROUTES=ALL_ROUTES.filter((r,i)=>wanted.includes(r.id)||wanted.includes('all')&&i%parts===part-1);
const TRAFFIC=+(env['TRAFFIC']??0);
const COMING=3.5,NEAR=45;
const GONE_OFF=/\bhad (?:gone (?!by\b|across\b|ahead\b|on ahead\b|\.|and\b|clear)|turned (?:in|off)|crossed and gone)/;

(ROUTES.length?describe:describe.skip)('go questions, as they come',()=>{
  for(const route of ROUTES)it(route.id,async()=>{
    const {place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,rows:object[]=[];
    const r=await (TRAFFIC?drive({},null,TRAFFIC,+(env['SEED']??4),route,true):drive({},null,0,undefined,route,true));
    for(const p of r.pauses){
      const c=p.at.challenge,st=p.at.stage,w=p.at.place.when,s=nearest(path,p.car.position),ahead=samples(path,s,s+20),h=p.car.heading,fx=Math.sin(h),fz=-Math.cos(h);
      const who=route.actors.find(a=>a.id===w?.actor),coming:string[]=[];
      // (Waiting for a second road user, the first is said to have gone: "the right was clear".)
      const firsts=c.stages.slice(0,c.stages.indexOf(st)).map(q=>c.place[q.id]).filter(q=>q?.pause.kind==='stop'&&q.when&&q.when.actor!==w?.actor).map(q=>q!.when!.actor);
      if((st.safe==='go'||firsts.length)&&p.at.place.pause.kind==='stop'){
        for(const x of p.own){
          const def=route.actors.find(a=>a.id===x.id)!;
          if(def.kind==='pedestrian'||x.speed<1||st.safe!=='go'&&!firsts.includes(x.id))continue;
          const m=metresToMeet(ahead,def.path,x.travelled),dx=x.x-p.car.position.x,dz=x.z-p.car.position.z;
          // (Not one that has gone past and is going on ahead, or along the road the car turns into, the way the car is to go.)
          const [a,b]=samples(def.path,Math.max(0,x.travelled-1),x.travelled+1.5),by=Math.round(nearest(ahead,x)),w1=ahead[Math.max(1,by)]??ahead[0]!,w0=ahead[Math.max(1,by)-1]??w1;
          const on=(ux:number,uz:number)=>a&&b?((b.x-a.x)*ux+(b.z-a.z)*uz)/(Math.hypot(b.x-a.x,b.z-a.z)*Math.hypot(ux,uz)||1):0;
          if(on(fx,fz)>.7&&dx*fx+dz*fz>0||m!==null&&m<1&&on(w1.x-w0.x,w1.z-w0.z)>.7)continue;
          if(m!==null&&m/x.speed<COMING&&dx*fx+dz*fz>-3)coming.push(`${def.name} ${(m/x.speed).toFixed(1)} s`);
        }
        for(const q of st.safe==='go'?p.traffic:[]){
          const dx=q.x-p.car.position.x,dz=q.z-p.car.position.z,qx=Math.sin(q.heading),qz=-Math.cos(q.heading);
          if(q.speed<1||dx*fx+dz*fz<-2||qx*fx+qz*fz>.7)continue;
          for(let t=0;t<=COMING;t+=.25){
            const at={x:q.x+qx*q.speed*t,z:q.z+qz*q.speed*t},k=ahead.findIndex(a=>Math.hypot(a.x-at.x,a.z-at.z)<1.8),b=ahead[Math.min(k+1,ahead.length-1)],a=ahead[Math.max(0,Math.min(k,ahead.length-2))];
            // (Not one in the car's way already and going along it.)
            if(k<0||!a||!b)continue;
            if((b.x-a.x)*qx+(b.z-a.z)*qz<.8*Math.hypot(b.x-a.x,b.z-a.z))coming.push(`${q.id} ${t.toFixed(1)} s, ${k} m on`);
            break;
          }
        }
      }
      const early=st.safe==='go'&&w&&who&&GONE_OFF.test(st.explain)&&p.user?+p.user.left.toFixed(1):0;
      const named=who&&(who.kind??'car')==='car'?colourOf(who.name):null;
      const close=named?p.traffic.filter(q=>q.kind==='car'&&Math.hypot(q.x-p.car.position.x,q.z-p.car.position.z)<NEAR&&(q.x-p.car.position.x)*fx+(q.z-p.car.position.z)*fz>-12):[];
      const same=close.filter(q=>colourOf(q.colour)===named).map(q=>q.id);
      rows.push({route:route.id,q:`${c.id}/${st.id}`,safe:st.safe,explain:st.explain,...(coming.length?{coming}:{}),...(early>3?{early}:{}),...(same.length?{same}:{}),...(close.length?{asked:named,close:close.map(q=>`${q.id} ${q.colour}`)}:{})});
    }
    const {appendFileSync}=await import(/* @vite-ignore */ 'node:fs' as string);
    appendFileSync(env['OUT']??'clear.jsonl',rows.map(x=>JSON.stringify(x)+'\n').join(''));
    expect(rows.length).toBeGreaterThan(0);
  },600_000);
});
/** How far along a path (metres) is nearest to a point. */
function nearest(path:readonly Vec2[],p:Vec2):number{
  let s=0,best=Infinity,at=0;
  for(let i=1;i<path.length;i++){
    const a=path[i-1]!,b=path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/l/l)),d=Math.hypot(a.x+(b.x-a.x)*t-p.x,a.z+(b.z-a.z)*t-p.z);
    if(d<best){best=d;at=s+t*l}
    s+=l;
  }
  return at;
}
