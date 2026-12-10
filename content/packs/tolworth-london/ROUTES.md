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
