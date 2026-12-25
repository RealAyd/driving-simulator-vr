import {degToRad,type Location,type Pose} from '../../src/contracts';
import type {TownLayout} from '../../src/world/townscape';
import type {Block} from '../../src/contracts';

/**
 * A test centre's free drive, opened as the app opens it (main.ts openArea, dressStages and start), without drawing:
 * the app's own buildArea reading the files from disk, then its preparation in the same order, its parked cars, signs and
 * fixed things, and its traffic lights with their poles.
 */
const node=(m:string)=>import(/* @vite-ignore */ m);
const root=async()=>(await node('node:process')).cwd() as string;

export type FreeDrivePlace=Awaited<ReturnType<typeof openFreeDrive>>;
export type {TownLayout,Block};

let ready:Promise<void>|null=null;
/** The app knows which places have sea from its list of files (vite.config.ts): here, from the folder. */
const filesKnown=()=>ready??=(async()=>{
  const {readdirSync}=await node('node:fs');
  (globalThis as {__ASSET_VERSIONS__?:Record<string,string>}).__ASSET_VERSIONS__=Object.fromEntries((readdirSync(`${await root()}/public/sea`) as string[]).map(f=>[`sea/${f}`,'']));
})();

/** Every centre with a free drive, by name (public/centres/index.json). */
export async function freeDriveCentres():Promise<string[]>{
  const {readFileSync}=await node('node:fs');
  return (JSON.parse(readFileSync(`${await root()}/public/centres/index.json`,'utf8')) as {centres:string[]}).centres;
}

export async function openFreeDrive(centre:string){
  await filesKnown();
  const {readFileSync,existsSync}=await node('node:fs'),base=`${await root()}/public/`;
  const [{buildArea},{choosePassing},{prepareRoundabouts},{giveWayWhereWaited},{centralReservations},{oneStopLine},{closeRoadEnds},{clearOfSea,layoutClearOfSea,seaColliders},{settleSpawn},
    {layoutStreetscape},{layoutTownscape,kerbFootprints},{layoutSignage},{StaticObstacles},{streetFurniture},{TrafficSignals},{planSignalPoles},{surfaceAt},{RoadNetwork},{useVehicleSet}]=await Promise.all([
    import('../../src/generator/area'),import('../../src/world/roadBridges'),import('../../src/world/roundabouts'),import('../../src/decision/giveWay'),import('../../src/world/dualCarriageway'),
    import('../../src/world/signalLines'),import('../../src/world/roadEnds'),import('../../src/world/sea'),import('../../src/world/settleSpawn'),import('../../src/world/streetscape'),
    import('../../src/world/townscape'),import('../../src/world/signage'),import('../../src/world/obstacles'),import('../../src/decision/plan'),import('../../src/world/trafficSignals'),
    import('../../src/world/signalLights'),import('../../src/world/roadGeometry'),import('../../src/test/route'),import('../../src/assets/carSpecs')]);
  useVehicleSet('traffic');
  const fetcher=(async(url:string)=>{
    const file=base+String(url).split('?')[0]!;
    return existsSync(file)?new Response(new Uint8Array(readFileSync(file))):new Response(null,{status:404});
  }) as unknown as typeof fetch;
  const {location:place,sea}=await buildArea({label:centre,lat:0,lon:0,testCentre:true,centre},()=>{},fetcher);
  choosePassing(place);
  prepareRoundabouts(place);giveWayWhereWaited(place,[]);centralReservations(place);oneStopLine(place);
  closeRoadEnds(place,[],sea?.land);
  if(sea)clearOfSea(place,sea);
  const mapped={...place.spawn,position:{...place.spawn.position}};
  settleSpawn(place);
  const layout=layoutStreetscape(place)??layoutTownscape(place);
  if(layout&&sea)layoutClearOfSea(layout,sea);
  const signs=layoutSignage(place,layout),colliders=[...place.blocks,...(layout?.colliders??[]),...signs.colliders,...(sea?seaColliders(sea):[])];
  const signals=()=>place.signals.length?new TrafficSignals(place):null,lights=signals();
  const poles=lights?planSignalPoles(lights.stops,(x,z)=>surfaceAt(place,x,z)?.kind==='carriageway'):null;
  const start:Pose={position:{x:place.spawn.position.x,y:0,z:place.spawn.position.z},heading:degToRad(place.spawn.headingDeg)};
  return {centre,place,sea,mapped,start,layout,signs,colliders,obstacles:new StaticObstacles(colliders),kerb:kerbFootprints(layout),furniture:streetFurniture(place,colliders),
    net:new RoadNetwork(place),signals,poles:[...(poles?.primaries.filter(p=>p.pole)??[]),...(poles?.secondaries.filter(p=>!p.on)??[])].map(({x,z})=>({x,z})),
    busStops:(place as Location).furniture.filter(f=>f.kind==='bus-stop').map(f=>f.position)};
}
