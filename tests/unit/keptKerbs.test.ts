import {expect,it} from 'vitest';
import {giveWayWhereWaited} from '../../src/decision/giveWay';
import {ALL_ROUTES} from '../../src/decision/routes';
import {parseLocation,type Location} from '../../src/contracts';
import {centralReservations} from '../../src/world/dualCarriageway';
import {kerbCorners,taperedKerbs} from '../../src/world/kerbCorners';
import {layIslands} from '../../src/world/roundaboutIslands';
import {prepareRoundabouts,roundaboutRings} from '../../src/world/roundabouts';

const node=(m:string)=>import(/* @vite-ignore */ m);
/** What the kerbs are like at a place: each corner's curve and how wide the pavement is behind it, and where a kerb runs in. */
const kerbs=(l:Location)=>({corners:kerbCorners(l).map(c=>[c.centre,c.radius,c.pave]),tapers:taperedKerbs(l).map(t=>t.pavement)});

// The lines a scene's waits settle are worked out from the kerbs, before the middle of a dual carriageway is known for no pavement:
// the kerbs of then were kept, with curves cut into pavements that are not there.
it.each(['erith-london-route-1','lanark-route-1'])('the kerbs are those of the roads as they are built, whoever asked for them before (%s)',async scene=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location);
  prepareRoundabouts(l);
  giveWayWhereWaited(l,ALL_ROUTES.filter(r=>r.scene===scene));
  centralReservations(l);
  // (A copy, that nobody has asked anything of.)
  const fresh:Location={...l,roads:l.roads.map(r=>({...r}))};
  layIslands(fresh,roundaboutRings(fresh));
  expect(kerbs(l)).toEqual(kerbs(fresh));
},60_000);
