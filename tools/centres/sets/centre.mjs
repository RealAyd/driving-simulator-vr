// A centre as the set builder needs it: its map (the scene its first set has), the sets it has already, the roads and
// junctions its evidence names, and the ways to drive between its junctions.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {evidenceRoads} from '../routeEvidence.mjs';
import {dist} from '../draft/lib.mjs';
import {num} from './number.mjs';

/** A known junction is at a scenario within this (metres), and is put on the map's own roundabout within SNAP: as check_route.mjs. */
export const KNOWN_NEAR=60;
const SNAP=250;

/** Where on the earth a map's (0, 0) is. (Older scenes keep it only in the place's description: as check_route.mjs.) */
export function originOf(key,scene){
  const pack=JSON.parse(gunzipSync(fs.readFileSync(`public/scenes/${scene}.json.gz`)).toString()),written=/\((-?\d+\.\d+), (-?\d+\.\d+)\)/.exec(pack.location.description??'');
  const origin=pack.origin??(written?{lat:+written[1],lon:+written[2]}:null);
  if(!origin)throw new Error(`${key}: the map ${scene} does not say where it is`);
  return origin;
}
/** A set's places (start, way, questions, shifts) as they are on another map, whose (0, 0) is `by` from its own: a centre's older
 * sets can each have a map of their own, and none is to be compared with another before this. */
export function moved(r,by){
  if(!by.x&&!by.z)return r;
  const m=p=>({...p,x:p.x+by.x,z:p.z+by.z});
  return {...r,start:m(r.start),through:r.through.map(m),...(r.shifts?{shifts:r.shifts.map(h=>({...h,from:m(h.from),to:m(h.to)}))}:{}),
    challenges:r.challenges.map(c=>({...c,place:Object.fromEntries(Object.entries(c.place).map(([k,v])=>[k,{...v,pause:{...v.pause,at:m(v.pause.at)}}]))}))};
}

/** A centre's sets with their places as they are on the first one's map, and where that map is. */
export function onOneMap(key,own){
  const at=new Map(own.map(r=>[r.scene,0]));for(const k of at.keys())at.set(k,originOf(key,k));
  const origin=at.get(own[0].scene),KX=111320*Math.cos(origin.lat*Math.PI/180);
  return {origin,sets:own.map(r=>{const o=at.get(r.scene);return moved(r,{x:(o.lon-origin.lon)*KX,z:-(o.lat-origin.lat)*111320})})};
}

let BANS=null;
/** A place's road network without the turns the map bans for cars (banned_turns.json) as ways on from anywhere, and whether a way round makes one all the
 * same: over a short piece of road between, only the whole way shows it. `written`: the roads as a set's own way is planned on them,
 * bans and all (none where there are no bans). `B`: bannedTurns.mjs. */
export function withoutBans(B,RoadNetwork,place,data=BANS??=JSON.parse(fs.readFileSync(new URL('../banned_turns.json',import.meta.url),'utf8'))){
  const bans=B.bansAt(place,data),free=new RoadNetwork({...place,bannedTurns:undefined});
  return {net:bans.length?new RoadNetwork({...place,bannedTurns:B.turnsFor(free,bans)}):free,banned:legs=>bans.length?B.bannedTurns(B.middleOf(legs),bans):[],written:bans.length?new RoadNetwork(place,true):null};
}

/** `quick`: its roads only, without what stands beside them (ten times quicker). */
export async function loadCentre(E,key,quick=false){
  const {ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{RoadNetwork}=await E.L('/src/test/route.ts');
  const own=ALL_ROUTES.filter(r=>r.id.replace(/-\d+$/,'')===key).sort((a,b)=>num(a.id)-num(b.id)),first=own[0];
  if(!first)throw new Error(`${key}: no set yet, so no map`);
  const {sets,origin}=onOneMap(key,own);
  const evFile=`content/sources/pass2/${key}-evidence.json`,ev=fs.existsSync(evFile)?JSON.parse(fs.readFileSync(evFile,'utf8')):null;
  const bare={...first,actors:[],challenges:[],shifts:[],parked:[]};
  const S=quick?{place:E.loadRoads(bare),kerb:[],keepClear:[]}:await E.loadScene(bare),place=S.place,{net,banned,written}=withoutBans(await E.L('/tools/centres/bannedTurns.mjs'),RoadNetwork,place);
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
  return {key,name,scene:first.scene,sets,first,start:first.start,end:first.through.at(-1),ev,knownRoads,known,net,banned,written,origin,...S};
}
export {num};
export const lengthOf=r=>{let l=0;for(let i=1;i<r.centreline.length;i++)l+=dist(r.centreline[i-1],r.centreline[i]);return l};
