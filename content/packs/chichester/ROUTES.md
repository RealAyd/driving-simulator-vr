# Chichester decision routes

Two "Decisions only" practice routes from the Chichester test centre at York House, City Fields Business Park, City
Fields Way, Tangmere, PO20 2FR (gov.uk's Find a driving test centre, searched for PO20 2FR on 11 December 2026: car and
ADI part 2 and 3 tests). Built from OpenStreetMap data and the evidence in
`content/sources/pass2/chichester-evidence.json`, December 2026, to the owner's review standard
(`../OWNER_REVIEW_STANDARD.md`) and the evidence bar for routes built from 12 December 2026 (80% of the length on
confirmed or likely roads, 4 of 8 challenges at junctions a source names). Practice routes, not confirmed test routes.
How they were chosen and built: `HOW_WE_BUILT_IT.md`. Route maps: `content/sources/pass2/chichester/chichester-route-1.png`
and `chichester-route-2.png`.

**The address.** gov.uk's pin (50.85304, -0.71101) is the position we were given. The centre moved here in 2019 from
Wyman House, Shopwhyke Road (DVSA bulletin); the free route lists are about the old site.

**Start and finish.** gov.uk's pin falls on the middle of three office buildings on the south side of City Fields Way
(way 330204788; Sage House is the one to its west). On satellite imagery (Esri World Imagery, viewed, not kept) it has
parking in front and behind, reached by two short service ways off City Fields Way either side of it; the east one runs
on round the back (ways 848762640 and 848762639, named "Driving Test Centre" in `osm-patches.json`). Both routes:

- **Departure**: out of the service way east of York House on to City Fields Way, 50.85332, -0.71058 (the car starts
  on it at 50.85300, -0.71061), then west along City Fields Way to Meadow Way.
- **Return**: in by the service way west of York House, 50.85330, -0.71129, finishing on the aisle behind it,
  50.85281, -0.71200.

No street-level imagery or instructor footage could be viewed here: *which bays tests use is to confirm on site.*

**Evidence** (point 1 of the standard).

- **routepov.com/centres/chichester**: 15 GPS traces of real tests from York House (7.9 to 15 miles), routes last updated 7
  July 2026. The roads they use: Meadow Way 15 of 15, the Portfield Roundabout 15, Tangmere Road 15, Westhampnett Road
  15, Chichester Bypass 14, Longacres Way 14, Shopwhyke Road 14, Spitalfield Lane 14 (OpenStreetMap names). The route
  pages are closed to automated reading by the site's robots file: only the centre page was read.
- **fskdriving.co.uk/test-routes**: Greater Manchester centres only; no Chichester page (404).
- **YouTube** (search "chichester driving test route", titles from the results; pages behind YouTube's bot check except
  two): Driving Test Routes UK's "Chichester Driving Test Route 2 - UPDATED Real Test Route 2026" (27 April 2026; the
  description names the A27, Northgate, Chichester College, Eastgate and Shopwhyke; a route seller's free video, so its
  names count as likely at most); OJ KENNY's own test, "DRIVING TEST @ CHICHESTER DTC EP1 || 25MAR2026" (chapters: a
  reverse park, three pull-ups, 26:41 "New Park Road - learn your position on this intersection", in the city centre,
  outside both scenes); "Portfield Roundabout from Chichester taking 3rd exit to Portsmouth A27(W)" (title only: the
  third exit from Portfield Way, which route 1 takes); titles only for "DVSA driving test centre Tangmere Chichester",
  "... towards Footwell roundabout" (Fontwell, 7 km east), "Westhampnett" and "East Lavant" 4K POV videos and
  Driving Test Routes UK's routes 1 to 4. No timestamps beyond OJ KENNY's chapters could be read.
- **drivingtesttips.biz** (routes 1 to 14, copied on intensivelessons.co.uk): written for the old Wyman House site, so
  used only for roads and junctions further out. They name the Portfield and Bognor Road roundabouts on the A27, the
  Westhampnett Road roundabouts (Portfield Way, Barnfield Drive, the Resort Hotel roundabout), the Westhampnett Road
  mini-roundabouts at St James' Road and at Spitalfield Lane, the Florence Road and Oving Road mini-roundabout ("St James
  Rd, mini roundabout left, Oving Rd") and the Oving Road lights on the A27. Route 14 names the Meadow Way roundabout on
  the A27, but that is on the way out of the current centre, so it is not counted.
- passmefast.co.uk's Chichester page (a search snippet suggests it mentions the A27 roundabout by the centre) is behind
  Cloudflare's bot check and was not read or used.

10 confirmed and 41 likely roads, 1 confirmed and 8 likely junctions.

**Real layout** (point 3). The A27 between Tangmere and Portfield is a dual carriageway. Longacres Way meets it by a
slip each way to and from the westbound carriageway only, and Western Road by a slip each way to and from the
southbound carriageway only, so a learner coming off the A27 south can reach Longacres Way only by Western Road, and
Longacres Way leads back on to the A27 only westbound. Shopwhyke Road no longer crosses the A27 at the Oving Road lights:
on today's map Oving Road meets the northbound carriageway by a left turn in and out at the lights. No arm is left out of
either scene: roundabout exits are counted as on the road (the Portfield Roundabout: from the A27 east, the A27 south
first, Portfield Way second, the old bypass road north third; from Portfield Way, north first, the A27 east second, the
A27 south third; the Meadow Way roundabout: from the A27 west, The Street first, the A27 east second, Meadow Way third).

## Route 1: Portfield and Tangmere Road (scene `chichester-route-1`, 9.5 km)

West by the A27 and back by Tangmere Road: out on to City Fields Way and right on to Meadow Way, the first exit at the
Meadow Way roundabout, the A27 west to the Portfield Roundabout (third exit), the old bypass road north to the Resort
Hotel roundabout (first exit), Westhampnett Road south to its roundabout with Portfield Way (second exit), the Portfield
Roundabout again (third exit, the A27 south), off into Western Road, right on to Longacres Way, Shopwhyke Road (pulling
up and moving off), Tangmere Road back through Tangmere, Meadow Way, and right into City Fields Way and the test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The end of City Fields Way, right on to Meadow Way (50.853373, -0.711923) | A white car coming down Meadow Way from the right | Mirrors, signal right; look right, give way; look right and left, go | gov.uk (City Fields Way); Meadow Way 15 of 15 tests (routepov) |
| 2 | Roundabout, right turn (third exit) | The Portfield Roundabout from the A27 (50.841952, -0.754240) | A grey car coming round from Portfield Way, on the right | Mirrors, signal right (right lane asked); look right, give way; look right again, go | The Portfield Roundabout: 15 of 15 tests; YouTube title; old lists |
| 3 | Roundabout, left turn (first exit) | The Resort Hotel roundabout from the old bypass road, on to Westhampnett Road (50.846048, -0.755747) | A red car coming round from Stane Street, on the right | Mirrors, signal left; look right, give way; look right again, go | Old lists (routes 1 and 4); Westhampnett Road 15 of 15 |
| 4 | Roundabout, ahead (second exit; the Sainsbury's entrance is the first) | Westhampnett Road at its roundabout with Portfield Way (50.843567, -0.758299) | A blue car coming round from the city side of Westhampnett Road, on the right | Interior mirror, no signal; look right, give way; look right again, go | Old lists; Westhampnett Road 15 of 15 |
| 5 | Roundabout, right turn (third exit) | The Portfield Roundabout from Portfield Way, on to the A27 south (50.842137, -0.755472) | A green car coming round from the A27 south, on the right | Mirrors, signal right (right lane asked); look right, give way; look right again, go | YouTube title (this exit); Portfield 15 of 15; Chichester Bypass 14 of 15 |
| 6 | Emerging, right turn | The end of Western Road, right on to Longacres Way (50.840046, -0.750820) | A silver car coming up Longacres Way from the right | Mirrors, signal right; look right, give way; look right and left, go | Longacres Way 14 of 15 tests |
| 7 | Pulling up on the left | Shopwhyke Road, past Eider Drive (50.838845, -0.745069) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | Shopwhyke Road 14 of 15 tests |
| 8 | Moving off | Shopwhyke Road, from the kerb (50.838845, -0.745069) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | Shopwhyke Road 14 of 15 tests |

**The mix** (rule 4): large roundabouts (2 to 5), emerging right (1, 6) and the pull-up and move-off pair (7, 8). Route 2
has the rest: traffic lights with pedestrian crossings, mini-roundabouts, emerging left and a right turn across oncoming
traffic. Route 1 has none of those on its roads: the only lights it passes are the signal crossings on Westhampnett Road
and Portfield Way, which sit within 300 m of the roundabouts it is tested at.

**Known junctions** (rule 3 and the new bar): 4 of 8: the Portfield Roundabout (2, 5), the Resort Hotel roundabout (3)
and the Westhampnett Road roundabout at Portfield Way (4). Met.

**Overlap**: 80% of 9.5 km on confirmed or likely roads (the A27 3.3 km, Tangmere Road 1.8 km, Meadow Way 0.7 km,
Chichester Bypass 0.6 km, Shopwhyke Road 0.5 km, Westhampnett Road 0.4 km, the Portfield Roundabout). Not named by any
source: Portfield Way and Western Road (about 0.25 km each), the roundabouts' rings and the car park. The checker credits
351 m of Tangmere Road's long straight to Church Lane (its nearest-centreline match skips long map segments); counted
correctly the share is about 84%.

### Checker

`node tools/centres/check_route.mjs chichester-1`: 9.5 km, 80% on confirmed or likely roads, 4 of 8 at known junctions,
spacing met; mix note: no lights, crossing, mini-roundabout, emerging left or right turn (route 2 has them).

### Choices

- **Why this route.** It takes the A27 to the Portfield Roundabout (15 of 15 tests) and Westhampnett Road (15 of 15),
  and comes back the way 14 of 15 tests do: the A27 south from Portfield, Longacres Way, Shopwhyke Road, Tangmere Road
  and Meadow Way.
- **The Meadow Way roundabout** (first exit on the way out) is driven, not tested: it is 190 m from the end of City Fields
  Way, too close for a second challenge, and no current source names it. Route 2 is tested there on the way back.
- **Portfield twice.** The two challenges there are 1.2 km apart along the route, from different arms, with different
  exits and traffic: the third exit north from the A27, then the third exit south from Portfield Way.

### Drives

`CENTRE=chichester ROUTES=chichester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=1800000`:
6 of 6 passed (12 December, 1275 s): the rules; the path and every actor clear of the parked cars; driven with the right
answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead.

## Route 2: Westhampnett Road and Oving Road (scene `chichester-route-2`, 11.3 km)

West by Tangmere Road and Longacres Way, back by the A27: out on to City Fields Way and left on to Meadow Way, Tangmere
Road through Tangmere and south-west, Shopwhyke Road, Longacres Way north over the signal crossing at Western Road, the
A27 west to the Portfield Roundabout (second exit), Portfield Way, Westhampnett Road south-west, left at the St James'
Road mini-roundabout, left at the Oving Road mini-roundabout, Oving Road to the A27 lights, left on to the A27 north,
through the Portfield Roundabout on to the A27 east, the Meadow Way roundabout (third exit), and right into the test
centre from City Fields Way.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, left turn | The end of City Fields Way, left on to Meadow Way (50.853372, -0.711916) | A white car coming down Meadow Way from the right | Mirrors, signal left; look right, give way; look right and left, go | gov.uk (City Fields Way); Meadow Way 15 of 15 |
| 2 | Pedestrian crossing at the traffic lights | Longacres Way, the signal crossing at Western Road (50.840394, -0.750957) | Red; a pedestrian crossing from the car's left | Interior mirror, slow down, stop; on green, look both ways, go | Longacres Way 14 of 15 tests |
| 3 | Roundabout, ahead (second exit) | The Portfield Roundabout from the A27, on to Portfield Way (50.841952, -0.754240) | A grey car coming round from Portfield Way, on the right | Interior mirror, no signal (left lane asked); look right, give way; look right again, go | Portfield 15 of 15; YouTube title; old lists |
| 4 | Mini-roundabout, left turn | Westhampnett Road at the St James' Road mini-roundabout (50.841069, -0.763438) | An orange car coming along Westhampnett Road from Spitalfield Lane, on the right | Mirrors, signal left; look right, give way; look right again, go | Old lists (routes 1, 4, 12 to 14); Westhampnett Road 15 of 15 |
| 5 | Mini-roundabout, left turn | St James' Road at the Florence Road and Oving Road mini-roundabout (50.837033, -0.761579) | A black car coming along Oving Road from the right | Mirrors, signal left; look right, give way; look right again, go | Old lists ("St James Rd, mini roundabout left, Oving Rd") |
| 6 | Pedestrian crossing at the lights, left turn | Oving Road at the A27 lights, left on to the A27 north (50.837786, -0.755105) | Red; a pedestrian crossing the slip | Mirrors, signal left, slow down, stop; on green, look both ways, go | Old lists ("Oving Rd T/L"); the A27 (old lists, Driving Test Routes UK) |
| 7 | Roundabout, right turn (third exit) | The Meadow Way roundabout from the A27, into Meadow Way (50.855366, -0.712552) | A blue car coming round from Meadow Way, on the right | Mirrors, signal right; look right, give way; look right again, go | Meadow Way 15 of 15 (the roundabout itself is named only by an old-site list: not counted) |
| 8 | Right turn into the test centre | City Fields Way, right into the test centre (50.853307, -0.711380) | A silver car coming along City Fields Way towards the car | Mirrors, signal right; wait; look into the way in, go | gov.uk; every recorded test returns here |

**The mix** (rule 4): traffic lights with pedestrian crossings (2, 6), large roundabouts (3, 7), mini-roundabouts (4, 5),
emerging left (1) and a right turn across oncoming traffic (8). Route 1 has emerging right and the pull-up and move-off
pair.

**Known junctions**: 4 of 8: the Portfield Roundabout (3), the St James' Road mini-roundabout (4), the Florence Road and
Oving Road mini-roundabout (5) and the Oving Road lights on the A27 (6). Met.

**Overlap**: 86% of 11.3 km on confirmed or likely roads (the A27 3.9 km, Tangmere Road 1.8 km, Longacres Way 0.8 km,
Meadow Way 0.7 km, Shopwhyke Road 0.5 km, Oving Road 0.5 km, St James' Road 0.5 km, Westhampnett Road 0.4 km).

**Different from route 1** (the owner's rule on shared roads). Opposite directions: City Fields Way and Meadow Way
(route 1 leaves right and comes back from the south; route 2 leaves left and comes back from the north, with the right
turn into the centre), Tangmere Road, Shopwhyke Road and Longacres Way (route 1 eastbound and tested at Western Road's
mouth and with a pull-up on Shopwhyke Road; route 2 westbound and tested at the crossing on Longacres Way's north arm),
the A27 between Tangmere and Portfield (route 1 westbound, route 2 eastbound and tested at the Meadow Way roundabout).
*To confirm with the owner*: both routes come to the Portfield Roundabout along the A27 westbound and stop at the same
give way line, route 1 for the third exit (north, right lane, right signal) and route 2 for the second (Portfield Way,
left lane, no signal), with traffic from Portfield Way in both. The A27's westbound carriageway is the only way to
Portfield from Tangmere (the Longacres Way slips join it 600 m short of the roundabout, which is how route 2 gets on to
it), so the two share that 600 m in the same direction, with no challenge on it.

### Checker

`node tools/centres/check_route.mjs chichester-2`: 11.3 km, 86% on confirmed or likely roads, 4 of 8 at known junctions,
spacing met; mix note: no emerging right or pull-up and move-off (route 1 has them).

### Choices

- **Why this route.** Westhampnett Road (15 of 15 tests) and the junctions the old lists use round it, reached the way
  tests from Tangmere go: Tangmere Road, Shopwhyke Road and Longacres Way (15, 14 and 14 of 15).
- **Westhampnett Road's other junctions** (the roundabout at Portfield Way, the signal crossing south of it, the
  Spitalfield Lane mini-roundabout) are driven, not tested: each is within 300 m of a tested one.
- **The planner's reach.** The route planner searches 12 km at most (`src/decision/plan.ts`, an engine file). A first
  route 2 that went on to Spitalfield Lane, Swanfield Drive and Barnfield Drive came to 12.3 km and could not be planned;
  the loop by St James' Road and Oving Road keeps it at 11.3 km.
- **Scene size.** Route 2's scene is 4 km square (646 KB), to take in Tangmere and St James' Road; route 1's is 3.8 km
  (543 KB).

### Drives

`CENTRE=chichester ROUTES=chichester-2 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=3600000`:
6 of 6 passed (12 December, 2234 s): the rules; the path and every actor clear of the parked cars; driven with the right
answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead.

## Examiner sentences

Every instruction on both routes is already said on another route: no new voice clips are needed. Route 1: "When you're
ready, drive out of the test centre, and at the end of the road turn right, please.", "At the roundabout, take the third
exit, please.", "At the roundabout, take the first exit, please." (twice), "At the roundabout, take the third exit,
please.", "At the end of the road, turn right, please.", "Pull up on the left at a convenient place, please.", "Move off
when you're ready, please." Route 2: "When you're ready, drive out of the test centre, and at the end of the road turn
left, please.", "Follow the road ahead, please.", "At the roundabout, take the second exit, please.", "At the
mini-roundabout, turn left, please." (twice), "At the traffic lights, turn left, please.", "At the roundabout, take the
third exit, please.", "Turn right into the test centre, please."
