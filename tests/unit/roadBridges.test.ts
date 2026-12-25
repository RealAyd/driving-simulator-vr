import {describe,expect,it} from 'vitest';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {bridgeMeshes} from '../../src/world/bridgeMesh';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';
import {parseLocation,type Location,type Road} from '../../src/contracts';
import {prepareRoundabouts,roundaboutRings} from '../../src/world/roundabouts';
import {passingRoads} from '../../src/world/passingRoads';
import {BRIDGE,choosePassing,crossingOf,onBridge,roadBridges} from '../../src/world/roadBridges';
import {insidePolygon} from '../../src/world/roadGeometry';
import {sampleRoad} from '../../src/world/roadGeometry';
import {cutRoad} from '../../src/world/roadParts';

/**
 * Bridges: the road a route does not drive, where it passes under or over the one it does, is marked `passes` in the
 * route's scene. `BRIDGES=<route ids or all> npx vitest run tests/unit/roadBridges.test.ts` marks them (writes the scene
 * files): run it for a new route, and when a route's way changes.
 */
const node=(m:string)=>import(/* @vite-ignore */ m);
const env=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
const wanted=env['BRIDGES']?.split(',').map(s=>s.trim());
type Raw={location:{roads:Array<{id:string;passes?:boolean}>}};
async function scene(name:string){
  const {gunzipSync,gzipSync}=await node('node:zlib'),fs=await node('node:fs'),file=`public/scenes/${name}.json.gz`;
  const raw=JSON.parse(gunzipSync(fs.readFileSync(file)).toString()) as Raw;
  return {raw,location:parseLocation(raw.location),save:()=>fs.writeFileSync(file,gzipSync(Buffer.from(JSON.stringify(raw)),{level:9}))};
}
declare const Buffer:{from(s:string):Uint8Array};
type P={x:number;z:number};
const near=(p:P,line:readonly P[],d:number)=>line.some((b,i)=>{
  const a=line[i-1];if(!a)return false;
  const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l)):0;
  return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t)<d;
});
/** Where a road at another level crosses the one the route's way is on, and whether the way runs along each. */
function crossed(l:Location,path:readonly P[]){
  const rings=roundaboutRings(l),roads=l.roads.filter(r=>r.centreline.length>=2&&!rings.some(g=>g.roads.has(r)));
  const at=(r:Road,s:number)=>{let left=s;for(let i=1;i<r.centreline.length;i++){const a=r.centreline[i-1]!,b=r.centreline[i]!,d=Math.hypot(b.x-a.x,b.z-a.z);if(left<=d)return {x:a.x+(b.x-a.x)*left/d,z:a.z+(b.z-a.z)*left/d};left-=d}return null};
  const drives=(r:Road,s:number)=>[at(r,Math.max(0,s-14))??r.centreline[0]!,at(r,s+14)??r.centreline.at(-1)!].every(q=>near(q,path,4.5));
  const out:Array<{on:Road;other:Road;both:boolean;x:P}>=[];
  for(const a of roads)for(const b of roads)if(a.id<b.id&&a.level!==b.level){
    const x=crossingOf(a,b);if(!x||!near(x.at,path,6))continue;
    const [da,db]=[drives(a,x.alongA),drives(b,x.alongB)];
    if(da||db)out.push({on:da?a:b,other:da?b:a,both:da&&db,x:x.at});
  }
  // (Both driven, on the bridge and under it: neither goes, nor the other side of the same dual carriageway.)
  return out.map(c=>({...c,both:c.both||out.some(o=>o.both&&Math.hypot(o.x.x-c.x.x,o.x.z-c.x.z)<40)}));
}
const way=(l:Location,route:DecisionRoute)=>{prepareRoundabouts(l);return decisionPath(l,route)!};

describe('bridges over and under a route',()=>{
  const box=(x0:number,x1:number,z0:number,z1:number)=>[{x:x0,z:z0},{x:x1,z:z0},{x:x1,z:z1},{x:x0,z:z1}];
  const place=(level:number)=>parseLocation({schemaVersion:1,id:'bridge',name:'Bridge',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
    roads:[
      {id:'street',centreline:[{x:-300,z:0},{x:300,z:0}],lanes:{count:2,width:3.2}},
      {id:'south',level:0,centreline:[{x:0,z:300},{x:0,z:25}],lanes:{count:2,width:3.5}},
      {id:'over',level,passes:true,centreline:[{x:0,z:25},{x:0,z:-25}],lanes:{count:2,width:3.5}},
      {id:'north',level:0,centreline:[{x:0,z:-25},{x:0,z:-300}],lanes:{count:2,width:3.5}},
      {id:'side',level:0,centreline:[{x:0,z:-150},{x:200,z:-150}],lanes:{count:2,width:3}},
      {id:'avenue',name:'Avenue',level:0,centreline:[{x:0,z:300},{x:0,z:500}],lanes:{count:2,width:3}}
    ],trees:[{x:0,z:40},{x:60,z:60}],
    buildings:[{id:'made-up',footprint:box(-8,-2,30,40),height:6,source:'approximate'},{id:'real',footprint:box(6,14,30,60),height:6}],
    spawn:{position:{x:-200,z:0},headingDeg:90,roadId:'street'}});

  it('carries a road over the street on a deck with ramps, and closes it to traffic as far as its next junction',()=>{
    const l=place(1);prepareRoundabouts(l);
    const [b,...more]=roadBridges(l);
    expect(more).toEqual([]);
    expect(b!.ramps).toHaveLength(2);
    // The deck spans the street and its pavements; the ramps come down either side of it.
    expect(Math.min(...b!.deck.map(p=>p.z))).toBeLessThan(-5);expect(Math.max(...b!.deck.map(p=>p.z))).toBeGreaterThan(5);
    for(const r of b!.ramps){expect(r.rows[0]!.y).toBeCloseTo(BRIDGE.top);expect(r.rows.at(-1)!.y).toBeCloseTo(0)}
    // Nothing of the road is left under the deck or the ramps.
    for(const r of l.roads)if(!['street','side'].includes(r.id))for(const p of r.centreline)expect(Math.abs(p.z)).toBeGreaterThan(60);
    const shut=[...passingRoads(l)];
    // (South of it as far as the street it leads into, not that street.)
    expect(shut).toContain('south');expect(shut).not.toContain('avenue');
    // (North of the side road it is open.)
    expect(l.roads.filter(r=>r.id.startsWith('north')).map(r=>[shut.includes(r.id),r.centreline.at(-1)!.z<-160])).toEqual([[true,false],[false,true]]);
    // No room for a bank beside the real building: a wall there.
    expect(b!.ramps.map(r=>[r.bank.left,r.bank.right]).flat().filter(k=>!k)).toHaveLength(1);
    expect(l.trees).toEqual([{x:60,z:60}]);
    expect(l.buildings.map(q=>q.id)).toEqual(['real']);
  });

  it('is drawn the right way round: road and banks seen from above, the underside of the deck from below',()=>{
    const scene=new Scene(new NullEngine()),l=place(1);prepareRoundabouts(l);
    for(const {part,mesh} of bridgeMeshes(scene,l)){
      const p=mesh.getVerticesData('position')!,n=mesh.getVerticesData('normal')!;
      for(let i=0;i<p.length;i+=3){
        if(part==='road')expect(n[i+1],`road ${i/3}`).toBeGreaterThan(0);
        // (Upright at most, where the bank ends with its ramp.)
        if(part==='grass')expect(n[i+1],`bank ${i/3}`).toBeGreaterThanOrEqual(0);
        // (The deck's underside: the concrete lying flat at the height cars pass under.)
        if(part==='concrete'&&Math.abs(n[i+1]!)>.99&&Math.abs(p[i+1]!-BRIDGE.clear)<.01)expect(n[i+1],`underside ${i/3}`).toBeLessThan(0);
      }
    }
    scene.getEngine().dispose();
  });

  it('ends a road that passes under the street behind parapets either side',()=>{
    const l=place(-1);prepareRoundabouts(l);
    expect(roadBridges(l)).toEqual([]);
    expect(l.blocks.filter(b=>b.id.startsWith('bridge-parapet-')).map(b=>Math.sign(b.position.z)).sort()).toEqual(expect.arrayContaining([-1,1]));
    for(const r of l.roads)if(r.id!=='street'&&r.id!=='side')for(const p of r.centreline)expect(Math.abs(p.z)).toBeGreaterThan(5);
    expect(sampleRoad(l.roads.find(r=>r.id==='street')!,0,0).distance).toBeLessThan(.01);
  });

  it('cuts a road a hair from one of its points without putting two there',()=>{
    const l=place(1),north=l.roads.find(r=>r.id==='north')!;
    north.centreline=[{x:0,z:-25},{x:0,z:-100},{x:0,z:-300}];
    const parts=cutRoad(l,north,[[0,75.001],[74.999,275]]);
    for(const p of parts)for(const [i,q] of p.centreline.entries())if(i)expect(Math.hypot(q.x-p.centreline[i-1]!.x,q.z-p.centreline[i-1]!.z)).toBeGreaterThan(.01);
  });

  it('in free drive takes the smaller road out, never the one the drive starts on',()=>{
    for(const [start,taken] of [['street','over'],['over','street']] as const){
      const l=place(1);for(const r of l.roads){delete r.passes;if(r.id==='street')r.speedLimitMph=40}
      l.spawn.roadId=start;choosePassing(l);
      expect(l.roads.filter(r=>r.passes).map(r=>r.id)).toEqual([taken]);
    }
  });

  it('two roads that run into one on the bridge come down together: a road up at both ends of every deck (Livingston)',async()=>{
    const {location:l}=await scene('livingston-route-1');prepareRoundabouts(l);
    const bridges=roadBridges(l);
    expect(bridges).toHaveLength(3);
    for(const b of bridges)for(const [i,j,k,m] of [[0,1,3,2],[3,2,0,1]] as const){
      // Three metres out from the middle of each end.
      const mid=(p:P,q:P)=>({x:(p.x+q.x)/2,z:(p.z+q.z)/2}),e=mid(b.deck[i],b.deck[j]),o=mid(b.deck[k],b.deck[m]),d=Math.hypot(e.x-o.x,e.z-o.z);
      expect(bridges.some(q=>onBridge(q,{x:e.x+(e.x-o.x)/d*3,z:e.z+(e.z-o.z)/d*3})),`${e.x.toFixed(0)}, ${e.z.toFixed(0)}`).toBe(true);
    }
  });

  // (Livingston's route drives on the bridge and, later, under it: both roads stay.)
  const ids=wanted?ALL_ROUTES.filter(r=>wanted.includes('all')||wanted.includes(r.id)).map(r=>r.id):['worksop-1','uxbridge-london-1'];
  for(const id of ids)it(`${id}: no road crosses the route's way at another level`,async()=>{
    const route=ALL_ROUTES.find(r=>r.id===id)!;
    if(wanted){
      const {raw,location,save}=await scene(route.scene);
      const before=structuredClone(location),path=way(location,route);
      const pass=new Set(crossed(before,path).filter(c=>!c.both).map(c=>c.other.id));
      const had=raw.location.roads.filter(r=>r.passes).map(r=>r.id);
      if(pass.size!==had.length||had.some(h=>!pass.has(h))){for(const r of raw.location.roads)if(pass.has(r.id))r.passes=true;else delete r.passes;save()}
      const {appendFileSync}=await node('node:fs');
      if(env['OUT'])appendFileSync(env['OUT'],JSON.stringify({id,passes:[...pass],both:crossed(before,path).filter(c=>c.both).length,line:path.map(p=>[+p.x.toFixed(2),+p.z.toFixed(2)])})+'\n');
    }
    const {location:l}=await scene(route.scene),path=way(l,route);
    expect(path,'the route can still be driven').toBeTruthy();
    expect(crossed(l,path).filter(c=>!c.both).map(c=>`${c.other.id} at ${c.x.x.toFixed(0)}, ${c.x.z.toFixed(0)}`)).toEqual([]);
    // Nor is its way through a ramp or its bank.
    const solid=roadBridges(l).flatMap(b=>b.ramps.flatMap(r=>r.rows.slice(1).map((q,i)=>[r.rows[i]!.toeLeft,r.rows[i]!.toeRight,q.toeRight,q.toeLeft])));
    expect(path.filter(p=>solid.some(s=>insidePolygon(p,s)))).toEqual([]);
  },120_000);
});
