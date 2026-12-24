# Doncaster decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 63) from the Doncaster test centre,
Units 10 and 11, Heather Court, Shaw Wood Business Park, Shaw Wood Way, Doncaster DN2 5YL (gov.uk's centre finder,
read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/doncaster-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence (thin).** One source names roads: routepov.com's 5 recorded traces (Leger Way and Shaw Wood Way 5, Thorne
Road 4, the Armthorpe Road Roundabout and Wheatley Hall Road 3, Armthorpe Road, Barnby Dun Road and Bawtry Road 2). So
every road is *likely*, none *confirmed*, and on five traces only.

## Thorne Road and Barnby Dun Road (scene `doncaster-route-1`, 2.9 km)

Right out of Shaw Wood Way on to Leger Way, round the roundabout to Thorne Road north-east, first exit at the Wheatley
Hall Road roundabout, first exit at the Clay Lane Roundabout, Barnby Dun Road to its mini-roundabout, left on to Thorne
Road, right at the Leger Way roundabout, and left into Shaw Wood Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Shaw Wood Way on to Leger Way | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Roundabout, first exit: Thorne Road on to Wheatley Hall Road | A grey car coming round | Mirrors, signal left; look right, give way; look right, go |
| 3 | Roundabout, first exit: the Clay Lane Roundabout, on to Barnby Dun Road | A blue car coming round | Mirrors, signal left; look right, give way; look right, go |
| 4 | Pull up on Barnby Dun Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Mini-roundabout, left turn: Barnby Dun Road on to Thorne Road | A red car from the right | Mirrors, signal left; look right, give way; look right, go |
| 7 | Pedestrian stepping out: Thorne Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Roundabout, turn right: Thorne Road on to Leger Way | A silver car coming round | Mirrors, signal right; look right, give way; look right, go |

**The mix**: emerging right (1), roundabouts (2, 3, 8), the pull-up and move-off pair (4, 5), a mini-roundabout (6), a
pedestrian stepping out (7). **Not here: traffic lights, a pedestrian crossing, emerging left and a right turn across
oncoming traffic as challenges**: the loop has no lights or crossing (the nearest lights are on Leger Way at Armthorpe
Road, 900 m south, for a second route), and its junctions are roundabouts.

### Checker

`node tools/centres/check_route.mjs doncaster-1`: 2.9 km; **96%** on likely roads (Thorne Road 1077 m, Barnby Dun Road
939 m, Wheatley Hall Road 435 m, Leger Way 189 m, Shaw Wood Way 185 m); 5 of 8 at known junctions (1 at Shaw Wood Way
and Leger Way, 2 at the Wheatley Hall Road roundabout, 3 at the Clay Lane Roundabout, 6 at the Barnby Dun Road
mini-roundabout, 8 at the Leger Way roundabout); spacing met; the review checks met. All rules met.

### Drive

`ROUTES=doncaster-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the
authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, and Skip ahead).
**Listed.**

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
Changed for it: the exit from Clay Lane Roundabout, and Sandall Park Drive and Sandalwood Close on Thorne Road, kept clear of traffic until the car is past; the cyclist waits off the lane.
