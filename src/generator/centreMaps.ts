import maps from '../../content/centreMaps.json';

/**
 * Test centres whose own map is too small for a whole mock test (cut off, or with no loop of roads), and the scene of one of their
 * scenario sets that is driven on in its place: which one, and where the drive starts, as near the centre as it can. Or no scene, only
 * the start: its own map is enough from there (Mallusk: from the centre's door the way soon runs out). Written by
 * `node tools/centres/centre_maps.mjs`: run it when a centre's map, one of these scenes or the mock test's planning changes.
 */
export interface CentreMap{scene?:string;
  /** x, z (metres), heading (degrees) and the road. */
  start:readonly [number,number,number,string]}
const MAPS=maps as unknown as Readonly<Record<string,CentreMap>>;
/** The bigger map, or the start, a mock test or a free drive at the centre has (undefined: its own). */
export const centreMap=(centre:string|undefined):CentreMap|undefined=>centre===undefined?undefined:MAPS[centre];
export const MAPPED_CENTRES:readonly string[]=Object.keys(MAPS);
