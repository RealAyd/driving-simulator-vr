// Wedges of grass left in the middle of paving, between a pavement and the paved ground behind it (src/world/pavedGaps.ts):
//   node tools/centres/paved_gaps.mjs [scene ids] [--part=1/3] [--list]
// how many there are at every place as mapped, and once closed.
import {engine} from './draft/lib.mjs';
const args=process.argv.slice(2),ids=args.filter(a=>!a.startsWith('--')),[k,n]=(args.find(a=>a.startsWith('--part='))?.slice(7)??'1/1').split('/').map(Number);
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{pavedGaps,closePavedGaps}=await E.L('/src/world/pavedGaps.ts');
const area=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.z-b.x*a.z},0)/2);
const sum={scenes:0,gaps:0,scenesWith:0,after:0,ms:0,slowest:0};
for(const id of (ids.length?ids:[...new Set(ALL_ROUTES.map(r=>r.scene))]).filter((_,i)=>i%n===k-1)){
  const place=E.loadRoads(ALL_ROUTES.find(r=>r.scene===id)),t=performance.now(),gaps=pavedGaps(place),ms=performance.now()-t;
  sum.scenes++;sum.gaps+=gaps.length;if(gaps.length)sum.scenesWith++;sum.ms+=ms;sum.slowest=Math.max(sum.slowest,Math.round(ms));
  if(args.includes('--list'))console.log(id,gaps.length,gaps.map(g=>`${g.polygon[0].x.toFixed(0)},${g.polygon[0].z.toFixed(0)}:${area(g.polygon).toFixed(1)}`).join(' '));
  closePavedGaps(place);sum.after+=pavedGaps(place).length;
}
console.log(JSON.stringify({...sum,ms:Math.round(sum.ms/sum.scenes)}));
await E.vite.close();process.exit(0);
