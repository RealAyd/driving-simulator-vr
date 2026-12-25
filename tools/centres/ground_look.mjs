// Over all scenes: parked cars standing in one another, and fields the colour of brick.
//   node tools/centres/ground_look.mjs [scene ids]      (about 25 minutes for all)
import {readdirSync} from 'node:fs';
import {engine} from './draft/lib.mjs';

/** Two parked cars this far in one another (metres) are seen to be. */
const IN=.15;
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{CAR_MODELS,parkedSize}=await E.L('/src/assets/carSpecs.ts'),{fieldPaint}=await E.L('/src/world/groundAreas.ts');
const wanted=process.argv.slice(2),byScene=new Map(ALL_ROUTES.map(r=>[r.scene,r])),axes=h=>[{x:Math.sin(h),z:-Math.cos(h)},{x:Math.cos(h),z:Math.sin(h)}];
/** How far two cars are in one another (metres; under 0: apart). */
const into=(a,b)=>{let least=Infinity;for(const n of [...axes(a.heading),...axes(b.heading)]){const reach=c=>{const [f,r]=axes(c.heading);return c.l*Math.abs(f.x*n.x+f.z*n.z)+c.w*Math.abs(r.x*n.x+r.z*n.z)};least=Math.min(least,reach(a)+reach(b)-Math.abs((a.x-b.x)*n.x+(a.z-b.z)*n.z))}return least};
let pairs=0,cars=0,scenes=0,fields=0,brick=0;const worst=[];
for(const [scene,route] of byScene){
  if(wanted.length&&!wanted.includes(scene))continue;
  const S=await E.loadScene(route),list=(S.layout?.cars??[]).map(c=>{const s=parkedSize(CAR_MODELS[c.model]);return {...c,l:s.length/2,w:s.width/2}}).sort((a,b)=>a.x-b.x);
  scenes++;cars+=list.length;let here=0;
  list.forEach((a,i)=>{for(let j=i+1;j<list.length&&list[j].x-a.x<6.5;j++){const b=list[j];if(Math.abs(a.z-b.z)<6.5&&into(a,b)>IN){pairs++;here++;if(here<4)worst.push(`${scene} ${a.id} and ${b.id} p(${a.x.toFixed(1)},${a.z.toFixed(1)}) ${into(a,b).toFixed(1)} m`)}}});
  for(const a of S.place.areas)if(a.kind==='field'){const [r,g,b]=fieldPaint(a),d=Math.max(r,g,b)-Math.min(r,g,b);fields++;if(r>g*1.15&&d/r>.5)brick++}
}
for(const w of worst.slice(0,40))console.log(w);
console.log(`${scenes} scenes: ${pairs} pairs of parked cars in one another, of ${cars} cars; ${brick} of ${fields} fields the colour of brick`);
process.exit(0);
