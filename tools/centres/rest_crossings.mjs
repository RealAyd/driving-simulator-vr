// The signal crossings the map has near the end of a piece of road that the scenes are still without, where the lights stop the traffic for
// people already: written to content/crossings.json (read by src/contracts/mappedCrossings.ts), beside what is there. The scenes left out every
// crossing within 8 m of the end of a piece of road. Changes no scene file.
//
//   node tools/centres/rest_crossings.mjs <folder with the map's answers> [--count] [--also=tolworth,wick]
//
// The folder: ways.json and nodes.json as joint_lights.py keeps them ({number: {t: tags, n: points of a way, p: [lat, lon] of a point}}).
// --count: only say how many there are of each kind. Left for later, as they change when the lights are green (and so where all the traffic of a
// place is): the first crossing of a junction's lights, and one that traffic comes to with no light. `--also`: those too, in the scenes whose
// names start so: every route there is driven after it. Left out: one within 6 m of
// another, and one where the place is cut off. Map data (c) OpenStreetMap contributors, ODbL.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {engine,cumOf,at,project} from './draft/lib.mjs';
const [folder]=process.argv.slice(2),COUNT=process.argv.includes('--count');
const ALSO=process.argv.find(a=>a.startsWith('--also='))?.slice(7).split(',')??[];
if(!folder){console.log('node tools/centres/rest_crossings.mjs <folder with the map\'s answers> [--count] [--also=...]');process.exit(1)}
/** To be looked at one by one: with these a stop line goes, moves more than 10 m or lies on the crossing, or the lights take another time, or a light's post
 * stands where people walk on. */
const LOOK=new Set(`346316383 346316387 20943930 11729626766 3191021807 6661647108 14269525056 2130915430 12304619272 12304619273 4604611830 4604611831
  10052038405 14367889809 7274257358 411498609 71824742 33249327 9210796656 3920894528 3920894518 11300417101 972616947 31014888 1813517744 1813517747 11300417105 2037495672 2578163247 411498612 12304293388`.split(/\s+/));
/** With these the everyday traffic of one drive comes in another order and knots or touches a car further on (Derby, Alvaston 2: the first three;
 * Hamilton 1, Heckmondwike 1, Wellingborough 1, Grantham Somerby 6, Guildford 2, Bristol Kingswood 6, St Helens (Liverpool) 1, Gosforth 1, Bromley 1, Aberdeen North 1, Birmingham Cocks Moors Woods 3, 4 and 6, Barrow in Furness 1, and Irvine 2 and 5: one each; Heckmondwike's High Street: the lesson on traffic lights): not until that is mended. */
const KNOT=new Set(['13955639418','391670129','836518997','11240904576','8287112795','13248046122','3915104175','132439394','459883403','9330132775','250200313','11307571334','8758161447','21295143','3460941111','8923587967','3188560864']);
/** At a junction whose lights have their middle further off, or that joint_lights.py puts there: they join those. On the way out of one, though the map's
 * roads do not meet at a point there: no line. And not even with `--also`: its traffic has no light on the map, there is
 * no room for a line, it lies where two carriageways run into one another, its line would go more than 10 m, the lights by it would take another
 * time or it would have none, or its place is mended first (Norwich). */
const JOINED=new Set(['8274235894','9210788604','2751086025','2751096375','2751086031','10030259046','5142072394']),OUTWARD=new Set(['6983259389','6983239081','6983239071','615170837','8367270249','1368799431']),NOT_YET=new Set(['6201047550','850634173','25445065','18353406','763652250','9064595018','8415369716','319196808','2083250333','27508907','1576873685','1644086834','14040807935','7487111933','463343069','1388433538','1345644538','364854264','7677154561','11053159479','11053159483',
  '479092189','3166461958','6530466884','6188727752','5117608346','412841689','12209324795','14367839574','8497367757','7319634302','13078856140','14060946398','1467583625','1640950886','1467583621','1460224348','10697500348','685119359','31141013','8621384562','5730529363','9521924359']);
/** Its line is past the crossing in the scene: it gets one before it. */
const BEFORE=new Set(['420752284']);
/** With an end that runs on to a road where there is no crossing (often the other half is one of those left for later): not yet. */
const HALF=new Set(`
  30190134 31472871 60705921 265055271 292623067 322850256 381948199 410163693 1056724863 1224191791 1369449560 1439299034
  1572838723 1633882890 1633882925 1643721565 1709637664 1793525229 2128271505 2130915427 2137497515 2147690654 2400421102
  2829820765 3135472543 3190339024 3255342150 3720140284 3720140285 3908061278 3920894546 4601942306 4862088642 5002169912
  5347040656 5456595609 6250793176 6318233685 6333353225 6370618258 8062793979 8418804474 8418804477 8645280294 9573656303
  9726088767 10111813335 10758973110 11640806967 12062178767 12114342453 12116404449 12289868239 12342305485 14493453705`.split(/\s+/));
/** So near the end of a road that goes no further, where the place is cut off (metres). */
const EDGE=8;
const LIGHTS=45,NEAR=6,END=1.6,OUT=10,FILE='content/crossings.json';
const read=f=>JSON.parse(fs.readFileSync(f)),W=read(`${folder}/ways.json`),N=read(`${folder}/nodes.json`);
const signal=t=>t.crossing==='traffic_signals'||['pelican','puffin','toucan','pegasus'].includes(t.crossing_ref);
const E=await engine(),{parseLocation}=await E.L('/src/contracts/index.ts');
const out=read(FILE),put=[],kinds={};
const all=k=>[out[k]??[]].flat();
for(const f of fs.readdirSync('public/scenes').filter(f=>f.endsWith('.json.gz')).sort()){
  const scene=f.slice(0,-8),d=JSON.parse(gunzipSync(fs.readFileSync(`public/scenes/${f}`)).toString());
  if(!d.origin)continue;
  const place=parseLocation(d.location),kx=111320*Math.cos(d.origin.lat*Math.PI/180),cum=new Map(place.roads.map(r=>[r.id,cumOf(r.centreline)])),roads=new Map(place.roads.map(r=>[r.id,r]));
  const also=ALSO.some(a=>scene.startsWith(`${a}-`));
  const spot=(id,along)=>at(roads.get(id).centreline,cum.get(id),along);
  const stops=place.signals.flatMap(g=>g.stops.filter(s=>roads.has(s.roadId)).map(s=>{const p=spot(s.roadId,s.along);return {x:p.x,z:p.z,hx:p.dx*s.dir,hz:p.dz*s.dir}}));
  const there=new Set(place.crossings.map(c=>c.id.replace(/^\w+-/,''))),crossings=place.crossings.map(c=>({...spot(c.roadId,c.along),oneway:!!roads.get(c.roadId).oneway})),found=new Map();
  for(const r of place.roads)for(const n of W[r.id.split('-').at(-1)]?.n??[]){
    const q=N[n];if(!q?.p||!signal(q.t)||there.has(n))continue;
    const x=(q.p[1]-d.origin.lon)*kx,z=-(q.p[0]-d.origin.lat)*111320,j=project(r.centreline,cum.get(r.id),{x,z}),long=cum.get(r.id).at(-1);
    // (Where pieces meet at it: on the one that goes on from there, which all the traffic takes.)
    if(j.d<4&&long>2*END&&!(found.get(n)?.s<=j.s))found.set(n,{r,s:j.s,long,x,z,foot:q.t.bicycle!=='designated'});
  }
  // (Those for people on foot first: one for cyclists right beside is not a second crossing.)
  for(const [n,{r,s,long,x,z}] of [...found].sort((a,b)=>b[1].foot-a[1].foot)){
    const u=spot(r.id,s),say=k=>{kinds[k]=(kinds[k]??0)+1};
    if(LOOK.has(n)){say('later: to be looked at');continue}
    if(NOT_YET.has(n)){say('later: no room, or no light');continue}
    if(KNOT.has(n)){say('later: the traffic knots');continue}
    if([[s,r.centreline[0]],[long-s,r.centreline.at(-1)]].some(([to,e])=>to<EDGE&&!place.roads.some(o=>o!==r&&o.centreline.some(p=>Math.hypot(p.x-e.x,p.z-e.z)<1)))){say('at the edge of the place');continue}
    if(HALF.has(n)){say('later: an end is on no pavement');continue}
    // (Straight across from it on the road's other half is not another: it is the same crossing's other half.)
    const half=c=>also&&r.oneway&&c.oneway&&c.dx*u.dx+c.dz*u.dz<-.8&&Math.abs((c.x-x)*u.dz-(c.z-z)*u.dx)>3;
    if(crossings.some(c=>Math.hypot(c.x-x,c.z-z)<NEAR&&Math.abs(c.dx*u.dx+c.dz*u.dz)>.8&&!half(c))){say('another is there');continue}
    const set=place.signals.map(g=>({g,far:Math.hypot(g.position.x-x,g.position.z-z)})).filter(q=>q.far<LIGHTS).sort((a,b)=>a.far-b.far)[0]?.g;
    if(!set&&!also){say('later: no lights');continue}
    if(!also&&!set.crossings.length&&!set.studs?.length&&set.kind==='junction'){say('later: the first of its lights');continue}
    // The ways traffic comes to it on: both at lights in mid-road; at a junction, towards that, which is at the nearer end.
    const lit=way=>stops.some(p=>{const px=p.x-x,pz=p.z-z,on=(px*u.dx+pz*u.dz)*way;return (p.hx*u.dx+p.hz*u.dz)*way>.7&&on>-30&&on<14&&Math.abs(px*u.dz-pz*u.dx)<6});
    // (With `--also`, by where the lights are: the nearer end is not always theirs, and out of the junction there is no line.)
    const to=set?(set.position.x-x)*u.dx+(set.position.z-z)*u.dz:0;
    const ways=(!set||set.kind==='crossing'?[1,-1]:[also&&Math.abs(to)>4?Math.sign(to):s<long/2?-1:1]).filter(w=>!r.oneway||w>0);
    const allLit=ways.every(lit);
    if(!allLit&&!also){say('later: no light for its traffic');continue}
    say('put');crossings.push({x,z,dx:u.dx,dz:u.dz,oneway:!!r.oneway});
    const e={node:+n,along:+Math.max(END,Math.min(long-END,s)).toFixed(1),long:+long.toFixed(1),...(also&&JOINED.has(n)?{lights:'joined'}:!set?{lights:'alone'}:allLit&&!BEFORE.has(n)||OUTWARD.has(n)?{lights:'out'}:{})};
    if(all(r.id).some(o=>o.node===e.node&&Math.abs(o.long-e.long)<.6))continue;
    out[r.id]=[...all(r.id),e];if(out[r.id].length===1)out[r.id]=out[r.id][0];
    put.push({scene,road:r.id,oneway:!!r.oneway,name:r.name,...e,x:+x.toFixed(1),z:+z.toFixed(1)});
  }
}
console.log(kinds,put.length,'entries');
if(!COUNT){fs.writeFileSync(FILE,`{\n${Object.entries(out).map(([k,v])=>`  "${k}": ${JSON.stringify(v).replace(/([:,])(?=["{[\d-])/g,'$1 ')}`).join(',\n')}\n}\n`);fs.writeFileSync(`${folder}/put.json`,JSON.stringify(put))}
await E.vite.close();process.exit(0);
