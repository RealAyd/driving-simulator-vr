# Rochdale (Manchester) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 37, second attempt) from the Rochdale
test centre, Globe House, Moss Bridge Road, Rochdale OL16 5EB (gov.uk's centre finder could not be opened from this
machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/rochdale-manchester-evidence.json`, December 2026. A practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 29 recorded traces (Kingsway and Moss Bridge Road 26, Vavasour Street 21, Milnrow Road 20,
Halifax Road and Oldham Road 18, Albert Royds Street and Edinburgh Way 17). drivingtesttips.biz's four lists, taken as
from an older site by Wallhead Road, count for roads further out: with them Kingsway and Milnrow Road are *confirmed*;
route list 3 also names Church Road and Channing Street (*likely*).

**Start and finish.** Along Moss Bridge Road towards Kingsway (53.607663, -2.137227, facing south-east); back down
Vavasour Street to Moss Bridge Road (53.607930, -2.137663). Map route line:
`content/sources/pass2/rochdale-manchester/rochdale-manchester-1.png`.

**The first attempt** (Oldham Road and Moss Bridge Road) gave room for only five challenges 300 m apart, and Kingsway
south of the centre is a grade-separated trunk road. This loop goes north on the signalled two-way stretch of Kingsway
and west along Milnrow Road instead.

## Kingsway and Milnrow Road (scene `rochdale-manchester-route-1`, 2.9 km)

Left at the lights on to Kingsway, north to the Milnrow Road lights, left along Milnrow Road, left into Church Road, left
on to Channing Street, York Street, Crawford Street, right at the Vavasour Street mini-roundabout and back to Moss Bridge
Road.

| # | Challenge | Direction given at (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Traffic lights, left turn: Moss Bridge Road on to Kingsway | 53.607559, -2.136997 | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 2 | Pedestrian stepping out: Kingsway | 53.610761, -2.133899 | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Traffic lights, left turn: Kingsway on to Milnrow Road | 53.615270, -2.130215 | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 4 | Pedestrian crossing at the traffic lights: Milnrow Road by Palatine Street | 53.615864, -2.132710 | A pedestrian on the crossing | Interior mirror, slow; wait at the line; look both ways, go on green |
| 5 | Pull up on Milnrow Road | 53.614435, -2.138279 | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | 53.614151, -2.138865 | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Emerging, left turn: Church Road on to Channing Street | 53.610761, -2.141791 | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Mini-roundabout, right turn: Crawford Street on to Vavasour Street | 53.609150, -2.138793 | A white car from the right | Mirrors, signal right; look right, give way; look right, go |

New examiner sentences: none.

**The mix**: lights (1, 3), a pedestrian stepping out (2), a signal crossing (4), the pull-up and move-off pair (5, 6),
emerging left (7), a mini-roundabout (8). **Not here: a roundabout, emerging right and a right turn**: the roundabouts
are on the grade-separated Kingsway interchange south of the centre, which the route avoids.

**Checked against the review findings.** The pull-up on Milnrow Road is 57 m past Kathan Close and 46 m short of Witley
Road (left; no road opposite within 10 m), 110 m short of the Newbold Post Office bus stop, no zig-zags, no cars parked
at the kerb there in the scene. The mini-roundabout has four arms (Crawford Street west and east, Vavasour Street north
and south): right is the third exit. The pedestrian at the signal crossing is on the far (north) footway when the lights
turn green. Every road with a limit on the map is 20 or 30 mph; no speed is stated.

**Known junctions** (4 of 8): the Moss Bridge Road and Kingsway lights (1), the Kingsway and Milnrow Road lights (3),
Church Road and Channing Street (7), the Vavasour Street mini-roundabout (8).

### Checker

`node tools/centres/check_route.mjs rochdale-manchester-1`: 2.9 km; **89%** on confirmed or likely roads (Kingsway
1096 m, Milnrow Road 884 m, Church Road 341 m, Moss Bridge Road 184 m); 4 of 8 at known junctions; spacing met (closest
305 m, the pull-up and move-off pair aside). All rules met.

### Drive

`ROUTES=rochdale-manchester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the white car at the mini-roundabout now stops short of the cars parked on Vavasour
Street; the crossing's pedestrian sets off as the direction is given, and the approach to the crossing, the mouth of
Church Road and York Street and Crawford Street are kept clear of background traffic while the challenges before them
are in hand (with traffic, cars queuing at the red crossing held the car to a crawl, a car coming out of Church Road
stood where the car turns in, and a car coming the other way met the car on Crawford Street); the cyclist sets off
nearer the car.
