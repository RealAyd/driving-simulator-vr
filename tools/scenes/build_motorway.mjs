// A motorway lesson's scene: one carriageway from a junction's slip road on to the next junction's slip road off, with the
// other carriageway, the roads over it, the fields, woods, hedges and buildings beside it, and the road the slip road off
// comes up to. Written gzipped to public/scenes/<id>.json.gz (src/motorway reads it: Location.motorway).
//
//   node tools/scenes/build_motorway.mjs tools/scenes/motorways/m5-j27-j28.json [folder to keep the map downloads in]
//
// The ways are named in the .json by their OpenStreetMap ids. What the map does not have is the usual design, not surveyed:
// lane widths (3.65 m), the hard shoulder's width (3.3 m), the joining and leaving lanes' lengths, where the signs stand.
//
// Map data © OpenStreetMap contributors, ODbL.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {createServer} from 'vite';

const [file,keep]=process.argv.slice(2);
if(!file)throw new Error('usage: build_motorway.mjs <motorway.json> [folder for the downloads]');
const ask=JSON.parse(fs.readFileSync(file,'utf8')),{lat,lon}=ask.origin;
const KX=111320*Math.cos(lat*Math.PI/180),KY=111320;

// ---- The map, in squares small enough for the OSM API ----
const nodes=new Map(),ways=new Map(),un=s=>s.replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
let date='';
for(const [i,box] of ask.boxes.entries()){
  const at=keep&&path.join(keep,`${ask.id}-${i}.osm`);
  if(!at||!fs.existsSync(at)){
    const xml=execFileSync('curl',['-sS','--compressed','--fail','-m','180','-A','DrivingPractice-scene-builder/1.0',`https://api.openstreetmap.org/api/0.6/map?bbox=${box.join(',')}`],{encoding:'utf8',maxBuffer:512*1024*1024});
    if(at){fs.mkdirSync(keep,{recursive:true});fs.writeFileSync(at,xml)}
    date=new Date().toISOString().slice(0,10);
    read(xml);
  }else{date=fs.statSync(at).mtime.toISOString().slice(0,10);read(fs.readFileSync(at,'utf8'))}
}
function read(xml){
  const tags=body=>Object.fromEntries([...(body??'').matchAll(/<tag k="([^"]*)" v="([^"]*)"/g)].map(m=>[un(m[1]),un(m[2])]));
  for(const m of xml.matchAll(/<node id="(\d+)"[^>]*? lat="([-\d.]+)" lon="([-\d.]+)"(?:\/>|>([\s\S]*?)<\/node>)/g))
    nodes.set(m[1],{x:(+m[3]-lon)*KX,z:-(+m[2]-lat)*KY,tags:tags(m[4])});
  for(const m of xml.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g))
    ways.set(m[1],{id:m[1],points:[...m[2].matchAll(/<nd ref="(\d+)"/g)].map(n=>n[1]),tags:tags(m[2])});
}
const r2=v=>Math.round(v*100)/100,at=p=>({x:r2(p.x),z:r2(p.z)});
const lineOf=w=>w.points.map(n=>nodes.get(n)).filter(Boolean);
/** The ways one after another, as one line. */
const join=ids=>{
  const out=[];
  for(const id of ids){
    const w=ways.get(String(id));if(!w)throw new Error(`way ${id} is not in the map's squares`);
    for(const p of lineOf(w))if(!out.length||Math.hypot(out.at(-1).x-p.x,out.at(-1).z-p.z)>.05)out.push(p);
  }
  return out;
};
const PAST=1300;let driven=join(ask.driven),other=join(ask.other);const on=join(ask.on.ways),off=join(ask.off.ways);
// (Where the map splits it into two short links at the top, straight on as it was, up to the edge of the road it meets. The links' own
// bend is so tight that the assisted steering began to brake for it at the other end of the slip road: slowing down is the learner's.)
{const a=off.at(-2),b=off.at(-1),l=Math.hypot(b.x-a.x,b.z-a.z),more=ask.off.meets.on;off.push({x:b.x+(b.x-a.x)/l*more,z:b.z+(b.z-a.z)/l*more})}
for(const id of ask.driven){const t=ways.get(String(id)).tags;if(t.lanes!==String(ask.lanes)||!/^70/.test(t.maxspeed??''))throw new Error(`way ${id}: ${t.lanes} lanes, ${t.maxspeed}`)}

const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true},appType:'custom',logLevel:'error'});
const {Line,curve,MotorwayLayout}=await vite.ssrLoadModule('/src/motorway/layout.ts');
const {packCentre}=await vite.ssrLoadModule('/src/generator/area.ts');
await vite.close();
// (Only so far on past the slip road off: as far as can be seen from there.)
{const all=new Line(curve(driven)),last=all.find(off.at(-1).x,off.at(-1).z).s+PAST,end=at(all.point(last)),on=p=>{const q=all.find(p.x,p.z,undefined,60);return !!q&&q.s<last};
  driven=[...driven.filter(on),end];if(Math.hypot(driven[0].x-join(ask.driven)[0].x,driven[0].z-join(ask.driven)[0].z)>.1)driven.unshift(join(ask.driven)[0]);other=other.filter(on)}
const way=new Line(curve(driven)),beside=p=>way.find(p.x,p.z,undefined,600);

// ---- Roads over it ----
const bridges=[],WIDE={trunk:11,primary:10,secondary:9,tertiary:8,unclassified:7,residential:7,service:5,track:5};
for(const w of ways.values()){
  if(!w.tags.bridge||!(w.tags.highway in WIDE))continue;
  const l=lineOf(w);
  for(let i=1;i<l.length;i++){
    const a=beside(l[i-1]),b=beside(l[i]);if(!a||!b||a.lat*b.lat>0||Math.abs(a.lat-b.lat)>150)continue;
    const t=a.lat/(a.lat-b.lat),h=Math.atan2(l[i].x-l[i-1].x,-(l[i].z-l[i-1].z))*180/Math.PI;
    // (Not the one the slip road off comes up to: on flat ground its bank would stand across the junction.)
    if(l.some(p=>Math.hypot(p.x-off.at(-1).x,p.z-off.at(-1).z)<60))continue;
    bridges.push({x:r2(l[i-1].x+(l[i].x-l[i-1].x)*t),z:r2(l[i-1].z+(l[i].z-l[i-1].z)*t),headingDeg:r2((h+360)%360),width:WIDE[w.tags.highway]});
  }
}

// ---- The land beside it ----
const SEEN=420,kind=t=>t.landuse==='farmland'?'field':t.landuse==='meadow'||t.natural==='grassland'?'meadow':t.natural==='wood'||t.landuse==='forest'||t.natural==='scrub'?'wood':t.natural==='water'?'water':null;
const areas=[],woods=[],boundaries=[],buildings=[];
const inside=(p,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)c=!c}return c};
const draft=new MotorwayLayout({ref:ask.ref,speedLimitMph:70,driven,other,lanes:ask.lanes,laneWidth:3.65,shoulder:3.3,on:{ref:'',line:on},off:{ref:'',line:off,to:[],roads:[]},bridges:[]});
const otherWay=new Line(curve(other));
let salt=7;const random=()=>{salt=(salt*48271)%2147483647;return salt/2147483647};
/** Clear of the carriageways, the slip roads and the signs beside them, by `room` metres. */
const clear=(p,room)=>{
  const q=beside(p);if(!q)return false;
  if(q.lat>draft.left-3.3-room&&q.lat<draft.right+22+room)return false;
  // (Nor in front of a sign: read from a long way back.)
  if(draft.signs.some(k=>q.s>k.s-170&&q.s<k.s+6&&q.lat>k.lat-9&&q.lat<0))return false;
  const o=otherWay.find(p.x,p.z,undefined,600);if(o&&Math.abs(o.lat)<9+room)return false;
  return [draft.on,draft.off].every(l=>{const s=l.find(p.x,p.z,undefined,200);return !s||Math.abs(s.lat)>9+room})&&!ends.some(e=>e.find(p.x,p.z,undefined,200)&&Math.abs(e.find(p.x,p.z,undefined,200).lat)<6+room);
};
const top=ask.off.meets,topLine=top.points.map(([x,z])=>({x,z})),ends=[new Line(curve(topLine))];
for(const w of ways.values()){
  const l=lineOf(w),closed=w.points[0]===w.points.at(-1)&&l.length>3;
  if(l.length<2)continue;
  const near=l.map(beside).filter(Boolean);if(!near.length)continue;
  const k=closed?kind(w.tags):null;
  if(k&&near.some(q=>Math.abs(q.lat)<SEEN)){
    const poly=l.slice(0,-1).map(at);areas.push({kind:k,polygon:poly});
    if(k==='wood'){
      const xs=poly.map(p=>p.x),zs=poly.map(p=>p.z),bush=w.tags.natural==='scrub';
      for(let x=Math.min(...xs);x<Math.max(...xs);x+=9)for(let z=Math.min(...zs);z<Math.max(...zs);z+=9){
        const p={x:x+random()*6,z:z+random()*6},q=beside(p);
        if(q&&Math.abs(q.lat)<130&&inside(p,poly)&&clear(p,bush?4:6))woods.push({x:r2(p.x),z:r2(p.z),r:r2(bush?2.4+random():4+random()*2),h:r2(bush?2.5+random()*2:8+random()*6)});
      }
    }
  }else if(w.tags.natural==='tree_row'||w.tags.barrier==='hedge'){
    const line=new Line(curve(l,4));
    if(w.tags.natural==='tree_row')for(let s=3;s<line.length;s+=8){const p=line.point(s),q=beside(p);if(q&&Math.abs(q.lat)<220&&clear(p,5))woods.push({x:r2(p.x),z:r2(p.z),r:r2(3.5+random()*1.5),h:r2(7+random()*5)})}
    else{let run=[];const put=()=>{if(run.length>1)boundaries.push({kind:'hedge',height:1.6,line:run.map(at)});run=[]};
      for(const p of l){const q=beside(p);if(q&&Math.abs(q.lat)<300&&clear(p,2))run.push(p);else put()}put()}
  }else if(closed&&w.tags.building&&!['roof','no'].includes(w.tags.building)){
    const poly=l.slice(0,-1);
    if(!near.some(q=>Math.abs(q.lat)<260)||!poly.every(p=>clear(p,6)))continue;
    const b=w.tags.building,levels=Math.max(1,Math.min(20,parseInt(w.tags['building:levels']??'',10)||(/garage|shed|hut|farm|barn|greenhouse/.test(b)?1:2)));
    const use=/house|residential|detached|terrace|bungalow|apartments/.test(b)?'residential':/retail|commercial/.test(b)?'shop':/garage|shed|hut|farm|barn|greenhouse/.test(b)?'utility':'other';
    buildings.push({id:`osm-${w.id}`,footprint:poly.map(at),height:r2(levels*3+(use==='residential'?1.4:use==='utility'?2:.6)),levels,heightSource:w.tags['building:levels']?'map-levels':'estimated',use,source:'map',
      roof:(use==='residential'||use==='utility')&&poly.length===4?'pitched':'flat',detail:Math.min(...near.map(q=>Math.abs(q.lat)))>90?'low':'full'});
  }
}
// (A hedge across the end of the road at the top, where the bridge that carries it on is left out.)
{const l=ends[0],a=l.point(.3,-5.5),b=l.point(.3,5.5);boundaries.push({kind:'hedge',height:1.6,line:[at(a),at(b)]})}
const start=draft.on.point(4),label=ask.label;
const location={
  schemaVersion:2,id:`area-${label.toLowerCase().replace(/[^a-z0-9]+/g,'-')}`,name:label,placeName:ask.place,
  fidelity:'geographically-inspired',drivingSide:'left',
  description:`The ${ask.ref} ${ask.where} (${lat.toFixed(5)}, ${lon.toFixed(5)}), from OpenStreetMap by tools/scenes/build_motorway.mjs: its line, lanes, hard shoulder, slip roads, junction numbers, places and limit are the map's. The ground is flat; lane and hard shoulder widths, the lengths of the joining and leaving lanes, and where the signs stand are the usual design. The lane signals in the lesson are made up for it: this stretch has none. Not surveyed.`,
  sources:[{title:'OpenStreetMap',licence:'ODbL 1.0, © OpenStreetMap contributors',url:'https://www.openstreetmap.org/copyright',notes:`API 0.6 map calls, downloaded ${date}.`}],
  reviewStatus:'unreviewed',
  roads:[{id:top.id,name:top.name,speedLimitMph:top.speedLimitMph,speedLimitSource:`OSM way ${top.way} maxspeed`,oneway:false,centreline:topLine.map(at),lanes:{count:2,width:3.5},surfaceHeight:0,pavementWidth:0,kerbHeight:0,markings:{centre:'dashed',centreFrom:0,edges:false}}],
  buildings,woods,boundaries,areas,ground:'grass',townLampSpacing:0,streetParking:0,
  motorway:{ref:ask.ref,speedLimitMph:70,driven:driven.map(at),other:other.map(at),lanes:ask.lanes,laneWidth:3.65,shoulder:3.3,
    on:{ref:ask.on.ref,line:on.map(at)},off:{ref:ask.off.ref,line:off.map(at),to:ask.off.to,roads:ask.off.roads},bridges},
  spawn:{position:at(start),headingDeg:r2((start.heading*180/Math.PI+360)%360),roadId:top.id}
};
const summary=`${ask.id}: ${(way.length/1000).toFixed(1)} km, ${bridges.length} bridges, ${areas.length} fields, woods and waters, ${woods.length} clumps of trees, ${boundaries.length} hedges, ${buildings.length} buildings; slip on ${Math.round(draft.on.length)} m, off ${Math.round(draft.off.length)} m`;
const pack={...JSON.parse(packCentre(label,Math.round(way.length/2),date,summary,location)),origin:{lat,lon}};
fs.writeFileSync(`public/scenes/${ask.id}.json.gz`,zlib.gzipSync(JSON.stringify(pack),{level:9}));
console.log(summary,JSON.stringify({join:draft.join,leave:draft.leave}));
