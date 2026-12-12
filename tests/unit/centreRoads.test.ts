// public/integrations/centre-roads/<key>.json (tools/centres/centre_roads.py): the roads and roundabouts the Driving
// Practice app draws for learners to tap the roads their test used. One per centre in centre-routes.json, the agreed
// shape, under 300 KB.
import {describe,expect,it} from 'vitest';
// (Node's fs without its types: the app's tsconfig has none, as in assistPathOnRoad.test.ts.)
const node=(m:string)=>import(/* @vite-ignore */ m);
const fs:any=await node('node:fs');

const routes=JSON.parse(fs.readFileSync('public/integrations/centre-routes.json','utf8'));
const dir='public/integrations/centre-roads';

describe('centre-roads files for the Driving Practice app',()=>{
  it('has one per centre (python3 -I tools/centres/centre_roads.py <key> after adding a centre)',()=>{
    // (Brentwood and Chelmsford were built before scenes kept their place on the Earth and have no evidence file:
    // no position to draw round until they are rebuilt.)
    const unplaced=new Set(['brentwood','chelmsford']);
    for(const c of routes.centres)expect(fs.existsSync(`${dir}/${c.key}.json`),c.key).toBe(!unplaced.has(c.key));
  });
  it('keeps the agreed shape and size',()=>{
    for(const c of routes.centres){
      const f=`${dir}/${c.key}.json`;if(!fs.existsSync(f))continue;
      expect(fs.statSync(f).size,c.key).toBeLessThan(300_000);
      const d=JSON.parse(fs.readFileSync(f,'utf8'));
      expect(d.version).toBe(1);expect(d.centre).toBe(c.centre);expect(d.key).toBe(c.key);
      expect(d.roads.length,c.key).toBeGreaterThan(10);
      for(const r of d.roads){
        expect(r.road_id).toMatch(/^osm:way:\d+$/);expect(typeof r.kind).toBe('string');
        expect(r.length_m).toBeGreaterThanOrEqual(0);expect(r.line.length).toBeGreaterThanOrEqual(2);expect(r.line.length).toBeLessThanOrEqual(20);
      }
      for(const j of d.roundabouts){expect(j.junction_id).toMatch(/^osm:(way|node):\d+$/);expect(j.position).toHaveLength(2)}
    }
  });
});
