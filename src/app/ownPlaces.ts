import {parseLocation,type Location} from '../contracts';
import {fetchArriving} from '../assets/arriving';
import {centralReservations} from '../world/dualCarriageway';
import {prepareRoundabouts} from '../world/roundabouts';
import {oneStopLine} from '../world/signalLines';
import {Terrain,type TerrainData} from '../world/terrain';
import goodmayes from '../../content/locations/goodmayes.json?url';
import goodmayesGround from '../../content/terrain/goodmayes.json?url';
import brentwood from '../../content/locations/brentwood-paired-mini-roundabouts.json?url';
import brentwoodGround from '../../content/terrain/brentwood-paired-mini-roundabouts.json?url';
import kingsRoad from '../../content/locations/brentwood-kings-road-zebra.json?url';
import kingsRoadGround from '../../content/terrain/brentwood-kings-road-zebra.json?url';
import carPark from '../../content/locations/practice-car-park.json?url';

/**
 * The app's own places with a map of their own, by location id. The maps and the height of the ground there are files beside the
 * app, fetched when an exercise at one is opened: they were half of what a phone read before it could show the home screen.
 */
const FILES:Readonly<Record<string,{name:string;map:string;ground?:string}>>={
  goodmayes:{name:'Goodmayes',map:goodmayes,ground:goodmayesGround},
  'brentwood-paired-mini-roundabouts':{name:'Brentwood',map:brentwood,ground:brentwoodGround},
  'brentwood-kings-road-zebra':{name:'Kings Road, Brentwood',map:kingsRoad,ground:kingsRoadGround},
  'practice-car-park':{name:'Supermarket car park',map:carPark}
};
export const OWN_PLACES:readonly string[]=Object.keys(FILES);
/** What it is called while it is fetched. */
export const ownPlaceName=(id:string):string|undefined=>FILES[id]?.name;

/** A place of the app's own made ready to be laid out. */
export function ownPlace(raw:unknown):Location{
  const l=parseLocation(raw);
  prepareRoundabouts(l);centralReservations(l);oneStopLine(l);
  return l;
}

/** A place's files did not come (no connection). */
export class NotArrived extends Error{}
/** Before a file that did not come is asked for again (milliseconds). */
const AGAIN=600;
/** Fetches one of them, with the height of its ground where it has that. */
export async function fetchOwnPlace(id:string,fetcher:typeof fetch=fetchArriving,again=AGAIN):Promise<{location:Location;ground:Terrain|null}>{
  const files=FILES[id];
  if(!files)throw new Error(`No place ${id}`);
  const file=async(url:string):Promise<unknown>=>{
    for(let left=1;;left--){
      try{const r=await fetcher(url);if(r.ok)return await r.json()}catch{/* asked for again, once */}
      if(!left)throw new NotArrived(`${id}: ${url}`);
      await new Promise(r=>setTimeout(r,again));
    }
  };
  const [map,ground]=await Promise.all([file(files.map),files.ground?file(files.ground):null]);
  return {location:ownPlace(map),ground:ground?new Terrain(ground as TerrainData):null};
}
