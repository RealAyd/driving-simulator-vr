// A country lane for the Country roads lessons (Guided practice): a scene built as tools/scenes/build_scene.mjs builds one, from
// OpenStreetMap data, then made a lane by its spec in content/lanes/<id>.json (the README there says what is the map's and
// what is ours). Written gzipped to public/scenes/<id>.json.gz.
//
//   python3 -I tools/centres/fetch_osm.py lanreath.osm 50.3935 -4.5700 1700 2
//   node tools/scenes/lane_scene.mjs lanreath.osm [id...]
//
// Map data © OpenStreetMap contributors, ODbL.
import fs from 'node:fs';
import zlib from 'node:zlib';
import {createServer} from 'vite';

const [osm,...only]=process.argv.slice(2);
if(!osm)throw new Error('usage: lane_scene.mjs <file.osm> [id...]');
const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true},appType:'custom',logLevel:'error'});
const {locationFromMap,packCentre}=await vite.ssrLoadModule('/src/generator/area.ts');
const {LaneWay}=await vite.ssrLoadModule('/src/world/lanes/way.ts');
const {parseLocation}=await vite.ssrLoadModule('/src/contracts/index.ts');

/** A lane's width, and how finely a bend is drawn (metres). */
const WIDTH=3,FINE=4;
const r2=v=>Math.round(v*100)/100,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
/** The map's corners as bends: a curve through each of its points (centripetal Catmull-Rom), none moved. */
function curved(line){
  const out=[line[0]];
  for(let i=1;i<line.length;i++){
    const p1=line[i-1],p2=line[i],p0=line[i-2]??{x:2*p1.x-p2.x,z:2*p1.z-p2.z},p3=line[i+1]??{x:2*p2.x-p1.x,z:2*p2.z-p1.z};
    const t0=0,t1=t0+Math.sqrt(dist(p0,p1)||1e-3),t2=t1+Math.sqrt(dist(p1,p2)||1e-3),t3=t2+Math.sqrt(dist(p2,p3)||1e-3),n=Math.max(1,Math.round(dist(p1,p2)/FINE));
    const mix=(a,b,ta,tb,t)=>({x:(a.x*(tb-t)+b.x*(t-ta))/(tb-ta),z:(a.z*(tb-t)+b.z*(t-ta))/(tb-ta)});
    for(let k=1;k<=n;k++){
      if(k===n){out.push(p2);break}
      const t=t1+(t2-t1)*k/n,a1=mix(p0,p1,t0,t1,t),a2=mix(p1,p2,t1,t2,t),a3=mix(p2,p3,t2,t3,t),b1=mix(a1,a2,t0,t2,t),b2=mix(a2,a3,t1,t3,t),c=mix(b1,b2,t1,t2,t);
      out.push({x:r2(c.x),z:r2(c.z)});
    }
  }
  return out;
}

for(const file of fs.readdirSync('content/lanes').filter(f=>f.endsWith('.json')).sort()){
  const id=file.slice(0,-5);
  if(only.length&&!only.includes(id))continue;
  const spec=JSON.parse(fs.readFileSync(`content/lanes/${file}`,'utf8'));
  const {location:l}=locationFromMap({label:spec.label,lat:spec.lat,lon:spec.lon},fs.readFileSync(osm,'utf8'),spec.half);
  for(const r of l.roads){
    const small=/^(unclassified|residential|service|track)-|-service-/.test(r.id)||r.markings.centre==='none';
    r.pavementWidth=0;r.kerbHeight=0;
    if(!small)continue;
    r.centreline=curved(r.centreline);
    r.lanes={count:1,width:WIDTH};r.oneway=false;
    r.markings={centre:'none',centreFrom:0,edges:false};
    // (No limit on the map: the national one, as on any road with no street lights and no signs.)
    if(!r.speedLimitMph){r.speedLimitMph=60;r.speedLimitSource='national speed limit: none on the map, no street lights'}
  }
  l.townLampSpacing=0;l.streetParking=0;l.furniture=[];l.items=[];
  l.buildings=l.buildings.filter(b=>b.source!=='approximate');
  const roadOf=w=>{const r=l.roads.filter(r=>r.id.endsWith(`-${w}`));if(r.length!==1)throw new Error(`${id}: ${r.length} roads for way ${w}`);return r[0]};
  l.lane={way:spec.way.map(w=>({roadId:roadOf(w.way).id,dir:w.back?-1:1})),places:spec.places,gates:spec.gates??[],mud:spec.mud??[],users:spec.users??[]};
  const way=new LaneWay(l),start=spec.places.find(p=>p.kind==='start'),at=way.point(start.at,-(way.half+start.depth-1.35));
  l.spawn={position:{x:r2(at.x),z:r2(at.z)},headingDeg:r2((way.heading(start.at)*180/Math.PI+360)%360),roadId:l.lane.way[0].roadId};
  // The map's hedges beside the lane, and any tree on it, give way to its banks; a tree stands in the hedge here and there.
  l.boundaries=(l.boundaries??[]).filter(b=>!b.line.some(p=>way.find(p.x,p.z)));
  l.trees=(l.trees??[]).filter(p=>!way.find(p.x,p.z));
  let seed=7;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let s=25;s<way.length-10;s+=35+rand()*80){
    const side=rand()<.5?'left':'right',p=way.point(s,(side==='left'?-1:1)*(way.edge(s,side)+2.6));
    if(l.lane.gates.some(g=>g.side===side&&Math.abs(g.at-s)<g.width/2+4)||l.buildings.some(b=>b.footprint.some(q=>dist(p,q)<7))||l.roads.some(r=>!way.roads.has(r.id)&&r.centreline.some(q=>dist(p,q)<7)))continue;
    l.trees.push({x:r2(p.x),z:r2(p.z),h:r2(5+rand()*5)});
  }
  l.description=`${l.description} A lane for the Country roads lessons: its way is the map's; its width, banks, hedges, passing places, gates and mud are ours.`;
  parseLocation(JSON.parse(JSON.stringify(l)));
  const pack={...JSON.parse(packCentre(spec.label,spec.half,spec.date,`${id}: lane ${Math.round(way.length)} m`,l)),origin:{lat:spec.lat,lon:spec.lon}};
  const gz=zlib.gzipSync(JSON.stringify(pack),{level:9});
  fs.writeFileSync(`public/scenes/${id}.json.gz`,gz);
  console.log(id,`${Math.round(way.length)} m`,`${l.roads.length} roads`,`${l.buildings.length} buildings`,`${(gz.length/1024).toFixed(0)} kB`);
}
await vite.close();
