# Barnsley decision route

**Evidence weak**: 54% of the length is on traced roads (under 60%).

One "Decisions only" practice route (the build-all order, 22 December 2026, row 67) from the Barnsley test centre, West
Road, Pogmoor, Barnsley S75 2DH (gov.uk's centre finder,
read 23 December 2026).
Built from OpenStreetMap data and the published evidence in `content/sources/pass2/barnsley-evidence.json`, December
2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 35 recorded traces (Pogmoor Road and West Road 35, Huddersfield
Road 26, Dodworth Road and Keresforth Hill Road 25, Broadway 24, Gawber Road and Old Mill Lane 23). So every road is
*likely*, none *confirmed*.

## Pogmoor Road and Gawber Road (scene `barnsley-route-1`, 2.6 km)

Right out of West Road on to Pogmoor Road, left at the lights on to Gawber Road, on along Redbrook Road, left into
Intake Lane, left on to Pogmoor Road, and right into West Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: West Road on to Pogmoor Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Pogmoor Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Traffic lights, left turn: Pogmoor Road on to Gawber Road | Red, then green | Mirrors, signal left, slow; wait at the line; look, go |
| 4 | Pull up on Gawber Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Left turn, someone crossing the side road: Redbrook Road into Intake Lane | A pedestrian crossing Intake Lane's end | Mirrors, signal left; wait; look in, left mirror, go |
| 7 | Pedestrian stepping out: Intake Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Emerging left: Intake Lane on to Pogmoor Road | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix**: emerging right (1) and left (8), lights (3), the pull-up and move-off pair (4, 5), a left turn with someone
crossing the side road (6), pedestrians stepping out (2, 7). **Not here: a roundabout, a mini-roundabout, a pedestrian
crossing and a right turn across oncoming traffic as challenges**: the loop has no roundabout or crossing, and the right
turn into West Road at the end is 140 m after challenge 8 (the car makes it unasked: in the drives a car from Warner
Road kept coming into that picture).

**New examiner sentence** (needs a voice clip): "Turn left into Intake Lane, please."

### Checker

`node tools/centres/check_route.mjs barnsley-1`: 2.6 km; **54%** on likely roads (Pogmoor Road 766 m, Gawber Road 389 m,
West Road 251 m; Intake Lane 741 m and Redbrook Road 431 m are not traced); 2 of 8 at known junctions (1 at West Road
and Pogmoor Road, 3 at the Gawber Road lights); spacing met; the review checks met. All rules met.

### Drive

`ROUTES=barnsley-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the
authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, and Skip ahead).
**Listed.**

The pull-up is 16 m past Ashfield Close and 29 m short of the Gawber Road/Rowland Road bus stop.

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
