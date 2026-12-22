import type {CountryId,Location,RoadClass} from '../contracts';

/** The OSM API bounding box (west, south, east, north) needed for a square of `half` metres round the point. */
export function centreBbox(lat:number,lon:number,half?:number):[number,number,number,number];

/** A way's speed limit from its OSM maxspeed tag: mph only where marked mph; in a km/h country a plain number is km/h. */
export function parseMaxspeed(tag:string|undefined,units?:'mph'|'kmh'):{speedLimitMph?:number;speedLimitKmh?:number};

/** Builds a drivable location from the OSM API 0.6 map XML for centreBbox(lat, lon, half). `country` and `units`
 * default to Great Britain's (gb, mph). `roadClasses` (OSM highway value to class) puts a `roadClass` on each road, and
 * `edgeLineOn` gives those classes an edge line: both from the country's config, neither in Great Britain. */
export function buildCentre(options:{xml:string;id:string;name:string;lat:number;lon:number;half?:number;sourceNote?:string;date?:string;start?:{lat:number;lon:number}|null;include?:readonly string[];country?:CountryId;units?:'mph'|'kmh';roadClasses?:Readonly<Record<string,RoadClass>>|null;edgeLineOn?:readonly RoadClass[]}):{location:Location;summary:string};
