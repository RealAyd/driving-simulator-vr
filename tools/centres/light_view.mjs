// What we put up by rule that stands between a driver coming to traffic lights (40 m to 5 m before the line) and the near light's
// lamps: signs, and other lights' heads (src/world/lightView.ts). Over every scene a route is driven in
// (the signs as they are placed without lamps, trees and shops to keep clear of: twenty times quicker). Changes nothing.
//
//   node tools/centres/light_view.mjs [--part 1/4] [--only scene,scene] [--list]
import {engine} from './draft/lib.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},[part,of]=arg('--part','1/1').split('/').map(Number),only=arg('--only')?.split(','),LIST=process.argv.includes('--list');
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),V=await E.L('/src/world/lightView.ts'),{layoutSignage}=await E.L('/src/world/signage.ts');
const n={scenes:0,lights:0,'lights hidden by a sign':0,'lights hidden by another light':0,signs:0},kinds={};
for(const [scene,r] of [...new Map(ALL_ROUTES.map(r=>[r.scene,r]))].filter(([s],i)=>only?only.includes(s):i%of===part-1)){
  const L=E.loadRoads(r);n.scenes++;if(!L.signals.length)continue;
  const plan=V.polesOf(L),views=V.lightViews(L,plan),signs=layoutSignage(L,null).panels.filter(p=>p.posts.length),heads=plan.primaries;
  n.signs+=signs.length;
  for(const v of views){n.lights++;
    const near=signs.filter(p=>Math.hypot(p.x-v.light.x,p.z-v.light.z)<45).filter(p=>V.hides(v,{x:p.x,z:p.z,half:p.width/2,from:p.y-p.height/2,to:p.y+p.height/2,normal:p.normal})>0);
    const other=heads.filter(h=>h.stop!==v.stop&&Math.hypot(h.x-v.light.x,h.z-v.light.z)<45&&V.hides(v,V.headOf(h))>0);
    if(near.length)n['lights hidden by a sign']++;if(other.length)n['lights hidden by another light']++;
    for(const p of near)kinds[p.face.kind]=(kinds[p.face.kind]??0)+1;
    if(LIST){for(const p of near)console.log(`${scene} ${v.stop.id} (${v.light.x.toFixed(1)},${v.light.z.toFixed(1)}) behind ${p.id}`);for(const h of other)console.log(`${scene} ${v.stop.id} (${v.light.x.toFixed(1)},${v.light.z.toFixed(1)}) behind light ${h.stop.id} (${h.x.toFixed(1)},${h.z.toFixed(1)})`)}
  }
}
console.log(JSON.stringify(n),JSON.stringify(kinds));await E.vite.close();process.exit(0);
