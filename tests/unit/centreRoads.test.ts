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
    const unplaced=new Set<string>([]);
    for(const c of routes.centres)expect(fs.existsSync(`${dir}/${c.key}.json`),c.key).toBe(!unplaced.has(c.key));
  });
  it('keeps the agreed shape and size',()=>{
    for(const c of routes.centres){
      const f=`${dir}/${c.key}.json`;if(!fs.existsSync(f))continue;
      expect(fs.statSync(f).size,c.key).toBeLessThan(300_000);
      const d=JSON.parse(fs.readFileSync(f,'utf8'));
      expect(d.version).toBe(1);expect(d.centre).toBe(c.centre);expect(d.key).toBe(c.key);
      expect(d.roads.length,c.key).toBeGreaterThan(10);
      // (What is wrong gathered, and looked at once a file: an expect for each of 200,000 roads took longer than a test has.)
      const wrong=[
        ...d.roads.filter((r:any)=>!(/^osm:way:\d+$/.test(r.road_id)&&typeof r.kind==='string'&&r.length_m>=0&&r.line.length>=2&&r.line.length<=20)).map((r:any)=>r.road_id),
        ...d.roundabouts.filter((j:any)=>!(/^osm:(way|node):\d+$/.test(j.junction_id)&&j.position.length===2)).map((j:any)=>j.junction_id)];
      expect(wrong,c.key).toEqual([]);
    }
  });
});
