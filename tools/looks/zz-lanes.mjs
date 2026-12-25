import {engine} from '../centres/draft/lib.mjs';
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),G=await E.L('/src/world/roadGeometry.ts'),{decisionPath}=await E.L('/src/decision/plan.ts'),{withStops}=await E.L('/src/decision/stopLines.ts');
for(const r of ALL_ROUTES.filter(r=>process.argv.slice(2).includes(r.id))){const place=E.loadRoads(r),path=decisionPath(place,r),app=withStops(place,r,path);
 for(const c of app.challenges){if(!/roundabout/i.test(c.title)||/mini/i.test(c.title))continue;const st=c.stages.at(-1),p=c.place[st.id].pause.at;let best=null;
  for(const road of G.roadsNear(place.roads,p.x,p.z)){if(!road.oneway&&road.lanes.count<4)continue;const s=G.sampleRoad(road,p.x,p.z);if(s.distance>G.roadHalfWidth(road))continue;if(!best||s.distance<best.d)best={d:s.distance,road,s}}
  if(!best||best.road.lanes.count<2)continue;const n=best.road.oneway?best.road.lanes.count:best.road.lanes.count/2,w=best.road.lanes.width,off=best.s.lateral;
  console.log(r.id,c.id,'|',c.title,'| turn',c.turn??'-','| lanes',best.road.lanes.count,best.road.oneway?'one-way':'two-way','width',w,'lateral',off.toFixed(1),'| say',c.instruction.slice(0,60))}}
await E.vite.close();process.exit(0);
