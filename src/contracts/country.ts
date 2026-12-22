import {z} from 'zod';

/**
 * Country config: everything that differs between the countries we teach, so that adding one is data, not code.
 * Great Britain (`gb`) reproduces today's values exactly. Driving side and speed units agree with
 * src/migration/countries.mjs (a unit test checks it).
 *
 * Wording here is short names only (the authority, its rule book); on-screen sentences stay in our own words.
 */

export const COUNTRY_IDS=['gb','ie'] as const;
export const CountryIdSchema=z.enum(COUNTRY_IDS);
export type CountryId=typeof COUNTRY_IDS[number];
/** Where no country is given (every centre, location, scene and route made before countries existed). */
export const DEFAULT_COUNTRY:CountryId='gb';

export type SpeedUnits='mph'|'kmh';
/** A road's class where the default speed limit or the markings go by it (Ireland: national, regional and local roads). */
export const ROAD_CLASSES=['motorway','national','regional','local'] as const;
export type RoadClass=typeof ROAD_CLASSES[number];
/** A traffic light's states in the order they show, from red. */
export type LightAspect='red'|'red-amber'|'green'|'amber';

/** Where a gap is judged: turning left into a road, turning right into or crossing one, joining a roundabout, and
 * turning right across oncoming traffic. */
export type GapSituation='left'|'right'|'roundabout'|'across';
/** The owner's gap figures (3 December 2026, in use as drafted). No authority publishes any. */
const GAP_BANDS=Object.freeze({left:Object.freeze({tooSmall:4,expected:6}),right:Object.freeze({tooSmall:5,expected:8}),
  roundabout:Object.freeze({tooSmall:4,expected:6}),across:Object.freeze({tooSmall:5,expected:8})});

export interface Country{
  id:CountryId;
  /** ISO 3166-1 alpha-2, as countries.mjs keys it. */
  iso:string;
  name:string;
  drivingSide:'left'|'right';
  /** Speed limits, the speedometer and any speed in text. */
  units:SpeedUnits;
  /** The usual limit in towns (in `units`): assumed on a real street with none mapped. */
  builtUpLimit:number;
  /**
   * The default limit outside towns by road class (in `units`), for a road with none mapped in a place marked as
   * not built up; null where the built-up limit is assumed everywhere (Great Britain, as before countries).
   */
  defaultLimits:Readonly<Record<RoadClass,number>>|null;
  /** OpenStreetMap highway values as the country classes its roads; null where roads carry no class. */
  roadClasses:Readonly<Record<string,RoadClass>>|null;
  /** The cycle a set of traffic lights runs, from red. GB shows red and amber together before green. */
  lightSequence:readonly LightAspect[];
  /** Which sign faces to draw (src/world/signageMesh.ts). */
  signSet:'gb'|'ie';
  /** The line along a carriageway's edge where a road has one: white and continuous, or yellow and broken. */
  edgeLine:'white-solid'|'yellow-broken';
  /** Road classes that get an edge line when streets are built from the map (none: as mapped data says, GB today). */
  edgeLineOn:readonly RoadClass[];
  /** Voice locale for the examiner and instructor (Azure and the browser's speech). */
  voiceLocale:string;
  /** The Azure neural voices recorded for the country (tools/voice/make_voice.mjs). */
  voices:{instructor:string;examiner:string};
  /** ISO 4217. */
  currency:string;
  /** IANA time zone: the day and week boundaries of the boards. */
  timeZone:string;
  /**
   * Postcode and place search: the service that answers it; null where none is wired in yet (src/ui/areaSearch.ts
   * calls postcodes.io only). `geocoderChoice` names the service proposed for a country that has none wired in: a
   * name only, no calls are made to it until the owner agrees.
   */
  geocoder:'postcodes-io'|null;
  geocoderChoice:string|null;
  /** A full postcode of the country, and the start of one, as typed (spaces optional, any case). */
  postcode:{name:string;full:RegExp;partial:RegExp};
  /** The marking scheme (src/examiner/marking.ts). */
  markingScheme:'dvsa'|'rsa';
  /**
   * Gap judgement at a give way, in seconds until the nearest vehicle that matters reaches the car's way: under
   * `tooSmall` going is unsafe, from `expected` waiting is hesitation, and between the two it is the learner's choice
   * (docs/EXAMINER-RULES.md section 4). The route checker reads them (tools/centres/check_route.mjs).
   */
  gapBands:Readonly<Record<GapSituation,{tooSmall:number;expected:number}>>;
  /**
   * The lane for a roundabout where none is marked: by the rule book's left, ahead and right ('highway-code'), or by
   * the exit's place on the clock ('clock': up to 12 o'clock from the left lane, later exits from the right;
   * src/decision/marking.ts roundaboutLaneByClock).
   */
  roundaboutLanes:'highway-code'|'clock';
  wording:{
    /** The body that runs the driving test, as learners call it. */
    authority:string;
    /** The rule book learners study. */
    ruleBook:string;
    /** The country as it reads in a sentence ("across the UK"). */
    shortName:string;
  };
}

export const COUNTRY_CONFIGS:Readonly<Record<CountryId,Country>>=Object.freeze({
  gb:Object.freeze({
    id:'gb',iso:'GB',name:'United Kingdom',drivingSide:'left',units:'mph',builtUpLimit:30,defaultLimits:null,roadClasses:null,
    lightSequence:Object.freeze(['red','red-amber','green','amber'] as const),
    signSet:'gb',edgeLine:'white-solid',edgeLineOn:Object.freeze([]),voiceLocale:'en-GB',voices:Object.freeze({instructor:'en-GB-SoniaNeural',examiner:'en-GB-RyanNeural'}),currency:'GBP',timeZone:'Europe/London',
    geocoder:'postcodes-io',geocoderChoice:null,
    postcode:Object.freeze({name:'postcode',full:/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i,partial:/^[A-Z]{1,2}\d[A-Z\d]?(\s*\d[A-Z]?)?$/i}),
    markingScheme:'dvsa',gapBands:GAP_BANDS,roundaboutLanes:'highway-code',
    wording:Object.freeze({authority:'DVSA',ruleBook:'Highway Code',shortName:'UK'})
  }),
  ie:Object.freeze({
    id:'ie',iso:'IE',name:'Ireland',drivingSide:'left',units:'kmh',
    // Default limits for cars, checked 22 December 2026: built-up areas 50 km/h; outside them local roads 60 km/h
    // (down from 80 on 7 February 2025: Road Traffic Act 2024 s.7, commenced by S.I. No. 616 of 2024), regional roads
    // 80, national roads 100 (primary and secondary: the cut to 80 on national secondary roads, ss.8 and 9, is not
    // commenced), motorways 120. The 30 km/h built-up default (s.6) is not commenced either: 30 applies where a council
    // has signed it, which the map carries as maxspeed. Sources:
    // https://www.irishstatutebook.ie/eli/2024/act/10/section/7/enacted/en/html
    // https://www.irishstatutebook.ie/eli/isbc/2024_10.html (commencement table)
    // https://www.citizensinformation.ie/en/travel-and-recreation/roads-and-safety/road-traffic-speed-limits-in-ireland/
    builtUpLimit:50,defaultLimits:Object.freeze({motorway:120,national:100,regional:80,local:60}),
    // OpenStreetMap in Ireland: trunk is a national primary road, primary a national secondary, secondary a regional
    // road; the rest are local roads.
    roadClasses:Object.freeze({motorway:'motorway',motorway_link:'motorway',trunk:'national',trunk_link:'national',primary:'national',
      primary_link:'national',secondary:'regional',secondary_link:'regional',tertiary:'local',tertiary_link:'local',unclassified:'local',
      residential:'local',living_street:'local',service:'local'} as const),
    lightSequence:Object.freeze(['red','green','amber'] as const),
    signSet:'ie',edgeLine:'yellow-broken',edgeLineOn:Object.freeze(['national','regional'] as const),voiceLocale:'en-IE',voices:Object.freeze({instructor:'en-IE-EmilyNeural',examiner:'en-IE-ConnorNeural'}),currency:'EUR',
    timeZone:'Europe/Dublin',
    // An Eircode: a routing key (a letter and two digits, or D6W) and four more characters; the letters used are
    // A C D E F H K N P R T V W X Y (https://www.eircode.ie/what-is-eircode gives the shape; the letter set is the
    // commonly cited one, not confirmed on eircode.ie). Eircodes are licensed data: no open service resolves them,
    // so the proposed geocoder is a paid one, named here only (a decision for the owner, docs/MULTI-COUNTRY.md).
    geocoder:null,geocoderChoice:'google-geocoding',
    postcode:Object.freeze({name:'Eircode',full:/^(?:D6W|[AC-FHKNPRTV-Y]\d{2})\s*[AC-FHKNPRTV-Y\d]{4}$/i,partial:/^(?:D6W|[AC-FHKNPRTV-Y]\d{2})(\s*[AC-FHKNPRTV-Y\d]{0,3})?$/i}),
    // (The RSA gives no gap figures either: Great Britain's are used until the owner sets Irish ones.)
    markingScheme:'rsa',gapBands:GAP_BANDS,roundaboutLanes:'clock',
    wording:Object.freeze({authority:'RSA',ruleBook:'Rules of the Road',shortName:'Ireland'})
  })
});

/** The config for an id; anything missing or unknown is Great Britain. */
export function countryConfig(id:string|null|undefined=DEFAULT_COUNTRY):Country{
  return (id&&(COUNTRY_CONFIGS as Record<string,Country>)[id])||COUNTRY_CONFIGS[DEFAULT_COUNTRY];
}

/** The country of a centre, location, scene or route: its own `country`, or Great Britain where it has none. */
export const countryOf=(item:{country?:CountryId|undefined}|null|undefined):CountryId=>item?.country??DEFAULT_COUNTRY;

/**
 * The limit to assume (in the country's units) on a road with none mapped: the built-up limit, or, in a place marked
 * as not built up in a country with defaults by class, the default for the road's class. A motorway is never built up.
 */
export function assumedLimit(country:Country,roadClass?:RoadClass|null,builtUp=true):number{
  const byClass=country.defaultLimits;
  if(!byClass||!roadClass||(builtUp&&roadClass!=='motorway'))return country.builtUpLimit;
  return byClass[roadClass];
}

/** Whether lights show red and amber together before green. */
export const hasRedAmber=(country:Country)=>country.lightSequence.includes('red-amber');
