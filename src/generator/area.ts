import {parseLocation,parseScenario,type Block,type Location,type Scenario} from '../contracts';
import {buildCentre,centreBbox} from './buildCentre.js';
import {fetchArriving,fetchPatiently} from '../assets/arriving';
import {fetchPacked} from '../assets/packed';
import {hasFile} from '../assets/versioned';
import {loadLandmarks,rightSteps} from '../world/rightBuildings';
import {giveLanes,loadRoadLanes} from '../world/roadLanes';
import {loadBannedTurns} from '../world/bannedTurns';
import {Sea,type SeaPack} from '../world/sea';
import {breath,inStretches} from '../world/steps';
import type {CentreMap} from './centreMaps';

/**
 * Areas built on the phone: the OpenStreetMap data round a point (a test centre from the list, a postcode, a
 * place) is downloaded from the OSM API and turned into a location by the same generator as the bundled centres,
 * with a free-drive exercise there. Real ground heights are not available in the browser yet (the elevation tiles
 * cannot be read across origins), so these areas are flat.
 */

export interface AreaRequest{
  /** What the learner chose, as shown ("Goodmayes test centre", "IG3 9QJ"). */
  label:string;
  lat:number;lon:number;
  /** A test centre: the drive starts near it and the briefing says so. */
  testCentre?:boolean;
  /** The test centre's name in the list (its streets may have been built in advance). */
  centre?:string;
  /** A scene built in advance (tools/scenes/build_scene.mjs), served under scenes/: its pack, named `label` (or any
   * name when `label` is empty: the pack's own is used). */
  scene?:string;
  /** The bigger map the test centre is driven on in place of its own, or another start on its own (centreMaps.ts). */
  map?:CentreMap;
  /** The scenario set the scene is opened for (what it parks and closes is its own). */
  set?:string;
  /**
   * A staged scene (scenario captures, tools/scenes/capture.cjs): road users scripted for it (scenario actors) and the
   * streets quiet otherwise (no background traffic or kerbside parking: what is there is what the decision needs).
   * A promise: fetched beside the scene's pack.
   */
  stage?:Stage|Promise<Stage>;
}
/** What is staged on a scene. */
export interface Stage{actors:unknown[];
    /** Lived in as anywhere else (parked cars, people, background traffic), not quiet: a decision test, which keeps
     * each junction in hand to its own road users. */
    lived?:boolean;
    /** A decision mock test on the scene: its name, briefing and where the drive starts. */
    title?:string;briefing?:string;start?:{position:{x:number;z:number};headingDeg:number};
    /** Vehicles the drive parks (an obstruction to pass), added to the location's blocks. */
    blocks?:readonly Block[];
    /** Roadworks on its way (world/roadworks). */
    works?:NonNullable<Location['works']>;
}
export interface BuiltArea{location:Location;scenario:Scenario;mockTest:Scenario;lesson:Scenario;summary:string;
  /** Where the place's scene origin is on the Earth (null: not known, as for a scene without one). */
  origin:{lat:number;lon:number}|null;
  /** Whether its streets are a scene's (its bigger map: AreaRequest.map), not the centre's own file. */
  onMap:boolean;
  /** The sea there (public/sea), where there is any and it could be fetched. */
  sea:Sea|null}

const OSM_API='https://api.openstreetmap.org/api/0.6/map';
/** A staged drive's time limit (seconds): a decision test route runs to five kilometres, with the stops on it. */
const STAGE_TIME_LIMIT=2400;
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'area';

/**
 * A test centre's streets built in advance (tools/centres/build_all.mjs), served gzipped beside the app: one small
 * download and no building on the phone. Areas not built in advance (postcodes, places) are built from the OSM API.
 */
export interface CentrePack{version:1;centre:string;half:number;date:string;summary:string;location:unknown;origin?:{lat:number;lon:number}}
/** The file a test centre's pack is served as (under centres/). */
export const centreFile=(centre:string)=>`${slug(centre)}.json.gz`;

/** Rounds coordinates and sizes to the centimetre (smaller files; nothing in a street needs finer). */
export function packCentre(centre:string,half:number,date:string,summary:string,location:unknown):string{
  return JSON.stringify({version:1,centre,half,date,summary,location} satisfies CentrePack,(_,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*100)/100:v);
}

/** A test centre's pack, if it was built in advance and this browser can unpack it (null: build it here). */
async function loadPack(centre:string|null,fetcher:typeof fetch,file=`centres/${centreFile(centre??'')}`):Promise<CentrePack|null>{
  const pack=await fetchPacked<CentrePack>(file,fetcher);
  return pack?.version===1&&(centre===null||pack.centre===centre)?pack:null;
}

/** The sea at a scene or centre (`file`, as under scenes/ or centres/), if it has any; null also when it cannot be had:
 * the place opens without it. */
async function loadSea(file:string,fetcher:typeof fetch):Promise<Sea|null>{
  if(!hasFile(`sea/${file}`))return null;
  const pack=await fetchPacked<SeaPack>(`sea/${file}`,fetcher);
  try{return pack?.version===1?new Sea(pack):null}catch{return null}
}

/** Downloads the map data (smaller squares where the map is too dense for one call). */
export async function downloadArea(lat:number,lon:number,fetcher:typeof fetch=fetchPatiently,progress:(step:string,percent:number)=>void=()=>{}):Promise<{xml:string;half:number}>{
  // Map data already downloaded on this device is reused (Cache Storage): a second drive there starts at once.
  const cache=await (globalThis as {caches?:CacheStorage}).caches?.open('driving-practice-osm').catch(()=>null)??null;
  for(const size of [350,250,180]){
    const url=`${OSM_API}?bbox=${centreBbox(lat,lon,size).join(',')}`;
    const cached=await cache?.match(url).catch(()=>undefined);
    if(cached)return {xml:await cached.text(),half:size};
    progress('Downloading map data…',10);
    const response=await fetcher(url);
    // 400: more than the API's 50 000 nodes in the square (a city centre): try a smaller one.
    if(response.status===400)continue;
    if(!response.ok)throw new Error(`OpenStreetMap did not answer (HTTP ${response.status}). Try again in a minute.`);
    const xml=await response.text();
    void cache?.put(url,new Response(xml,{headers:{'content-type':'text/xml'}})).catch(()=>{});
    return {xml,half:size};
  }
  throw new Error('The map is too dense here to download in one go.');
}

/** The location built from map data (what a pack holds, and what the phone builds where there is none). */
/** `start`: where the drive starts (the nearest road to it), when not at the middle of the area. */
export function locationFromMap(request:AreaRequest,xml:string,half:number,start?:{lat:number;lon:number},include:readonly string[]=[]){
  return buildCentre({xml,id:`area-${slug(request.label)}`,name:request.label,lat:request.lat,lon:request.lon,half,include,...(start?{start}:{})});
}

/** Builds the area: a test centre's pack where there is one, otherwise from the OSM API on the phone. */
/** `progress` gets each step with the percent done (0–100). */
export async function buildArea(asked:AreaRequest,progress:(step:string,percent:number)=>void=()=>{},fetcher:typeof fetch=fetchArriving):Promise<BuiltArea>{
  progress('Getting the streets…',5);
  const file=asked.scene?`${asked.scene}.json.gz`:asked.map?.scene?`${asked.map.scene}.json.gz`:asked.centre?centreFile(asked.centre):null;
  // (At the same time: the sea is a few kB beside the place's own file.)
  const [pack,stage,water,landmarks,lanes,banned]=await Promise.all([asked.scene?loadPack(asked.label||null,fetcher,`scenes/${file}`):asked.map?.scene?loadPack(null,fetcher,`scenes/${file}`):asked.centre?loadPack(asked.centre,fetcher):null,asked.stage,
    file?loadSea(file,fetcher):null,file?loadLandmarks():null,file?loadRoadLanes():null,file?loadBannedTurns(file):null]);
  // (The bigger map could not be had: the centre's own.)
  if(asked.map&&!pack){const {map:_,...own}=asked;return buildArea(own,progress,fetcher)}
  if(asked.scene&&!pack)throw new Error(`Scene ${asked.scene} not found`);
  const request=asked.scene&&!asked.label?{...asked,label:pack!.centre}:asked;
  const id=`area-${slug(request.label)}`;
  let raw:unknown,summary:string,half:number,built:string;
  if(pack){({location:raw,summary,half}=pack);built=`Built from OpenStreetMap data (${pack.date})`}
  else{
    const map=await downloadArea(request.lat,request.lon,fetcher===fetchArriving?fetchPatiently:fetcher,progress);
    half=map.half;
    progress('Building the streets…',55);
    // Let the message show before the (synchronous) generator runs.
    await new Promise(r=>setTimeout(r,30));
    ({location:raw,summary}=locationFromMap(request,map.xml,half));
    built='Built just now from OpenStreetMap data';
  }
  const location=parseLocation(raw);
  if(asked.map)onItsMap(location,{id,name:request.label,placeName:request.centre??request.label},asked.map);
  await breath();
  await inStretches(rightSteps(location,landmarks));
  giveLanes(location,lanes);
  if(banned&&pack)location.bannedTurns=banned;
  if(stage&&!stage.lived)location.streetParking=0;
  if(stage?.blocks)location.blocks.push(...stage.blocks);
  if(stage?.works)location.works=[...stage.works];
  const scenario=parseScenario({
    schemaVersion:1,id:`${id}-free-drive`,locationId:id,
    title:stage?.title??`${request.label} (free drive)`,
    learningObjective:`Practise driving the streets ${request.testCentre?'round the test centre':'here'}: junctions, crossings, bus stops and parked cars, at your own pace.`,
    briefing:stage?.briefing??`${request.label}\n\nDrive anywhere you like in the ${(2*half/1000).toFixed(1)} km square round ${request.testCentre?'the test centre':'this point'}, keeping to the left and to the speed limits.\n\nThere is no set route and nothing is scored. The drive ends after a minute and a half, if you leave the road or if you hit something.\n\n${built}: roads, crossings and mapped buildings follow the map; houses where the map has none are typical terraces, and the ground is flat. It is not an official test route.`,
    rubricId:'none',
    controllerDriving:{assistedSpeedMph:25,accelerationLimit:1.5},
    ...(stage?{actors:stage.actors,end:{timeLimitSeconds:STAGE_TIME_LIMIT},...(stage.start?{start:stage.start}:{})}:{end:{completeAfterSeconds:90,timeLimitSeconds:150}})
  });
  const mockTest=parseScenario({
    schemaVersion:1,id:`${id}-mock-test`,locationId:id,
    title:`${request.label} (mock test)`,
    learningObjective:'A mock driving test: follow the examiner\'s directions for 5, 10 or 15 minutes (the level chosen on the home screen), driving as you would on test. Every fault is marked, as on the DVSA marking sheet; the result comes at the end.',
    briefing:`${request.label}: mock test\n\nThe examiner will ask you to follow the road ahead unless traffic signs direct you otherwise, and give you directions in good time: listen for them (they are shown on screen too; Task repeats the last one).\n\nCheck your mirrors and signal for every turn, keep to the speed limit and keep left. If you go a different way, that is fine: the examiner gives new directions. At the end you will be asked to pull up on the left.\n\nMarking: driving, serious and dangerous faults under the marking sheet's headings; up to 15 driving faults and no serious or dangerous fault is a pass. Nothing stops the test early: a collision is marked as a dangerous fault and you carry on (select reverse to back away if you need to). The report comes at the end.\n\nBuilt from OpenStreetMap data; not an official test route. Draft marking, not reviewed by an examiner.`,
    rubricId:'mock-test',
    controllerDriving:{assistedSpeedMph:25,accelerationLimit:1.5},
    end:{timeLimitSeconds:900}
  });
  const lesson=parseScenario({
    schemaVersion:1,id:`${id}-lesson`,locationId:id,
    title:`${request.label} (lesson)`,
    learningObjective:'Driving lessons on these streets: one topic at a time, with an instructor who coaches you as you drive.',
    briefing:`${request.label}: lessons\n\nChoose a lesson. Your instructor explains it first, gives directions as you drive, reminds you when something is not yet done (mirrors, signal, speed, position, giving way) and tells you how each junction went. At the end you get a lesson report: what went well and what to work on. There is no pass or fail.\n\nBuilt from OpenStreetMap data; not an official test route. Draft lessons, not reviewed by an approved driving instructor.`,
    rubricId:'lesson',
    controllerDriving:{assistedSpeedMph:25,accelerationLimit:1.5},
    end:{timeLimitSeconds:900}
  });
  progress('Streets built',100);
  const origin=pack?.origin??(request.lat||request.lon?{lat:request.lat,lon:request.lon}:null);
  // (Measured from the pack's own middle: no use to streets built here instead.)
  return {location,scenario,mockTest,lesson,summary,origin,sea:pack?water:null,onMap:!!asked.map?.scene};
}

/** A scene's streets as the test centre's own: under its name, with the start at the centre; or its own with the start kept for it. */
function onItsMap(l:Location,centre:Pick<Location,'id'|'name'|'placeName'>,{start:[x,z,headingDeg,roadId]}:CentreMap):void{
  Object.assign(l,centre);
  l.spawn={position:{x,z},headingDeg,roadId};
}

/** A UK postcode (full), e.g. "IG3 9QJ". */
export const isPostcode=(s:string)=>/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(s.trim());
/** The start of a postcode ("IG3", "IG3 9"). */
export const isPartialPostcode=(s:string)=>/^[A-Z]{1,2}\d[A-Z\d]?(\s*\d[A-Z]?)?$/i.test(s.trim());
