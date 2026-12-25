// Odd things standing about, counted over the scenes as the app lays them out: garden fence on a traffic island, a pavement or a
// paved square; water up to a pavement with no parapet, or to a house wall with no foot; garden paths and drives over paving or a
// road; and thin towers of flats that are silos or trees. Changes nothing.
//
//   node tools/centres/standing.mjs <scene ids|all> [--part 1/4] [--list]
//
// --list: each of them, with its place. Counts of several parts add up.
import {readFileSync,readdirSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {engine} from './draft/lib.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},LIST=process.argv.includes('--list'),[part,of]=arg('--part','1/1').split('/').map(Number),skip=arg('--part');
const ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&a!==skip).flatMap(a=>a.split(','));
if(!ids.length){console.log('node tools/centres/standing.mjs <scene ids|all> [--part 1/4] [--list]');process.exit(1)}
const {L}=await engine(),{parseLocation}=await L('/src/contracts/index.ts'),{rightBuildings}=await L('/src/world/rightBuildings.ts'),{prepareRoundabouts,roundaboutRings}=await L('/src/world/roundabouts.ts'),{centralReservations}=await L('/src/world/dualCarriageway.ts');
const G=await L('/src/world/roadGeometry.ts'),{layoutTownscape}=await L('/src/world/townscape.ts'),{useVehicleSet}=await L('/src/assets/carSpecs.ts');
useVehicleSet('traffic');
const landmarks=JSON.parse(readFileSync('content/landmarks.json','utf8')),scenes=readdirSync('public/scenes').filter(f=>f.endsWith('.json.gz')).map(f=>f.slice(0,-8)).filter(s=>ids.includes('all')||ids.includes(s)).filter((_,i)=>i%of===part-1);
const total={scenes:0,boards:0,'pavement by water, metres':0,'  of it open':0,'house walls in water':0,'  of them bare':0,'paths and drives':0,'  over paving or a road':0,'thin towers':0};
// (By kind, once there are any: what stands on roundabout islands and between the halves of dual carriageways.)
const more=k=>total[k]=(total[k]??0)+1;
const HARD=new Set(['paved','yard','parking','street','access']),box=ring=>({ring,x0:Math.min(...ring.map(p=>p.x)),x1:Math.max(...ring.map(p=>p.x)),z0:Math.min(...ring.map(p=>p.z)),z1:Math.max(...ring.map(p=>p.z))});
const inside=(p,list)=>list.some(b=>p.x>b.x0&&p.x<b.x1&&p.z>b.z0&&p.z<b.z1&&G.insidePolygon(p,b.ring));
for(const scene of scenes){
  const place=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`))).location);
  rightBuildings(place,landmarks);prepareRoundabouts(place);centralReservations(place);
  const out=layoutTownscape(place);if(!out)continue;
  total.scenes++;
  const say=(what,p)=>{if(LIST)console.log(what,scene,p.x.toFixed(0),p.z.toFixed(0))};
  const paved=place.areas.filter(a=>a.kind==='paved').map(a=>box(a.polygon)),hard=place.areas.filter(a=>HARD.has(a.kind)).map(a=>box(a.polygon)),water=place.areas.filter(a=>a.kind==='water').map(a=>box(a.polygon));
  const mid=s=>({x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2}),road=p=>G.surfaceAt(place,p.x,p.z);
  // (The map's fences: a front garden's own, which the layout makes up, may stand beside a square.)
  const gardens=new Set(out.colliders.filter(c=>c.id.includes('-front-')).map(c=>`${c.position.x.toFixed(2)},${c.position.z.toFixed(2)}`));
  for(const s of out.strips)if(s.kind==='fence'&&!s.rail){
    const m=mid(s);
    if(!gardens.has(`${m.x.toFixed(2)},${m.z.toFixed(2)}`)&&(road(m)?.kind==='pavement'||inside(m,paved))){total.boards++;say('boards',m)}
  }
  const rings=roundaboutRings(place).map(g=>box([...g.roads].flatMap(r=>r.centreline))),halves=place.roads.filter(r=>r.pavementProfile?.some(q=>q.reservation)).map(r=>({r,...box(r.centreline)}));
  const between=p=>halves.some(({r,x0,x1,z0,z1})=>{
    if(p.x<x0-25||p.x>x1+25||p.z<z0-25||p.z>z1+25)return false;
    const q=G.sampleRoad(r,p.x,p.z),f=r.pavementProfile.reduce((a,b)=>Math.abs(b.along-q.along)<Math.abs(a.along-q.along)?b:a),half=G.roadHalfWidth(r);
    return !!f.reservation&&q.lateral>half&&q.lateral<half+f.reservation+.1&&q.distance<=Math.abs(q.lateral)+.05;
  });
  for(const s of out.strips){
    const m=mid(s),on=inside(m,rings)?'island':between(m)?'reservation':'';
    if(on){const own=gardens.has(`${m.x.toFixed(2)},${m.z.toFixed(2)}`),what=`${on}: ${s.rail?'rail':s.kind}${own?' (garden)':''}`;more(what);if(!s.rail)say(what.replaceAll(' ','-'),m)}
  }
  if(water.length){
    const walls=out.strips.filter(s=>s.kind==='wall'&&inside(mid(s),water.map(w=>({...w,x0:w.x0-3,x1:w.x1+3,z0:w.z0-3,z1:w.z1+3})))||s.kind==='wall'&&water.some(w=>{const m=mid(s);return m.x>w.x0-3&&m.x<w.x1+3&&m.z>w.z0-3&&m.z<w.z1+3}));
    const near=(p,s)=>{const l2=(s.b.x-s.a.x)**2+(s.b.z-s.a.z)**2||1,t=Math.max(0,Math.min(1,((p.x-s.a.x)*(s.b.x-s.a.x)+(p.z-s.a.z)*(s.b.z-s.a.z))/l2));return Math.hypot(p.x-s.a.x-(s.b.x-s.a.x)*t,p.z-s.a.z-(s.b.z-s.a.z)*t)<1};
    for(const r of place.roads){
      const b=box(r.centreline);if(!water.some(w=>b.x0-12<w.x1&&b.x1+12>w.x0&&b.z0-12<w.z1&&b.z1+12>w.z0))continue;
      const length=r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i].x,p.z-r.centreline[i].z),0);
      for(const side of [-1,1])for(let s=.5;s<length;s++){
        const q=G.pointAtAlong(r,s),off=side*(G.roadHalfWidth(r)+G.pavementWidthAt(r,s,side)+.3),p={x:q.x-q.direction.z*off,z:q.z+q.direction.x*off};
        if(!inside(p,water)||road(p))continue;
        total['pavement by water, metres']++;if(!walls.some(w=>near(p,w))){total['  of it open']++;say('open water',p)}
      }
    }
    const feet=out.pads.filter(p=>p.kind==='path').map(p=>box(p.corners));
    for(const t of out.town.buildings)for(const w of t.walls){
      const p={x:(w.a.x+w.b.x)/2+w.out.x*.3,z:(w.a.z+w.b.z)/2+w.out.z*.3};
      if(!inside(p,water))continue;
      total['house walls in water']++;if(!inside(p,feet)){total['  of them bare']++;say('wall in water',p)}
    }
  }
  for(const p of out.pads){
    if(p.kind!=='path'&&p.kind!=='drive')continue;
    const [a,b,c,d]=p.corners,s={x:(a.x+b.x)/2,z:(a.z+b.z)/2},e={x:(c.x+d.x)/2,z:(c.z+d.z)/2},l=Math.hypot(e.x-s.x,e.z-s.z);
    total['paths and drives']++;
    for(let k=1;k<l-.3;k++){const m={x:s.x+(e.x-s.x)*k/l,z:s.z+(e.z-s.z)*k/l};if(road(m)||inside(m,hard)){total['  over paving or a road']++;say('path',m);break}}
  }
  for(const t of out.town.buildings)if((t.use==='other'||t.use==='shop')&&!t.name&&t.height>=12&&G.areaOf(t.ring)<60&&t.height>2.2*Math.sqrt(G.areaOf(t.ring))){total['thin towers']++;say('thin tower',t.ring[0])}
}
console.log('SUM'+JSON.stringify(total));
process.exit(0);
