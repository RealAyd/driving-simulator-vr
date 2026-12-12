// public/integrations/centre-routes.json (tools/centres/centre_routes.mjs) is what the Driving Practice app lists for
// learners to say which routes their test used: it must offer every route the app offers, under its centre's DVSA name.
import {describe,expect,it} from 'vitest';
// (Node's fs without its types: the app's tsconfig has none, as in assistPathOnRoad.test.ts.)
const node=(m:string)=>import(/* @vite-ignore */ m);
const fs:any=await node('node:fs');
import {DECISION_ROUTES} from '../../src/decision/routes';
import {ROUTE_CENTRE} from '../../src/decision/routeCentres';

const file=JSON.parse(fs.readFileSync('public/integrations/centre-routes.json','utf8'));
const html=fs.readFileSync('sim/index.html','utf8');
const offered=DECISION_ROUTES.map(r=>r.id).filter(id=>html.includes(`data-decision-route="${id}"`)&&ROUTE_CENTRE[id.replace(/-\d+$/,'')]);

describe('centre-routes.json for the Driving Practice app',()=>{
  it('lists every offered route once (run node tools/centres/centre_routes.mjs after adding a route)',()=>{
    const listed=file.centres.flatMap((c:any)=>c.routes.map((r:any)=>r.route_id));
    expect(new Set(listed).size).toBe(listed.length);
    expect([...listed].filter((id:string)=>!file.centres.some((c:any)=>c.routes.some((r:any)=>r.route_id===id&&r.retired))).sort()).toEqual([...offered].sort());
  });
  it('names each centre as content/centres does, with its key and route details',()=>{
    expect(file.version).toBe(1);
    for(const c of file.centres){
      expect(ROUTE_CENTRE[c.key]).toBe(c.centre);
      for(const r of c.routes){
        expect(r.route_id.startsWith(`${c.key}-`)).toBe(true);
        expect(r.name).toMatch(/\S/);
        expect(r.main_roads.length).toBeGreaterThan(0);
        expect(r.length_km).toBeGreaterThan(1);
        if(r.polyline)for(const [lat,lon] of r.polyline){expect(lat).toBeGreaterThan(49);expect(lat).toBeLessThan(61);expect(lon).toBeGreaterThan(-8);expect(lon).toBeLessThan(2)}
      }
    }
  });
});
