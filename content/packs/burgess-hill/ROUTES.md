# Burgess Hill decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 24) from the Burgess Hill test centre,
off Charles Avenue, Victoria Industrial Estate, Burgess Hill RH15 9AG (gov.uk's centre finder could not be opened from
this machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/burgess-hill-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 18 recorded traces, 17 starting at 1 William Way (Charles Avenue,
Jane Murray Way and William Way 18, London Road 15, York Road 13, Dumbrells Farm Way 9, Cuckfield Road and West End Farm
Avenue 8). William Way has no name in OpenStreetMap; the route starts on Edward Way beside it. So every road is
*likely*, none *confirmed*.

## Charles Avenue and Jane Murray Way (scene `burgess-hill-route-1`, 3.6 km)

East along Edward Way, right down Charles Avenue to its roundabout, north-west up Jane Murray Way to the York Road
roundabout, east along York Road and down Charles Avenue, left on to Albert Drive, north up Victoria Gardens, west along
Consort Way, down and along Jubilee Road, right on to Charles Avenue and left into Edward Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Edward Way on to Charles Avenue | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Charles Avenue | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Pedestrian stepping out: Jane Murray Way, by the York Road roundabout | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pedestrian stepping out: York Road, by Charles Avenue | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Pedestrian stepping out: Albert Drive | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Pull up on Consort Way | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Emerging right: Jubilee Road on to Charles Avenue | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The pull-up** (6, 7). On Jane Murray Way a car at the kerb leaves others 1.5 m, too little to pass, so it is on Consort Way, 415 m from the challenge before it.

**The mix**: emerging right (1, 8), pedestrians stepping out (2, 3, 4, 5), the pull-up and move-off pair (6, 7). **Not
here: lights, a roundabout or mini-roundabout challenge, emerging left, a right turn across traffic and a pedestrian
crossing**: the traced roads have no lights or crossings, and their junctions are the two Jane Murray Way roundabouts
(driven, no challenge: a roundabout scenario is not yet in this batch's tools) and a bend (York Road into Charles Avenue).
A second route should carry those.

### Checker

`node tools/centres/check_route.mjs burgess-hill-1`: 3.6 km; **58%** on likely roads (Charles Avenue 882 m, Jane
Murray Way 860 m, York Road 348 m); 2 of 8 at known junctions (3 and 4, within 60 m of the York Road roundabout and the
York Road and Charles Avenue corner); spacing met. All rules met.

### Drive

`ROUTES=burgess-hill-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the eastern loop driven anticlockwise (left into Jubilee Road the car hit a car parked
at the corner); the cyclist set going about 150 m behind the pull-up.
