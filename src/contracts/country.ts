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
/** A traffic light's states in the order they show, from red. */
export type LightAspect='red'|'red-amber'|'green'|'amber';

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
  /** The cycle a set of traffic lights runs, from red. GB shows red and amber together before green. */
  lightSequence:readonly LightAspect[];
  /** Which sign faces to draw (src/world/signageMesh.ts). */
  signSet:'gb'|'ie';
  /** Voice locale for the examiner and instructor (Azure and the browser's speech). */
  voiceLocale:string;
  /** ISO 4217. */
  currency:string;
  /** IANA time zone: the day and week boundaries of the boards. */
  timeZone:string;
  /** Postcode and place search; null where none is chosen yet. */
  geocoder:'postcodes-io'|null;
  /** The marking scheme (src/examiner/marking.ts). */
  markingScheme:'dvsa'|'rsa';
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
    id:'gb',iso:'GB',name:'United Kingdom',drivingSide:'left',units:'mph',builtUpLimit:30,
    lightSequence:Object.freeze(['red','red-amber','green','amber'] as const),
    signSet:'gb',voiceLocale:'en-GB',currency:'GBP',timeZone:'Europe/London',geocoder:'postcodes-io',
    markingScheme:'dvsa',
    wording:Object.freeze({authority:'DVSA',ruleBook:'Highway Code',shortName:'UK'})
  }),
  ie:Object.freeze({
    id:'ie',iso:'IE',name:'Ireland',drivingSide:'left',units:'kmh',builtUpLimit:50,
    lightSequence:Object.freeze(['red','green','amber'] as const),
    signSet:'ie',voiceLocale:'en-IE',currency:'EUR',timeZone:'Europe/Dublin',geocoder:null,
    markingScheme:'rsa',
    wording:Object.freeze({authority:'RSA',ruleBook:'Rules of the Road',shortName:'Ireland'})
  })
});

/** The config for an id; anything missing or unknown is Great Britain. */
export function countryConfig(id:string|null|undefined=DEFAULT_COUNTRY):Country{
  return (id&&(COUNTRY_CONFIGS as Record<string,Country>)[id])||COUNTRY_CONFIGS[DEFAULT_COUNTRY];
}

/** The country of a centre, location, scene or route: its own `country`, or Great Britain where it has none. */
export const countryOf=(item:{country?:CountryId|undefined}|null|undefined):CountryId=>item?.country??DEFAULT_COUNTRY;

/** Whether lights show red and amber together before green. */
export const hasRedAmber=(country:Country)=>country.lightSequence.includes('red-amber');
