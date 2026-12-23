# Crawley decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 62) from the Crawley test centre, Unit
2, The Pavillions, Brighton Road, Pease Pottage, Crawley RH11 9BJ (gov.uk's centre finder,
read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/crawley-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 28 recorded traces (Brighton Road and the Pease Pottage
Interchange 28, Crawley Avenue and Southgate Avenue 25, Bellevue Farm Road 21, Horsham Road 20, Gatwick Road and
Haslett Avenue East 18). So every road is *likely*, none *confirmed*.

## Brighton Road and Bellevue Farm Road (scene `crawley-route-1`, 2.4 km)

North along Brighton Road, second exit at the Horsham Road roundabout, right (third exit) at the Bellevue Farm Road
roundabout, Bellevue Farm Road round the estate, back by Grace Holland Avenue and Bellevue Farm Road, first exit at the
roundabout, second exit at the Horsham Road roundabout, and right into The Pavillions.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, ahead (second exit): Brighton Road at the Horsham Road roundabout | A white car coming round | Interior mirror; look right, give way; look right, go |
| 2 | Roundabout, turn right (third exit): Brighton Road into Bellevue Farm Road | A grey car coming round | Mirrors, signal right; look right, give way; look right, go |
| 3 | Pull up on Bellevue Farm Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Pedestrian stepping out: Bellevue Farm Road, the east side of the loop | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Pedestrian stepping out: Grace Holland Avenue | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Roundabout, ahead (second exit): Brighton Road at the Horsham Road roundabout, southbound | A blue car coming round from Horsham Road | Interior mirror; look right, give way; look right, go |
| 8 | Right turn across oncoming traffic: Brighton Road into The Pavillions | An oncoming silver car | Mirrors, signal right; wait; check in, turn |

**The mix**: roundabouts (1, 2, 7), the pull-up and move-off pair (3, 4), pedestrians stepping out (5, 6), a right turn
across oncoming traffic (8). **Not here: traffic lights at a junction, a mini-roundabout, emerging left or right and a
pedestrian crossing as challenges**: south of the Interchange there is no mini-roundabout and the only junction lights
are on Horsham Road (not on a loop); the Brighton Road signal crossing is too close to the roundabouts either side.

### Checker

`node tools/centres/check_route.mjs crawley-1`: 2.4 km; **77%** on likely roads (Bellevue Farm Road 911 m, Brighton Road
907 m); 4 of 8 at known junctions (1 and 7 at the Horsham Road roundabout, 2 at the Bellevue Farm Road roundabout, 8 at
The Pavillions); spacing met; the review checks met. All rules met.

### Drive

`ROUTES=crawley-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the
authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, and Skip ahead).
**Listed.**

In traffic pattern 14 a background car ahead of the learner stops at the Grace Holland Avenue junction, short of the
pull-up's kept-clear zone, and holds the learner's car for 45 seconds until the runner clears the jam (inside the
test's limit; see the report). The cyclist holds back behind the car while it stands.

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
