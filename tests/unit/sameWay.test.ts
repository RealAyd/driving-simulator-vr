import {describe,expect,it} from 'vitest';
import type {Vec2} from '../../src/contracts';
import {decisionPath,PLAN_REACH} from '../../src/decision/plan';
import {placeOnPath,placeRoutePoints} from '../../src/decision/routePoints';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {linesOn,Way} from '../../src/decision/stopLines';
import {between,Line,MOST,SPAN} from '../../src/test/drivable';
import {RoadNetwork} from '../../src/test/route';
import {loadScene} from './decisionDrive';

// The learner's way is worked out behind the loading screen by quick ways of asking the same questions. Here each is held against
// the plain one, which tries everything: the same to the last digit, or the car's way would be another.

/** Chance, the same each time. */
const chance=(seed:number)=>()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
/** A way that wanders, comes back over itself, and has a point twice now and then. */
const wandering=(seed:number,n:number)=>{
  const rnd=chance(seed),out:Vec2[]=[{x:0,z:0}];let a=0;
  while(out.length<n){const p=out.at(-1)!;if(rnd()<.03){out.push({...p});continue}a+=(rnd()-.5)*(rnd()<.1?2.5:.4);const d=.2+rnd()*8;out.push({x:p.x+Math.sin(a)*d,z:p.z-Math.cos(a)*d})}
  return out;
};
const lengths=(path:readonly Vec2[])=>{const cum=[0];for(let i=1;i<path.length;i++)cum.push(cum[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));return cum};
/** The place so far along: the last point no further on than that, looked for from the start. */
const plainAt=(path:readonly Vec2[],cum:readonly number[],s:number):Vec2=>{
  const v=Math.max(0,Math.min(cum.at(-1)!,s));let a=0;for(let i=0;i<path.length-1;i++)if(cum[i]!<=v)a=i;
  const p=path[a]!,q=path[Math.min(a+1,path.length-1)]!,t=(v-cum[a]!)/((cum[Math.min(a+1,path.length-1)]!-cum[a]!)||1);return {x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t};
};
/** The nearest place on a path of every pass within 2 m of the nearest, the first from `from` on: every piece measured. */
const plainPlace=(path:readonly Vec2[],p:Vec2,from=-Infinity):number=>{
  const near:{s:number;d:number}[]=[];let s=0;
  for(let i=1;i<path.length;i++){
    const a=path[i-1]!,b=path[i]!,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l/l));
    near.push({s:s+t*l,d:Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z)});s+=l;
  }
  if(!near.length)return 0;
  const best=near.reduce((a,b)=>b.d<a.d?b:a);
  return near.find((n,i)=>n.d<=best.d+2&&n.s>=from&&!(near[i-1]&&near[i-1]!.d<n.d)&&!(near[i+1]&&near[i+1]!.d<n.d))?.s??best.s;
};

describe('the quick ways of asking about a way answer as the plain ones',()=>{
  it('places along it, in any order, and the way it goes there',()=>{
    for(let seed=1;seed<=12;seed++){
      const path=wandering(seed,60+seed*20),cum=lengths(path),line=new Line(path),way=new Way(path),rnd=chance(seed+99);
      const asked=[...Array.from({length:300},(_,i)=>i*.5-3),...Array.from({length:300},()=>rnd()*cum.at(-1)!*1.1-5),...cum,cum.at(-1)!,0];
      const dir=(s:number)=>{const a=plainAt(path,cum,s-.8),b=plainAt(path,cum,s+.8),l=Math.hypot(b.x-a.x,b.z-a.z)||1;return {x:(b.x-a.x)/l,z:(b.z-a.z)/l}};
      for(const s of [...asked,...[...asked].reverse()]){
        expect(line.at(s)).toStrictEqual(plainAt(path,cum,s));expect(way.at(s)).toStrictEqual(plainAt(path,cum,s));expect(line.dir(s)).toStrictEqual(dir(s));
        // (Said to be straight, it never turns enough to need a curve.)
        if(line.straight(s))expect(line.turn(s)).toBeLessThan(MOST);
        expect(line.turn(s)).toBeGreaterThanOrEqual(between(dir(s-SPAN/2),dir(s+SPAN/2)));
      }
    }
  });
  it('where a point is on it, by the pass it is on',()=>{
    for(let seed=1;seed<=20;seed++){
      const path=wandering(seed,150),cum=lengths(path),rnd=chance(seed+7);
      for(let k=0;k<60;k++){
        const by=plainAt(path,cum,rnd()*cum.at(-1)!),p=k%5?{x:by.x+(rnd()-.5)*6,z:by.z+(rnd()-.5)*6}:path[Math.floor(rnd()*path.length)]!,from=k%2?rnd()*cum.at(-1)!:-Infinity;
        expect(placeOnPath(path,p,from)).toBe(plainPlace(path,p,from));
      }
    }
    expect(placeOnPath([],{x:1,z:1})).toBe(0);expect(placeOnPath([{x:3,z:3}],{x:1,z:1})).toBe(0);
  });
  it.each(['brentwood-1','sevenoaks-4'])('on a real set: %s',async id=>{
    const route=DECISION_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!;
    // (Worked out again, with everything kept from the first time: the same.)
    expect(decisionPath(place,route,keepClear)).toStrictEqual(path);
    for(const [p,s] of placeRoutePoints(route,path))for(const from of [-Infinity,s-300,s-60,s])expect(placeOnPath(path,p,from)).toBe(plainPlace(path,p,from));
    const way=new Way(path),lines=linesOn(place,way);
    expect(lines.length).toBeGreaterThan(5);expect(linesOn(place,new Way([...path]))).toStrictEqual(lines);
  },60_000);
  it('a way through given roads is planned without finding how far every road of the town leads on',async()=>{
    const route=DECISION_ROUTES.find(r=>r.id==='brentwood-1')!,{place}=await loadScene(route),net=new RoadNetwork(place),start=net.locate(route.start.x,route.start.z,route.start.headingDeg*Math.PI/180)!;
    let asked=0;const reach=net.reachSteps.bind(net);net.reachSteps=function*(){asked++;return yield*reach()};
    const planned=net.planThrough(start,route.through,20,PLAN_REACH)!;
    expect(planned.legs.length).toBeGreaterThan(5);expect(asked).toBe(0);
    // (Without them it is asked for, as before.)
    net.plan(start,1500,1);expect(asked).toBe(1);
  },60_000);
});
