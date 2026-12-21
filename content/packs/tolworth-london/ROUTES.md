# Tolworth decision routes

Two "Decisions only" practice routes from the Tolworth (London) test centre at Douglas House, 1B Douglas Road, Tolworth
KT6 7RZ (gov.uk's Find a driving test centre, read 10 December 2026). Two routes per centre (the owner's decision, 8
December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/tolworth-london-evidence.json`, December 2026. Practice routes, not confirmed test routes. How
they were chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** The map has the centre as the building named Tolworth Driving Test Centre (way 1077715615, DVSA)
on the west side of Douglas Road, 40 m south of Ewell Road, beside Sage Yard (way 185571561), a short named yard off
Douglas Road. Both routes start on Sage Yard facing Douglas Road and finish in it, turning right in from Douglas Road.
No map fix was needed (`osm-patches.json` is not used). *To confirm: that tests start and finish in Sage Yard and the
centre's car park behind it.*

**Evidence.** Every road and junction in the evidence file is *likely*: one route-list publisher (drivingtesttips.biz
car lists 1 to 8, with its ADI and motorcycle lists in the same format). All its lists start and end at Douglas Road by
Ewell Road, the current centre, so they count for leaving and returning too. Nothing first-hand names a road.

**What the map changed.** King Charles' Road has a modal filter (a short cycleway, no through traffic for cars) south
of Alexandra Drive on today's map, though the lists drive it: neither route uses King Charles' Road through. The A3's
Tolworth and Hook junctions are trunk road (signal-controlled rings under the A3): left out, as at other centres.
There is no right turn from Elgar Avenue on to Ewell Road (the planner goes round the Tolworth Junction instead).

## Route 1: Raeburn Avenue and Alexandra Drive (scene `tolworth-route-1`, 3.3 km)

Out of Sage Yard left on to Douglas Road and right at its end on to Ewell Road, over the signal crossing by Red Lion
Road, ahead at the Elgar Avenue lights and along Tolworth Broadway, left on to the old Ewell Road, left at the
mini-roundabout into Raeburn Avenue, pulling up and moving off short of Elgar Avenue, on up Raeburn Avenue and left
into Alexandra Drive, along Alexandra Drive and Hollyfield Road, left at the end on to Ewell Road, through the Ditton
Road lights, right into Douglas Road and right into Sage Yard.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: Douglas Road, right on to Ewell Road (Broomfield Road opposite) | An orange car coming along Ewell Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Ewell Road, the signal crossing by Red Lion Road | Red; a pedestrian crossing from the left | Interior mirror, stop; interior mirror, go |
| 3 | Ewell Road mini-roundabout by Warren Drive North, left into Raeburn Avenue | A black car coming up from the Tolworth Junction, from the right, going ahead | Mirrors, signal left; look right, give way; look right again, go |
| 4 | Pull up on Raeburn Avenue, short of Elgar Avenue | The Elgar Avenue crossroads ahead | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | A cyclist coming up Raeburn Avenue from behind, past the car | Mirror and blind spot, wait; again, go |
| 6 | Raeburn Avenue, left into Alexandra Drive | A pedestrian crossing the end of Alexandra Drive | Mirrors, signal left; wait; look into Alexandra Drive and left mirror, go |
| 7 | Hollyfield Road, left on to Ewell Road (the Ditton Road lights just beyond, held green) | A blue car coming down Ewell Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Douglas Road, right into the test centre | A grey car coming up Douglas Road | Mirrors, signal right; wait; look into the yard, go |

**The mix** (rule 4): traffic lights (2, and the lights held green at 7), a mini-roundabout (3), emerging right (1) and
left (7), a right turn across oncoming traffic (8), a pedestrian crossing (2) and the pull-up and move-off pair (4, 5).
Not on this route: a large roundabout. East of the centre the only large roundabout is the Tolworth Junction (trunk
road, left out); the "roundabout" at the end of Ewell Road is so small the engine reads it as a mini-roundabout (as the
lists call it). Route 2 has the Upper Brighton Road roundabout.

**Known junctions** (rule 3): the checker counts 5 of 8: Douglas Road at Ewell Road (1, 8), the Ewell Road
mini-roundabout (3), Raeburn Avenue at Elgar Avenue (5, the move-off 75 m short of it) and Ewell Road at Hollyfield
Road (7). Also on the route, driven: the Elgar Avenue lights and the Ditton Road lights.

**Overlap** (rule 3): 97% of 3.3 km on likely roads (Ewell Road 1.04 km, Raeburn Avenue 0.86, Alexandra Drive 0.79,
Hollyfield Road 0.33, Douglas Road 0.11). Not named: Sage Yard and the mini-roundabout's ring.

**Not copied.** No list runs this way: the lists that use Raeburn Avenue come down it from Pine Gardens, and none
turns into Alexandra Drive from it.

## Route 1: checker

`node tools/centres/check_route.mjs tolworth-london-1`: passes (3.3 km, 97% on likely roads, 5 of 8 at known
junctions, spacing met; mix without a large roundabout, as above).

## Route 1: drives

`CENTRE=tolworth-london ROUTES=tolworth-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6 pass
(the authoring rules; the way clear of parked cars; the right answers driven to a pass; with traffic, patterns 4 and
14; with Skip ahead).

## Route 1: choices

- **Why this route.** The lists leave right on to Ewell Road for Tolworth Broadway and the north-east (Raeburn Avenue,
  Elgar Avenue, King Charles' Road). With King Charles' Road filtered, the way round is Raeburn Avenue, Alexandra Drive
  and Hollyfield Road, back to Ewell Road at the Ditton Road lights: a loop that repeats no road except Ewell Road's
  last 250 m.
- **Left out.** The toucan crossing's neighbour, the zebra beside Douglas Road (driven over just after challenge 1;
  route 2's last challenge); the Elgar Avenue lights (driven, ahead, 280 m after the crossing: too close for a
  challenge); the Tolworth Junction.
- **The pull-up.** Raeburn Avenue has no side road between the mini-roundabout and Elgar Avenue; the car stops 75 m
  short of the crossroads, pulled in 0.5 m (Raeburn Avenue is driven once, so the kerb shift is safe).

## Route 2: Upper Brighton Road and Red Lion Road (scene `tolworth-route-2`, 3.2 km)

Out of Sage Yard left on to Douglas Road and left at its end on to Ewell Road, through the Ditton Road lights into
Kingsdowne Road, the first exit at the Upper Brighton Road roundabout, down Upper Brighton Road over its signal crossing
and on down Hook Road, left into Thornhill Road, pulling up and moving off past Malvern Road, left at the Red Lion Road
mini-roundabout, up Red Lion Road over its zebra crossing, left at its end on to Ewell Road, over the zebra crossing by
Douglas Road, left into Douglas Road and right into Sage Yard.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: Douglas Road, left on to Ewell Road (Broomfield Road opposite) | An orange car coming along Ewell Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Upper Brighton Road roundabout from Kingsdowne Road, first exit | A black car coming round from Upper Brighton Road, from the right | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Upper Brighton Road, the signal crossing above Ditton Road | Red; a pedestrian crossing from the left | Interior mirror, stop; interior mirror, go |
| 4 | Pull up on Thornhill Road, past Malvern Road | Malvern Road's mouth behind | Choose the straight past the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | A cyclist coming along Thornhill Road from behind, past the car | Mirror and blind spot, wait; again, go |
| 6 | Red Lion Road mini-roundabout from Thornhill Road, left up Red Lion Road | A green car coming up Red Lion Road from the right, going ahead | Mirrors, signal left; look right, give way; look right again, go |
| 7 | Red Lion Road, the zebra crossing by School Lane | A pedestrian stepping on from the car's side | Interior mirror, slow down, wait; check both ways, go |
| 8 | Ewell Road, the zebra crossing by Douglas Road | A pedestrian stepping on from the car's side | Interior mirror, slow down, wait; check both ways, go |

**The mix** (rule 4): a roundabout (2), a mini-roundabout (6), traffic lights and a pedestrian crossing (3), zebra
crossings (7, 8), emerging left (1) and the pull-up and move-off pair (4, 5). Not on this route: emerging right and a
right turn across oncoming traffic, both on route 1 (its challenges 1 and 8). The only right turns this side of the
centre that suit are the ones route 1 uses or the lists' turns off Hook Road into roads further out.

**Known junctions** (rule 3): the checker counts 5 of 8: Douglas Road at Ewell Road (1, 8), the Upper Brighton Road
roundabout (2), the Hook Road / Upper Brighton Road / Ditton Road junction (3, the crossing 60 m above it) and the Red
Lion Road mini-roundabout (6). Also on the route, driven: the Ditton Road lights, Kingsdowne Road's signal crossing,
the Hook Road crossing and the end of Thornhill Road at Hook Road.

**Overlap** (rule 3): 97% of 3.2 km on likely roads (Thornhill Road 0.68 km, Red Lion Road 0.63, Ewell Road 0.50,
Upper Brighton Road 0.43, Kingsdowne Road 0.39, Hook Road 0.35, Douglas Road 0.11).

**Different from route 1.** It leaves left where route 1 leaves right, and shares only the start and finish (Sage Yard,
Douglas Road and Ewell Road's last 300 m, which route 1 drives the other way at the start). No scenario is repeated:
route 2's last challenge, the zebra by Douglas Road, is one route 1 only drives over.

**Not copied.** Car list 3 runs Thornhill Road, the Red Lion Road mini-roundabout and Hook Road the other way round, from
Douglas Road; no list goes Kingsdowne Road, the roundabout's first exit, Hook Road and Thornhill Road in this order.

## Route 2: checker

`node tools/centres/check_route.mjs tolworth-london-2`: passes (3.2 km, 97% on likely roads, 5 of 8 at known
junctions, spacing met; mix without emerging right or a right turn, as above).

## Route 2: drives

`CENTRE=tolworth-london ROUTES=tolworth-london-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6 pass.

## Route 2: choices

- **Why this route.** The lists' left turns out of Douglas Road go to Kingsdowne Road and the roundabout they call a
  mini-roundabout; Hook Road and Thornhill Road bring the route to the Red Lion Road mini-roundabout the lists use, and
  Red Lion Road back to Ewell Road over two zebras.
- **The pull-up.** Thornhill Road, 40 m past Malvern Road, pulled in 0.5 m (Thornhill Road is driven once).
- **Left out.** The Hook Junction (trunk road); the Kingsdowne Road signal crossing (110 m before the roundabout, too
  close); the Hook Road signal crossing (95 m after challenge 3); Langley Avenue and Southborough Road (a longer way to
  Hook Road that would put the pull-up and an emerging right turn on the route but bring the Hook Road crossing too
  close).

## Route 3: King Charles' Road and Berrylands Road (scene `tolworth-route-3`, 2.9 km)

Built 20 December 2026 (`../ROUTE34_BUILD_BRIEF.md`). Out of Sage Yard on to Douglas Road and left at its end on to
Ewell Road, through the Ditton Road lights and right into Hollyfield Road, left at its end on to King Charles' Road,
pulling up and moving off north of King Charles Crescent, on to Berrylands Road and left at its end on to Ewell Road,
south over the signal crossing by Browns Road, left at the Ditton Road lights back towards Tolworth, and right into
Douglas Road.

| # | Challenge | Where (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Douglas Road, left on to Ewell Road | 51.384369, -0.292679 | As route 2 | As route 2 |
| 2 | Hollyfield Road, left at its end on to King Charles' Road | 51.387007, -0.291568 | A red car coming up King Charles' Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 3 | Pull up on King Charles' Road, north of King Charles Crescent | 51.389714, -0.292919 | The junction behind | Choose the straight clear of the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | 51.389714, -0.292919 | A cyclist coming up King Charles' Road from behind | Mirror and blind spot, wait; again, go |
| 5 | Berrylands Road, left at its end on to Ewell Road | 51.393256, -0.298553 | A blue car coming down Ewell Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 6 | Ewell Road, the signal crossing south of Browns Road | 51.390233, -0.297997 | Red; a pedestrian crossing into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |
| 7 | Ewell Road at the Ditton Road lights, left towards Tolworth | 51.385555, -0.295614 | Red, then green | Mirrors, signal left, slow down; wait; look, go |
| 8 | Ewell Road, right into Douglas Road | 51.384490, -0.292771 | A white car coming along Ewell Road towards the car | Mirrors, signal, position; wait; look into Douglas Road, go |

New examiner sentences: none. Different from routes 1 and 2: north, on King Charles' Road, Berrylands Road and Ewell Road
north of the Ditton Road lights, which neither drives. Shared: the way out as route 2; Hollyfield Road, driven east here
and west by route 1, which leaves it on to Ewell Road where route 3 leaves it on to King Charles' Road; the Ditton Road
lights, which route 2 goes straight through from Douglas Road and route 3 meets from the north, turning left; Douglas
Road back in, where route 1 turns right into the test centre and route 3 turns right off Ewell Road. Mix: no roundabout,
no mini-roundabout, no emerging right (routes 1 and 2 have them). Map:
`content/sources/pass2/tolworth-london/tolworth-london-route-3.png`. Checker: passes (2.9 km, 97% on likely roads, 4 of 8
at known junctions). Evidence: the sources above (route lists naming every road here); routepov, fskdriving and YouTube
not searched again this pass.

## Route 4: Red Lion Road and Tolworth Broadway (scene `tolworth-route-4`, 3.7 km)

Built 20 December 2026. Out of Sage Yard right on to Douglas Road, south to its end and right on to Thornhill Road,
Fullers Avenue and left at its end on to Red Lion Road, Ravenswood Avenue (pulling up and moving off between the cars
parked there), Cranborne Avenue and right at its end on to Princes Avenue, through Tolworth Junction on to Tolworth
Broadway over its signal crossing, and ahead at the Ewell Road lights back to Douglas Road.

| # | Challenge | Where (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Leaving the test centre: Sage Yard, right on to Douglas Road | 51.383998, -0.292921 | An orange car coming up Douglas Road from the right | Look right and left, signal right, give way; look right and left, go |
| 2 | Douglas Road, right at its end on to Thornhill Road | 51.378500, -0.295257 | A red car coming along Thornhill Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Fullers Avenue, left at its end on to Red Lion Road | 51.377258, -0.293851 | A blue car coming up Red Lion Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 4 | Pull up on Ravenswood Avenue | 51.375680, -0.289262 | The cars parked at the kerb | Choose a place clear of the junction and the parked cars, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | 51.375680, -0.289262 | A cyclist coming along Ravenswood Avenue from behind | Mirror and blind spot, wait; again, go |
| 6 | Cranborne Avenue, right at its end on to Princes Avenue | 51.377303, -0.284523 | A white car coming along Princes Avenue from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Tolworth Broadway, the signal crossing north of Tolworth Junction | 51.380073, -0.281804 | Red; a pedestrian crossing into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |
| 8 | Tolworth Broadway at the Ewell Road lights, ahead | 51.382371, -0.285430 | Red, then green | Interior mirror, slow down, no signal; wait; look both ways, go |

New examiner sentences: none. Different from routes 1 to 3: south, by Douglas Road south, Thornhill Road west, Fullers
Avenue, Ravenswood, Cranborne and Princes Avenues, which no other route drives, and Tolworth Broadway west, which route 1
drives east. Shared: Red Lion Road for 90 m past the end of Fullers Avenue (route 2 drives it from the mini-roundabout
the other way); Ewell Road back to Douglas Road after the last challenge. Tolworth Junction (the A3) is driven but not a
challenge: its lights run round a large signal-controlled roundabout. Mix: no roundabout, mini-roundabout or right turn
across traffic (routes 1 to 3 have them). Map: `content/sources/pass2/tolworth-london/tolworth-london-route-4.png`.
Checker: passes (3.7 km, 54% on likely roads, 3 of 8 at known junctions).
