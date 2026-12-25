// A centre as the set builder needs it: its map (the scene its first set has), the sets it has already, the roads and
// junctions its evidence names, and the ways to drive between its junctions.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {evidenceRoads} from '../routeEvidence.mjs';
import {dist} from '../draft/lib.mjs';

/** A known junction is at a scenario within this (metres), and is put on the map's own roundabout within SNAP: as check_route.mjs. */
export const KNOWN_NEAR=60;
const SNAP=250;

/** `quick`: its roads only, without what stands beside them (ten times quicker). */
export async function loadCentre(E,key,quick=false){
  const {ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{RoadNetwork}=await E.L('/src/test/route.ts');
  const own=ALL_ROUTES.filter(r=>r.id.replace(/-\d+$/,'')===key).sort((a,b)=>num(a.id)-num(b.id)),first=own[0];
  if(!first)throw new Error(`${key}: no set yet, so no map`);
  const pack=JSON.parse(gunzipSync(fs.readFileSync(`public/scenes/${first.scene}.json.gz`)).toString());
  // (Older scenes keep their origin only in the place's description: as check_route.mjs.)
  const written=/\((-?\d+\.\d+), (-?\d+\.\d+)\)/.exec(pack.location.description??''),origin=pack.origin??(written?{lat:+written[1],lon:+written[2]}:null);
  if(!origin)throw new Error(`${key}: its map does not say where it is`);
  const evFile=`content/sources/pass2/${key}-evidence.json`,ev=fs.existsSync(evFile)?JSON.parse(fs.readFileSync(evFile,'utf8')):null;
  const bare={...first,actors:[],challenges:[],shifts:[],parked:[]};
  const S=quick?{place:E.loadRoads(bare),kerb:[],keepClear:[]}:await E.loadScene(bare),place=S.place,net=new RoadNetwork(place);
  const KX=111320*Math.cos(origin.lat*Math.PI/180),spot=p=>p.map?.lat?{x:(p.map.lon-origin.lon)*KX,z:-(p.map.lat-origin.lat)*111320}:null;
  const likely=(ev?.places??[]).filter(p=>p.kind==='road'&&(p.confidence==='confirmed'||p.confidence==='likely'));
  const knownRoads=evidenceRoads(likely,place.roads,spot);
  const rings=E.roundaboutRings(place),minis=place.junctions.filter(j=>j.kind==='mini-roundabout');
  const known=(ev?.places??[]).filter(p=>p.kind!=='road'&&p.map?.lat).map(p=>{
    const q={name:p.name,...spot(p)},like=(p.kind==='mini-roundabout'?minis:p.kind==='roundabout'?rings:[]).map(v=>v.position);
    const near=like.map(v=>({v,d:dist(v,q)})).sort((a,b)=>a.d-b.d)[0];
    return near&&near.d<SNAP?{...q,x:near.v.x,z:near.v.z}:q;
  });
  const name=first.title.split(':')[0].replace(/ route \d+$/,'');
  return {key,name,scene:first.scene,sets:own,first,start:first.start,end:first.through.at(-1),ev,knownRoads,known,net,origin,...S};
}
export const num=id=>Number(/\d+$/.exec(id)[0]);
export const lengthOf=r=>{let l=0;for(let i=1;i<r.centreline.length;i++)l+=dist(r.centreline[i-1],r.centreline[i]);return l};
