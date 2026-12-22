// node roundparked.mjs <camel> <route-id> <actor-id>... : moves a road user's path out round the cars parked at the kerb (the app's own), easing out and in, and the route's points on that path with it. Writes both files.
import fs from 'node:fs';
import {engine,cumOf,at,project} from './lib.mjs';
const [camel,id,...ids]=process.argv.slice(2),E=await engine();const {DECISION_ROUTES}=await E.L('/src/decision/routes/index.ts');const {segDistance}=await E.L('/tests/unit/decisionDrive.ts');
const r=DECISION_ROUTES.find(x=>x.id===id),{kerb:own,place,keepClear}=await E.loadScene(r),{routeParking}=await E.L('/src/decision/plan.ts'),kerb=[...own,...routeParking(r)],learner=E.decisionPath(place,r,keepClear),EASE=.12;
const f=`src/decision/routes/${camel}Route1.ts`,pf=`src/decision/routes/${camel}Route1Paths.ts`;let src=fs.readFileSync(f,'utf8'),paths=fs.readFileSync(pf,'utf8');
const near=(l,k)=>{let d=1e9;l.forEach((q,i)=>{if(i)d=Math.min(d,segDistance(l[i-1],q,k))});return d};
for(const a of r.actors.filter(x=>ids.includes(x.id))){
  const c=cumOf(a.path),p=[];for(let s=0;s<c.at(-1);s+=2.5)p.push({...at(a.path,c,s),s});p.push({...at(a.path,c,c.at(-1)),s:c.at(-1)});
  const need=[];for(const k of kerb){const d=near(a.path,k),room=k.halfWidth+1.35;if(d<room+.1){const z=project(a.path,c,k);need.push({s:z.s,side:z.across>0?-1:1,by:Math.max(0,room-Math.abs(z.across)),half:k.halfLength+2.5,k})}}
  // (Out to the side away from the parked car; the most any car near asks for.)
  let line;for(let extra=0;extra<1.5;extra+=.05){line=p.map(q=>{let o=0;for(const n of need){const v=n.side*Math.max(0,n.by+(n.by||extra?extra:0)-Math.max(0,Math.abs(q.s-n.s)-n.half)*EASE);if(Math.abs(v)>Math.abs(o))o=v}return {x:q.x-q.dz*o,z:q.z+q.dx*o,o}});if(need.every(n=>near(line,n.k)>=n.k.halfWidth+1.25))break}
  const worst=Math.max(...line.map(q=>Math.abs(q.o)));let left=1e9;const lc=cumOf(learner);for(const q of line)if(Math.abs(q.o)>.1)left=Math.min(left,project(learner,lc,q).d);
  console.log(`${a.id}: ${need.length} parked car(s), out by up to ${worst.toFixed(2)} m; closest to the learner's line while out ${left.toFixed(1)} m; clear by ${Math.min(...need.map(n=>near(line,n.k)-n.k.halfWidth)).toFixed(2)}`);
  const CN=a.id.toUpperCase().replace(/-/g,'_'),re=new RegExp(`(export const ${CN}\\b[^=]*=\\s*\\[)[\\s\\S]*?(\\]\\s*;)`);if(!re.test(paths))throw Error('no '+CN);
  paths=paths.replace(re,(m,h,t)=>`${h}${line.filter((q,i)=>i%2===0||i===line.length-1).map(q=>`[${+q.x.toFixed(1)},${+q.z.toFixed(1)}]`).join(',')}${t}`);
  src=src.replace(new RegExp(`(actor:'${a.id}',at:p\\()(-?[\\d.]+),(-?[\\d.]+)(\\)\\})`,'g'),(m,h,x,z,t)=>{const q={x:+x,z:+z},o=project(a.path,c,q);if(o.d>1.5)return m;const n=at(line,cumOf(line),project(line,cumOf(line),q).s);return `${h}${n.x.toFixed(1)},${n.z.toFixed(1)}${t}`});
}
fs.writeFileSync(f,src);fs.writeFileSync(pf,paths);await E.vite.close();process.exit(0);
