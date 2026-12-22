// node leg.mjs <leg.json> : drives short legs of a loop, with one or two of its challenges (the runner needs one), and reports kerbs and fixed things touched, one line per set of shifts. Seconds a try, where a whole drive takes a minute or more.
// leg.json: {route,use:[challenge ids],start:{x,z,headingDeg},through:[[x,z],...],tries:[[{fromS,toS,left},...],...]}  (s along the leg)
import fs from 'node:fs';
import {engine,cumOf,at} from './lib.mjs';
const spec=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const E=await engine();
const {surfaceAt}=await E.L('/src/world/roadGeometry.ts');const {drive}=await E.L('/tests/unit/decisionDrive.ts');const {DECISION_ROUTES}=await E.L('/src/decision/routes/index.ts');
const from=DECISION_ROUTES.find(r=>r.id===spec.route);const base={...from,id:'leg',start:spec.start,through:spec.through.map(([x,z])=>({x,z})),challenges:from.challenges.filter(c=>spec.use.includes(c.id)),shifts:[]};
const {place,keepClear}=await E.loadScene(base);const path=E.decisionPath(place,base,keepClear),cum=cumOf(path),pt=s=>{const q=at(path,cum,s);return {x:q.x,z:q.z}};
console.log('length',Math.round(cum.at(-1)));if(spec.show)for(let s=spec.show[0];s<=spec.show[1];s+=2)process.stdout.write(`${s}:${pt(s).x.toFixed(1)},${pt(s).z.toFixed(1)} `);console.log();
for(const t of spec.tries){const route={...base,shifts:t.map(h=>({from:pt(h.fromS),to:pt(h.toS),left:h.left}))};
  const wheels=new Set();globalThis.__driveTrace=o=>{const {x,z}=o.car.position,h=o.car.heading,dx=Math.sin(h),dz=-Math.cos(h);
    for(const [f,r,n] of [[1.3,.75,'front right'],[1.3,-.75,'front left'],[-1.3,.75,'rear right'],[-1.3,-.75,'rear left']])if(surfaceAt(place,x+dx*f-dz*r,z+dz*f+dx*r)?.kind!=='carriageway')wheels.add(`${n} (${x.toFixed(0)}, ${z.toFixed(0)})`)};
  const r=await drive({},null,0,undefined,route);
  console.log(JSON.stringify(t.map(h=>[h.fromS,h.toS,h.left])),`off ${r.offRoad} ${r.offAt[0]??''} hits ${r.fixedHits.join('; ')||'none'} worst off line ${r.worstOff.toFixed(1)} wheels off ${wheels.size?[...wheels].join('; '):'none'}`)}
await E.vite.close();process.exit(0);
