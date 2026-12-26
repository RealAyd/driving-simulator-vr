// Crossings with nothing to step off from: how the ground is at each end of every crossing marked on the road (a zebra, a signal
// crossing, the studs at lights in mid-road), where someone waits or steps up.
//   node tools/centres/crossing_ends.mjs [scene ids] [--part=1/3] [--list] [--json file]
// An end is bare when no pavement, paved island or paved ground lies just past the kerb at the middle of the crossing: `road`, straight on
// into another road; `grass`, on bare ground; `islandGrass`, on a traffic island's grass; `paved`, how many of those are paved as they are drawn (src/world/crossingEnds.ts).
import fs from 'node:fs';import {engine} from './draft/lib.mjs';
const args=process.argv.slice(2),opt=k=>args.find(a=>a.startsWith(`--${k}`)),ids=args.filter(a=>!a.startsWith('--')),[k,n]=(opt('part')?.split('=')[1]??'1/1').split('/').map(Number);
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),G=await E.L('/src/world/roadGeometry.ts'),{crossingEnds,marked}=await E.L('/src/world/crossingEnds.ts'),{trafficIslandAt}=await E.L('/src/world/trafficIslands.ts');
const PAVED=new Set(['paved','yard','parking','access','street']),sum={scenes:0,ends:0,road:0,grass:0,islandGrass:0,paved:0,joined:0,aside:0,scenesGrass:0,ms:0,slowest:0},out={};
for(const id of (ids.length?ids:[...new Set(ALL_ROUTES.map(r=>r.scene))].sort()).filter((_,i)=>i%n===k-1)){
  const place=E.loadRoads(ALL_ROUTES.find(r=>r.scene===id)),roads=new Map(place.roads.map(r=>[r.id,r])),bare=[];
  const t=performance.now(),paved=new Map(crossingEnds(place).map(e=>[`${e.id} ${e.side}`,e])),ms=performance.now()-t;sum.ms+=ms;sum.slowest=Math.max(sum.slowest,ms);
  for(const c of marked(place)){
    const road=roads.get(c.roadId),half=G.roadHalfWidth(road),p=G.pointAtAlong(road,c.along),d=p.direction;
    for(const side of [-1,1]){
      sum.ends++;
      const at=(o,l=0)=>({x:p.x-d.z*side*(half+o)+d.x*l,z:p.z+d.x*side*(half+o)+d.z*l}),on=q=>{const s=G.surfaceAt(place,q.x,q.z);return s?s.kind==='island'&&trafficIslandAt(place,q.x,q.z)?'grass-island':s.kind:place.ground==='paved'||place.areas.some(a=>PAVED.has(a.kind)&&G.insidePolygon(q,a.polygon))?'paved':place.areas.find(a=>G.insidePolygon(q,a.polygon))?.kind??'grass'};
      const under=[.3,.6,1].map(o=>on(at(o)));
      if(under.some(u=>['pavement','paved','island','reservation','traffic-island'].includes(u)))continue;
      const e=paved.get(`${c.id} ${side}`),what=under[0]==='carriageway'?'road':under[0]==='grass-island'?'islandGrass':'grass';sum[what]++;if(e)sum.paved++;if(e?.raised&&e.to)sum.joined++;if(e?.to&&!e.raised)sum.aside++;
      bare.push({id:c.id,kind:c.kind??'studs',what,paved:!!e,aside:e?.to,side,x:+at(.5).x.toFixed(1),z:+at(.5).z.toFixed(1),under:under.join(),beyond:[2,3,4,6,8,12].map(o=>on(at(o))).join(),road:road.name??road.id,pavement:road.pavementWidth,oneway:!!road.oneway});
    }
  }
  sum.scenes++;if(bare.some(b=>b.what==='grass'))sum.scenesGrass++;out[id]=bare;
  if(opt('list'))for(const b of bare)console.log(id,JSON.stringify(b));
}
if(opt('json'))fs.writeFileSync(opt('json').split('=')[1],JSON.stringify(out));
console.log(JSON.stringify({...sum,ms:+(sum.ms/sum.scenes).toFixed(1),slowest:Math.round(sum.slowest)}));await E.vite.close();process.exit(0);
