// node inview.mjs [--fix] <route-id>... : at every pause where the learner must wait, is the road user the question is about in the picture, clear of the panel?
// The behind camera of src/app/main.ts (BEHIND_EYE, HORIZONTAL_FOV), on a phone held sideways (844 x 390, panel 371 px) and a desktop (1280 x 720, panel 330 px). Suggests a frame where it is not; --fix writes it into the route's before-and-after entry.
import fs from 'node:fs';
import {engine,cumOf,at,project} from './lib.mjs';
const E=await engine();const {DECISION_ROUTES}=await E.L('/src/decision/routes/index.ts');const D=Math.PI/180,R=Math.hypot(3.2,7.5),T=Math.tan(47.5*D);
const SCREENS=[['phone',844,390,371],['desktop',1280,720,330]];
function shot(car,h,p,f,right,m=.02){const w=(x,y,z)=>[car.x+Math.cos(h)*x-Math.sin(h)*z,y,car.z+Math.sin(h)*x+Math.cos(h)*z],yaw=f.yaw*D,pi=f.pitch*D,fl=R*Math.cos(pi),a=Math.max(0,Math.cos(yaw));
  const e=w(fl*Math.sin(yaw),R*Math.sin(pi),fl*Math.cos(yaw)),t=w(f.shift??0,.6*(1-a),-7*a*a),sub=(m,n)=>m.map((v,i)=>v-n[i]),dot=(m,n)=>m.reduce((q,v,i)=>q+v*n[i],0),norm=v=>{const l=Math.hypot(...v);return v.map(q=>q/l)};
  const F=norm(sub(t,e)),r=norm([-F[2],0,F[0]]),u=[r[1]*F[2]-r[2]*F[1],r[2]*F[0]-r[0]*F[2],r[0]*F[1]-r[1]*F[0]],v=sub([p.x,.8,p.z],e),z=dot(v,F);if(z<=.5)return SCREENS.map(()=>({ok:false,x:9,y:9}));
  return SCREENS.map(([,W,H,P])=>{const x=dot(v,r)/z/T,y=dot(v,u)/z/T*W/H,l=-1+2*(right?0:P)/W,q=1-2*(right?P:0)/W;return {ok:x>l+m&&x<q-m&&Math.abs(y)<.9-m,x:+x.toFixed(2),y:+y.toFixed(2)}})}
let bad=0;const fix=process.argv.includes('--fix');
for(const id of process.argv.slice(2).filter(a=>a!=='--fix')){const r=DECISION_ROUTES.find(q=>q.id===id),{place,keepClear}=await E.loadScene(r),path=E.decisionPath(place,r,keepClear),cum=cumOf(path);let last=0;
  for(const c of r.challenges){const i0=project(path,cum,c.instructAt,Math.max(0,last-60)).s;last=i0;
    for(const st of c.stages){const pl=c.place[st.id];if(!pl?.when||st.safe!=='wait')continue;const s=project(path,cum,pl.pause.at,i0-20,i0+260).s,q=at(path,cum,s),h=Math.atan2(q.dx,-q.dz),v=shot(q,h,pl.when.at,pl.frame,pl.panel==='right');
      if(v.every(k=>k.ok)){continue}bad++;let best=null;
      for(let yaw=-110;yaw<=110;yaw+=5)for(const pitch of [22,26,30,36,40])for(const shift of [0,-4,4]){const k=shot(q,h,pl.when.at,{yaw,pitch,shift},pl.panel==='right',.08);if(!k.every(o=>o.ok))continue;const cost=Math.abs(yaw-pl.frame.yaw)+Math.abs(pitch-pl.frame.pitch)*.5+(shift?3:0)+k.reduce((t,o)=>t+6*Math.abs(o.y)+4*Math.max(0,Math.abs(o.x)-.7)*5,0);if(!best||cost<best.cost)best={yaw,pitch,shift,cost,k}}
      console.log(id,c.id+'/'+st.id,JSON.stringify(pl.frame),v.map((o,i)=>`${SCREENS[i][0]} ${o.ok?'in':'OUT'} (${o.x},${o.y})`).join(' '),'->',best?`yaw ${best.yaw} pitch ${best.pitch} shift ${best.shift} (${best.k.map(o=>o.x+','+o.y).join(' | ')})`:'none')
      if(fix&&best){const f=`src/decision/routes/${id.replace(/-1$/,'').replace(/-(.)/g,(_,k)=>k.toUpperCase())}Route1.ts`,t=fs.readFileSync(f,'utf8'),n=t.replace(new RegExp(`(  '${c.id}':\\{first:[^\\n]*?frame:)\\{[^}]*\\}`),`$1{yaw:${best.yaw},pitch:${best.pitch},shift:${best.shift}}`);if(n===t)console.log('  not written: no entry');else fs.writeFileSync(f,n)}}}
  console.log(id,'checked')}
console.log(bad,'out of view');await E.vite.close();process.exit(0);
