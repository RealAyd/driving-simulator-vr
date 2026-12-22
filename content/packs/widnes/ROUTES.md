# Widnes decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 114) from the Widnes test centre,
Everite Road, Widnes WA8 8PT (gov.uk's centre finder could not be opened from this machine: *to recheck there*; DVSA's
position and routepov.com's address agree). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/widnes-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 9 recorded traces (Everite Road 9, Ditchfield Road 8, Hale Road 8, Liverpool Road 8, Cronton Road 5, Ditton Road 4, Kingsway 4, Netherley Road 4). So every road is *likely*,
none *confirmed*. Liverpool Road (8 of 9) is 1 km north, reached by Ditchfield Road; Cronton Road, Kingsway and Netherley Road are outside the scene.

## Ditchfield Road and Hale Road (scene `widnes-route-1`, 3.4 km)

Out of the test centre, left up Everite Road, right along Ditchfield Road, right at the Hale Road lights down Hale Road, ahead at the Marshgate mini-roundabout, left at the Ditton Road lights along Ditton Road, left up Saint Michael's Road, ahead at the Hale Road lights back along Ditchfield Road, left down Everite Road and right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Everite Road on to Ditchfield Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Traffic lights, right turn: Ditchfield Road on to Hale Road | The lights, red then green | Mirrors, signal right; wait at the line; look right and left, go on green |
| 3 | Mini-roundabout, ahead: Hale Road | A white car from the right | Interior mirror, no signal; look right, give way; look right again, go |
| 4 | Pedestrian stepping out: Saint Michael's Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Traffic lights, ahead: Saint Michael's Road on to Ditchfield Road | The lights, red then green | Interior mirror, slow; wait at the line; look right and left, go on green |
| 6 | Pull up on Ditchfield Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn across oncoming traffic: Everite Road into the test centre | A red car coming along Everite Road | Mirrors, signal right; wait; check in, go |

**The mix**: emerging right (1), traffic lights twice at the same junction, from two sides (2 with a right turn, 5 ahead), a mini-roundabout (3, ahead), someone stepping out (4), the pull-up and move-off pair (6, 7) and a right turn across oncoming traffic (8). **Not here: a roundabout, a pedestrian crossing and emerging left**: the scene's only roundabout is at the Newstead Farm Interchange on Speke Road (a 60 and 70 mph dual carriageway); its signal crossings on the loop are the ones at the Hale Road lights, part of that set; the left turn out of the test centre is 25 m from the start.

**Known junctions** (4 of 8): Everite Road's end on Ditchfield Road (1), the Ditchfield Road and Hale Road lights (2 and 5) and the Hale Road and Marshgate mini-roundabout (3). *Our reading*: the traces name roads, not junctions.

The route starts and ends on the test centre's way in from Everite Road (named "Driving Test Centre" in our copy of the map, `osm-patches.json`), about 6 m from where it starts. Saint Michael's Road (0.5 km) is not on the traces' list of most-used roads.

### Checker

`node tools/centres/check_route.mjs widnes-1`: 3.4 km; **81%** on likely roads (Ditchfield Road 1025 m, Hale Road 691 m, Everite Road 587 m, Saint Michael's Road 537 m, Ditton Road 499 m, Driving Test Centre 57 m, Speke Road 18 m, unclassified-26502748 6 m); 4 of 8 at
known junctions; all rules met. The review checks (next road on the left or right, gaps marked unsafe, road users
reaching the car's way) pass.

### Drive

`ROUTES=widnes-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (22 December 2026, after the last change). **Listed.**

Fixed on the way (in the route): the car's way moved 0.5 m to the right for 12 m where it turns left at the Ditton Road lights (a wheel clipped the corner's pavement at about 432.5, 736.7); the last challenge ends 32 m past where the car waits to turn, inside the test centre's way in (33 m long: ending it further on had the car run off the end of that road).

## Review corrections (22 December 2026)

Challenge 3: the white car left by Hale Road behind the learner and never crossed the learner's way. It now comes round and leaves by Hale Road ahead. The learner's stop is 2.4 m further back, at the give way line, clear of it. The car's line moved 0.3 m to the left after the tight bend at the end of Ditton Road (with Skip ahead it passed a stopped car with 0.23 m to spare).

The drive test now stands the parked cars where the app does (it had another set), and with them traffic passed the car 0.17 m and 0.21 m away on two left turns (the limit is 0.25 m). The car's line is now eased about 0.3 m to the left out of both.
