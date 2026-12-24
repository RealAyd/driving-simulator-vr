// layout.mjs: what the app lays out in each of the 199 places (its own code), to count faults by cause. Read-only for the app.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createServer} from '/home/user/cyc-wt/node_modules/vite/dist/node/index.js';
const G='/tmp/claude-0/s/663532355912/scratchpad/gal',W='/home/user/cyc-wt';
const vite=await createServer({configFile:false,root:W,cacheDir:G+'/.vite',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,watch:null,hmr:false,ws:false},appType:'custom',logLevel:'error'});
const {layoutTownscape}=await vite.ssrLoadModule('/src/world/townscape.ts');
const {shopfrontVariant,shopDisplay}=await vite.ssrLoadModule('/src/assets/ukShopfronts.ts');
const plan=JSON.parse(fs.readFileSync(G+'/plan.json','utf8')),want=process.argv.slice(2),out=fs.createWriteStream(G+'/layout.jsonl');
const inside=(ring,x,z)=>{let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)c=!c}return c};
let n=0;
for(const e of plan){
  if(want.length&&!want.includes(e.route))continue;
  const t=Date.now();
  try{
    const place=JSON.parse(gunzipSync(fs.readFileSync(`${W}/public/scenes/${e.scene}.json.gz`)).toString()).location;
    const l=layoutTownscape(place),town=l.town,row={route:e.route,buildings:town.buildings.length};
    // Shop fronts: units, and those whose door is drawn behind the wall.
    let units=0,hidden=0;const show={};
    for(const b of town.buildings)for(const w of b.walls)if(w.shopfront){
      const len=Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z),k=Math.max(1,Math.round(len/5.5)),uw=len/k;
      for(let i=0;i<k;i++){units++;if(shopfrontVariant(b.id,i,uw).recess>.02)hidden++;const d=shopDisplay(b.name,b.id,i);show[d]=(show[d]??0)+1}
    }
    row.shopUnits=units;row.doorHidden=hidden;row.show=show;
    // Front paths, drives and garden edges on ground the map says is paved, a yard or a car park.
    const hard=place.areas.filter(a=>['paved','yard','parking','street'].includes(a.kind)).map(a=>({r:a.polygon,k:a.kind,x0:Math.min(...a.polygon.map(p=>p.x)),x1:Math.max(...a.polygon.map(p=>p.x)),z0:Math.min(...a.polygon.map(p=>p.z)),z1:Math.max(...a.polygon.map(p=>p.z))}));
    const on=(x,z)=>hard.find(a=>x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1&&inside(a.r,x,z))?.k;
    const mid=c=>({x:c.reduce((s,p)=>s+p.x,0)/c.length,z:c.reduce((s,p)=>s+p.z,0)/c.length});
    const pads={path:0,drive:0},bad={path:0,drive:0},ex=[];
    for(const p of l.pads){if(!(p.kind in pads))continue;const m=mid(p.corners),k=on(m.x,m.z);pads[p.kind]++;if(k){bad[p.kind]++;if(p.kind==='drive')ex.push([Math.round(m.x),Math.round(m.z),k])}}
    let strips=0;for(const s of l.strips){const k=on((s.a.x+s.b.x)/2,(s.a.z+s.b.z)/2);if(k)strips++}
    const cars=l.cars.filter(c=>c.id.startsWith('drive-car')&&on(c.x,c.z)).map(c=>[Math.round(c.x),Math.round(c.z)]);
    row.pads=pads;row.padsOnHard=bad;row.stripsOnHard=strips;row.strips=l.strips.length;row.driveCarsOnHard=cars;row.drives=ex;
    row.ms=Date.now()-t;out.write(JSON.stringify(row)+'\n');
  }catch(x){console.log(e.route,'failed',String(x.stack??x).slice(0,400))}
  if(++n%20===0)console.log(n);
}
out.end();console.log('done',n);await vite.close();setTimeout(()=>process.exit(0),300);
